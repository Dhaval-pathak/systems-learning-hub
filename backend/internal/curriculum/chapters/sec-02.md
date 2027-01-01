## 1. From Source Text to Execution

Whether you write TypeScript/Node.js, Go, Rust, or C, every language starts with the same front-end pipeline:

1. **Lexer:** Splits raw characters (`function add(a: number)`) into tokens (`FUNCTION`, `IDENT("add")`, `LPAREN`, ...).
2. **Parser → AST:** Builds an Abstract Syntax Tree representing grammar structure.
3. **Type Checker:** Verifies types match rules before code generation (TypeScript erases types to JS; Go/C use types for memory layout).
4. **IR Optimizer:** Lowers the AST into Intermediate Representation (IR) and applies passes like **Function Inlining** (copying tiny function bodies directly into callers) and **Dead Code Elimination** (removing unreachable branches).

From here, runtimes split into two families:
- **Bytecode + JIT (V8 / Node.js / JVM):** Compiles to compact bytecode for instant startup, profiles hot functions at runtime, and compiles hot paths to native machine code on the fly.
- **Ahead-of-Time (AOT) Native (Go, Rust, C):** Compiles IR directly to CPU machine code (`x86_64` / `arm64`).

---

## 2. Undefined Behavior: Why C Compilers Delete Null Checks

In TypeScript/JS or Go, dereferencing `null`/`nil` triggers a defined runtime error or `panic`. In C and C++, dereferencing `NULL` is **Undefined Behavior (UB)**—the language specification explicitly grants the compiler permission to assume UB **never occurs** in a valid program.

Consider this seemingly defensive C snippet:

```c
int read_value(int *ptr) {
    int x = *ptr;          // Line A: dereferences ptr!
    if (ptr == NULL) {     // Line B: defensive check added later
        return -1;
    }
    return x + 1;
}
```

When compiled with `-O2`:
1. At **Line A**, `*ptr` executes. Because dereferencing `NULL` is UB, the optimizer reasons: *"For this program to be valid, `ptr` is mathematically proven non-NULL after Line A."*
2. At **Line B**, `if (ptr == NULL)` is therefore *always false*—so the optimizer **legally deletes the entire `if` check** as dead code!

> **Lesson:** In C/C++, never rely on checks *after* a potentially UB operation (like pointer dereference or signed integer overflow) to protect you.

---

## 3. V8 (TypeScript / Node.js): Generational GC & JIT Deoptimization

### Generational Garbage Collection
Empirical observation (**Weak Generational Hypothesis**): *most objects (HTTP request payloads, temporary strings, closures) die almost immediately.*
- **Young Generation (New Space):** Tiny (a few MB). Cleaned rapidly by the **Scavenger**, which copies the few surviving objects out and resets the space in ~1 ms.
- **Old Generation:** Long-lived objects promoted from Young Gen. Cleaned less often by **Mark-Sweep-Compact**, which can cause noticeable p99 latency spikes if your Node.js service retains large caches or buffers.

### Hidden Classes (Shapes) & TurboFan JIT
JavaScript objects are dynamic dictionaries in theory, which would be far too slow to look up by string hash on every property read (`user.id`). V8 optimizes this by assigning every object an internal **Hidden Class (Shape / Map)** behind the scenes:

```ts
// Fast (Monomorphic): both objects share the exact same Hidden Class
const u1 = { id: 1, role: 'admin' };
const u2 = { id: 2, role: 'user' };

// Slow (Polymorphic -> Deopt): properties added in different orders create distinct shapes!
const u3: Record<string, unknown> = {};
u3.role = 'user';
u3.id = 3;
```

When shapes stay consistent, TurboFan JIT compiles `user.id` into a single direct memory-offset load (as fast as C/Go!). If shapes diverge dynamically, TurboFan **deoptimizes** back to the slower Ignition bytecode interpreter.

---

## 4. Go Runtime, Escape Analysis & Tri-Color Garbage Collection

### Why Go Binaries Are ~10–15 MB
A compiled Go binary has no external VM; it statically bundles:
- The **Go runtime** (G-M-P goroutine scheduler + Garbage Collector)
- Used packages from the standard library
- Reflection type metadata and **DWARF debug/symbol tables** (stripped with `go build -ldflags="-s -w"` for production containers).

### Stack vs. Heap (Escape Analysis)
Allocating on a goroutine's **stack** is practically free (bumping a stack pointer, cleaned up automatically on return). Allocating on the **heap** creates GC work. During compilation, Go's **escape analysis** (`go build -gcflags="-m"`) checks whether a pointer outlives the function (returned, sent on a channel, or boxed into an interface). Only escaping values go to the heap.

### How Go's Concurrent Tri-Color Mark-and-Sweep Works
Instead of freezing your API for 50 ms to scan memory, Go's GC runs **concurrently** alongside your goroutines using three conceptual sets:
- **White:** Candidate objects (anything still White at the end is freed).
- **Grey:** Visited objects whose outgoing pointers still need to be scanned.
- **Black:** Visited objects whose children are already Grey/Black (safe to keep).

```text
Root Pointers (Stacks/Globals) ──► Grey Queue ──► Scan children ──► Black (Live)
                                                                     White (Freed)
```

**The Concurrency Bug & Write Barrier Fix:**
While GC scans concurrently, your goroutine (the *mutator*) might move a pointer from a Grey object into a Black object and delete the Grey reference. Since GC already finished scanning Black objects, it would miss the moved White object and **free live memory**!
Go prevents this with a tiny compiler-injected **Write Barrier** during GC marking: whenever a pointer is updated, the barrier shades the target **Grey** so it can never be lost—keeping Go's Stop-the-World pauses **under 1 millisecond**.
