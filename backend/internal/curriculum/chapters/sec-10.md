## 1. Partial Failure, Clock Skew & Fencing Tokens

On a single machine, things either work or the whole process crashes. Across a network, you face two brutal physical realities:

### 1. Partial Failure (Timeout Ambiguity)
When Service A sends a request to Service B and gets no reply after 5 seconds, **it is physically impossible to know** whether:
- Service B crashed before receiving the request,
- Service B processed it and crashed before replying,
- Service B is frozen in a 10-second GC pause, or
- The network dropped the ACK packet.

### 2. Clock Skew
Every server's physical quartz clock drifts slightly, and **NTP** adjustments can even jump `Date.now()` / `time.Now()` *backward*. You can **never** rely on wall-clock timestamps across two machines to decide which write happened first!

### Split-Brain & Monotonic Fencing Tokens
Suppose a distributed cluster elects **Leader 1** (via Raft/ZooKeeper) with a 10-second lease.
1. Leader 1 freezes in a 15-second GC pause.
2. Its lease expires, so the cluster elects **Leader 2**.
3. Leader 1 wakes up from GC, still believing it is the leader, and sends a delayed write to Storage!

**The Fix (Fencing Tokens):** Every time a leader is elected, the consensus service issues a **monotonically increasing token** (Leader 1 gets `33`, Leader 2 gets `34`). Storage tracks the highest token seen (`34`) and **rejects any write carrying token `33`**!

---

## 2. Consistency Models, CRDTs & CDC (Transactional Outbox)

### Consistency Models
- **Linearizable (Strong) Consistency:** Once a write completes, *every* subsequent read from any node sees that value (or newer). Expensive—requires consensus/quorum round-trips.
- **Eventual Consistency:** Replicas may return stale reads temporarily, but converge to the same state once writes stop.

### CRDTs (Conflict-Free Replicated Data Types)
How do offline apps (Figma, Notion, local-first notes) merge concurrent edits from two disconnected users without a central lock? **CRDTs** are mathematical data structures whose merge operation is commutative, associative, and idempotent—guaranteeing all replicas converge to the **exact same state** regardless of message arrival order.

### Avoiding Dual-Write Bugs With CDC & Outbox
Never update Postgres and publish to Kafka in two separate app calls:

```ts
// BUG (Dual Write): If the server crashes between line 1 and line 2,
// Postgres has the order, but Kafka never receives the event!
await db.query('INSERT INTO orders ...');
await kafka.send({ topic: 'orders', messages: [...] });
```

**The Solution (Transactional Outbox + CDC):**
1. Inside the **same ACID Postgres transaction**, insert the business row into `orders` AND insert the event into an `outbox` table.
2. A **CDC (Change Data Capture)** tool like **Debezium** tails Postgres's sequential **WAL** and streams committed `outbox` rows reliably into Kafka—zero dual-write divergence!

---

## 3. The Universal Append-Only Log

Once you understand the **Append-Only Log**, three seemingly unrelated systems collapse into the exact same idea:

| System | How It Uses the Append-Only Log |
| :--- | :--- |
| **PostgreSQL WAL** | Sequential append-only log of disk page mutations for crash recovery and replication. |
| **Kafka Partition** | Durable, partitioned append-only log of events read by independent consumer groups via offsets. |
| **Raft Consensus** | Algorithm for a cluster of nodes to agree on the *exact same sequence of entries* in a replicated log. |

Why does every storage and distributed system converge on append-only logs? Because **sequential appends** maximize disk and network throughput and give every replica a deterministic total order to replay.
