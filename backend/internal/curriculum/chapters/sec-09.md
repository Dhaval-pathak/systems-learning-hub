## 1. 8 KB B+Tree Pages & The Write-Ahead Log (WAL)

PostgreSQL stores every table and index on disk in fixed **8 KB pages** (blocks). To find one row among **1 billion rows** without scanning the whole table, Postgres uses a **B+Tree index**:
- Each internal node fits hundreds of keys inside 8 KB, giving a massive branching factor (~300–500).
- Even a 1-billion-row table is only **3 to 4 B+Tree levels deep**—meaning 3–4 page lookups find any key in milliseconds (and upper levels stay pinned in RAM `shared_buffers`).

### Why Databases Need the Write-Ahead Log (WAL)
Updating a row modifies a random 8 KB data page somewhere in a 100 GB table file. Writing random 8 KB pages directly with `fsync()` on every commit would be slow and unsafe: if power fails mid-write, you get a **torn page** (half-old, half-new).

Postgres solves both speed and crash safety with the **WAL**:
1. Before touching any data page, Postgres appends the mutation sequentially to the **Write-Ahead Log (WAL)** and calls **`fsync()`**. Sequential disk appends are fast!
2. Once the WAL record is durable on disk, Postgres returns `COMMIT OK` to your TypeScript or Go app.
3. The actual 8 KB heap/index pages are updated in RAM (`shared_buffers`) and flushed lazily to disk during **checkpoints**. If the server crashes, Postgres replays the WAL from the last checkpoint on reboot.

---

## 2. PostgreSQL MVCC, Dead Tuples & `VACUUM` Bloat

How does Postgres let 100 concurrent readers run `SELECT` while writers run `UPDATE` without readers blocking writers?

### Multi-Version Concurrency Control (MVCC)
**Postgres never overwrites a row in place.**
When you run `UPDATE accounts SET balance = 500 WHERE id = 1`:
1. Postgres marks the old row version (**tuple**) as dead by stamping its `xmax` transaction ID.
2. Postgres inserts a **brand-new tuple** with `balance = 500` and `xmin = current_tx_id`.
3. Every transaction sees a consistent snapshot based on which `xmin`/`xmax` IDs were committed when its snapshot started—so readers and writers never block each other!

### The Hidden Cost: Table Bloat & `AUTOVACUUM`
Dead tuples remain physically inside the 8 KB pages on disk until **`AUTOVACUUM`** scans the table and marks that space reusable for future inserts/updates.
- **Production Trap:** On a high-churn table (like a job queue or session table doing 5,000 `UPDATE`/`DELETE`s per second), if `AUTOVACUUM` falls behind—or is blocked by a single **long-running `IDLE IN TRANSACTION` query** holding back the oldest snapshot horizon—the table can bloat to **10× its real size** even though `SELECT COUNT(*)` stays constant!

---

## 3. Row Locking vs. Optimistic Locking (HTTP `409`) & Planner Flips

### Choosing Your Concurrency Control (TypeScript → Go)
When two requests modify the same row simultaneously (e.g., booking the last concert seat or updating a multi-tenant record):

1. **Optimistic Concurrency Control (Best when conflicts are rare):**
   Add a `version` integer column. Update only if the version matches, returning **HTTP `409 Conflict`** if another writer beat you:

   ```sql
   UPDATE bookings SET status = 'confirmed', version = version + 1
   WHERE id = $1 AND version = $2;
   -- If rowsAffected === 0, return HTTP 409 Conflict!
   ```

   **TypeScript (Prisma / `pg`):**
   ```ts
   const res = await db.query(
     'UPDATE bookings SET status = $1, version = version + 1 WHERE id = $2 AND version = $3',
     ['confirmed', bookingId, expectedVersion]
   );
   if (res.rowCount === 0) throw new ConflictError('Stale version (HTTP 409)');
   ```

2. **Pessimistic Row Locking (Best for hot contended inventory):**
   Lock the target row inside a transaction (`SELECT ... FOR UPDATE`) so competing transactions queue cleanly rather than failing with 409s:

   ```go
   tx, _ := pool.Begin(ctx)
   defer tx.Rollback(ctx)
   var stock int
   err := tx.QueryRow(ctx, `SELECT remaining FROM seats WHERE id = $1 FOR UPDATE`, seatID).Scan(&stock)
   // Safely decrement & commit
   ```

### Query Planner Flips & Async Failover
- **Planner Flips:** Postgres chooses `Index Scan` vs `Seq Scan` using statistical histograms updated by `ANALYZE`. As data grows or skews, crossing a cost threshold can flip a query from `Index Scan` (2 ms) to `Seq Scan` (4,000 ms) overnight with **zero code changes**! Always inspect with `EXPLAIN (ANALYZE, BUFFERS)`.
- **Async Primary Failover:** Under asynchronous replication, if the primary dies suddenly before shipping the last few milliseconds of WAL to the replica, promoting the replica loses those recently committed writes (**RPO > 0**).

---

## 4. Columnar Databases (ClickHouse / DuckDB) + CPU SIMD

Row stores (Postgres) lay out all columns of Row 1, then Row 2, then Row 3. If a table has 40 columns and you run `SELECT SUM(price) FROM events`, Postgres must still read 8 KB pages containing all 39 other columns!

**Columnar databases** (ClickHouse, DuckDB, Parquet) transpose the layout:
- All `price` values across 1 million rows are stored **contiguously** on disk and in RAM.
- Querying `SUM(price)` reads *only* the `price` column (95% less disk I/O), packs values tightly into **64-byte CPU cache lines**, and runs **Vectorized Execution via SIMD**—computing 8–16 additions per CPU cycle for **10–100× faster analytics**!
