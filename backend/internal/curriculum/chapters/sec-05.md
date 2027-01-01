## 1. OS Threads, Futex Mutexes & Compare-and-Swap (CAS)

Every OS thread is expensive: Linux reserves **1 MB to 8 MB** of virtual stack space per thread, and switching between threads requires trapping into the kernel scheduler to save/restore CPU registers and flush TLB/cache warmth.

### How a Mutex Actually Works (`futex`)
If Thread B tries to acquire a mutex held by Thread A, spinning in a `while (locked)` loop burns 100% of a CPU core doing nothing. Modern mutexes use Linux's **`futex` (Fast Userspace Mutex)**:
- **Uncontended fast path:** Thread A acquires the lock with a single atomic CPU instruction in User Space—**zero syscalls**.
- **Contended slow path:** Thread B sees the lock is taken and calls `futex(WAIT)`, putting itself to sleep in the kernel so other threads can use the CPU until Thread A calls `futex(WAKE)`.

### Compare-and-Swap (CAS): The Hardware Root of Synchronization
Both mutexes and lock-free algorithms are built on one indivisible CPU instruction (`LOCK CMPXCHG` on x86):

> *"Look at memory address `addr`. **If and only if** `*addr == expected`, atomically write `new` and return `true`. Otherwise, do nothing and return `false`."*

**TypeScript (Cross-Worker SharedArrayBuffer Atomics):**
```ts
const view = new Int32Array(sharedBuffer);

function safeIncrement(index: number) {
  while (true) {
    const old = Atomics.load(view, index);
    if (Atomics.compareExchange(view, index, old, old + 1) === old) {
      return; // Swapped atomically without a mutex!
    }
  }
}
```

**Go (`sync/atomic` CAS Loop):**
```go
func safeIncrement(counter *int64) {
	for {
		old := atomic.LoadInt64(counter)
		if atomic.CompareAndSwapInt64(counter, old, old+1) {
			return // Succeeded atomically; otherwise retry with fresh value
		}
	}
}
```

---

## 2. Memory Ordering & Cache-Line False Sharing

### Why CPUs Reorder Your Code
Both compilers and CPU cores reorder independent memory reads and writes to hide DRAM latency. Without explicit synchronization (mutexes, channels, or atomic memory barriers), Core 2 can observe `ready = true` *before* it observes the `data = 42` write that appeared earlier in your source file! Always establish a **happens-before** edge via channels, mutexes, or `sync/atomic`.

### False Sharing: When Multi-Threading Makes Code Slower
Remember from Section 3 that CPUs maintain cache coherency in **64-byte Cache Lines**—not individual variables. Suppose two goroutines/threads run on Core 1 and Core 2, updating two completely independent counters sitting side-by-side in memory:

```go
// BUG: CounterA (8 bytes) + CounterB (8 bytes) sit in the SAME 64-byte cache line!
type Metrics struct {
    CounterA int64 // Updated rapidly by Core 1
    CounterB int64 // Updated rapidly by Core 2
}
```

Even though Core 1 never touches `CounterB` and Core 2 never touches `CounterA`:
1. Core 1 writes `CounterA` → invalidates the entire 64-byte cache line on Core 2!
2. Core 2 writes `CounterB` → stalls on a cache miss, pulls the line from Core 1, and invalidates Core 1!
3. The two cores ping-pong cache-line ownership continuously, making 2-core execution **slower than 1-core execution**!

**The Fix:** Pad hot per-core fields to 64 bytes (`_ [56]byte`) so each counter owns its own cache line.

---

## 3. Node.js `async/await` vs. Go G-M-P Scheduler

TypeScript/Node.js and Go solve high-concurrency I/O in fundamentally different ways:

### TypeScript / Node.js: Single-Threaded Event Loop + `libuv`
- **All JavaScript/TypeScript code executes on ONE thread.**
- `async/await` does **not** spawn threads—it is syntactic sugar over `Promise` state machines.
- When you call `await db.query(...)` or `await fetch(...)`, Node hands the socket/disk operation to **OS non-blocking I/O (`epoll`/`kqueue`)** or `libuv`'s small C thread pool, immediately freeing the JS thread to serve other requests. When the I/O finishes, your `await` continuation is queued back onto the Event Loop.
- **Strength:** Zero data races on normal JS variables.
- **Weakness:** One synchronous CPU loop blocks *every* user on the server.

### Go: M:N Scheduler (`G-M-P`) + Netpoller
Go multiplexes **hundreds of thousands of Goroutines (`G`)**, starting at just **2 KB of stack** (growing/shrinking dynamically), onto a small pool of **OS Threads (`M`)** via **Logical Processors (`P`, sized to `GOMAXPROCS`)**:

```text
Goroutines (G: 2KB stack) ──► Local Run Queue (P) ──► OS Thread (M)
                                    │
                       (Network I/O? Park in Netpoller;
                        M immediately runs next G!)
```

- When a goroutine waits on an HTTP response or Postgres socket, Go's **netpoller** (`epoll`/`kqueue`) parks that `G` in memory and immediately schedules another `G` on the same OS thread `M`—giving you simple synchronous-looking code with full multi-core CPU parallelism.
- **Rule of Thumb:** Always bound goroutines with worker pools or semaphores, and always run `go test -race ./...` in CI to catch shared-memory races.
