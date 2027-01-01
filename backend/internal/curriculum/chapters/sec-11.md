## 1. Bottleneck-Driven Scaling, Double-Entry Ledgers & Idempotency

Good system design never starts with 15 microservices and Kafka. Always start from **1 server + 1 database**, identify what breaks first under load or failure, and add each component (index, read replica, Redis cache, queue, shard) only to solve a proven bottleneck.

### Double-Entry Ledgers + `Idempotency-Key`
Never implement money or credit transfers with an in-place `UPDATE balance = balance - 100`. You lose audit history, and if a client times out and retries, you double-charge!

**Gold Standard:** Record every movement as **immutable paired rows summing to zero** inside one ACID transaction, guarded by a unique `idempotency_key`:

```sql
-- Atomic double-entry transfer: every rupee leaving Alice enters Bob
INSERT INTO ledger_entries (tx_id, account_id, amount_paise) VALUES
  ('tx_901', 'acc_alice', -50000),
  ('tx_901', 'acc_bob',   +50000);
```

If the client's Wi-Fi drops and it retries with `Idempotency-Key: tx_901`, the server sees `tx_901` already exists and returns the original `200 OK` receipt without moving money twice.

---

## 2. Redis Internals, Eviction & Cache Stampedes

Redis runs in-memory on a single main command thread, delivering sub-millisecond reads. When adding Redis in front of Postgres, three production traps matter:

1. **Eviction Policies (`maxmemory-policy`):** When Redis fills RAM, `allkeys-lru` (evicts least-recently-used keys) or `allkeys-lfu` keeps hot keys alive, whereas `noeviction` fails writes with OOM errors!
2. **Cache Penetration:** Attackers query nonexistent IDs (`GET /users/-999`), missing Redis every time and hammering Postgres. Fix: cache short-TTL negative nulls or check a Bloom filter.
3. **Cache Stampede (Thundering Herd):** A popular key (e.g., homepage config) expires at 12:00:00, and 3,000 concurrent requests miss Redis and hit Postgres simultaneously!

### Fixing Cache Stampedes (`singleflight` Coalescing: TypeScript → Go)
Coalesce concurrent misses for the *same key* so only **1 DB query** runs while the other 2,999 callers await that single Promise/Result:

**TypeScript:**
```ts
const inFlight = new Map<string, Promise<unknown>>();

async function getCachedCoalesced<T>(key: string, loadFromDb: () => Promise<T>): Promise<T> {
  const hit = await redis.get(key);
  if (hit) return JSON.parse(hit) as T;

  let pending = inFlight.get(key) as Promise<T> | undefined;
  if (!pending) {
    pending = loadFromDb()
      .then(async (val) => {
        await redis.set(key, JSON.stringify(val), 'EX', 60);
        return val;
      })
      .finally(() => inFlight.delete(key));
    inFlight.set(key, pending);
  }
  return pending;
}
```

**Go (`golang.org/x/sync/singleflight`):**
```go
val, err, _ := sfGroup.Do(key, func() (any, error) {
	data, err := loadFromDB(ctx, key)
	if err == nil {
		_ = rdb.Set(ctx, key, data, 60*time.Second).Err()
	}
	return data, err
})
```

---

## 3. Metastable Retry Storms & Adaptive Concurrency

### How a 2-Second Glitch Causes a 1-Hour Outage
Suppose Postgres pauses for 2 seconds. Upstream API clients time out and immediately retry—and their callers retry too!
- Traffic jumps from `1,000 RPS` to `5,000 RPS` of retries.
- Even after Postgres recovers, the **5× retry storm** keeps DB CPU pinned at 100%, causing *new* timeouts, which generate *more* retries (**Metastable Failure**).

**Three Defenses:**
1. **Exponential Backoff + Full Jitter:** Spread retries randomly (`random(0, min(cap, base * 2^attempt))`) so clients don't slam the server in synchronized waves.
2. **Retry Budgets:** Cap retries globally (e.g., max 10% extra traffic).
3. **Circuit Breakers:** Fail fast locally when downstream error rates cross a threshold, giving the DB breathing room to recover.

### Netflix Adaptive Concurrency Limits (TCP AIMD Applied to APIs)
Hardcoding `MAX_CONCURRENT_REQUESTS=100` in config is always wrong: when DB queries take 5 ms, 100 is too low; when a downstream slows to 500 ms, 100 queues up 20 seconds of work and crashes the server.

Borrowing directly from **TCP Congestion Control (Section 7)**, adaptive limiters measure live request RTT:
- While latency stays near baseline (`minRTT`), gradually **increase** the concurrency limit.
- The moment latency spikes (indicating queuing), **cut the concurrency limit** and immediately shed excess requests with **`503 Service Unavailable`** so healthy in-flight requests finish fast!
