## 1. The Memory Wall (Human-Scale Intuition)

CPU arithmetic takes roughly **0.3 nanoseconds**. Waiting on memory or storage is orders of magnitude slower. To feel the scale, imagine **1 CPU cycle = 1 second**:

| Tier | Technology | Real Latency | Human-Scale Equivalent |
| :--- | :--- | :--- | :--- |
| **L1 Cache** | SRAM (on core) | ~1 ns | ~3 seconds |
| **L2 / L3 Cache** | SRAM (on die) | ~4 – 15 ns | ~12 – 45 seconds |
| **Main Memory (RAM)** | DRAM | ~80 – 100 ns | **~4.5 minutes** |
| **NVMe SSD** | Flash NAND | ~50 – 150 µs | **~2 to 5 days** |
| **Cross-AZ Network** | Fiber + TCP | ~1 – 2 ms | **~1 to 2 months** |

Notice the gap: **RAM is ~100× slower than L1 cache, and NVMe SSD is ~1,000× slower than RAM.** Modern backend performance is mostly about avoiding unnecessary trips down this ladder.

---

## 2. 64-Byte Cache Lines & Spatial Locality (TypeScript → Go)

CPUs **never** read 1 byte from DRAM. Whenever your code reads a single `int64` / `number` (8 bytes) that isn't in cache, the memory controller fetches an entire **64-byte Cache Line** into L1/L2/L3.

### Contiguous Arrays vs. Pointer Chasing
In **TypeScript / JavaScript**, an array of objects `Order[]` actually stores an array of **heap pointers** to separate objects scattered across V8's heap, whereas a `Float64Array` packs numbers contiguously:

```ts
// Slow (pointer chasing): V8 allocates 1M separate objects on the heap
const orders: { amount: number }[] = Array.from({ length: 1_000_000 }, (_, i) => ({ amount: i }));

// Fast (spatial locality): packed contiguously in one TypedArray buffer (8 numbers per 64B cache line)
const amounts = new Float64Array(1_000_000);
```

In **Go**, you have direct control over value layout vs pointer layout:

```go
// Fast: contiguous in memory (multiple structs packed per 64-byte cache line!)
items := make([]Order, 1_000_000)
for i := range items {
    total += items[i].AmountPaise
}

// Slow: slice of pointers scattered across the heap
ptrs := make([]*Order, 1_000_000)
for i := range ptrs {
    total += ptrs[i].AmountPaise // Each deref risks an ~100ns DRAM stall!
}
```

In contiguous slices, reading element `0` automatically pulls elements `1..7` into L1 cache *for free* (spatial locality), and the CPU's **hardware prefetcher** loads upcoming cache lines ahead of time.

> **Why ClickHouse & DuckDB Are 10–100× Faster on Analytics:** Row-oriented databases (like Postgres) store all columns of a row together, wasting cache-line space on unused columns during `SUM(price)`. Columnar databases pack all `price` values contiguously so every 64-byte cache line is 100% useful data!

---

## 3. Pipelining, Branch Prediction & Speculative Execution

A single instruction goes through multiple stages: **Fetch → Decode → Execute → Memory → Writeback**. Rather than waiting for Instruction 1 to finish all 5 stages before starting Instruction 2, CPUs **pipeline** them like an assembly line—overlapping 15–20+ instructions at once and executing independent ones **out of order**.

### The Branch Prediction Problem
When the CPU hits an `if (x > 100)` branch, it doesn't yet know the comparison result—waiting would stall the entire 15-stage pipeline! Instead, the **Branch Predictor** guesses the likely path based on recent history and executes it **speculatively**.
- **If right:** Zero wasted cycles.
- **If wrong:** The CPU discards all speculative work (**pipeline flush**), costing ~15–20 cycles.

This exact hardware idea—*"have a fast guesser speculate ahead, verify in parallel, and discard misses"*—reappears in 2027 AI serving as **Speculative Decoding** (Section 13).

---

## 4. SIMD Vectorization & IEEE-754 Floating-Point Traps

### SIMD (Single Instruction, Multiple Data)
Normal scalar instructions add 1 pair of numbers per instruction (`a + b`). Vector registers like **AVX-512** (x86) or **NEON** (ARM) pack **4 to 16 numbers** into one wide register and apply one instruction to all of them in a single clock cycle—powering ML inference and columnar DB scans.

### Why `0.1 + 0.2 !== 0.3` (And Never Use Floats for Money)
IEEE-754 `float64` (and JS `number`) represents numbers in **base-2 scientific notation** (`sign × mantissa × 2^exponent`). Just as `1/3` cannot be written finitely in base-10 (`0.3333...`), **`1/10` (`0.1`) cannot be written finitely in base-2** (`0.0001100110011...₂`).

Because binary floats round to 53 mantissa bits:
- In TypeScript & Go: `0.1 + 0.2 === 0.30000000000000004`.
- Floating-point addition is **not even associative**: `(a + b) + c` can differ from `a + (b + c)`!

**Production Rule:** Never store currency, ledger balances, or percentages requiring exact equality in `number` / `float64`. Always store integer minor units (`number` / `int64` **paise** or **cents**) or arbitrary-precision decimal types (`NUMERIC(18,4)` in Postgres).
