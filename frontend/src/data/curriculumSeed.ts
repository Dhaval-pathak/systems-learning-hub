// Auto-generated from backend/internal/curriculum for static-site fallback mode.
import type { Course, QuizQuestion, Section } from '../types/curriculum';

export const SEED_COURSES: Course[] = [
  {
    "id": "course-systems-2027",
    "slug": "systems-2027",
    "title": "God-Level Backend \u0026 Systems (2027)",
    "description": "Bottom-up systems mastery in video order: Git \u0026 Compilers → CPU \u0026 Linux → Concurrency \u0026 Network → Postgres, Distributed Logs, Cloud, AI Serving \u0026 Tail Latency.",
    "sourceUrl": "https://www.youtube.com/watch?v=MvBQdxyJw9g",
    "level": "1.5+ YOE → Senior/Staff",
    "orderIndex": 0,
    "modulesCount": 0,
    "topicsTotal": 0,
    "topicsMastered": 0,
    "topicsForgot": 0
  }
];

export const SEED_SECTIONS: Section[] = [
  {
    "id": "sec-00",
    "courseId": "course-systems-2027",
    "orderIndex": 0,
    "title": "0. The Dark Map \u0026 Master Cross-Area Ideas",
    "timeRange": "00:00 – 03:32",
    "subtitle": "Why systems intuition beats boilerplate \u0026 how 1960s OS paging fixed 2027 LLM VRAM waste",
    "mentalModel": "Real engineering leverage comes from knowing where data lives, what the system is waiting on, and which classic CS primitive underpins modern 2027 tools.",
    "mentalModelBullets": [
      "Stop guessing during outages: ask where the bytes live, what the thread is waiting on, and where failures hide.",
      "Modern breakthroughs rarely invent new math—they transplant proven OS, CPU, DB, and TCP primitives into new layers.",
      "Example: 1960s virtual memory paging solved 62–80% GPU KV-cache VRAM waste inside vLLM PagedAttention."
    ],
    "mermaidDiagram": "flowchart LR\n    OS[\"OS Virtual Memory\u003cbr/\u003e(1960s Page Table)\"] --\u003e|\"Paging blocks\"| VLLM[\"vLLM PagedAttention\u003cbr/\u003e(GPU KV Cache)\"]\n    CPU[\"CPU Cache + SIMD\"] --\u003e|\"Vectorized batches\"| OLAP[\"ClickHouse / DuckDB\"]\n    WAL[\"DB Write-Ahead Log\"] --\u003e|\"Append-only order\"| DIST[\"Kafka + Raft\"]\n    TCP[\"TCP AIMD Control\"] --\u003e|\"Latency feedback\"| NFLX[\"Adaptive Concurrency\"]",
    "connectionHint": "How this connects: OS Paging → vLLM PagedAttention; CPU Speculation → LLM Speculative Decoding; DB WAL → Kafka \u0026 Raft.",
    "cliWarmup": "Pick 1 slow API endpoint in your own project and trace every hop: Client -\u003e Proxy -\u003e App -\u003e DB -\u003e Disk.",
    "deepDiveMd": "## Why Frameworks Are Not Enough\n\nWhen you build a CRUD endpoint in Go, TypeScript, or Python, the framework hides almost everything interesting:\n\n- Where are the bytes sitting right now—in an L1 CPU cache, kernel Page Cache, DRAM heap, or NVMe flash?\n- What is your request actually waiting on—a mutex, a Postgres row lock, a DNS lookup, or GPU HBM bandwidth?\n- Which boundary can fail silently—power loss before `fsync`, an unclosed HTTP body leaking file descriptors, or a retry storm amplifying load 5×?\n\nWhen everything works, ignoring those layers feels productive. When a production endpoint spikes from 12 ms to 4,000 ms at p99, or a container dies with `Exit Code 137` and zero application logs, engineers who only know framework syntax are forced to guess blindly.\n\n\u003e **Core Principle:** Every abstraction eventually leaks. Understanding one layer *below* your daily code turns mysterious outages into mechanical, diagnosable problems.\n\n---\n\n## Case Study: How 1960s OS Virtual Memory Fixed 2027 AI Serving\n\nThe most useful realization in systems engineering is that **modern breakthroughs rarely invent brand-new computer science**. Instead, they take a battle-tested primitive from one layer of the stack and transplant it into a new bottleneck.\n\n### The AI Problem (2023–2027)\nWhen an LLM generates text token by token, the GPU caches intermediate attention matrices (**Keys and Values**, called the **KV Cache**) for every token in the conversation so it doesn't recompute the whole prompt on every new word.\n\nEarly LLM serving engines needed a place in GPU VRAM to store this growing KV Cache. Their naive design reserved **one contiguous block of VRAM sized for the maximum possible sequence length** (for example, `2,048` or `8,192` tokens) the moment a request arrived:\n\n1. Suppose a request arrives with a 100-token prompt and asks a quick question.\n2. The server reserves enough contiguous VRAM for `2,048` tokens upfront because it doesn't know when the model will emit `\u003cEOS\u003e`.\n3. The model finishes after **60 tokens**.\n4. **Result:** Over **92% of that reserved VRAM sat completely unused** while blocking other users from fitting into the batch. Across real workloads, early LLM servers wasted **62%–80% of expensive GPU memory** due to *internal fragmentation*.\n\n### The 1960s OS Solution\nOperating systems solved this exact problem six decades ago with **Virtual Memory Paging**:\n- Instead of giving every process one giant contiguous chunk of physical RAM, the OS slices physical RAM into fixed-size **frames** (typically 4 KB).\n- Each process sees a clean, contiguous *virtual* address space, while the **Page Table** maps logical pages to scattered physical frames—allocating physical frames **only on demand** as memory is actually touched.\n\n### The Transplant: vLLM PagedAttention\nResearchers looked at GPU KV Cache fragmentation and applied OS paging directly to attention memory:\n- **KV Blocks** replace 4 KB OS pages (e.g., each block holds KV vectors for 16 tokens).\n- A **Block Table** maps each request's logical token positions to non-contiguous physical KV blocks in GPU VRAM.\n- Memory is allocated **one block at a time** as tokens are generated—cutting VRAM waste to near zero and allowing **2–4× larger batch sizes** on the exact same GPU.\n- Just like OS `fork()` Copy-on-Write, multiple requests sharing the same system prompt can point to the **same physical KV blocks** until their outputs diverge.\n\n---\n\n## The Recurring Pattern Across This Course\n\nAs you read Sections 1 through 15 in order, notice how often the same classic ideas reappear:\n\n| Classic CS Primitive | Where It Started | Where It Reappears in Modern Systems |\n| :--- | :--- | :--- |\n| **Paging + Page Tables** | 1960s OS Virtual Memory | vLLM PagedAttention (GPU KV Cache) |\n| **Bytecode + JIT** | Compilers \u0026 VMs | Linux eBPF (in-kernel observability) |\n| **Single UI Thread** | Desktop Window Loops | Node.js Single-Threaded Event Loop |\n| **64-Byte Cache Lines + SIMD** | CPU Hardware | ClickHouse \u0026 DuckDB Vectorized Execution |\n| **Append-Only Log** | Database WAL | Kafka Partitions \u0026 Raft Consensus |\n| **AIMD Congestion Control** | TCP Networking (1988) | Netflix Adaptive Concurrency Limits |\n| **Branch Speculation** | CPU Pipelines | AI Speculative Decoding |\n| **Swap Thrashing** | 1960s OS Scheduling | Multi-Agent KV-Cache Thrashing |\n\nRead each chapter to master the *underlying mechanism* first—once you own the primitive, every modern tool built on top of it becomes transparent.",
    "stackTieIn": "Directly bridges your Applied AI (Duckie RAG/tools) and Go/TS backend work—trace every abstraction down to OS/CPU/DB physics.",
    "userNotes": "",
    "quizBestScore": 0,
    "quizTotal": 0,
    "updatedAt": "",
    "topics": [
      {
        "id": "t-00-1",
        "sectionId": "sec-00",
        "orderIndex": 1,
        "title": "The Dark Map Mental Model",
        "summary": "Lighting up layers beneath app code: Tools → Compilers → CPU → OS → Network → DB → Cloud → AI.",
        "keyDetails": "For any slow request or crash, trace: (1) Where do the bytes live? (2) What resource is blocked? (3) Which trust/network boundary failed?",
        "prodFailure": "Treating frameworks and managed clouds as magic boxes leads to blind trial-and-error during p99 spikes or OOM kills.",
        "status": "not_started",
        "confidence": 2,
        "updatedAt": ""
      },
      {
        "id": "t-00-2",
        "sectionId": "sec-00",
        "orderIndex": 2,
        "title": "OS Paging → vLLM PagedAttention",
        "summary": "1960s virtual memory page tables applied to GPU KV cache blocks.",
        "keyDetails": "PagedAttention breaks contiguous KV tensors into fixed-size blocks mapped via logical-to-physical tables, enabling on-demand allocation and prefix sharing.",
        "prodFailure": "Naive LLM serving hits VRAM OOM at tiny batch sizes because pre-allocated max-length padding sits empty.",
        "status": "not_started",
        "confidence": 1,
        "updatedAt": ""
      },
      {
        "id": "t-00-3",
        "sectionId": "sec-00",
        "orderIndex": 3,
        "title": "Cross-Layer Pattern Recognition",
        "summary": "Mapping 2027 tools (eBPF, DuckDB, Kafka, Speculative Decoding) back to classic CS primitives.",
        "keyDetails": "Ask of every new tool: What bottleneck does it fix, and which older layer solved that exact trade-off decades ago?",
        "prodFailure": "Re-learning identical trade-offs (latency vs throughput, memory vs compute) under different product marketing names.",
        "status": "not_started",
        "confidence": 2,
        "updatedAt": ""
      }
    ]
  },
  {
    "id": "sec-01",
    "courseId": "course-systems-2027",
    "orderIndex": 1,
    "title": "1. Daily Tools: Git Internals, Build Systems \u0026 The Shell",
    "timeRange": "03:33 – 04:38",
    "subtitle": "Content-addressed .git/objects, build cache trust, fork()+execve(), pipes, and POSIX signals",
    "mentalModel": "Git is an immutable SHA-keyed object store, build systems are input-hashed DAGs, and shells orchestrate fork()+execve() with kernel pipes.",
    "mentalModelBullets": [
      "Git stores blobs, trees, and commits by SHA hash; branches are just 41-byte files holding a commit hash.",
      "git rebase never 'moves' commits—it replays diffs into brand-new SHA commits (old ones stay 30 days in reflog).",
      "Shells run fork() + execve(); SIGTERM lets your Go/Node server drain requests, while SIGKILL (kill -9) kills instantly."
    ],
    "mermaidDiagram": "flowchart LR\n    SH[\"Shell Parses Cmd\"] --\u003e|\"fork()\"| CH[\"Child Process\"]\n    CH --\u003e|\"execve()\"| BIN[\"Target Binary\"]\n    C1[\"cmd1 stdout FD 1\"] --\u003e|\"Kernel Ring Pipe\"| C2[\"cmd2 stdin FD 0\"]\n    K8S[\"K8s SIGTERM\"] --\u003e|\"Graceful Drain\"| SRV[\"srv.Shutdown(ctx)\"]",
    "connectionHint": "How this connects: Git's content-addressed SHA storage reappears in Docker image layers (Section 12).",
    "cliWarmup": "git cat-file -t HEAD ; git cat-file -p HEAD ; git reflog -n 5",
    "deepDiveMd": "## 1. Git Internals: Designing Version Control From First Principles\n\nSuppose you are designing Git from scratch. You need to store 10,000 versions of a 50 MB codebase:\n- **Naive Idea A (Full Folder Copies):** Copy all 50 MB on every commit → `10,000 × 50 MB = 500 GB`. Unusable.\n- **Naive Idea B (Sequential Diffs):** Store only text patches (`diff1`, `diff2`, ...). Great for disk space, terrible for speed: checking out commit #9,000 requires replaying 9,000 patches, and branching/merging becomes fragile.\n\nGit's insight is a **Content-Addressed Merkle DAG** stored inside `.git/objects`:\n\n1. **Every object is named by the SHA hash of its content.** If two commits share 999 unchanged files, Git stores those 999 files **once** and both commits simply point to the same hashes.\n2. **Three core object types:**\n   - **Blob:** Raw file bytes (no filename, no permissions—just content).\n   - **Tree:** A directory listing mapping filenames and permissions to Blob hashes or sub-Tree hashes.\n   - **Commit:** A tiny text record pointing to one root **Tree** hash, zero or more **Parent Commit** hashes, author/committer metadata, and the commit message.\n\n```text\nCommit (sha: a94f...)\n ├── tree:   4b82...  ──► Tree (\"src/\") ──► Blob (\"index.ts\", sha: 91c0...)\n ├── parent: 7d11...\n └── msg:    \"add graceful shutdown\"\n```\n\n### Why `git rebase` Creates Brand-New Commits\nBecause a Commit's SHA hash is computed over its **Tree hash + Parent hash + Message + Timestamp**, **commits are strictly immutable**. You cannot \"edit\" a commit's parent without changing its SHA.\n\nWhen you run `git rebase main`:\n1. Git takes the diff of each commit on your feature branch.\n2. It applies those diffs on top of `main`'s tip, creating **brand-new Commit objects** with new parent pointers and new SHA hashes.\n3. It updates your branch file (`.git/refs/heads/feature`—literally a **41-byte text file** containing 40 hex characters + newline) to point to the new tip.\n\n\u003e **Safety Net (`git reflog`):** Your old pre-rebase commits are *not* deleted immediately. As long as they were referenced recently, Git keeps them in `.git/objects` for ~30 days. Running `git reflog` lists every previous position of `HEAD`, letting you `git reset --hard HEAD@{2}` to recover from almost any rebase mistake.\n\n---\n\n## 2. Build Systems \u0026 Why Caches Lie\n\nModern build tools—Turborepo, Vite, Bazel, Go's build cache—avoid rebuilding unchanged code by treating every build step as a **pure function**:\n\n$$\\text{Cache Key} = \\text{Hash}(\\text{Source Files} + \\text{Flags} + \\text{Declared Env Vars} + \\text{Tool Version})$$\n\nIf the key matches an entry in the cache, the tool skips compilation and copies the saved output bundle or binary.\n\n### How Cache Poisoning Happens\nA build cache \"lies\" whenever a build step depends on an **undeclared input** that isn't part of the hash:\n- Reading an ambient environment variable (like `VITE_API_URL`) that wasn't listed in `turbo.json` `env`.\n- Embedding `Date.now()` or git dirty state during code generation.\n- Fetching a mutable dependency over the network during build without pinning a lockfile hash.\n\nWhen that happens, two builds with different behavior produce the **same cache key**, causing CI to ship yesterday's configuration.\n\n---\n\n## 3. Inside the Shell, Pipes \u0026 POSIX Signals\n\nWhen you type `ls -la | grep main` and press Enter, the shell does **not** magically run `ls` inside itself. On POSIX/Linux systems:\n\n1. **Parse:** The shell splits the command line and sees the pipe `|`.\n2. **`pipe()`:** The shell asks the kernel to allocate an in-memory **64 KB ring buffer** with two File Descriptors: a write end and a read end.\n3. **`fork()`:** The shell clones itself into child processes. Using Copy-on-Write memory pages, `fork()` is nearly instant.\n4. **Wire File Descriptors (`dup2()`):**\n   - In Child 1 (`ls`), `stdout` (FD `1`) is redirected to the pipe's write end.\n   - In Child 2 (`grep`), `stdin` (FD `0`) is redirected to the pipe's read end.\n5. **`execve()`:** Each child replaces its own process memory image with the target binary (`/bin/ls`, `/bin/grep`). Both run **concurrently**!\n   - If `ls` writes faster than `grep` reads and the 64 KB pipe buffer fills up, the kernel **automatically pauses `ls`** (backpressure) until `grep` drains bytes.\n\n### Signals \u0026 Graceful Shutdown (TypeScript / Node.js → Go)\nSignals are asynchronous software interrupts delivered by the OS kernel to a process:\n- **`SIGINT` (2):** Sent by `Ctrl+C` in your terminal. Catchable.\n- **`SIGTERM` (15):** Sent by Kubernetes, Docker, or Heroku when stopping/replacing a pod or dyno. Catchable.\n- **`SIGKILL` (9):** `kill -9`. Handled directly by the kernel—**cannot be caught or ignored**, killing the process immediately and severing active DB/HTTP connections.\n\n**Common Production Bug (Dockerfile Shell Form):**\nIf your Dockerfile writes `CMD node dist/server.js` (shell form), `/bin/sh` becomes `PID 1` and spawns your app as a child. When Kubernetes or Heroku sends `SIGTERM` to `PID 1`, `/bin/sh` often ignores it—so your server never drains in-flight requests and gets `SIGKILL`ed 30 seconds later! Always use **exec form** (`ENTRYPOINT [\"node\", \"dist/server.js\"]` or `[\"/app/server\"]`) and handle `SIGTERM`:\n\n**TypeScript (Node.js HTTP Server):**\n```ts\nconst shutdown = () =\u003e {\n  server.close(() =\u003e {\n    pool.end().finally(() =\u003e process.exit(0));\n  });\n  setTimeout(() =\u003e process.exit(1), 10_000).unref();\n};\n\nprocess.on('SIGINT', shutdown);\nprocess.on('SIGTERM', shutdown);\n```\n\n**Go (`signal.NotifyContext`):**\n```go\nctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)\ndefer stop()\n\n\u003c-ctx.Done() // Blocks until Kubernetes/Heroku sends SIGTERM\nshutdownCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)\ndefer cancel()\n\n_ = srv.Shutdown(shutdownCtx)\n```",
    "stackTieIn": "Every Go HTTP server you deploy (Heroku/Docker/K8s) needs signal.NotifyContext for zero-downtime SIGTERM draining.",
    "userNotes": "",
    "quizBestScore": 0,
    "quizTotal": 0,
    "updatedAt": "",
    "topics": [
      {
        "id": "t-01-1",
        "sectionId": "sec-01",
        "orderIndex": 1,
        "title": "Git Content-Addressed Storage \u0026 Rebase",
        "summary": "Blobs, trees, commits, 41-byte branch refs, and why rebase writes new commits.",
        "keyDetails": "Changing a parent hash changes the commit's SHA. Rebase creates new commits and shifts the branch ref; old commits stay recoverable via git reflog for ~30 days.",
        "prodFailure": "Botched rebase panic or force-pushing shared branches without knowing git reflog can restore previous tips.",
        "codeSnippet": "git cat-file -p HEAD\ngit reflog --date=iso",
        "codeLang": "bash",
        "status": "not_started",
        "confidence": 3,
        "updatedAt": ""
      },
      {
        "id": "t-01-2",
        "sectionId": "sec-01",
        "orderIndex": 2,
        "title": "Build Systems \u0026 Cache Poisoning",
        "summary": "Input-hashed caching (Go cache, Turborepo, Bazel, Vite) and undeclared inputs.",
        "keyDetails": "Hermetic builds declare all sources, flags, and env vars. Ambient state or network fetches outside the cache key poison outputs.",
        "prodFailure": "CI ships a stale bundle pointing at yesterday's API endpoint because an env var wasn't in the cache key.",
        "status": "not_started",
        "confidence": 2,
        "updatedAt": ""
      },
      {
        "id": "t-01-3",
        "sectionId": "sec-01",
        "orderIndex": 3,
        "title": "Shell Execution, Pipes \u0026 Graceful Shutdown Signals",
        "summary": "fork() + execve(), pipe backpressure, and SIGTERM vs SIGKILL.",
        "keyDetails": "Kubernetes sends SIGTERM before SIGKILL. Catch SIGTERM with signal.NotifyContext and call srv.Shutdown with a timeout.",
        "prodFailure": "Shell-form Dockerfile CMD eats SIGTERM as PID 1 → K8s force-kills after 30s → dropped client writes.",
        "codeSnippet": "ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)\ndefer stop()\n\u003c-ctx.Done()\n_ = srv.Shutdown(shutdownCtx)",
        "codeLang": "go",
        "status": "not_started",
        "confidence": 3,
        "updatedAt": ""
      }
    ]
  },
  {
    "id": "sec-02",
    "courseId": "course-systems-2027",
    "orderIndex": 2,
    "title": "2. Languages, Compilers \u0026 Runtimes",
    "timeRange": "04:39 – 05:45",
    "subtitle": "AST → IR → Machine Code vs JIT, Undefined Behavior, Go Tri-Color GC vs V8 Generational GC",
    "mentalModel": "Source code is only an input specification—runtime behavior comes from IR optimizations, GC pause characteristics, and JIT assumptions.",
    "mentalModelBullets": [
      "Compilers lower Source → AST → Type Check → IR Optimizer → Machine Code (Go/Rust) or Bytecode + JIT (V8/JVM).",
      "In C/C++, Undefined Behavior lets optimizers delete 'impossible' safety checks (like NULL checks after dereferencing).",
      "Go optimizes GC for \u003c1ms pauses (Tri-Color Mark-Sweep); V8 optimizes throughput (Young/Old Gen + TurboFan JIT hidden classes)."
    ],
    "mermaidDiagram": "flowchart LR\n    SRC[\"Source Code\"] --\u003e AST[\"Lexer + Parser\u003cbr/\u003e(AST)\"]\n    AST --\u003e TC[\"Type Checker\"]\n    TC --\u003e IR[\"IR Optimizer\u003cbr/\u003e(Inlining / DCE)\"]\n    IR --\u003e AOT[\"Native Binary\u003cbr/\u003e(Go / Rust / C)\"]\n    IR --\u003e JIT[\"Bytecode + JIT\u003cbr/\u003e(V8 / JVM)\"]",
    "connectionHint": "How this connects: Runtime JIT compilation reappears inside the Linux kernel as eBPF JIT (Section 4).",
    "cliWarmup": "go build -gcflags=\"-m\" ./...   # inspect compiler escape analysis \u0026 inlining",
    "deepDiveMd": "## 1. From Source Text to Execution\n\nWhether you write TypeScript/Node.js, Go, Rust, or C, every language starts with the same front-end pipeline:\n\n1. **Lexer:** Splits raw characters (`function add(a: number)`) into tokens (`FUNCTION`, `IDENT(\"add\")`, `LPAREN`, ...).\n2. **Parser → AST:** Builds an Abstract Syntax Tree representing grammar structure.\n3. **Type Checker:** Verifies types match rules before code generation (TypeScript erases types to JS; Go/C use types for memory layout).\n4. **IR Optimizer:** Lowers the AST into Intermediate Representation (IR) and applies passes like **Function Inlining** (copying tiny function bodies directly into callers) and **Dead Code Elimination** (removing unreachable branches).\n\nFrom here, runtimes split into two families:\n- **Bytecode + JIT (V8 / Node.js / JVM):** Compiles to compact bytecode for instant startup, profiles hot functions at runtime, and compiles hot paths to native machine code on the fly.\n- **Ahead-of-Time (AOT) Native (Go, Rust, C):** Compiles IR directly to CPU machine code (`x86_64` / `arm64`).\n\n---\n\n## 2. Undefined Behavior: Why C Compilers Delete Null Checks\n\nIn TypeScript/JS or Go, dereferencing `null`/`nil` triggers a defined runtime error or `panic`. In C and C++, dereferencing `NULL` is **Undefined Behavior (UB)**—the language specification explicitly grants the compiler permission to assume UB **never occurs** in a valid program.\n\nConsider this seemingly defensive C snippet:\n\n```c\nint read_value(int *ptr) {\n    int x = *ptr;          // Line A: dereferences ptr!\n    if (ptr == NULL) {     // Line B: defensive check added later\n        return -1;\n    }\n    return x + 1;\n}\n```\n\nWhen compiled with `-O2`:\n1. At **Line A**, `*ptr` executes. Because dereferencing `NULL` is UB, the optimizer reasons: *\"For this program to be valid, `ptr` is mathematically proven non-NULL after Line A.\"*\n2. At **Line B**, `if (ptr == NULL)` is therefore *always false*—so the optimizer **legally deletes the entire `if` check** as dead code!\n\n\u003e **Lesson:** In C/C++, never rely on checks *after* a potentially UB operation (like pointer dereference or signed integer overflow) to protect you.\n\n---\n\n## 3. V8 (TypeScript / Node.js): Generational GC \u0026 JIT Deoptimization\n\n### Generational Garbage Collection\nEmpirical observation (**Weak Generational Hypothesis**): *most objects (HTTP request payloads, temporary strings, closures) die almost immediately.*\n- **Young Generation (New Space):** Tiny (a few MB). Cleaned rapidly by the **Scavenger**, which copies the few surviving objects out and resets the space in ~1 ms.\n- **Old Generation:** Long-lived objects promoted from Young Gen. Cleaned less often by **Mark-Sweep-Compact**, which can cause noticeable p99 latency spikes if your Node.js service retains large caches or buffers.\n\n### Hidden Classes (Shapes) \u0026 TurboFan JIT\nJavaScript objects are dynamic dictionaries in theory, which would be far too slow to look up by string hash on every property read (`user.id`). V8 optimizes this by assigning every object an internal **Hidden Class (Shape / Map)** behind the scenes:\n\n```ts\n// Fast (Monomorphic): both objects share the exact same Hidden Class\nconst u1 = { id: 1, role: 'admin' };\nconst u2 = { id: 2, role: 'user' };\n\n// Slow (Polymorphic -\u003e Deopt): properties added in different orders create distinct shapes!\nconst u3: Record\u003cstring, unknown\u003e = {};\nu3.role = 'user';\nu3.id = 3;\n```\n\nWhen shapes stay consistent, TurboFan JIT compiles `user.id` into a single direct memory-offset load (as fast as C/Go!). If shapes diverge dynamically, TurboFan **deoptimizes** back to the slower Ignition bytecode interpreter.\n\n---\n\n## 4. Go Runtime, Escape Analysis \u0026 Tri-Color Garbage Collection\n\n### Why Go Binaries Are ~10–15 MB\nA compiled Go binary has no external VM; it statically bundles:\n- The **Go runtime** (G-M-P goroutine scheduler + Garbage Collector)\n- Used packages from the standard library\n- Reflection type metadata and **DWARF debug/symbol tables** (stripped with `go build -ldflags=\"-s -w\"` for production containers).\n\n### Stack vs. Heap (Escape Analysis)\nAllocating on a goroutine's **stack** is practically free (bumping a stack pointer, cleaned up automatically on return). Allocating on the **heap** creates GC work. During compilation, Go's **escape analysis** (`go build -gcflags=\"-m\"`) checks whether a pointer outlives the function (returned, sent on a channel, or boxed into an interface). Only escaping values go to the heap.\n\n### How Go's Concurrent Tri-Color Mark-and-Sweep Works\nInstead of freezing your API for 50 ms to scan memory, Go's GC runs **concurrently** alongside your goroutines using three conceptual sets:\n- **White:** Candidate objects (anything still White at the end is freed).\n- **Grey:** Visited objects whose outgoing pointers still need to be scanned.\n- **Black:** Visited objects whose children are already Grey/Black (safe to keep).\n\n```text\nRoot Pointers (Stacks/Globals) ──► Grey Queue ──► Scan children ──► Black (Live)\n                                                                     White (Freed)\n```\n\n**The Concurrency Bug \u0026 Write Barrier Fix:**\nWhile GC scans concurrently, your goroutine (the *mutator*) might move a pointer from a Grey object into a Black object and delete the Grey reference. Since GC already finished scanning Black objects, it would miss the moved White object and **free live memory**!\nGo prevents this with a tiny compiler-injected **Write Barrier** during GC marking: whenever a pointer is updated, the barrier shades the target **Grey** so it can never be lost—keeping Go's Stop-the-World pauses **under 1 millisecond**.",
    "stackTieIn": "Directly answers senior Go vs Node.js runtime interview questions: GC pause behavior, escape analysis, and V8 deoptimization.",
    "userNotes": "",
    "quizBestScore": 0,
    "quizTotal": 0,
    "updatedAt": "",
    "topics": [
      {
        "id": "t-02-1",
        "sectionId": "sec-02",
        "orderIndex": 1,
        "title": "Compiler Pipeline \u0026 Undefined Behavior (UB)",
        "summary": "AST, IR optimization passes (inlining, DCE), and UB-driven check elimination.",
        "keyDetails": "Dereferencing ptr in C proves ptr != NULL under UB rules, letting -O2 legally strip subsequent NULL checks.",
        "prodFailure": "Security bounds checks silently vanish under release optimization in native C/C++ dependencies.",
        "status": "not_started",
        "confidence": 2,
        "updatedAt": ""
      },
      {
        "id": "t-02-2",
        "sectionId": "sec-02",
        "orderIndex": 2,
        "title": "Go Binary Anatomy \u0026 Tri-Color GC",
        "summary": "Static runtime bundling and \u003c1ms Concurrent Tri-Color Mark-and-Sweep.",
        "keyDetails": "Go uses escape analysis to keep short-lived values on the stack; heap-escaping allocations trigger concurrent GC cycles with write barriers.",
        "prodFailure": "High heap allocation rates in hot handlers burn 30%+ CPU in GC pacing and inflate p99.",
        "codeSnippet": "go build -ldflags=\"-s -w\" -o app .\ngo build -gcflags=\"-m\" ./...",
        "codeLang": "bash",
        "status": "not_started",
        "confidence": 2,
        "updatedAt": ""
      },
      {
        "id": "t-02-3",
        "sectionId": "sec-02",
        "orderIndex": 3,
        "title": "V8 Generational GC \u0026 JIT Deoptimization",
        "summary": "Young/Old Gen collection, TurboFan speculative compilation, and consistent object shapes.",
        "keyDetails": "V8 tracks hidden classes (Maps). Mutating object shapes dynamically causes polymorphic deopts back to the Ignition interpreter.",
        "prodFailure": "Hot-path object shape mutations or Old Gen pressure trigger 100ms+ Mark-Sweep-Compact freezes in Node.js APIs.",
        "status": "not_started",
        "confidence": 2,
        "updatedAt": ""
      }
    ]
  },
  {
    "id": "sec-03",
    "courseId": "course-systems-2027",
    "orderIndex": 3,
    "title": "3. The CPU \u0026 Memory Hierarchy",
    "timeRange": "05:46 – 07:10",
    "subtitle": "Pipelining, branch prediction, 64-byte cache lines, SIMD, and IEEE-754 money traps",
    "mentalModel": "Arithmetic on a CPU core takes \u003c1ns, whereas fetching from DRAM takes ~100ns—data locality and predictability decide real speed.",
    "mentalModelBullets": [
      "CPUs always fetch 64-byte cache lines (not 1 byte); contiguous slices hit L1 (~1ns), while pointer chasing stalls on DRAM (~100ns).",
      "Branch prediction executes guessed if-branches ahead of time; misprediction flushes the pipeline.",
      "Never store money in float64 (0.1 + 0.2 != 0.3); always use integer minor units (paise/cents)."
    ],
    "mermaidDiagram": "flowchart LR\n    L1[\"L1/L2 Cache (SRAM)\u003cbr/\u003e~1–15 ns\"] --\u003e|\"100x slower\"| DRAM[\"Main Memory (DRAM)\u003cbr/\u003e~80–100 ns\"]\n    DRAM --\u003e|\"1,000x slower\"| NVME[\"NVMe SSD (Flash)\u003cbr/\u003e~50–150 us\"]\n    GPU[\"GPU HBM\u003cbr/\u003e3+ TB/s bandwidth\"]",
    "connectionHint": "How this connects: 64-byte cache lines + SIMD power ClickHouse/DuckDB (Sec 9); branch speculation reappears in Speculative Decoding (Sec 13).",
    "cliWarmup": "go test -bench=. -benchmem ./...   # compare []Item vs []*Item slice iteration allocations \u0026 ns/op",
    "deepDiveMd": "## 1. The Memory Wall (Human-Scale Intuition)\n\nCPU arithmetic takes roughly **0.3 nanoseconds**. Waiting on memory or storage is orders of magnitude slower. To feel the scale, imagine **1 CPU cycle = 1 second**:\n\n| Tier | Technology | Real Latency | Human-Scale Equivalent |\n| :--- | :--- | :--- | :--- |\n| **L1 Cache** | SRAM (on core) | ~1 ns | ~3 seconds |\n| **L2 / L3 Cache** | SRAM (on die) | ~4 – 15 ns | ~12 – 45 seconds |\n| **Main Memory (RAM)** | DRAM | ~80 – 100 ns | **~4.5 minutes** |\n| **NVMe SSD** | Flash NAND | ~50 – 150 µs | **~2 to 5 days** |\n| **Cross-AZ Network** | Fiber + TCP | ~1 – 2 ms | **~1 to 2 months** |\n\nNotice the gap: **RAM is ~100× slower than L1 cache, and NVMe SSD is ~1,000× slower than RAM.** Modern backend performance is mostly about avoiding unnecessary trips down this ladder.\n\n---\n\n## 2. 64-Byte Cache Lines \u0026 Spatial Locality (TypeScript → Go)\n\nCPUs **never** read 1 byte from DRAM. Whenever your code reads a single `int64` / `number` (8 bytes) that isn't in cache, the memory controller fetches an entire **64-byte Cache Line** into L1/L2/L3.\n\n### Contiguous Arrays vs. Pointer Chasing\nIn **TypeScript / JavaScript**, an array of objects `Order[]` actually stores an array of **heap pointers** to separate objects scattered across V8's heap, whereas a `Float64Array` packs numbers contiguously:\n\n```ts\n// Slow (pointer chasing): V8 allocates 1M separate objects on the heap\nconst orders: { amount: number }[] = Array.from({ length: 1_000_000 }, (_, i) =\u003e ({ amount: i }));\n\n// Fast (spatial locality): packed contiguously in one TypedArray buffer (8 numbers per 64B cache line)\nconst amounts = new Float64Array(1_000_000);\n```\n\nIn **Go**, you have direct control over value layout vs pointer layout:\n\n```go\n// Fast: contiguous in memory (multiple structs packed per 64-byte cache line!)\nitems := make([]Order, 1_000_000)\nfor i := range items {\n    total += items[i].AmountPaise\n}\n\n// Slow: slice of pointers scattered across the heap\nptrs := make([]*Order, 1_000_000)\nfor i := range ptrs {\n    total += ptrs[i].AmountPaise // Each deref risks an ~100ns DRAM stall!\n}\n```\n\nIn contiguous slices, reading element `0` automatically pulls elements `1..7` into L1 cache *for free* (spatial locality), and the CPU's **hardware prefetcher** loads upcoming cache lines ahead of time.\n\n\u003e **Why ClickHouse \u0026 DuckDB Are 10–100× Faster on Analytics:** Row-oriented databases (like Postgres) store all columns of a row together, wasting cache-line space on unused columns during `SUM(price)`. Columnar databases pack all `price` values contiguously so every 64-byte cache line is 100% useful data!\n\n---\n\n## 3. Pipelining, Branch Prediction \u0026 Speculative Execution\n\nA single instruction goes through multiple stages: **Fetch → Decode → Execute → Memory → Writeback**. Rather than waiting for Instruction 1 to finish all 5 stages before starting Instruction 2, CPUs **pipeline** them like an assembly line—overlapping 15–20+ instructions at once and executing independent ones **out of order**.\n\n### The Branch Prediction Problem\nWhen the CPU hits an `if (x \u003e 100)` branch, it doesn't yet know the comparison result—waiting would stall the entire 15-stage pipeline! Instead, the **Branch Predictor** guesses the likely path based on recent history and executes it **speculatively**.\n- **If right:** Zero wasted cycles.\n- **If wrong:** The CPU discards all speculative work (**pipeline flush**), costing ~15–20 cycles.\n\nThis exact hardware idea—*\"have a fast guesser speculate ahead, verify in parallel, and discard misses\"*—reappears in 2027 AI serving as **Speculative Decoding** (Section 13).\n\n---\n\n## 4. SIMD Vectorization \u0026 IEEE-754 Floating-Point Traps\n\n### SIMD (Single Instruction, Multiple Data)\nNormal scalar instructions add 1 pair of numbers per instruction (`a + b`). Vector registers like **AVX-512** (x86) or **NEON** (ARM) pack **4 to 16 numbers** into one wide register and apply one instruction to all of them in a single clock cycle—powering ML inference and columnar DB scans.\n\n### Why `0.1 + 0.2 !== 0.3` (And Never Use Floats for Money)\nIEEE-754 `float64` (and JS `number`) represents numbers in **base-2 scientific notation** (`sign × mantissa × 2^exponent`). Just as `1/3` cannot be written finitely in base-10 (`0.3333...`), **`1/10` (`0.1`) cannot be written finitely in base-2** (`0.0001100110011...₂`).\n\nBecause binary floats round to 53 mantissa bits:\n- In TypeScript \u0026 Go: `0.1 + 0.2 === 0.30000000000000004`.\n- Floating-point addition is **not even associative**: `(a + b) + c` can differ from `a + (b + c)`!\n\n**Production Rule:** Never store currency, ledger balances, or percentages requiring exact equality in `number` / `float64`. Always store integer minor units (`number` / `int64` **paise** or **cents**) or arbitrary-precision decimal types (`NUMERIC(18,4)` in Postgres).",
    "stackTieIn": "Always use int64 paise/cents in Postgres/Go payment ledgers, and prefer contiguous struct slices over pointer slices.",
    "userNotes": "",
    "quizBestScore": 0,
    "quizTotal": 0,
    "updatedAt": "",
    "topics": [
      {
        "id": "t-03-1",
        "sectionId": "sec-03",
        "orderIndex": 1,
        "title": "Pipelining, Out-of-Order \u0026 Branch Prediction",
        "summary": "Speculative execution across branches and costly pipeline flushes on misprediction.",
        "keyDetails": "CPUs guess branch outcomes to keep execution units full. Mispredictions discard ~15–20 pipeline stages of work.",
        "prodFailure": "Random unpredictable branches inside tight hot loops cut throughput multiple-fold.",
        "status": "not_started",
        "confidence": 2,
        "updatedAt": ""
      },
      {
        "id": "t-03-2",
        "sectionId": "sec-03",
        "orderIndex": 2,
        "title": "64-Byte Cache Lines, Spatial Locality \u0026 SIMD",
        "summary": "Why arrays crush linked lists and how vector instructions power analytics \u0026 ML.",
        "keyDetails": "Sequential memory accesses trigger hardware prefetchers into L1. SIMD applies one instruction across 4–16 packed values.",
        "prodFailure": "Pointer-heavy object graphs stall CPU cores waiting on DRAM at \u003c10% efficiency.",
        "status": "not_started",
        "confidence": 2,
        "updatedAt": ""
      },
      {
        "id": "t-03-3",
        "sectionId": "sec-03",
        "orderIndex": 3,
        "title": "IEEE-754 Floating Point \u0026 Money Precision",
        "summary": "Why 0.1 + 0.2 != 0.3 and non-associative float rounding breaks ledgers.",
        "keyDetails": "Store financial amounts as int64 minor units (paise/cents) or fixed-point decimals, never binary float64.",
        "prodFailure": "Rounding drift causes debit/credit ledger mismatches by ₹0.01 at scale.",
        "status": "not_started",
        "confidence": 4,
        "updatedAt": ""
      }
    ]
  },
  {
    "id": "sec-04",
    "courseId": "course-systems-2027",
    "orderIndex": 4,
    "title": "4. The Operating System — Linux Internals",
    "timeRange": "07:11 – 09:07",
    "subtitle": "Virtual memory, OOM Killer (137), Page Cache + fsync, FD leaks, io_uring \u0026 eBPF",
    "mentalModel": "Every file write, socket read, and byte of RAM flows through kernel syscalls, page tables, and the RAM Page Cache.",
    "mentalModelBullets": [
      "write(fd, data) only lands in the kernel's RAM Page Cache—databases call fsync() so power loss doesn't lose committed data.",
      "Containers hitting memory limits get killed by the Linux OOM Killer (SIGKILL, exit code 137).",
      "Sockets share File Descriptor limits (EMFILE); deleted open logs hold disk space until closed (lsof +L1)."
    ],
    "mermaidDiagram": "flowchart LR\n    APP[\"App write()\"] --\u003e|\"Copies to RAM\"| PC[\"Kernel Page Cache\u003cbr/\u003e(Volatile RAM)\"]\n    PC --\u003e|\"fsync()\"| DISK[\"NVMe Physical Disk\u003cbr/\u003e(Durable)\"]\n    EBPF[\"eBPF Bytecode\"] --\u003e|\"Kernel Verifier\"| JIT[\"In-Kernel JIT\u003cbr/\u003e(Native Machine Code)\"]",
    "connectionHint": "How this connects: Virtual memory pages → vLLM KV cache; Compiler JIT → eBPF; Page Cache + fsync → Postgres WAL.",
    "cliWarmup": "ulimit -n ; ss -tunap | head -n 10   # inspect FD limits and open sockets",
    "deepDiveMd": "## 1. Syscalls, Virtual Memory \u0026 The Linux OOM Killer\n\nYour application runs in **User Space**—an unprivileged CPU ring where it cannot touch disk sectors, network cards, or another process's RAM directly. Whenever your Node.js or Go code reads a file, opens a TCP socket, or allocates memory from the OS, it must execute a **System Call (`syscall`)**: the CPU traps into **Kernel Space**, saves user registers, validates permissions, performs the hardware/driver work, and switches back.\n\n### Virtual Memory: Every Process's Private Illusion\nIf two programs both ran directly against physical RAM addresses, Process A could accidentally overwrite Process B's memory, and allocating contiguous 2 GB buffers would quickly fragment physical RAM.\n\nLinux solves this with **Virtual Memory**:\n- Every process gets its own private virtual address space (`0x0000...` to `0x7FFF...`).\n- The CPU's **MMU (Memory Management Unit)** + kernel **Page Table** translate 4 KB virtual pages into scattered physical RAM frames on every memory access (cached in a tiny hardware **TLB**).\n- **Demand Paging:** Calling `malloc()` or `mmap()` only reserves virtual address range—no physical RAM is consumed until your code actually touches a page, triggering a **Page Fault**:\n  - **Minor Page Fault:** The page is already in RAM (e.g., shared libc or zero-filled page); kernel just wires the Page Table entry. Fast (~microseconds).\n  - **Major Page Fault:** The page must be read from disk/swap; stalls the thread (~milliseconds).\n\n### The Linux OOM Killer (Exit Code 137)\nWhen a Linux host—or a Kubernetes/Docker container hitting its `cgroup` memory limit—runs out of physical RAM, the kernel invokes the **OOM Killer**. It scores every running process by memory consumption (`oom_score`), picks the biggest offender, and sends **`SIGKILL` (signal 9)** immediately.\n\n\u003e **Why Exit Code 137 Matters:** In POSIX shells, killing a process by signal $N$ sets exit code $128 + N$. Since `SIGKILL = 9`, `128 + 9 = 137`. If your container restarts with `Exit Code 137` and zero shutdown logs, your app didn't crash from an unhandled exception—the kernel killed it for exceeding RAM!\n\n---\n\n## 2. Page Cache \u0026 `fsync()`: The Crucial Database Truth\n\nHere is one of the most dangerous misconceptions in backend engineering: **calling `write(fd, data)` and receiving `OK` does NOT mean your data is on disk.**\n\nBecause NVMe/SSD writes are ~1,000× slower than RAM, Linux intercepts every buffered file write and copies it into an in-memory **Kernel Page Cache** (marking those pages *dirty*), returning success to your app in microseconds. A background kernel thread (`pdflush` / writeback) flushes dirty pages to physical storage lazily—sometimes 5 to 30 seconds later!\n\n```text\nApp write(fd, data) ──► Kernel Page Cache (RAM, Volatile!) ──► returns OK immediately\n                                  │\n                                  ▼ (only when fsync(fd) is called)\n                        NVMe SSD Controller ──► Durable Flash NAND\n```\n\nIf power fails (or the host kernel panics) between `write()` and disk flush, **all \"committed\" writes sitting in the Page Cache vanish**.\n\n### How Databases Guarantee Durability (TypeScript → Go)\nTransactional databases (like PostgreSQL's WAL) call **`fsync()`** (or `fdatasync()`) before telling the client *\"Transaction Committed.\"* `fsync()` blocks the calling thread until the storage controller confirms dirty pages are durably written to physical media.\n\n**TypeScript (Node.js):**\n```ts\nimport { open } from 'node:fs/promises';\n\nconst fh = await open('wal.log', 'a');\nawait fh.writeFile(Buffer.from('TX_COMMIT_901\\n'));\nawait fh.sync(); // Calls fsync(2) — blocks until durable on disk!\nawait fh.close();\n```\n\n**Go:**\n```go\nf, _ := os.OpenFile(\"wal.log\", os.O_APPEND|os.O_CREATE|os.O_WRONLY, 0o644)\n_, _ = f.WriteString(\"TX_COMMIT_901\\n\")\n_ = f.Sync() // Calls fsync(2) before returning ACK to client\n_ = f.Close()\n```\n\n---\n\n## 3. Classic Production Linux Debugging (`EMFILE` \u0026 Phantom Disk Space)\n\nTwo Linux operational failures show up constantly in production backend incidents:\n\n### Failure 1: `EMFILE: Too Many Open Files`\nIn Unix, *\"everything is a file.\"* Every open file, TCP socket, pipe, and `epoll` handle consumes a **File Descriptor (FD)** from a per-process kernel table capped by `ulimit -n` (often `1024` by default on older setups, or `65536` in containers).\n\nIn **Go**, forgetting `defer resp.Body.Close()` after `http.Get()` leaks the underlying TCP socket FD forever! Under load, your server exhausts `ulimit -n` and starts failing *every* new DB connection, file open, and incoming HTTP accept with `too many open files`.\n\n### Failure 2: Disk 100% Full (`df`), Yet `du` Shows Free Space\nSuppose a service writes a 40 GB log file `/var/log/app.log`, and an operator runs `rm /var/log/app.log` while the service is still running.\n- `du` walks directory entries, sees `/var/log/app.log` is gone, and reports 40 GB free.\n- `df` asks the filesystem superblock, which reports **0 bytes free**!\n- **Why?** `rm` (`unlink`) only removes the filename pointer. As long as the running process holds an open FD to that inode, Linux keeps all 40 GB of disk blocks allocated.\n\n```bash\nulimit -n        # Check max open FDs allowed for this process\nlsof +L1         # Find deleted (unlinked) files still held open by a PID\nss -tunap        # Inspect live TCP sockets \u0026 owning processes\n```\n\n---\n\n## 4. Modern Linux Primitives: `io_uring` \u0026 eBPF\n\n### `io_uring`: Eliminating Syscall Overhead\nAfter Spectre/Meltdown CPU mitigations, trapping from User Space to Kernel Space on every `read()`/`write()` syscall became measurably expensive at millions of IOPS. **`io_uring`** creates two lock-free ring buffers shared directly between User Space and Kernel Space:\n1. Your app writes 100 I/O requests into the **Submission Queue (SQ)**.\n2. The kernel processes them asynchronously and places results into the **Completion Queue (CQ)**.\n3. Hundreds of I/O operations execute with **one (or zero) syscalls**.\n\n### eBPF: In-Kernel JIT Observability \u0026 Networking\nTraditionally, adding custom packet filtering or syscall tracing inside the Linux kernel required writing a C kernel module—where one null-pointer bug crashes the entire server!\n\n**eBPF** transplants compiler JIT safety into the kernel:\n1. You compile a small restricted program into **eBPF bytecode**.\n2. Before loading it, the kernel runs a strict **Static Verifier** that proves the program has **no infinite loops** (bounded execution) and **no out-of-bounds memory reads**.\n3. Once verified, the kernel **JIT-compiles** the bytecode into native machine code running at full speed inside kernel space—powering Cilium (K8s networking), Falco (security), and zero-instrumentation latency profiling.",
    "stackTieIn": "Explains K8s exit 137 OOMKills, Go resp.Body.Close() EMFILE leaks, and why disabling fsync corrupts Postgres.",
    "userNotes": "",
    "quizBestScore": 0,
    "quizTotal": 0,
    "updatedAt": "",
    "topics": [
      {
        "id": "t-04-1",
        "sectionId": "sec-04",
        "orderIndex": 1,
        "title": "Syscalls, Virtual Memory \u0026 Linux OOM Killer",
        "summary": "User/kernel traps, MMU page tables, minor/major faults, and exit code 137.",
        "keyDetails": "MMU maps virtual pages to physical frames. Exceeding container cgroup RAM triggers SIGKILL (exit 137) on the highest-scoring process.",
        "prodFailure": "Unbounded request buffers trigger silent exit-137 pod restarts without app shutdown logs.",
        "status": "not_started",
        "confidence": 2,
        "updatedAt": ""
      },
      {
        "id": "t-04-2",
        "sectionId": "sec-04",
        "orderIndex": 2,
        "title": "Page Cache \u0026 fsync Durability",
        "summary": "Why write() only hits RAM and how fsync() guarantees crash-safe commits.",
        "keyDetails": "Kernel buffers writes in dirty page cache pages. Databases fsync WAL files before acknowledging transactions.",
        "prodFailure": "Skipping fsync loses acknowledged transactions during sudden host power loss.",
        "status": "not_started",
        "confidence": 2,
        "updatedAt": ""
      },
      {
        "id": "t-04-3",
        "sectionId": "sec-04",
        "orderIndex": 3,
        "title": "Prod Linux Debugging (EMFILE \u0026 lsof +L1)",
        "summary": "File descriptor exhaustion and phantom disk usage from deleted open files.",
        "keyDetails": "Unlinking a file removes its name, not its disk blocks, while any process still holds an open FD.",
        "prodFailure": "Unclosed HTTP resp.Body leaks hit ulimit -n; deleting a huge log fails to free disk until restart.",
        "codeSnippet": "ulimit -n\nlsof +L1",
        "codeLang": "bash",
        "status": "not_started",
        "confidence": 2,
        "updatedAt": ""
      },
      {
        "id": "t-04-4",
        "sectionId": "sec-04",
        "orderIndex": 4,
        "title": "io_uring \u0026 eBPF (In-Kernel JIT)",
        "summary": "Zero-syscall ring buffers and verified in-kernel observability/networking.",
        "keyDetails": "eBPF runs a static safety Verifier then JIT-compiles bytecode into native kernel instructions.",
        "prodFailure": "High-IOPS workloads bottleneck on syscall overhead without batching or io_uring.",
        "status": "not_started",
        "confidence": 1,
        "updatedAt": ""
      }
    ]
  },
  {
    "id": "sec-05",
    "courseId": "course-systems-2027",
    "orderIndex": 5,
    "title": "5. Concurrency — Hardware to Go \u0026 Node.js",
    "timeRange": "09:08 – 10:26",
    "subtitle": "Futex mutexes, CAS atomics, memory ordering, false sharing, Go G-M-P vs Node async/await",
    "mentalModel": "Concurrency fails at CPU cache-coherency and memory-reordering boundaries—synchronization is about both correctness and cache-line isolation.",
    "mentalModelBullets": [
      "Compare-and-Swap (LOCK CMPXCHG) is the atomic CPU building block behind lock-free code and mutexes (futex).",
      "False Sharing: two threads updating separate variables inside the SAME 64-byte cache line thrash L1 caches across cores.",
      "Go's M:N (G-M-P) scheduler multiplexes 100k+ 2KB goroutines onto OS threads via the netpoller; Node runs JS on 1 thread."
    ],
    "mermaidDiagram": "flowchart LR\n    G[\"Goroutines (2KB stack)\u003cbr/\u003eG1..G100k\"] --\u003e|\"Scheduled onto\"| P[\"Logical Procs (P)\u003cbr/\u003eLocal Run Queues\"]\n    P --\u003e|\"Bound to\"| M[\"OS Threads (M)\u003cbr/\u003eGOMAXPROCS\"]\n    G --\u003e|\"Blocked on Net I/O\"| NP[\"Netpoller (epoll/kqueue)\"]",
    "connectionHint": "How this connects: False sharing builds directly on 64-byte CPU cache lines (Sec 3) and explains single-threaded Node limits (Sec 6).",
    "cliWarmup": "go test -race -count=1 ./...   # detect data races dynamically at runtime",
    "deepDiveMd": "## 1. OS Threads, Futex Mutexes \u0026 Compare-and-Swap (CAS)\n\nEvery OS thread is expensive: Linux reserves **1 MB to 8 MB** of virtual stack space per thread, and switching between threads requires trapping into the kernel scheduler to save/restore CPU registers and flush TLB/cache warmth.\n\n### How a Mutex Actually Works (`futex`)\nIf Thread B tries to acquire a mutex held by Thread A, spinning in a `while (locked)` loop burns 100% of a CPU core doing nothing. Modern mutexes use Linux's **`futex` (Fast Userspace Mutex)**:\n- **Uncontended fast path:** Thread A acquires the lock with a single atomic CPU instruction in User Space—**zero syscalls**.\n- **Contended slow path:** Thread B sees the lock is taken and calls `futex(WAIT)`, putting itself to sleep in the kernel so other threads can use the CPU until Thread A calls `futex(WAKE)`.\n\n### Compare-and-Swap (CAS): The Hardware Root of Synchronization\nBoth mutexes and lock-free algorithms are built on one indivisible CPU instruction (`LOCK CMPXCHG` on x86):\n\n\u003e *\"Look at memory address `addr`. **If and only if** `*addr == expected`, atomically write `new` and return `true`. Otherwise, do nothing and return `false`.\"*\n\n**TypeScript (Cross-Worker SharedArrayBuffer Atomics):**\n```ts\nconst view = new Int32Array(sharedBuffer);\n\nfunction safeIncrement(index: number) {\n  while (true) {\n    const old = Atomics.load(view, index);\n    if (Atomics.compareExchange(view, index, old, old + 1) === old) {\n      return; // Swapped atomically without a mutex!\n    }\n  }\n}\n```\n\n**Go (`sync/atomic` CAS Loop):**\n```go\nfunc safeIncrement(counter *int64) {\n\tfor {\n\t\told := atomic.LoadInt64(counter)\n\t\tif atomic.CompareAndSwapInt64(counter, old, old+1) {\n\t\t\treturn // Succeeded atomically; otherwise retry with fresh value\n\t\t}\n\t}\n}\n```\n\n---\n\n## 2. Memory Ordering \u0026 Cache-Line False Sharing\n\n### Why CPUs Reorder Your Code\nBoth compilers and CPU cores reorder independent memory reads and writes to hide DRAM latency. Without explicit synchronization (mutexes, channels, or atomic memory barriers), Core 2 can observe `ready = true` *before* it observes the `data = 42` write that appeared earlier in your source file! Always establish a **happens-before** edge via channels, mutexes, or `sync/atomic`.\n\n### False Sharing: When Multi-Threading Makes Code Slower\nRemember from Section 3 that CPUs maintain cache coherency in **64-byte Cache Lines**—not individual variables. Suppose two goroutines/threads run on Core 1 and Core 2, updating two completely independent counters sitting side-by-side in memory:\n\n```go\n// BUG: CounterA (8 bytes) + CounterB (8 bytes) sit in the SAME 64-byte cache line!\ntype Metrics struct {\n    CounterA int64 // Updated rapidly by Core 1\n    CounterB int64 // Updated rapidly by Core 2\n}\n```\n\nEven though Core 1 never touches `CounterB` and Core 2 never touches `CounterA`:\n1. Core 1 writes `CounterA` → invalidates the entire 64-byte cache line on Core 2!\n2. Core 2 writes `CounterB` → stalls on a cache miss, pulls the line from Core 1, and invalidates Core 1!\n3. The two cores ping-pong cache-line ownership continuously, making 2-core execution **slower than 1-core execution**!\n\n**The Fix:** Pad hot per-core fields to 64 bytes (`_ [56]byte`) so each counter owns its own cache line.\n\n---\n\n## 3. Node.js `async/await` vs. Go G-M-P Scheduler\n\nTypeScript/Node.js and Go solve high-concurrency I/O in fundamentally different ways:\n\n### TypeScript / Node.js: Single-Threaded Event Loop + `libuv`\n- **All JavaScript/TypeScript code executes on ONE thread.**\n- `async/await` does **not** spawn threads—it is syntactic sugar over `Promise` state machines.\n- When you call `await db.query(...)` or `await fetch(...)`, Node hands the socket/disk operation to **OS non-blocking I/O (`epoll`/`kqueue`)** or `libuv`'s small C thread pool, immediately freeing the JS thread to serve other requests. When the I/O finishes, your `await` continuation is queued back onto the Event Loop.\n- **Strength:** Zero data races on normal JS variables.\n- **Weakness:** One synchronous CPU loop blocks *every* user on the server.\n\n### Go: M:N Scheduler (`G-M-P`) + Netpoller\nGo multiplexes **hundreds of thousands of Goroutines (`G`)**, starting at just **2 KB of stack** (growing/shrinking dynamically), onto a small pool of **OS Threads (`M`)** via **Logical Processors (`P`, sized to `GOMAXPROCS`)**:\n\n```text\nGoroutines (G: 2KB stack) ──► Local Run Queue (P) ──► OS Thread (M)\n                                    │\n                       (Network I/O? Park in Netpoller;\n                        M immediately runs next G!)\n```\n\n- When a goroutine waits on an HTTP response or Postgres socket, Go's **netpoller** (`epoll`/`kqueue`) parks that `G` in memory and immediately schedules another `G` on the same OS thread `M`—giving you simple synchronous-looking code with full multi-core CPU parallelism.\n- **Rule of Thumb:** Always bound goroutines with worker pools or semaphores, and always run `go test -race ./...` in CI to catch shared-memory races.",
    "stackTieIn": "Core to StageDrop (100 concurrent goroutines, zero double-bookings) and Go vs Node.js concurrency interviews.",
    "userNotes": "",
    "quizBestScore": 0,
    "quizTotal": 0,
    "updatedAt": "",
    "topics": [
      {
        "id": "t-05-1",
        "sectionId": "sec-05",
        "orderIndex": 1,
        "title": "Threads, Futex Mutexes \u0026 Compare-and-Swap (CAS)",
        "summary": "Thread stack cost, futex sleeping, and atomic LOCK CMPXCHG loops.",
        "keyDetails": "CAS updates *addr from old to new only if *addr == old, enabling lock-free retries.",
        "prodFailure": "Unsynchronized read-modify-write drops increments under concurrent traffic.",
        "codeSnippet": "for {\n\told := atomic.LoadInt64(c)\n\tif atomic.CompareAndSwapInt64(c, old, old+1) { return }\n}",
        "codeLang": "go",
        "status": "not_started",
        "confidence": 3,
        "updatedAt": ""
      },
      {
        "id": "t-05-2",
        "sectionId": "sec-05",
        "orderIndex": 2,
        "title": "Memory Ordering \u0026 Cache-Line False Sharing",
        "summary": "Why adjacent struct fields cripple multi-core scaling.",
        "keyDetails": "Without memory barriers/mutexes, cores observe updates out of order. Separate hot counters by 64 bytes.",
        "prodFailure": "Per-worker slice counters become slower with 8 cores than with 1 core due to cache-line ping-pong.",
        "status": "not_started",
        "confidence": 1,
        "updatedAt": ""
      },
      {
        "id": "t-05-3",
        "sectionId": "sec-05",
        "orderIndex": 3,
        "title": "Go G-M-P Scheduler vs. Node.js async/await",
        "summary": "M:N goroutine work-stealing + netpoller vs single-threaded libuv event loop.",
        "keyDetails": "Go parks I/O-blocked goroutines in the netpoller while OS threads keep running other goroutines.",
        "prodFailure": "Unbounded goroutines leak memory; CPU work on Node's event loop stalls every request.",
        "status": "not_started",
        "confidence": 3,
        "updatedAt": ""
      }
    ]
  },
  {
    "id": "sec-06",
    "courseId": "course-systems-2027",
    "orderIndex": 6,
    "title": "6. Desktop UI Thread \u0026 Node.js Event Loop",
    "timeRange": "10:27 – 12:33",
    "subtitle": "Compositor frame budgets (16.6ms) and why blocking a single-threaded event loop freezes every user",
    "mentalModel": "Desktop UIs and Node.js servers share the exact same single-threaded event-loop architecture—never block it with sync I/O or heavy CPU work.",
    "mentalModelBullets": [
      "Desktop compositors budget 16.6ms per frame (60 FPS); sync disk reads on the UI thread freeze the window.",
      "Node.js runs JS for ALL concurrent HTTP clients on ONE event loop thread.",
      "Offload sync/CPU work (giant JSON.parse, bcrypt, PDF/images) to Worker Threads, queues, or Go workers."
    ],
    "mermaidDiagram": "flowchart LR\n    REQ[\"1,000 Concurrent Clients\"] --\u003e EL[\"Single Node.js\u003cbr/\u003eEvent Loop Thread\"]\n    EL --\u003e|\"Sync fs.readFileSync / CPU\"| FREEZE[\"ALL Clients Frozen!\"]\n    EL --\u003e|\"Offload to\"| WT[\"Worker Threads /\u003cbr/\u003eQueue / Go Worker\"]",
    "connectionHint": "How this connects: Desktop UI Main Thread freezes are the exact twin of Node.js Event Loop starvation.",
    "cliWarmup": "node --prof server.js   # or measure event-loop lag with perf_hooks.monitorEventLoopDelay()",
    "deepDiveMd": "## 1. Desktop Window Compositors \u0026 Frame Budgets\n\nEvery modern desktop OS—macOS `WindowServer`, Linux `Wayland`, Windows `DWM`—separates applications from the physical display using a **Window Compositor**:\n- Each application renders its window contents into an off-screen GPU buffer (**surface**).\n- The Compositor combines all visible surfaces (applying shadows, transparency, and animations), sends the final image to the monitor, and routes mouse/keyboard events back to whichever window has focus.\n\n### The 16.6 ms Law\nTo deliver smooth **60 FPS** scrolling and typing, the application's **Main UI Thread** must handle input, update state, and finish painting within:\n\n$$\\frac{1000\\text{ ms}}{60\\text{ frames}} = \\mathbf{16.6\\text{ ms}}\\quad \\left(\\text{or } \\mathbf{8.3\\text{ ms}}\\text{ at 120 FPS}\\right)$$\n\nBecause one Main Thread handles **both** input events and frame rendering, reading a 50 MB JSON file synchronously on that thread blocks the loop for 400 ms—the OS marks the window **\"App Not Responding.\"**\n\n---\n\n## 2. Never Block the Node.js Event Loop\n\nA Node.js backend server is the exact server-side twin of a Desktop UI Main Thread: **one single Event Loop thread** executes TypeScript/JavaScript for *all* concurrently connected HTTP clients.\n\nConsider what happens when User A hits an endpoint that calls a synchronous function:\n\n```ts\n// BAD: Blocks the single Event Loop thread for ALL 1,000 connected users!\napp.get('/export', (req, res) =\u003e {\n  const raw = fs.readFileSync('/data/large-report.json', 'utf8'); // 180ms stall\n  const parsed = JSON.parse(raw);                                  // 350ms CPU stall\n  const hash = bcrypt.hashSync(req.query.token as string, 12);     // 250ms CPU stall\n  res.json({ count: parsed.length, hash });\n});\n```\n\nWhile User A's 780 ms of synchronous work runs:\n- User B's `/health` check freezes.\n- User C's lightweight `/login` freezes.\n- Load balancers see timeouts and trigger **504 Gateway Timeout** cascades!\n\n### How to Keep Node.js Non-Blocking (TypeScript → Go)\n1. **Never use `*Sync` APIs** (`readFileSync`, `bcrypt.hashSync`, `zlib.gzipSync`) inside request handlers.\n2. **Watch hidden CPU bombs:** Massive `JSON.parse()` payloads, complex `RegExp` backtracking (**ReDoS**), and synchronous PDF/image generation all run on the JS thread.\n3. **Offload heavy compute:**\n   - Inside Node.js: move CPU-heavy tasks to **`worker_threads`** or a background queue (BullMQ / Kafka).\n   - Across services: delegate CPU-heavy or high-fanout concurrency workloads to a **Go worker service**, where the G-M-P scheduler isolates slow tasks across OS cores without blocking other requests:\n\n```ts\n// GOOD (TypeScript): Async I/O + Worker Thread offload for heavy CPU work\nimport { Worker } from 'node:worker_threads';\n\nfunction runCpuTask(payload: unknown): Promise\u003cunknown\u003e {\n  return new Promise((resolve, reject) =\u003e {\n    const worker = new Worker('./dist/heavy-worker.js', { workerData: payload });\n    worker.once('message', resolve);\n    worker.once('error', reject);\n  });\n}\n```",
    "stackTieIn": "Essential for your TypeScript / Node.js resume track—explain exactly how you keep Node non-blocking under heavy RAG/JSON payloads.",
    "userNotes": "",
    "quizBestScore": 0,
    "quizTotal": 0,
    "updatedAt": "",
    "topics": [
      {
        "id": "t-06-1",
        "sectionId": "sec-06",
        "orderIndex": 1,
        "title": "Window Compositors \u0026 16.6ms Frame Budgets",
        "summary": "GPU surface compositing and why sync work triggers App Not Responding.",
        "keyDetails": "The compositor merges window buffers each vsync (16.6ms at 60Hz, 8.3ms at 120Hz).",
        "prodFailure": "Main-thread file reads or synchronous layout loops cause dropped frames and OS freeze dialogs.",
        "status": "not_started",
        "confidence": 2,
        "updatedAt": ""
      },
      {
        "id": "t-06-2",
        "sectionId": "sec-06",
        "orderIndex": 2,
        "title": "Never Block the Node.js Event Loop",
        "summary": "How one slow sync call stalls every concurrent user and how to offload safely.",
        "keyDetails": "Use Worker Threads, async streaming parsers, BullMQ/Kafka queues, or delegate heavy compute to a Go service.",
        "prodFailure": "One 800ms JSON.parse or catastrophic regex ReDoS spikes p99 latency across unrelated routes.",
        "status": "not_started",
        "confidence": 3,
        "updatedAt": ""
      }
    ]
  },
  {
    "id": "sec-07",
    "courseId": "course-systems-2027",
    "orderIndex": 7,
    "title": "7. The Network",
    "timeRange": "12:34 – 13:47",
    "subtitle": "TCP AIMD congestion control, DNSSEC, TLS, HTTP/2 vs HTTP/3 (QUIC), 502/504 \u0026 Email Auth",
    "mentalModel": "Networks drop and reorder packets constantly; TCP, TLS, DNS, and QUIC are state machines for reliability, identity, and bandwidth probing.",
    "mentalModelBullets": [
      "TCP Congestion Control (AIMD) ramps sending rate until packet loss/RTT spikes, then backs off multiplicatively.",
      "HTTP/2 multiplexes over 1 TCP connection (1 lost packet stalls ALL streams); HTTP/3 (QUIC over UDP) isolates streams and survives Wi-Fi → 5G drops.",
      "502 = upstream returned broken/reset response; 504 = upstream timed out."
    ],
    "mermaidDiagram": "flowchart LR\n    H2[\"HTTP/2 (1 TCP Stream)\"] --\u003e|\"1 Lost Packet\"| STALL[\"Stalls ALL Multiplexed Streams\"]\n    H3[\"HTTP/3 (QUIC / UDP)\"] --\u003e|\"Independent Streams\"| ISO[\"Stalls Only Affected Stream\"]\n    LB[\"Reverse Proxy / ALB\"] --\u003e|\"Conn Reset\"| E502[\"502 Bad Gateway\"]\n    LB --\u003e|\"Timeout\"| E504[\"504 Gateway Timeout\"]",
    "connectionHint": "How this connects: TCP AIMD congestion control reappears in Netflix Adaptive Concurrency Limits (Section 11).",
    "cliWarmup": "curl -w \"dns:%{time_namelookup} tls:%{time_appconnect} total:%{time_total}\\n\" -o /dev/null -s https://example.com",
    "deepDiveMd": "## 1. IP Routing \u0026 TCP Congestion Control (AIMD)\n\nThe internet's **IP layer** is intentionally unreliable: packets can be dropped, duplicated, or reordered as routers forward them hop-by-hop knowing only the next hop.\n\n**TCP** builds a reliable, ordered byte stream on top of lossy IP using sequence numbers, **ACKs**, and retransmissions. But TCP also solves a harder distributed problem: *how fast can I send without overwhelming a congested router 10 hops away that I cannot see?*\n\n### AIMD (Additive Increase, Multiplicative Decrease)\n1. **Slow Start:** Start with a small congestion window (`cwnd`), doubling it every RTT until hitting a threshold or packet loss.\n2. **Additive Increase:** Grow `cwnd` slowly (+1 MSS per RTT) to probe for extra bandwidth.\n3. **Multiplicative Decrease:** The moment packet loss or ECN/latency spikes occur, **cut `cwnd` sharply** (e.g., in half) to drain congested router queues.\n\n*(We will see this exact AIMD algorithm reappear in Section 11 as Netflix Adaptive Concurrency Limits!)*\n\n---\n\n## 2. DNS, DNSSEC \u0026 TLS Certificates\n\n### DNS \u0026 TTL Caching\nDNS maps human domain names to IP addresses via hierarchical recursive resolvers. Every DNS record carries a **TTL (Time-to-Live)** telling resolvers how long to cache the IP.\n- **Migration Gotcha:** Lower your DNS TTL (e.g., from `3600s` to `60s`) *at least one full old-TTL before* migrating servers, otherwise stale clients keep hitting the old IP for an hour.\n\n### DNSSEC: Cryptographic Integrity With a Sharp Edge\nStandard DNS is unauthenticated—an attacker on a network path can spoof DNS replies. **DNSSEC** cryptographically signs DNS records with public/private keys.\n- **The Trap:** If you rotate your DNS signing key and forget to update the parent **`DS` record** at your domain registrar (or a key expires), validating resolvers (Cloudflare `1.1.1.1`, Google `8.8.8.8`) return `SERVFAIL`—taking your **entire domain offline globally** even when your servers are 100% healthy!\n\n### What TLS Actually Proves\nTLS (`HTTPS`) gives you two things:\n1. **Encryption \u0026 Integrity** in transit (nobody on Wi-Fi/ISP can read or tamper with bytes).\n2. **Domain Authentication** via a trusted Certificate Authority (proving you're talking to `api.example.com`).\n\n\u003e **Common Misconception:** A green padlock / valid TLS cert does **NOT** prove a website is trustworthy or bug-free—phishing sites get free Let's Encrypt certificates too!\n\n---\n\n## 3. HTTP/2 vs. HTTP/3 (QUIC)\n\n### Why HTTP/2 Still Stalls on Mobile Networks\nHTTP/1.1 opened ~6 separate TCP connections per domain. HTTP/2 improved this by **multiplexing** dozens of parallel requests over **1 single TCP connection**.\n- **The Hidden Flaw (TCP Head-of-Line Blocking):** Because TCP guarantees strict byte-order delivery for the *entire* connection, **if 1 single TCP packet is lost**, the OS kernel holds back *all* HTTP/2 streams on that connection waiting for that one packet to retransmit!\n\n### How HTTP/3 (QUIC) Fixes It\nHTTP/3 throws away TCP and runs **QUIC over UDP**:\n1. **Independent Streams:** Packet loss on Stream 1 only pauses Stream 1; Streams 2–20 keep flowing immediately.\n2. **Built-in TLS 1.3:** Combines transport and crypto handshakes into **1 RTT** (or **0 RTT** on reconnect).\n3. **Connection Migration:** QUIC identifies connections by a **Connection ID** rather than `(Client IP, Client Port)`. Walking out of Wi-Fi onto 5G changes your IP without dropping active streams!\n\n---\n\n## 4. Load Balancers (`502` vs `504`), Push Sockets \u0026 Email Auth\n\n### `502 Bad Gateway` vs. `504 Gateway Timeout`\nEvery reverse proxy / ALB (Nginx, Envoy, AWS ALB, Heroku Router) distinguishes two distinct upstream failures:\n- **`502 Bad Gateway`:** The proxy connected to your Node/Go app, but got an **invalid/truncated response or sudden TCP `RST`** (often caused by your app crashing mid-request, or a keep-alive timeout race where your app closed an idle socket right as the ALB reused it).\n- **`504 Gateway Timeout`:** The upstream app accepted the connection, then **took longer than the proxy's read timeout** (e.g., Heroku's strict 30-second router timeout) to send headers.\n\n### Mobile Push Notifications (Why Your Battery Lasts)\nIf 50 apps on your phone each held an open TCP socket for notifications, your radio would never sleep. Instead, iOS and Android maintain **one single persistent connection** to Apple (**APNs**) or Google (**FCM**), which wakes individual apps on demand.\n\n### Email Deliverability: SPF, DKIM \u0026 DMARC\nTo keep transactional emails (password resets, receipts) out of Spam:\n- **SPF:** DNS TXT record listing which IP addresses are allowed to send mail for your domain.\n- **DKIM:** Cryptographic signature attached to email headers proving the message wasn't altered in transit.\n- **DMARC:** DNS policy telling Gmail/Outlook whether to quarantine or reject emails that fail SPF/DKIM alignment.",
    "stackTieIn": "Every ALB/Nginx deploy and backend interview checks 502 vs 504, keep-alive mismatches, and HTTP/2 vs QUIC.",
    "userNotes": "",
    "quizBestScore": 0,
    "quizTotal": 0,
    "updatedAt": "",
    "topics": [
      {
        "id": "t-07-1",
        "sectionId": "sec-07",
        "orderIndex": 1,
        "title": "IP Routing \u0026 TCP Congestion Control (AIMD)",
        "summary": "Hop-by-hop forwarding, ACKs/retransmits, slow start, and multiplicative backoff.",
        "keyDetails": "TCP discovers bottleneck capacity dynamically from packet loss and RTT feedback.",
        "prodFailure": "Packet loss collapses throughput when congestion windows halve repeatedly.",
        "status": "not_started",
        "confidence": 2,
        "updatedAt": ""
      },
      {
        "id": "t-07-2",
        "sectionId": "sec-07",
        "orderIndex": 2,
        "title": "DNS, DNSSEC \u0026 TLS Certificates",
        "summary": "TTL caching, DNSSEC key-rotation outages, and what TLS actually guarantees.",
        "keyDetails": "TLS proves domain ownership and encrypts in transit; mismatched DNSSEC DS records cause resolvers to reject domains.",
        "prodFailure": "Botched DNSSEC rotation takes a healthy site offline globally.",
        "status": "not_started",
        "confidence": 2,
        "updatedAt": ""
      },
      {
        "id": "t-07-3",
        "sectionId": "sec-07",
        "orderIndex": 3,
        "title": "HTTP/2 vs HTTP/3 (QUIC)",
        "summary": "Eliminating TCP Head-of-Line blocking and mobile handoff drops with UDP + QUIC.",
        "keyDetails": "QUIC embeds TLS 1.3, isolates stream loss, and tracks Connection IDs across IP changes.",
        "prodFailure": "Lossy mobile networks suffer multi-second stalls on HTTP/2 due to single-TCP HoL blocking.",
        "status": "not_started",
        "confidence": 2,
        "updatedAt": ""
      },
      {
        "id": "t-07-4",
        "sectionId": "sec-07",
        "orderIndex": 4,
        "title": "Proxies (502/504), Push Sockets \u0026 SPF/DKIM/DMARC",
        "summary": "Load balancer failure codes, shared APNs/FCM push sockets, and email deliverability.",
        "keyDetails": "502 = upstream connection reset/invalid; 504 = upstream timeout. Phones share one persistent APNs/FCM socket.",
        "prodFailure": "Idle keep-alive timeout shorter on Go/Node than ALB causes sporadic 502 races.",
        "status": "not_started",
        "confidence": 2,
        "updatedAt": ""
      }
    ]
  },
  {
    "id": "sec-08",
    "courseId": "course-systems-2027",
    "orderIndex": 8,
    "title": "8. The Browser \u0026 Frontend Frameworks",
    "timeRange": "13:48 – 14:54",
    "subtitle": "Critical rendering path, event loop tick order, and why VDOM, Signals, SSR \u0026 RSC exist",
    "mentalModel": "Browsers execute Call Stack → ALL Microtasks → Render Frame → 1 Macrotask; frameworks tame state-to-DOM syncing without layout thrashing.",
    "mentalModelBullets": [
      "Rendering pipeline: HTML/CSS Parse → Render Tree → Layout (geometry) → Paint → GPU Composite.",
      "Browser Event Loop drains ALL Microtasks (Promises) right after the Call Stack before painting or picking 1 Macrotask.",
      "React (VDOM), Vue (Proxies), Svelte (compiled updates), Islands, and RSC solve DOM sync and JS bundle cost differently."
    ],
    "mermaidDiagram": "flowchart LR\n    CS[\"1. Call Stack\u003cbr/\u003e(Sync JS)\"] --\u003e MT[\"2. Drain ALL\u003cbr/\u003eMicrotasks (Promises)\"]\n    MT --\u003e RAF[\"3. Render Frame\u003cbr/\u003e(Layout -\u003e Paint -\u003e GPU)\"]\n    RAF --\u003e MAC[\"4. Pick 1 Macrotask\u003cbr/\u003e(setTimeout / Click)\"]\n    MAC --\u003e CS",
    "connectionHint": "How this connects: Chrome V8 Isolates from the browser sandbox later power Cloudflare Workers in the cloud (Section 12).",
    "cliWarmup": "Open DevTools Performance tab and record a scroll—watch Layout vs Composite-only frames.",
    "deepDiveMd": "## 1. Critical Rendering Path \u0026 Browser Event Loop Order\n\nBefore a single pixel appears on screen, the browser transforms raw HTTP bytes through five deterministic stages:\n\n1. **Parse HTML → DOM** and **Parse CSS → CSSOM** (CSS is *render-blocking*: the browser waits for stylesheets before painting so you don't see unstyled flashes).\n2. **Render Tree:** Combines visible DOM nodes with computed CSS styles (`display: none` nodes are excluded).\n3. **Layout (Reflow):** Computes exact `x, y, width, height` box geometry for every node.\n4. **Paint:** Draws pixels, text, shadows, and borders onto raster layers.\n5. **GPU Composite:** Combines layers on the GPU to display the final frame.\n\n### Layout Thrashing vs. Compositor-Only Animations\nIf your TypeScript/JS code mutates a style and immediately reads a geometric property inside a loop, you force the browser to run synchronous **Layout** on every iteration:\n\n```ts\n// BAD: Forces synchronous Layout reflow on every single iteration!\nfor (const card of cards) {\n  card.style.width = `${container.offsetWidth / 2}px`; // write, then read -\u003e thrash!\n}\n\n// GOOD: Animate transform/opacity — skips Layout \u0026 Paint, runs purely on GPU!\ncard.style.transform = 'translateX(24px)';\n```\n\n### Exact Browser Event Loop Tick Order\nEvery browser tab runs one main thread executing this exact loop:\n1. Run the synchronous **Call Stack** until empty.\n2. Drain **ALL queued Microtasks** (`Promise.then`, `queueMicrotask`)—even new microtasks queued *by* microtasks!\n3. If a 16.6 ms frame is due: run `requestAnimationFrame` → Layout → Paint → GPU Composite.\n4. Pick **exactly ONE Macrotask** (`setTimeout`, click event, network callback), then repeat from Step 1.\n\n\u003e **Why Infinite Promises Freeze the Tab:** Because Step 2 drains the *entire* Microtask queue before Step 3 (Render) or Step 4 (`click` events), a recursive `Promise.resolve().then(loop)` starves painting forever!\n\n---\n\n## 2. Why Frontend Frameworks Exist: VDOM, Signals, SSR \u0026 RSC\n\nMutating DOM nodes manually works for 10 elements, but breaks down at 1,000 dynamic elements—it's too easy to leave stale DOM state or trigger accidental layout thrashing. Frameworks automate **State → DOM synchronization** using different trade-offs:\n\n| Approach | How It Updates the DOM | Trade-Off |\n| :--- | :--- | :--- |\n| **React (Virtual DOM)** | Re-runs component functions in memory, diffs the lightweight VDOM tree against the previous one, and batches minimal DOM patches. | Simple mental model; re-renders subtrees unless memoized. |\n| **Vue (Reactive Proxies)** | Wraps state in ES6 `Proxy` getters/setters to track *which* component read *which* property. | Fine-grained tracking without full-tree diffing. |\n| **Svelte (Compiler)** | Compiles templates at build time into surgical `element.textContent = ...` mutations. | Tiny runtime bundle, no VDOM overhead. |\n| **Signals (Solid / Angular)** | Explicit reactive graph primitives (`signal`, `computed`) updating only the exact DOM text/attribute bound to a signal. | Near-zero diffing cost on high-frequency updates. |\n\n### SSR, Islands \u0026 React Server Components (RSC)\n- **Client-Side SPA:** Sends an empty `\u003cdiv id=\"root\"\u003e` + 500 KB JS bundle → slow First Contentful Paint on weak mobile CPUs.\n- **SSR (Server-Side Rendering):** Renders HTML on the server for instant first paint, then **hydrates** event listeners in the browser.\n- **Islands Architecture (Astro):** Ships static HTML for 90% of the page and hydrates *only* interactive widgets.\n- **React Server Components (RSC):** Runs data-fetching components *exclusively* on the server—their code and dependencies (e.g., Markdown/DB libraries) **never enter the client JS bundle**.",
    "stackTieIn": "Directly reinforces your React + TanStack Query UI work—avoid microtask starvation and unnecessary client bundle hydration.",
    "userNotes": "",
    "quizBestScore": 0,
    "quizTotal": 0,
    "updatedAt": "",
    "topics": [
      {
        "id": "t-08-1",
        "sectionId": "sec-08",
        "orderIndex": 1,
        "title": "Critical Rendering Path \u0026 Browser Event Loop",
        "summary": "Layout → Paint → GPU Composite and Call Stack → Microtasks → rAF → Macrotask.",
        "keyDetails": "All queued Promises run before the next frame paint or setTimeout callback.",
        "prodFailure": "Recursive Promise chains starve rendering; alternating DOM style writes/reads cause layout thrashing.",
        "status": "not_started",
        "confidence": 2,
        "updatedAt": ""
      },
      {
        "id": "t-08-2",
        "sectionId": "sec-08",
        "orderIndex": 2,
        "title": "VDOM, Reactivity, SSR \u0026 React Server Components",
        "summary": "Why frameworks exist and how SSR, Islands, and RSC cut hydration bloat.",
        "keyDetails": "RSC keeps data-fetching components purely server-side so client bundles stay lean.",
        "prodFailure": "Shipping megabytes of hydration JS tanks mobile INP and LCP.",
        "status": "not_started",
        "confidence": 3,
        "updatedAt": ""
      }
    ]
  },
  {
    "id": "sec-09",
    "courseId": "course-systems-2027",
    "orderIndex": 9,
    "title": "9. Database Internals \u0026 Columnar Analytics",
    "timeRange": "14:55 – 16:50",
    "subtitle": "8KB B+Tree pages, WAL + fsync, Postgres MVCC \u0026 VACUUM bloat, locking, and vectorized DuckDB/ClickHouse",
    "mentalModel": "OLTP databases trade write amplification for crash-safe WAL + non-blocking MVCC snapshots; OLAP engines pack columns contiguously for CPU SIMD.",
    "mentalModelBullets": [
      "Postgres indexes sit in 8KB B+Tree pages (3–4 hops for billions of rows); writes hit sequential WAL + fsync first.",
      "MVCC creates new row versions on UPDATE; dead tuples cause table bloat if AUTOVACUUM falls behind.",
      "Columnar stores (ClickHouse/DuckDB) pack one column contiguously into CPU cache lines + SIMD (10–100× faster analytics)."
    ],
    "mermaidDiagram": "flowchart LR\n    WR[\"SQL INSERT / UPDATE\"] --\u003e|\"1. Sequential + fsync\"| WAL[\"Write-Ahead Log\u003cbr/\u003e(Crash Safe)\"]\n    WAL --\u003e|\"2. Async flush\"| BP[\"8KB B+Tree / Heap\u003cbr/\u003e(MVCC Tuple Versions)\"]\n    OLAP[\"ClickHouse / DuckDB\"] --\u003e|\"Contiguous Columns\"| SIMD[\"CPU Cache + SIMD\u003cbr/\u003e(10-100x Analytics)\"]",
    "connectionHint": "How this connects: Postgres WAL is the exact same append-only log primitive used in Kafka \u0026 Raft (Section 10).",
    "cliWarmup": "EXPLAIN (ANALYZE, BUFFERS) SELECT * FROM ledger_entries WHERE account_id = 'acc_1';",
    "deepDiveMd": "## 1. 8 KB B+Tree Pages \u0026 The Write-Ahead Log (WAL)\n\nPostgreSQL stores every table and index on disk in fixed **8 KB pages** (blocks). To find one row among **1 billion rows** without scanning the whole table, Postgres uses a **B+Tree index**:\n- Each internal node fits hundreds of keys inside 8 KB, giving a massive branching factor (~300–500).\n- Even a 1-billion-row table is only **3 to 4 B+Tree levels deep**—meaning 3–4 page lookups find any key in milliseconds (and upper levels stay pinned in RAM `shared_buffers`).\n\n### Why Databases Need the Write-Ahead Log (WAL)\nUpdating a row modifies a random 8 KB data page somewhere in a 100 GB table file. Writing random 8 KB pages directly with `fsync()` on every commit would be slow and unsafe: if power fails mid-write, you get a **torn page** (half-old, half-new).\n\nPostgres solves both speed and crash safety with the **WAL**:\n1. Before touching any data page, Postgres appends the mutation sequentially to the **Write-Ahead Log (WAL)** and calls **`fsync()`**. Sequential disk appends are fast!\n2. Once the WAL record is durable on disk, Postgres returns `COMMIT OK` to your TypeScript or Go app.\n3. The actual 8 KB heap/index pages are updated in RAM (`shared_buffers`) and flushed lazily to disk during **checkpoints**. If the server crashes, Postgres replays the WAL from the last checkpoint on reboot.\n\n---\n\n## 2. PostgreSQL MVCC, Dead Tuples \u0026 `VACUUM` Bloat\n\nHow does Postgres let 100 concurrent readers run `SELECT` while writers run `UPDATE` without readers blocking writers?\n\n### Multi-Version Concurrency Control (MVCC)\n**Postgres never overwrites a row in place.**\nWhen you run `UPDATE accounts SET balance = 500 WHERE id = 1`:\n1. Postgres marks the old row version (**tuple**) as dead by stamping its `xmax` transaction ID.\n2. Postgres inserts a **brand-new tuple** with `balance = 500` and `xmin = current_tx_id`.\n3. Every transaction sees a consistent snapshot based on which `xmin`/`xmax` IDs were committed when its snapshot started—so readers and writers never block each other!\n\n### The Hidden Cost: Table Bloat \u0026 `AUTOVACUUM`\nDead tuples remain physically inside the 8 KB pages on disk until **`AUTOVACUUM`** scans the table and marks that space reusable for future inserts/updates.\n- **Production Trap:** On a high-churn table (like a job queue or session table doing 5,000 `UPDATE`/`DELETE`s per second), if `AUTOVACUUM` falls behind—or is blocked by a single **long-running `IDLE IN TRANSACTION` query** holding back the oldest snapshot horizon—the table can bloat to **10× its real size** even though `SELECT COUNT(*)` stays constant!\n\n---\n\n## 3. Row Locking vs. Optimistic Locking (HTTP `409`) \u0026 Planner Flips\n\n### Choosing Your Concurrency Control (TypeScript → Go)\nWhen two requests modify the same row simultaneously (e.g., booking the last concert seat or updating a multi-tenant record):\n\n1. **Optimistic Concurrency Control (Best when conflicts are rare):**\n   Add a `version` integer column. Update only if the version matches, returning **HTTP `409 Conflict`** if another writer beat you:\n\n   ```sql\n   UPDATE bookings SET status = 'confirmed', version = version + 1\n   WHERE id = $1 AND version = $2;\n   -- If rowsAffected === 0, return HTTP 409 Conflict!\n   ```\n\n   **TypeScript (Prisma / `pg`):**\n   ```ts\n   const res = await db.query(\n     'UPDATE bookings SET status = $1, version = version + 1 WHERE id = $2 AND version = $3',\n     ['confirmed', bookingId, expectedVersion]\n   );\n   if (res.rowCount === 0) throw new ConflictError('Stale version (HTTP 409)');\n   ```\n\n2. **Pessimistic Row Locking (Best for hot contended inventory):**\n   Lock the target row inside a transaction (`SELECT ... FOR UPDATE`) so competing transactions queue cleanly rather than failing with 409s:\n\n   ```go\n   tx, _ := pool.Begin(ctx)\n   defer tx.Rollback(ctx)\n   var stock int\n   err := tx.QueryRow(ctx, `SELECT remaining FROM seats WHERE id = $1 FOR UPDATE`, seatID).Scan(\u0026stock)\n   // Safely decrement \u0026 commit\n   ```\n\n### Query Planner Flips \u0026 Async Failover\n- **Planner Flips:** Postgres chooses `Index Scan` vs `Seq Scan` using statistical histograms updated by `ANALYZE`. As data grows or skews, crossing a cost threshold can flip a query from `Index Scan` (2 ms) to `Seq Scan` (4,000 ms) overnight with **zero code changes**! Always inspect with `EXPLAIN (ANALYZE, BUFFERS)`.\n- **Async Primary Failover:** Under asynchronous replication, if the primary dies suddenly before shipping the last few milliseconds of WAL to the replica, promoting the replica loses those recently committed writes (**RPO \u003e 0**).\n\n---\n\n## 4. Columnar Databases (ClickHouse / DuckDB) + CPU SIMD\n\nRow stores (Postgres) lay out all columns of Row 1, then Row 2, then Row 3. If a table has 40 columns and you run `SELECT SUM(price) FROM events`, Postgres must still read 8 KB pages containing all 39 other columns!\n\n**Columnar databases** (ClickHouse, DuckDB, Parquet) transpose the layout:\n- All `price` values across 1 million rows are stored **contiguously** on disk and in RAM.\n- Querying `SUM(price)` reads *only* the `price` column (95% less disk I/O), packs values tightly into **64-byte CPU cache lines**, and runs **Vectorized Execution via SIMD**—computing 8–16 additions per CPU cycle for **10–100× faster analytics**!",
    "stackTieIn": "Core to your Highspring multi-tenant Postgres (row-level locking, HTTP 409) and StageDrop zero-double-booking architecture.",
    "userNotes": "",
    "quizBestScore": 0,
    "quizTotal": 0,
    "updatedAt": "",
    "topics": [
      {
        "id": "t-09-1",
        "sectionId": "sec-09",
        "orderIndex": 1,
        "title": "8KB B+Tree Pages \u0026 Write-Ahead Log (WAL)",
        "summary": "3–4 hop B+Tree lookups and sequential WAL + fsync durability.",
        "keyDetails": "Appending sequentially to WAL is orders of magnitude faster and crash-safer than random 8KB page writes.",
        "prodFailure": "Saturated WAL disk IOPS stalls every transaction across the primary DB.",
        "status": "not_started",
        "confidence": 3,
        "updatedAt": ""
      },
      {
        "id": "t-09-2",
        "sectionId": "sec-09",
        "orderIndex": 2,
        "title": "PostgreSQL MVCC, Dead Tuples \u0026 VACUUM Bloat",
        "summary": "Why UPDATE appends new tuples and what happens when AUTOVACUUM lags.",
        "keyDetails": "Readers see consistent snapshots via xmin/xmax without blocking writers; long transactions block vacuum cleanup.",
        "prodFailure": "Update-heavy queue tables bloat 10× on disk despite constant live rows, wrecking buffer cache hit rates.",
        "status": "not_started",
        "confidence": 2,
        "updatedAt": ""
      },
      {
        "id": "t-09-3",
        "sectionId": "sec-09",
        "orderIndex": 3,
        "title": "Row Locking vs Optimistic Concurrency (HTTP 409) \u0026 Planner Flips",
        "summary": "FOR UPDATE vs version checks, ANALYZE stats drift, and async failover RPO.",
        "keyDetails": "Use FOR UPDATE on hot contended rows; use WHERE version = ? + HTTP 409 when conflicts are rare. Stale stats flip Index Scans to Seq Scans.",
        "prodFailure": "Query planner flips overnight with zero code change; async primary failover drops the last ms of committed writes.",
        "codeSnippet": "UPDATE bookings SET status = 'confirmed', version = version + 1\nWHERE id = $1 AND version = $2;",
        "codeLang": "sql",
        "status": "not_started",
        "confidence": 3,
        "updatedAt": ""
      },
      {
        "id": "t-09-4",
        "sectionId": "sec-09",
        "orderIndex": 4,
        "title": "Columnar DBs (ClickHouse / DuckDB) + CPU SIMD",
        "summary": "Vectorized execution over contiguous column batches in CPU L1/L2 cache.",
        "keyDetails": "Avoids reading unused row columns and executes SUM/AVG over packed vectors via SIMD.",
        "prodFailure": "Running heavy OLAP aggregations on an OLTP Postgres primary evicts hot transactional cache pages.",
        "status": "not_started",
        "confidence": 2,
        "updatedAt": ""
      }
    ]
  },
  {
    "id": "sec-10",
    "courseId": "course-systems-2027",
    "orderIndex": 10,
    "title": "10. Distributed Systems \u0026 The Universal Log",
    "timeRange": "16:51 – 19:16",
    "subtitle": "Partial failure, clock skew, Raft leases \u0026 fencing tokens, CRDTs, CDC \u0026 Append-Only Logs",
    "mentalModel": "Across a network, timeout ≠ dead and physical clocks drift; Raft consensus, monotonic fencing tokens, and append-only logs enforce global order.",
    "mentalModelBullets": [
      "Partial Failure \u0026 Clock Skew: never distinguish crash vs GC pause by timeout alone, and never order distributed writes via time.Now().",
      "Storage rejects zombie partitioned leaders using monotonically increasing fencing tokens.",
      "Postgres WAL, Kafka Partitions, and Raft Consensus are all built on the exact same Append-Only Log primitive."
    ],
    "mermaidDiagram": "flowchart LR\n    PG[\"Postgres WAL\u003cbr/\u003e(Local Log)\"] --\u003e|\"Debezium CDC\"| KFK[\"Kafka Partition\u003cbr/\u003e(Replicated Log)\"]\n    L1[\"Stale Leader\u003cbr/\u003e(Token = 33)\"] --\u003e|\"Rejected!\"| ST[\"Storage\u003cbr/\u003e(Current Token = 34)\"]\n    L2[\"Valid Leader\u003cbr/\u003e(Token = 34)\"] --\u003e|\"Accepted\"| ST",
    "connectionHint": "How this connects: The Append-Only Log unifies Postgres WAL (Sec 9), Kafka partitions, and Raft replication.",
    "cliWarmup": "Map a dual-write bug in your own stack (DB + Kafka/Webhook) to the Transactional Outbox + CDC pattern.",
    "deepDiveMd": "## 1. Partial Failure, Clock Skew \u0026 Fencing Tokens\n\nOn a single machine, things either work or the whole process crashes. Across a network, you face two brutal physical realities:\n\n### 1. Partial Failure (Timeout Ambiguity)\nWhen Service A sends a request to Service B and gets no reply after 5 seconds, **it is physically impossible to know** whether:\n- Service B crashed before receiving the request,\n- Service B processed it and crashed before replying,\n- Service B is frozen in a 10-second GC pause, or\n- The network dropped the ACK packet.\n\n### 2. Clock Skew\nEvery server's physical quartz clock drifts slightly, and **NTP** adjustments can even jump `Date.now()` / `time.Now()` *backward*. You can **never** rely on wall-clock timestamps across two machines to decide which write happened first!\n\n### Split-Brain \u0026 Monotonic Fencing Tokens\nSuppose a distributed cluster elects **Leader 1** (via Raft/ZooKeeper) with a 10-second lease.\n1. Leader 1 freezes in a 15-second GC pause.\n2. Its lease expires, so the cluster elects **Leader 2**.\n3. Leader 1 wakes up from GC, still believing it is the leader, and sends a delayed write to Storage!\n\n**The Fix (Fencing Tokens):** Every time a leader is elected, the consensus service issues a **monotonically increasing token** (Leader 1 gets `33`, Leader 2 gets `34`). Storage tracks the highest token seen (`34`) and **rejects any write carrying token `33`**!\n\n---\n\n## 2. Consistency Models, CRDTs \u0026 CDC (Transactional Outbox)\n\n### Consistency Models\n- **Linearizable (Strong) Consistency:** Once a write completes, *every* subsequent read from any node sees that value (or newer). Expensive—requires consensus/quorum round-trips.\n- **Eventual Consistency:** Replicas may return stale reads temporarily, but converge to the same state once writes stop.\n\n### CRDTs (Conflict-Free Replicated Data Types)\nHow do offline apps (Figma, Notion, local-first notes) merge concurrent edits from two disconnected users without a central lock? **CRDTs** are mathematical data structures whose merge operation is commutative, associative, and idempotent—guaranteeing all replicas converge to the **exact same state** regardless of message arrival order.\n\n### Avoiding Dual-Write Bugs With CDC \u0026 Outbox\nNever update Postgres and publish to Kafka in two separate app calls:\n\n```ts\n// BUG (Dual Write): If the server crashes between line 1 and line 2,\n// Postgres has the order, but Kafka never receives the event!\nawait db.query('INSERT INTO orders ...');\nawait kafka.send({ topic: 'orders', messages: [...] });\n```\n\n**The Solution (Transactional Outbox + CDC):**\n1. Inside the **same ACID Postgres transaction**, insert the business row into `orders` AND insert the event into an `outbox` table.\n2. A **CDC (Change Data Capture)** tool like **Debezium** tails Postgres's sequential **WAL** and streams committed `outbox` rows reliably into Kafka—zero dual-write divergence!\n\n---\n\n## 3. The Universal Append-Only Log\n\nOnce you understand the **Append-Only Log**, three seemingly unrelated systems collapse into the exact same idea:\n\n| System | How It Uses the Append-Only Log |\n| :--- | :--- |\n| **PostgreSQL WAL** | Sequential append-only log of disk page mutations for crash recovery and replication. |\n| **Kafka Partition** | Durable, partitioned append-only log of events read by independent consumer groups via offsets. |\n| **Raft Consensus** | Algorithm for a cluster of nodes to agree on the *exact same sequence of entries* in a replicated log. |\n\nWhy does every storage and distributed system converge on append-only logs? Because **sequential appends** maximize disk and network throughput and give every replica a deterministic total order to replay.",
    "stackTieIn": "Directly strengthens your StageDrop transactional outbox + Kafka stories and distributed systems interview rounds.",
    "userNotes": "",
    "quizBestScore": 0,
    "quizTotal": 0,
    "updatedAt": "",
    "topics": [
      {
        "id": "t-10-1",
        "sectionId": "sec-10",
        "orderIndex": 1,
        "title": "Partial Failure, Clock Skew \u0026 Fencing Tokens",
        "summary": "Ambiguous timeouts, NTP drift, and rejecting zombie leaders via monotonic tokens.",
        "keyDetails": "If Leader A pauses on GC while its lease expires and Leader B gets token 34, storage rejects A's stale writes carrying token 33.",
        "prodFailure": "Split-brain leaders overwrite committed state concurrently.",
        "status": "not_started",
        "confidence": 2,
        "updatedAt": ""
      },
      {
        "id": "t-10-2",
        "sectionId": "sec-10",
        "orderIndex": 2,
        "title": "Consistency, CRDTs \u0026 CDC Outbox Pattern",
        "summary": "Linearizable vs Eventual, offline CRDT merges, and atomic DB-to-Kafka streaming.",
        "keyDetails": "Write events into an Outbox table inside the same DB transaction, then stream via WAL CDC (Debezium) to Kafka.",
        "prodFailure": "App writes DB then crashes before Kafka produce → downstream billing/search permanently misses events.",
        "status": "not_started",
        "confidence": 2,
        "updatedAt": ""
      },
      {
        "id": "t-10-3",
        "sectionId": "sec-10",
        "orderIndex": 3,
        "title": "The Universal Append-Only Log (WAL / Kafka / Raft)",
        "summary": "How one sequential append-only structure drives local durability, streaming, and consensus.",
        "keyDetails": "Append-only logs maximize sequential I/O and give replicas a deterministic total order to replay.",
        "prodFailure": "Misconfigured Kafka partition keys break causal ordering per entity.",
        "status": "not_started",
        "confidence": 3,
        "updatedAt": ""
      }
    ]
  },
  {
    "id": "sec-11",
    "courseId": "course-systems-2027",
    "orderIndex": 11,
    "title": "11. System Design, Caching \u0026 Adaptive Limits",
    "timeRange": "19:17 – 21:40",
    "subtitle": "Bottleneck-driven scaling, double-entry ledgers, Redis caching, retry storms \u0026 adaptive concurrency",
    "mentalModel": "Start from 1 server + 1 DB, protect correctness with idempotency \u0026 double-entry ledgers, and prevent feedback-loop collapses with jitter + adaptive shedding.",
    "mentalModelBullets": [
      "Double-Entry Ledger + Idempotency-Key: never mutate balance in place; append paired zero-sum debit/credit rows.",
      "Retry Storms (Metastable Failures): fix with exponential backoff + jitter, retry budgets (\u003c=10%), and circuit breakers.",
      "Redis \u0026 Adaptive Limits: defend caches against stampedes (singleflight) and shed overload (503) via live latency feedback."
    ],
    "mermaidDiagram": "flowchart LR\n    REQ[\"Incoming Request\u003cbr/\u003e(+ Idempotency-Key)\"] --\u003e LIM[\"Adaptive Concurrency\u003cbr/\u003e(Latency Feedback)\"]\n    LIM --\u003e|\"Overloaded\"| S503[\"Fast Shed 503\"]\n    LIM --\u003e|\"Allowed\"| CACHE[\"Redis Cache\u003cbr/\u003e(singleflight / LRU)\"]\n    CACHE --\u003e|\"Atomic Tx\"| LEDGER[\"Double-Entry Ledger\u003cbr/\u003e(-500 / +500)\"]",
    "connectionHint": "How this connects: Netflix Adaptive Concurrency mirrors TCP AIMD congestion control (Section 7).",
    "cliWarmup": "Write a Go helper implementing full-jitter exponential backoff + golang.org/x/sync/singleflight cache lookup.",
    "deepDiveMd": "## 1. Bottleneck-Driven Scaling, Double-Entry Ledgers \u0026 Idempotency\n\nGood system design never starts with 15 microservices and Kafka. Always start from **1 server + 1 database**, identify what breaks first under load or failure, and add each component (index, read replica, Redis cache, queue, shard) only to solve a proven bottleneck.\n\n### Double-Entry Ledgers + `Idempotency-Key`\nNever implement money or credit transfers with an in-place `UPDATE balance = balance - 100`. You lose audit history, and if a client times out and retries, you double-charge!\n\n**Gold Standard:** Record every movement as **immutable paired rows summing to zero** inside one ACID transaction, guarded by a unique `idempotency_key`:\n\n```sql\n-- Atomic double-entry transfer: every rupee leaving Alice enters Bob\nINSERT INTO ledger_entries (tx_id, account_id, amount_paise) VALUES\n  ('tx_901', 'acc_alice', -50000),\n  ('tx_901', 'acc_bob',   +50000);\n```\n\nIf the client's Wi-Fi drops and it retries with `Idempotency-Key: tx_901`, the server sees `tx_901` already exists and returns the original `200 OK` receipt without moving money twice.\n\n---\n\n## 2. Redis Internals, Eviction \u0026 Cache Stampedes\n\nRedis runs in-memory on a single main command thread, delivering sub-millisecond reads. When adding Redis in front of Postgres, three production traps matter:\n\n1. **Eviction Policies (`maxmemory-policy`):** When Redis fills RAM, `allkeys-lru` (evicts least-recently-used keys) or `allkeys-lfu` keeps hot keys alive, whereas `noeviction` fails writes with OOM errors!\n2. **Cache Penetration:** Attackers query nonexistent IDs (`GET /users/-999`), missing Redis every time and hammering Postgres. Fix: cache short-TTL negative nulls or check a Bloom filter.\n3. **Cache Stampede (Thundering Herd):** A popular key (e.g., homepage config) expires at 12:00:00, and 3,000 concurrent requests miss Redis and hit Postgres simultaneously!\n\n### Fixing Cache Stampedes (`singleflight` Coalescing: TypeScript → Go)\nCoalesce concurrent misses for the *same key* so only **1 DB query** runs while the other 2,999 callers await that single Promise/Result:\n\n**TypeScript:**\n```ts\nconst inFlight = new Map\u003cstring, Promise\u003cunknown\u003e\u003e();\n\nasync function getCachedCoalesced\u003cT\u003e(key: string, loadFromDb: () =\u003e Promise\u003cT\u003e): Promise\u003cT\u003e {\n  const hit = await redis.get(key);\n  if (hit) return JSON.parse(hit) as T;\n\n  let pending = inFlight.get(key) as Promise\u003cT\u003e | undefined;\n  if (!pending) {\n    pending = loadFromDb()\n      .then(async (val) =\u003e {\n        await redis.set(key, JSON.stringify(val), 'EX', 60);\n        return val;\n      })\n      .finally(() =\u003e inFlight.delete(key));\n    inFlight.set(key, pending);\n  }\n  return pending;\n}\n```\n\n**Go (`golang.org/x/sync/singleflight`):**\n```go\nval, err, _ := sfGroup.Do(key, func() (any, error) {\n\tdata, err := loadFromDB(ctx, key)\n\tif err == nil {\n\t\t_ = rdb.Set(ctx, key, data, 60*time.Second).Err()\n\t}\n\treturn data, err\n})\n```\n\n---\n\n## 3. Metastable Retry Storms \u0026 Adaptive Concurrency\n\n### How a 2-Second Glitch Causes a 1-Hour Outage\nSuppose Postgres pauses for 2 seconds. Upstream API clients time out and immediately retry—and their callers retry too!\n- Traffic jumps from `1,000 RPS` to `5,000 RPS` of retries.\n- Even after Postgres recovers, the **5× retry storm** keeps DB CPU pinned at 100%, causing *new* timeouts, which generate *more* retries (**Metastable Failure**).\n\n**Three Defenses:**\n1. **Exponential Backoff + Full Jitter:** Spread retries randomly (`random(0, min(cap, base * 2^attempt))`) so clients don't slam the server in synchronized waves.\n2. **Retry Budgets:** Cap retries globally (e.g., max 10% extra traffic).\n3. **Circuit Breakers:** Fail fast locally when downstream error rates cross a threshold, giving the DB breathing room to recover.\n\n### Netflix Adaptive Concurrency Limits (TCP AIMD Applied to APIs)\nHardcoding `MAX_CONCURRENT_REQUESTS=100` in config is always wrong: when DB queries take 5 ms, 100 is too low; when a downstream slows to 500 ms, 100 queues up 20 seconds of work and crashes the server.\n\nBorrowing directly from **TCP Congestion Control (Section 7)**, adaptive limiters measure live request RTT:\n- While latency stays near baseline (`minRTT`), gradually **increase** the concurrency limit.\n- The moment latency spikes (indicating queuing), **cut the concurrency limit** and immediately shed excess requests with **`503 Service Unavailable`** so healthy in-flight requests finish fast!",
    "stackTieIn": "Directly powers your active HLD prep (Pastebin, Distributed Rate Limiter) and StageDrop Redis + Go idempotency design.",
    "userNotes": "",
    "quizBestScore": 0,
    "quizTotal": 0,
    "updatedAt": "",
    "topics": [
      {
        "id": "t-11-1",
        "sectionId": "sec-11",
        "orderIndex": 1,
        "title": "Double-Entry Ledgers \u0026 API Idempotency Keys",
        "summary": "Immutable zero-sum debit/credit rows and safe client retries.",
        "keyDetails": "Pair every transfer into balanced rows keyed by tx_id/idempotency_key so retries return the original result without double charging.",
        "prodFailure": "In-place UPDATE balance -= 100 without idempotency keys double-debits on timeout retries.",
        "codeSnippet": "INSERT INTO ledger_entries (tx_id, account_id, amount_paise) VALUES\n  ('tx_901', 'acc_alice', -50000),\n  ('tx_901', 'acc_bob',   +50000);",
        "codeLang": "sql",
        "status": "not_started",
        "confidence": 3,
        "updatedAt": ""
      },
      {
        "id": "t-11-2",
        "sectionId": "sec-11",
        "orderIndex": 2,
        "title": "Redis Internals, Eviction \u0026 Cache Stampede",
        "summary": "allkeys-lru, singleflight coalescing, cache penetration, and lock safety.",
        "keyDetails": "Coalesce concurrent cache misses with singleflight; cache negative nulls briefly against penetration; pair locks with DB fencing tokens.",
        "prodFailure": "Hot-key expiry sends 5,000 simultaneous queries to Postgres (thundering herd), crashing the primary.",
        "status": "not_started",
        "confidence": 2,
        "updatedAt": ""
      },
      {
        "id": "t-11-3",
        "sectionId": "sec-11",
        "orderIndex": 3,
        "title": "Metastable Retry Storms \u0026 Adaptive Concurrency",
        "summary": "Backoff + jitter, retry budgets, circuit breakers, and latency-driven load shedding.",
        "keyDetails": "Static thread pools fail as load shifts. Adaptive concurrency tracks live RTT (like TCP AIMD) and sheds excess requests early (503).",
        "prodFailure": "A 2-second DB hiccup turns into a 45-minute self-inflicted retry outage.",
        "status": "not_started",
        "confidence": 1,
        "updatedAt": ""
      }
    ]
  },
  {
    "id": "sec-12",
    "courseId": "course-systems-2027",
    "orderIndex": 12,
    "title": "12. The Cloud, Containers \u0026 Isolation",
    "timeRange": "21:41 – 24:30",
    "subtitle": "Namespaces + cgroups, Firecracker microVMs, V8 Isolates, OverlayFS CoW, K8s \u0026 FinOps traps",
    "mentalModel": "Docker containers are Linux processes scoped by Namespaces (visibility) and cgroups (limits); serverless isolates trade kernel isolation for millisecond boot.",
    "mentalModelBullets": [
      "Containers share the host Linux kernel (Namespaces + cgroups); untrusted code needs Firecracker MicroVMs (~125ms boot, own kernel).",
      "Cloud primitives recycle classic CS ideas: V8 Isolates (Browser), SHA-256 image layers (Git), OverlayFS Copy-on-Write (OS fork).",
      "K8s runs endless desired-vs-actual reconciliation loops; cross-AZ egress \u0026 NAT Gateways are silent FinOps bill killers."
    ],
    "mermaidDiagram": "flowchart LR\n    PROC[\"Linux Process\"] --\u003e NS[\"Namespaces\u003cbr/\u003e(PID / Net / Mount View)\"]\n    PROC --\u003e CG[\"cgroups\u003cbr/\u003e(CPU / RAM Caps)\"]\n    UNTRUST[\"Untrusted Code\"] --\u003e FC[\"Firecracker MicroVM\u003cbr/\u003e(Own Guest Kernel)\"]\n    EDGE[\"Serverless Edge\"] --\u003e V8[\"V8 Isolates\u003cbr/\u003e(~0ms Cold Start)\"]",
    "connectionHint": "How this connects: Git SHA hashes → Docker layers; Browser V8 → Cloudflare Workers; OS fork() CoW → OverlayFS.",
    "cliWarmup": "docker inspect --format='{{.GraphDriver.Name}}' \u003cimage\u003e   # verify overlay2 Copy-on-Write layers",
    "deepDiveMd": "## 1. Containers Are NOT VMs (Namespaces, `cgroups`, MicroVMs \u0026 V8 Isolates)\n\nA Docker container does **not** boot a separate operating system. It is simply a normal Linux process running on the **shared host Linux kernel**, wrapped in two kernel features:\n- **Namespaces (The Blindfold):** Controls what the process can *see*—its own PID tree (`PID 1`), virtual network interface (`eth0`), and mounted root filesystem.\n- **`cgroups` (The Leash):** Controls how much hardware the process can *use*—hard caps on CPU shares and RAM (exceeding the RAM `cgroup` limit triggers the OOM Killer with **Exit Code 137**!).\n\n### The Isolation Spectrum\nBecause containers share the host kernel, a kernel bug inside a container can compromise the host. Choose isolation based on trust:\n\n| Technology | Isolation Boundary | Cold Start | Best Use Case |\n| :--- | :--- | :--- | :--- |\n| **V8 Isolates** (Cloudflare Workers) | Separate JS/Wasm heaps inside **1 shared process** | ~0 ms | Trusted multi-tenant edge functions |\n| **Docker Containers** | Shared host Linux kernel (Namespaces + `cgroups`) | ~200 ms | Your own backend microservices |\n| **Firecracker MicroVMs** (AWS Lambda) | Hardware KVM + **own dedicated guest kernel** | ~125 ms | Running **untrusted user or AI-generated code** |\n\n---\n\n## 2. Cloud Primitives, Kubernetes Reconciliation \u0026 FinOps Traps\n\n### Core Cloud Primitives\n- **VPC (Virtual Private Cloud):** A software-defined private network overlaid across shared physical datacenter hardware.\n- **EBS vs. S3:** EBS is a network-attached virtual hard drive (fast block storage attached to 1 EC2 instance, survives instance reboot). S3 is HTTP object storage with **11 nines (`99.999999999%`) durability** across multiple Availability Zones.\n- **Kubernetes Reconciliation Loop:** K8s controllers do not run imperative deploy scripts; they run an endless `while` loop comparing **Desired State** (your YAML) vs. **Actual State** (live pods) and healing drift automatically.\n- **Terraform `plan` vs. `apply`:** `terraform plan` only computes a local diff against state—`apply` can still fail midway due to IAM permission errors, cloud API quotas, or out-of-band console drift.\n\n### Silent Cloud FinOps Bill Killers\nTwo networking behaviors routinely double AWS/GCP bills without warning:\n1. **Cross-AZ Data Transfer:** Chatty microservices calling each other across Availability Zones pay per-GB egress fees on every RPC.\n2. **NAT Gateway Egress:** Pulling 50 GB Docker images from ECR or reading S3 files through a NAT Gateway charges steep per-GB NAT processing fees—always attach free **VPC Gateway Endpoints** for S3/DynamoDB/ECR!\n\n---\n\n## 3. Three Classic Primitives Reborn in the Cloud\n\nNotice how the Cloud simply recycles three primitives from earlier chapters:\n1. **Browser → Cloud (V8 Isolates):** Chrome's per-tab V8 sandbox powers serverless edge workers with near-zero cold starts.\n2. **Git → Cloud (Content-Addressed Image Layers):** Docker image layers are named by **SHA-256 content hashes**—unchanged base layers (`alpine`, `node`) are cached and never re-downloaded.\n3. **OS `fork()` → Cloud (OverlayFS Copy-on-Write):** Just as Linux `fork()` shares RAM pages until a write copies 1 page, Docker's **OverlayFS** shares read-only base image files across 50 containers and copies a file into a container's writable upper layer *only* when that container modifies it.",
    "stackTieIn": "Essential for Docker, Kubernetes, AWS/GCP deployments, and cloud cost/security interview questions.",
    "userNotes": "",
    "quizBestScore": 0,
    "quizTotal": 0,
    "updatedAt": "",
    "topics": [
      {
        "id": "t-12-1",
        "sectionId": "sec-12",
        "orderIndex": 1,
        "title": "Containers (Namespaces + cgroups) vs MicroVMs \u0026 V8 Isolates",
        "summary": "Isolation spectrum from shared-process V8 Isolates to Docker to Firecracker MicroVMs.",
        "keyDetails": "Use V8 Isolates (~0ms cold start) for trusted multi-tenant JS/Wasm, Docker for trusted services, and Firecracker MicroVMs for untrusted code sandboxes.",
        "prodFailure": "Running untrusted LLM-generated code in shared-kernel Docker risks host kernel escapes.",
        "status": "not_started",
        "confidence": 3,
        "updatedAt": ""
      },
      {
        "id": "t-12-2",
        "sectionId": "sec-12",
        "orderIndex": 2,
        "title": "Cloud Primitives, K8s Reconciliation \u0026 FinOps",
        "summary": "VPC, EBS vs S3, K8s control loops, Terraform apply traps, and cross-AZ/NAT egress.",
        "keyDetails": "K8s controllers continuously heal drift toward desired state. Route S3/ECR traffic via VPC Gateway Endpoints instead of NAT Gateways.",
        "prodFailure": "Pulling container images or S3 objects through a NAT Gateway across AZs silently doubles cloud bills.",
        "status": "not_started",
        "confidence": 2,
        "updatedAt": ""
      },
      {
        "id": "t-12-3",
        "sectionId": "sec-12",
        "orderIndex": 3,
        "title": "Content-Addressed Layers \u0026 OverlayFS Copy-on-Write",
        "summary": "SHA-256 Docker image caching and copy-on-write container filesystems.",
        "keyDetails": "OverlayFS shares read-only base layers across containers and copies a file to the writable upper layer only when modified.",
        "prodFailure": "Writing large temp files inside containers triggers CoW duplication and fills node overlay2 disk.",
        "status": "not_started",
        "confidence": 2,
        "updatedAt": ""
      }
    ]
  },
  {
    "id": "sec-13",
    "courseId": "course-systems-2027",
    "orderIndex": 13,
    "title": "13. AI Models as Systems \u0026 Speculative Decoding",
    "timeRange": "24:31 – 26:28",
    "subtitle": "HBM memory-bandwidth limits, continuous batching, quantization, agent loops \u0026 Speculative Decoding",
    "mentalModel": "Autoregressive LLM token decoding is bound by GPU HBM memory bandwidth, not FLOPS—serving optimizations maximize useful tokens per HBM weight pass.",
    "mentalModelBullets": [
      "Every decoded token streams billions of weights from HBM for a tiny multiply—so continuous batching shares 1 read across 32+ users.",
      "Quantization (FP16 → INT8/INT4) cuts VRAM 2–4× and boosts decode speed proportionally.",
      "Speculative Decoding pairs a tiny draft model (guesses K tokens) with parallel target verification—exact mirror of CPU branch prediction."
    ],
    "mermaidDiagram": "flowchart LR\n    DR[\"Tiny Draft Model\u003cbr/\u003e(Guesses K Tokens)\"] --\u003e|\"1 Parallel Pass\"| TGT[\"Large Target Model\u003cbr/\u003e(Verifies All K)\"]\n    TGT --\u003e|\"Accept Matches\"| OUT[\"2-3x Faster Output\"]\n    TGT --\u003e|\"Discard Misses\"| DR",
    "connectionHint": "How this connects: Speculative Decoding mirrors CPU Branch Prediction (Sec 3); Agents are tool-calling while loops.",
    "cliWarmup": "Compute KV-cache VRAM growth for 32 concurrent 8K-context requests vs HBM capacity on a 24GB GPU.",
    "deepDiveMd": "## 1. Why LLM Decoding Is HBM Memory-Bandwidth Bound\n\nWhen serving a 70-billion-parameter LLM, engineers often assume the bottleneck is GPU math (**FLOPS**). In reality, LLM inference has two completely different phases:\n\n1. **Prefill (Reading your prompt):** All prompt tokens are processed **in parallel** as large matrix-matrix multiplications → **Compute (FLOPS) bound**.\n2. **Decode (Generating output token-by-token):** Each generated token depends on the previous one. Generating **1 token** requires streaming **billions of weights from GPU HBM memory** into compute cores just to perform a tiny matrix-vector multiply! Because HBM bandwidth (~3 TB/s) takes far longer than the math itself, **decoding is Memory-Bandwidth Bound**.\n\n### Production Serving Optimizations\n- **Continuous Batching:** Instead of waiting for the longest user reply in a static batch to finish, continuous batching swaps finished requests out and new requests in **at every single token step**—so one HBM weight read serves 32+ users at once.\n- **Quantization (`FP16` → `INT8` / `INT4`):** Compresses weights from 16 bits down to 8 or 4 bits, cutting VRAM usage by 2–4× and speeding up HBM weight streaming proportionally.\n\n---\n\n## 2. Fine-Tuning vs. Distillation \u0026 Bounded Agent Loops\n\n### Choosing the Right Model Adaptation\n- **Pre-training:** Learns broad world knowledge and reasoning from trillions of tokens (months, millions of dollars).\n- **Fine-Tuning (LoRA / Full):** Adapts an existing model's tone, schema adherence, or domain style using thousands of curated examples.\n- **Distillation:** Trains a small, fast **student model** (e.g., 8B) to mimic the outputs of a giant **teacher model** (e.g., 70B+) for a narrow production task at 10× lower latency.\n\n### AI Agents Are Simply Bounded `while` Loops\nStrip away framework buzzwords and an AI Agent is a simple loop:\n\n```ts\n// TypeScript Agent Loop (with mandatory safety bounds!)\nfor (let step = 0; step \u003c MAX_STEPS; step++) {\n  const response = await llm.generate({ messages, tools });\n  if (!response.toolCalls.length) return response.text;\n\n  for (const call of response.toolCalls) {\n    const result = await executeToolWithTimeout(call, 8_000);\n    messages.push({ role: 'tool', id: call.id, content: result });\n  }\n}\nthrow new Error('Agent exceeded MAX_STEPS budget');\n```\n\nIn production (like RAG + tool-calling systems), **always** enforce `MAX_STEPS`, per-tool timeouts, and **idempotent** tool handlers—an unbounded agent loop can drain token budgets and repeat mutations indefinitely.\n\n---\n\n## 3. Speculative Decoding (CPU Branch Prediction in AI)\n\nBecause GPU decoding is HBM-bandwidth bound, verifying **5 candidate tokens** in one parallel forward pass takes almost the **exact same time** as generating **1 token**!\n\n**Speculative Decoding** exploits this directly (mirroring CPU Branch Prediction from Section 3):\n1. A tiny, ultra-fast **Draft Model** (e.g., 1B params) guesses the next $K$ tokens sequentially (`K = 4` or `5`).\n2. The huge **Target Model** (e.g., 70B params) scores all $K$ guessed tokens **in one single parallel forward pass**.\n3. Matching tokens are **accepted losslessly**; the first mismatch is discarded and replaced by the target model's true token.\n\nResult: **2× to 3× faster token generation** with **mathematically identical output quality**!",
    "stackTieIn": "Directly elevates your Duckie (production Gemini RAG + 20 native tools) architecture narrative.",
    "userNotes": "",
    "quizBestScore": 0,
    "quizTotal": 0,
    "updatedAt": "",
    "topics": [
      {
        "id": "t-13-1",
        "sectionId": "sec-13",
        "orderIndex": 1,
        "title": "HBM Bandwidth, Continuous Batching \u0026 Quantization",
        "summary": "Why LLM decode is memory-bound and how batching + INT8/INT4 boost throughput.",
        "keyDetails": "Prefill is compute-bound; token-by-token decode is HBM-bandwidth bound. Continuous batching swaps finished requests at every step.",
        "prodFailure": "Static batching forces short replies to wait on long ones, wasting GPU slots.",
        "status": "not_started",
        "confidence": 2,
        "updatedAt": ""
      },
      {
        "id": "t-13-2",
        "sectionId": "sec-13",
        "orderIndex": 2,
        "title": "Fine-Tuning vs Distillation \u0026 Bounded Agent Loops",
        "summary": "Choosing adaptation strategies and guarding tool-calling loops.",
        "keyDetails": "Always bound agent loops with max iterations, per-tool timeouts, and idempotent side effects.",
        "prodFailure": "Unbounded agent loops burn token budgets and repeat non-idempotent API mutations.",
        "status": "not_started",
        "confidence": 3,
        "updatedAt": ""
      },
      {
        "id": "t-13-3",
        "sectionId": "sec-13",
        "orderIndex": 3,
        "title": "Speculative Decoding (CPU Branch Prediction in AI)",
        "summary": "Draft model guesses K tokens sequentially; target model verifies all K in 1 pass.",
        "keyDetails": "Verifying K tokens takes nearly the same HBM read as generating 1 token, yielding lossless 2–3× speedups.",
        "prodFailure": "Low acceptance rate from a poorly aligned draft model adds wasted draft latency.",
        "status": "not_started",
        "confidence": 1,
        "updatedAt": ""
      }
    ]
  },
  {
    "id": "sec-14",
    "courseId": "course-systems-2027",
    "orderIndex": 14,
    "title": "14. Security \u0026 Cryptography",
    "timeRange": "26:29 – 28:35",
    "subtitle": "Trust boundaries, supply chain \u0026 reproducible builds, Argon2id, delegated agent auth, AES-GCM \u0026 PQC",
    "mentalModel": "Vulnerabilities happen where untrusted bytes cross into trusted interpreters; crypto separates integrity (hashes), authenticated secrecy (AEAD), and slow KDFs.",
    "mentalModelBullets": [
      "Defend trust boundaries: parameterized SQL, memory-safe languages + ASLR, lockfile hashes + Reproducible Builds.",
      "Hash passwords with slow memory-hard Argon2id/bcrypt; give AI agents scoped delegated tokens tied to the human.",
      "SHA-256 = integrity only; AES-256-GCM = confidentiality + tamper detection; ML-KEM (PQC) stops harvest-now-decrypt-later."
    ],
    "mermaidDiagram": "flowchart LR\n    USR[\"Human User\"] --\u003e|\"Scoped Delegated Token\"| AG[\"AI Agent\"]\n    AG --\u003e|\"Least-Privilege Claim\"| API[\"Backend API\u003cbr/\u003e(Verify Signature + Tenant)\"]\n    DATA[\"Sensitive Payload\"] --\u003e|\"AES-256-GCM\"| AEAD[\"Encrypted + Auth Tag\u003cbr/\u003e(Rejects Tampering)\"]",
    "connectionHint": "How this connects: Multi-tenant isolation in Postgres (Sec 9) depends on never trusting client-sent tenant IDs.",
    "cliWarmup": "npm audit --audit-level=high ; govulncheck ./...",
    "deepDiveMd": "## 1. Trust Boundaries \u0026 Supply Chain Defense\n\nAlmost every catastrophic security breach happens at a **Trust Boundary**—where untrusted external bytes cross into a trusted interpreter:\n\n- **SQL Injection:** Concatenating user strings into SQL lets input become SQL syntax. **Fix:** Always use parameterized queries (`$1`, `?`) so the DB driver keeps data strictly separate from SQL parsing.\n- **Buffer Overflows:** Writing past allocated memory bounds in C/C++ corrupts adjacent pointers/return addresses. **Fix:** Use memory-safe languages (**TypeScript, Go, Rust**) plus OS **ASLR** (Address Space Layout Randomization).\n- **Supply Chain Attacks:** Running `npm install` or `pip install` executes package lifecycle scripts with your full laptop or CI permissions. **Defenses:** Commit lockfile hashes (`package-lock.json`), minimize dependencies, run `npm audit` / `govulncheck ./...`, and use **Reproducible Builds** (proving a deployed binary matches audited source byte-for-byte).\n\n---\n\n## 2. Password Hashing \u0026 Delegated Tokens for AI Agents\n\n### Never Store Fast Hashes for Passwords\n`SHA-256` is designed to be **fast** (billions of hashes/sec on a GPU). If your database leaks, attackers crack `SHA-256` passwords in minutes.\n- Always use a slow, **memory-hard** Key Derivation Function (**`Argon2id`** or **`bcrypt`**) with a unique per-user cryptographic salt.\n- Never trust client-sent `userId` or `tenantId` fields in JSON bodies—always derive identity from a server-verified, signed token (`HttpOnly` HMAC cookie or JWT).\n\n### Delegated Auth for AI Agents\nWhen an AI agent calls APIs on behalf of a human user, **never give the agent a static super-admin API key**. If prompt injection tricks the agent, it could delete every tenant's data!\n- Issue **short-lived, scoped delegated tokens** carrying both `actor: \"agent-id\"` and `sub: \"human-user-id\"` with least-privilege permissions—capping the blast radius to only what that specific user authorized.\n\n---\n\n## 3. `SHA-256`, `AES-256-GCM`, E2EE Metadata \u0026 Post-Quantum Crypto\n\nKnow the exact job of each cryptographic primitive:\n\n| Primitive | What It Guarantees | What It Does NOT Do |\n| :--- | :--- | :--- |\n| **`SHA-256` (Hash)** | **Integrity:** Proves bytes were not modified (one-way fingerprint). | Does **not** encrypt or hide secrets. |\n| **`AES-256-GCM` (AEAD)** | **Confidentiality + Tamper Detection:** Encrypts data AND rejects any 1-bit ciphertext modification. | Does not hide message size or timing. |\n| **E2EE Messaging** | Hides message content from the server. | Still leaks **metadata** (who messaged whom, when, and how often). |\n| **PQC (`ML-KEM`)** | **Post-Quantum Key Exchange:** Stops *\"harvest encrypted TLS traffic today, decrypt with quantum computers later\"* attacks. | Does not fix weak app-layer auth or SQLi. |",
    "stackTieIn": "Protects Highspring multi-tenant SaaS boundaries and Duckie AI tool-execution permissions.",
    "userNotes": "",
    "quizBestScore": 0,
    "quizTotal": 0,
    "updatedAt": "",
    "topics": [
      {
        "id": "t-14-1",
        "sectionId": "sec-14",
        "orderIndex": 1,
        "title": "Trust Boundaries \u0026 Supply Chain Defense",
        "summary": "Parameterized SQL, ASLR + memory safety, lockfiles, and Reproducible Builds.",
        "keyDetails": "Reproducible builds prove a production binary matches exact audited source code without hidden build-time injection.",
        "prodFailure": "A typosquatted npm/PyPI package exfiltrates CI secrets during install.",
        "status": "not_started",
        "confidence": 3,
        "updatedAt": ""
      },
      {
        "id": "t-14-2",
        "sectionId": "sec-14",
        "orderIndex": 2,
        "title": "Argon2id Passwords \u0026 Delegated Agent Auth",
        "summary": "Slow memory-hard password hashing and least-privilege delegated tokens for AI agents.",
        "keyDetails": "Never trust client-supplied IDs; embed actor + delegator + narrow scopes inside short-lived signed tokens.",
        "prodFailure": "Granting an AI agent a static admin key turns prompt injection into full tenant wipeout.",
        "status": "not_started",
        "confidence": 2,
        "updatedAt": ""
      },
      {
        "id": "t-14-3",
        "sectionId": "sec-14",
        "orderIndex": 3,
        "title": "SHA-256, AES-256-GCM, E2EE Metadata \u0026 PQC (ML-KEM)",
        "summary": "Integrity vs AEAD encryption, metadata leaks, and post-quantum key exchange.",
        "keyDetails": "AES-GCM rejects modified ciphertext automatically. PQC (ML-KEM) protects today's captured TLS traffic from future quantum decryption.",
        "prodFailure": "Unauthenticated AES-CBC allows padding-oracle or bit-flipping tampering attacks.",
        "status": "not_started",
        "confidence": 2,
        "updatedAt": ""
      }
    ]
  },
  {
    "id": "sec-15",
    "courseId": "course-systems-2027",
    "orderIndex": 15,
    "title": "15. Performance, Tail Latency \u0026 Multi-Agent Thrashing",
    "timeRange": "28:36 – 32:21",
    "subtitle": "OpenTelemetry + pprof flame graphs, 80% utilization cliff, p99 amplification \u0026 KV-Cache thrashing",
    "mentalModel": "Never optimize blindly—trace one slow request end-to-end, keep utilization below the ~80% queueing cliff, and bound fan-out \u0026 AI concurrency.",
    "mentalModelBullets": [
      "Follow 1 slow request across Browser → LB → App → DB using OpenTelemetry traces and Go pprof flame graphs.",
      "Queueing Theory Cliff: crossing ~75–80% utilization explodes queue wait exponentially; fan-out of 20 p99 calls = 18.2% slow pages.",
      "Multi-Agent KV-Cache Thrashing mirrors 1960s OS swap thrashing—fix both with admission control."
    ],
    "mermaidDiagram": "flowchart LR\n    U[\"User Request\"] --\u003e|\"Fan-out N=20\"| SVC[\"20 Parallel Calls\u003cbr/\u003e(Each 1% slow)\"]\n    SVC --\u003e|\"1 - 0.99^20\"| P18[\"18.2% Slow User Pages\"]\n    KV[\"Overcommitted AI Agents\"] --\u003e|\"Evict \u0026 Recompute KV\"| THR[\"100% GPU Thrashing\u003cbr/\u003e(Fix: Admission Control)\"]",
    "connectionHint": "How this connects: 1960s OS Page Thrashing reappears directly as 2027 Multi-Agent KV-Cache Thrashing.",
    "cliWarmup": "go tool pprof -http=:8081 http://localhost:6060/debug/pprof/profile?seconds=15",
    "deepDiveMd": "## 1. End-to-End Tracing \u0026 Flame Graphs (Never Guess Performance)\n\nWhen an endpoint feels slow, guessing (\"maybe JSON parsing is slow?\") wastes days. Follow **one single slow request end-to-end** across every hop:\n\n$$\\text{Browser} \\longrightarrow \\text{DNS / TLS} \\longrightarrow \\text{Load Balancer} \\longrightarrow \\text{App} \\longrightarrow \\text{DB} \\longrightarrow \\text{Disk}$$\n\n- **Distributed Tracing (OpenTelemetry):** Attaches a `trace_id` across HTTP/Kafka boundaries, showing you immediately whether 450 ms was spent in DNS, TLS, an external API, or an unindexed SQL query.\n- **CPU \u0026 Heap Flame Graphs:** Once you know *which* service is slow, profile inside the process:\n  - **TypeScript / Node.js:** `node --prof` or Chrome DevTools Performance tab.\n  - **Go:** `net/http/pprof` + `go tool pprof -http=:8081 http://localhost:6060/debug/pprof/profile?seconds=15` to see exact hot functions and heap allocations.\n\n---\n\n## 2. The 80% Utilization Cliff \u0026 Tail Latency Amplification\n\n### Latency vs. Throughput \u0026 Queueing Theory\n- **Latency:** Time to complete **1 request** (e.g., 20 ms).\n- **Throughput:** Requests completed **per second** (e.g., 5,000 RPS).\n\nMany teams run servers at 90% CPU thinking they are saving money. **Queueing Theory (M/M/1)** proves why this fails: average queue wait scales with $\\frac{\\rho}{1 - \\rho}$, where $\\rho$ is utilization.\n- At **50% utilization**, wait factor $= 1\\times$.\n- At **80% utilization**, wait factor $= 4\\times$.\n- Past **~75–80% utilization (the Utilization Cliff)**, tiny traffic ripples cause queue wait times to **explode exponentially**! Always provision headroom.\n\n### Tail Latency Amplification ($1 - 0.99^N$)\nSuppose your API gateway fans out in parallel to **$N = 20$ backend calls** to render one dashboard, and each call is fast 99% of the time (only 1% slow at p99). What is the chance the user experiences a slow page?\n\n$$P(\\text{slow page}) = 1 - 0.99^{20} \\approx \\mathbf{18.2\\%}$$\n\nNearly **1 in 5 users** sees tail latency! Mitigate fan-out amplification with caching, bounded parallelism, and **hedged requests** (firing a backup read if primary doesn't reply within p95).\n\n---\n\n## 3. 1960s OS Thrashing → 2027 Multi-Agent KV-Cache Thrashing\n\nIn 1960s operating systems, running too many programs whose combined working set exceeded physical RAM caused **Thrashing**: the OS spent 100% of its time swapping pages out to disk and reading them right back in, doing zero useful work.\n\nIn **2027 multi-agent LLM servers**, the exact same pathology returns inside GPU VRAM:\n1. Agent A fills part of GPU KV cache, pauses for a tool call, and Agent B starts running.\n2. When VRAM fills up, the server **evicts Agent A's KV cache** to make room for Agent B.\n3. Agent A finishes its tool call and resumes—forcing the GPU to **recompute Agent A's entire prompt from scratch**, evicting Agent B in the process!\n4. The cluster burns **100% GPU** on redundant KV recomputation with near-zero forward progress.\n\n**The Fix (Same as 1960s OS Scheduling):** **Admission Control**—cap active concurrent agents so the combined KV working set fits comfortably inside GPU VRAM!\n\n---\n\n### Your Daily 2027 Systems Habit\n1. **Pick 1 dark area adjacent to your daily work** (e.g., Postgres MVCC if you write SQL, Node event loop if you write TS, Go G-M-P if you write Go).\n2. **Stay there until you can explain it without hand-waving.**\n3. **Once a day, map 1 new tool onto this map:** *What problem does it solve, and which older layer solved this exact problem decades ago?*",
    "stackTieIn": "Use Go pprof + OpenTelemetry in production services and cite the 1 - 0.99^N tail amplification formula in HLD reviews.",
    "userNotes": "",
    "quizBestScore": 0,
    "quizTotal": 0,
    "updatedAt": "",
    "topics": [
      {
        "id": "t-15-1",
        "sectionId": "sec-15",
        "orderIndex": 1,
        "title": "End-to-End Tracing \u0026 Flame Graphs (OTel / pprof)",
        "summary": "Pinpointing exact latency hops across Browser → LB → App → DB → Disk.",
        "keyDetails": "Distributed traces find which service stalled; flame graphs reveal which function allocated memory or burned CPU.",
        "prodFailure": "Micro-optimizing a 1ms helper when 400ms is spent in an N+1 SQL query.",
        "codeSnippet": "import _ \"net/http/pprof\"\n// go tool pprof -http=:8081 http://localhost:6060/debug/pprof/profile?seconds=30",
        "codeLang": "go",
        "status": "not_started",
        "confidence": 2,
        "updatedAt": ""
      },
      {
        "id": "t-15-2",
        "sectionId": "sec-15",
        "orderIndex": 2,
        "title": "80% Utilization Cliff \u0026 Tail Latency Amplification",
        "summary": "Exponential M/M/1 queueing past ~80% utilization and 1 - 0.99^N fan-out math.",
        "keyDetails": "With 20 parallel calls each having 1% tail risk, 1 - 0.99^20 ≈ 18.2% of requests hit a slow tail. Mitigate with headroom + hedged requests.",
        "prodFailure": "Running services at 90% CPU triggers sudden exponential latency collapse on minor spikes.",
        "status": "not_started",
        "confidence": 2,
        "updatedAt": ""
      },
      {
        "id": "t-15-3",
        "sectionId": "sec-15",
        "orderIndex": 3,
        "title": "1960s OS Thrashing → Multi-Agent KV-Cache Thrashing",
        "summary": "When overcommitted agents evict and recompute KV caches in a loop.",
        "keyDetails": "Just like RAM swap thrashing, running too many concurrent agents forces endless KV eviction \u0026 prefill recomputation. Fix: admission control.",
        "prodFailure": "Accepting unbounded agent runs drops useful GPU throughput near zero.",
        "status": "not_started",
        "confidence": 1,
        "updatedAt": ""
      }
    ]
  }
];

export const SEED_QUESTIONS: QuizQuestion[] = [
  {
    "id": "q-00-1",
    "sectionId": "sec-00",
    "orderIndex": 1,
    "question": "What problem did vLLM's PagedAttention borrow 1960s OS virtual memory paging to solve?",
    "options": [
      "Slow disk I/O during weight loading",
      "62–80% VRAM waste from contiguous max-length KV cache pre-allocation",
      "CPU branch misprediction in tokenizers",
      "TLS handshake latency between GPUs"
    ],
    "correctIndex": 1,
    "explanation": "Pre-reserving contiguous VRAM for max output length wasted 62–80% of memory via internal fragmentation. PagedAttention allocates fixed KV blocks on demand via a block table."
  },
  {
    "id": "q-00-2",
    "sectionId": "sec-00",
    "orderIndex": 2,
    "question": "According to the Dark Map mental model, what are the 3 core questions to ask when debugging any production system?",
    "options": [
      "Which framework, ORM, and CSS library are used?",
      "Where do the bytes live, what is the system waiting on, and where can it fail?",
      "How many microservices, pods, and repos exist?",
      "What language, linter, and CI runner built it?"
    ],
    "correctIndex": 1,
    "explanation": "Tracing where data resides (cache/RAM/SSD), what resource is blocking (CPU/lock/I/O), and which boundary can fail cuts straight to root cause."
  },
  {
    "id": "q-00-3",
    "sectionId": "sec-00",
    "orderIndex": 3,
    "question": "Which classic primitive enables vLLM to share prompt KV cache safely across multiple requests using the same system prompt?",
    "options": [
      "DNS round-robin",
      "Copy-on-Write block sharing via the KV block table",
      "HTTP/1.1 pipelining",
      "IEEE-754 rounding"
    ],
    "correctIndex": 1,
    "explanation": "Just like OS fork() shares read-only physical pages until written, PagedAttention lets multiple requests point to the same physical prefix KV blocks."
  },
  {
    "id": "q-00-4",
    "sectionId": "sec-00",
    "orderIndex": 4,
    "question": "Why does recognizing cross-layer patterns accelerate learning 2027 technologies?",
    "options": [
      "Because all 2027 tools are written in C",
      "Most modern infra systems transplant proven primitives (paging, WAL, AIMD, SIMD) into new domains",
      "Old tools never get updated",
      "You never have to read documentation"
    ],
    "correctIndex": 1,
    "explanation": "Once you master the underlying primitive (append-only log, paging, AIMD, speculation), new systems become recognizable combinations."
  },
  {
    "id": "q-00-5",
    "sectionId": "sec-00",
    "orderIndex": 5,
    "question": "Which older primitive directly inspired Netflix's Adaptive Concurrency Limits?",
    "options": [
      "B+Tree splits",
      "TCP Congestion Control (AIMD / RTT feedback)",
      "Git SHA-1 blobs",
      "V8 Hidden Classes"
    ],
    "correctIndex": 1,
    "explanation": "Netflix's concurrency-limits library mirrors TCP congestion control by adjusting concurrency limits dynamically based on live latency."
  },
  {
    "id": "q-01-1",
    "sectionId": "sec-01",
    "orderIndex": 1,
    "question": "Why does `git rebase` create brand-new commit hashes instead of moving existing commits?",
    "options": [
      "Git locks old files read-only",
      "Commits are immutable because the parent hash is part of the commit's SHA content hash",
      "Branches store timestamps instead of hashes",
      "git rebase deletes .git/objects"
    ],
    "correctIndex": 1,
    "explanation": "Changing a commit's parent changes its content hash, so rebase replays diffs as brand-new commits and moves the branch pointer."
  },
  {
    "id": "q-01-2",
    "sectionId": "sec-01",
    "orderIndex": 2,
    "question": "How long do old commits from a bad rebase typically stay recoverable in `.git`, and which command finds them?",
    "options": [
      "Deleted immediately; unrecoverable",
      "Roughly 30 days; recoverable via git reflog",
      "1 hour; recoverable via git status",
      "Forever; recoverable via git blame"
    ],
    "correctIndex": 1,
    "explanation": "Unreachable commits remain in .git/objects until git gc prunes them (~30 days by default) and can be found via `git reflog`."
  },
  {
    "id": "q-01-3",
    "sectionId": "sec-01",
    "orderIndex": 3,
    "question": "What is a Git branch internally inside `.git/refs/heads/`?",
    "options": [
      "A full copy of the repository files",
      "A tiny 41-byte text file holding a single commit SHA hash",
      "A SQLite table",
      "A compressed tarball of diffs"
    ],
    "correctIndex": 1,
    "explanation": "A branch is literally a 41-byte pointer file (40 hex chars + newline) naming a single commit hash."
  },
  {
    "id": "q-01-4",
    "sectionId": "sec-01",
    "orderIndex": 4,
    "question": "Why can a build cache (Turborepo, Bazel, Go cache) produce stale or wrong artifacts ('when a cache lies')?",
    "options": [
      "CPU L1 cache overflow",
      "Undeclared inputs like ambient env vars, timestamps, or network fetches were omitted from the cache key",
      "Git branches expired",
      "POSIX pipes ran out of buffer"
    ],
    "correctIndex": 1,
    "explanation": "Build caches only invalidate when tracked inputs change; untracked ambient env vars or network state cause false cache hits."
  },
  {
    "id": "q-01-5",
    "sectionId": "sec-01",
    "orderIndex": 5,
    "question": "Which POSIX signal cannot be caught by your Go/Node server for graceful shutdown?",
    "options": [
      "SIGINT",
      "SIGTERM",
      "SIGKILL (kill -9)",
      "SIGHUP"
    ],
    "correctIndex": 2,
    "explanation": "SIGKILL is handled directly by the kernel and terminates the process immediately without letting `srv.Shutdown` drain requests."
  },
  {
    "id": "q-02-1",
    "sectionId": "sec-02",
    "orderIndex": 1,
    "question": "Why can a C compiler legally delete `if (ptr == NULL) return;` if `int x = *ptr;` appeared right before it?",
    "options": [
      "NULL is invalid in C",
      "Dereferencing NULL is Undefined Behavior, so the optimizer assumes ptr is provably non-NULL",
      "The linker deletes all null checks",
      "C executes if statements first"
    ],
    "correctIndex": 1,
    "explanation": "Compilers assume valid programs never trigger Undefined Behavior; once *ptr executes, ptr != NULL is treated as guaranteed."
  },
  {
    "id": "q-02-2",
    "sectionId": "sec-02",
    "orderIndex": 2,
    "question": "What is Go's garbage collector primarily tuned for?",
    "options": [
      "Zero heap allocations",
      "Ultra-low Stop-the-World pauses (\u003c1ms) using Concurrent Tri-Color Mark-and-Sweep",
      "Manual free() calls",
      "Reference counting"
    ],
    "correctIndex": 1,
    "explanation": "Go uses a non-generational Concurrent Tri-Color Mark-and-Sweep collector prioritizing sub-millisecond STW latency."
  },
  {
    "id": "q-02-3",
    "sectionId": "sec-02",
    "orderIndex": 3,
    "question": "Why does keeping JavaScript object shapes consistent make V8 (Node.js / Chrome) faster?",
    "options": [
      "It skips TCP handshakes",
      "V8's TurboFan JIT compiles machine code assuming fixed hidden classes and deoptimizes if shapes mutate",
      "It disables the Young Generation GC",
      "It compiles JS into Go binaries"
    ],
    "correctIndex": 1,
    "explanation": "Consistent property layouts let TurboFan use inline caches and optimized machine offsets; changing shapes forces deoptimization back to bytecode."
  },
  {
    "id": "q-02-4",
    "sectionId": "sec-02",
    "orderIndex": 4,
    "question": "What does `go build -ldflags=\"-s -w\"` strip from a Go binary to reduce file size?",
    "options": [
      "The Go garbage collector",
      "Symbol tables and DWARF debug information",
      "The standard library",
      "Goroutine stack frames"
    ],
    "correctIndex": 1,
    "explanation": "`-s` omits the symbol table/debug info and `-w` omits DWARF debugging tables while keeping the Go runtime intact."
  },
  {
    "id": "q-02-5",
    "sectionId": "sec-02",
    "orderIndex": 5,
    "question": "In V8's Generational GC, why are most allocations cleaned cheaply by the Scavenger?",
    "options": [
      "Because most objects die young in the Young Generation",
      "Because Old Generation objects are stored on SSD",
      "Because Node.js runs GC in Python",
      "Because Promises never allocate"
    ],
    "correctIndex": 0,
    "explanation": "The generational hypothesis holds that most objects are short-lived; Scavenger quickly copies only surviving Young Gen objects."
  },
  {
    "id": "q-03-1",
    "sectionId": "sec-03",
    "orderIndex": 1,
    "question": "How much memory does a CPU load on a RAM cache miss, and roughly how slow is DRAM vs L1 cache?",
    "options": [
      "1 byte; ~2× slower",
      "64-byte cache line; ~100× slower (~80–100ns vs ~1ns)",
      "4KB page; ~10,000× slower",
      "8 bytes; same speed"
    ],
    "correctIndex": 1,
    "explanation": "Modern CPUs load full 64-byte cache lines; DRAM (~80–100ns) is roughly 100× slower than L1 SRAM (~1ns)."
  },
  {
    "id": "q-03-2",
    "sectionId": "sec-03",
    "orderIndex": 2,
    "question": "Why does iterating a contiguous array/slice crush a pointer-chasing linked list on modern CPUs?",
    "options": [
      "Linked lists cannot store integers",
      "Sequential array access gets spatial locality \u0026 hardware prefetching inside 64-byte cache lines",
      "Arrays bypass the CPU registers",
      "Linked lists use SIMD automatically"
    ],
    "correctIndex": 1,
    "explanation": "Contiguous items share 64-byte cache lines and trigger predictable hardware prefetching; random heap pointers stall waiting on DRAM."
  },
  {
    "id": "q-03-3",
    "sectionId": "sec-03",
    "orderIndex": 3,
    "question": "What happens inside a CPU when branch prediction guesses an `if` condition wrong?",
    "options": [
      "The OS kills the process",
      "Speculative work is discarded via a pipeline flush",
      "The branch is converted to SIMD",
      "DRAM switches to L1 cache"
    ],
    "correctIndex": 1,
    "explanation": "Speculative instructions executed down the wrong branch must be flushed from the pipeline, wasting ~15–20 cycles."
  },
  {
    "id": "q-03-4",
    "sectionId": "sec-03",
    "orderIndex": 4,
    "question": "What does SIMD (AVX-512 / NEON) enable a single CPU core to do?",
    "options": [
      "Bypass virtual memory",
      "Execute one math instruction across 4–16 packed values in a single cycle",
      "Run 16 OS processes without context switches",
      "Eliminate disk fsync"
    ],
    "correctIndex": 1,
    "explanation": "Single Instruction, Multiple Data applies vector operations concurrently across wide vector registers."
  },
  {
    "id": "q-03-5",
    "sectionId": "sec-03",
    "orderIndex": 5,
    "question": "Why should monetary balances never be stored as IEEE-754 `float64`?",
    "options": [
      "float64 only stores negative numbers",
      "Binary floats cannot represent base-10 fractions like 0.1 accurately and aren't associative under rounding",
      "SQL databases forbid floats",
      "float64 is slower than SSD"
    ],
    "correctIndex": 1,
    "explanation": "0.1 + 0.2 evaluates to 0.30000000000000004 in binary float64; always store integer minor units (paise/cents) or fixed-point decimals."
  },
  {
    "id": "q-04-1",
    "sectionId": "sec-04",
    "orderIndex": 1,
    "question": "When `write(fd, data)` returns OK in Linux, where is the data actually located?",
    "options": [
      "Durably flashed to NVMe NAND",
      "Only in the kernel's RAM Page Cache until fsync() flushes dirty pages",
      "In CPU L1 cache forever",
      "Replicated to another AZ"
    ],
    "correctIndex": 1,
    "explanation": "Linux buffers writes in volatile RAM Page Cache; databases call `fsync()` to guarantee durability on physical storage."
  },
  {
    "id": "q-04-2",
    "sectionId": "sec-04",
    "orderIndex": 2,
    "question": "What Linux exit code indicates a container or process was terminated by the OOM Killer (SIGKILL)?",
    "options": [
      "Exit code 1",
      "Exit code 137 (128 + SIGKILL 9)",
      "Exit code 404",
      "Exit code 0"
    ],
    "correctIndex": 1,
    "explanation": "SIGKILL (signal 9) produces shell/container exit status 128 + 9 = 137."
  },
  {
    "id": "q-04-3",
    "sectionId": "sec-04",
    "orderIndex": 3,
    "question": "`df` shows 100% disk full while `du` shows plenty of free space. Which command finds the deleted-but-open culprit?",
    "options": [
      "top -H",
      "lsof +L1",
      "git status",
      "nslookup"
    ],
    "correctIndex": 1,
    "explanation": "`lsof +L1` lists unlinked files still held open by running processes whose disk blocks haven't been freed yet."
  },
  {
    "id": "q-04-4",
    "sectionId": "sec-04",
    "orderIndex": 4,
    "question": "How does Linux eBPF run user-provided code safely inside kernel space without crashing the OS?",
    "options": [
      "It runs inside Docker containers",
      "A kernel Verifier proves bounded loops \u0026 valid memory access before JIT compilation",
      "It runs inside Node.js",
      "It disables interrupts permanently"
    ],
    "correctIndex": 1,
    "explanation": "The eBPF Verifier statically proves termination and memory safety before JIT-compiling bytecode to native kernel machine code."
  },
  {
    "id": "q-04-5",
    "sectionId": "sec-04",
    "orderIndex": 5,
    "question": "What bottleneck does `io_uring` solve for high-throughput Linux I/O?",
    "options": [
      "DNS TTL expiration",
      "Per-operation syscall trap overhead, via shared submission/completion ring buffers",
      "IEEE-754 rounding",
      "CORS preflight checks"
    ],
    "correctIndex": 1,
    "explanation": "`io_uring` lets user space and kernel exchange hundreds of async I/O operations via shared ring buffers with minimal syscalls."
  },
  {
    "id": "q-05-1",
    "sectionId": "sec-05",
    "orderIndex": 1,
    "question": "Why can updating two completely separate struct fields `a` and `b` from two threads perform WORSE than 1 thread?",
    "options": [
      "Go locks all global variables",
      "False Sharing: `a` and `b` sit in the same 64-byte cache line, invalidating L1 caches across cores",
      "OS threads share the same 8MB stack",
      "CAS disables CPU cores"
    ],
    "correctIndex": 1,
    "explanation": "Hardware cache coherency tracks 64-byte lines; adjacent independent fields ping-pong ownership between CPU cores."
  },
  {
    "id": "q-05-2",
    "sectionId": "sec-05",
    "orderIndex": 2,
    "question": "What does the atomic Compare-and-Swap (CAS) CPU instruction guarantee?",
    "options": [
      "Updates *addr from old to new ONLY if *addr still equals old, atomically",
      "Sleeps the thread for 10ms",
      "Flushes dirty pages to disk",
      "Prevents all deadlocks globally"
    ],
    "correctIndex": 0,
    "explanation": "CAS (`LOCK CMPXCHG`) performs an indivisible check-and-set, forming the hardware root of mutexes and lock-free loops."
  },
  {
    "id": "q-05-3",
    "sectionId": "sec-05",
    "orderIndex": 3,
    "question": "In Go's G-M-P scheduler, what happens when a goroutine blocks on network I/O?",
    "options": [
      "The OS thread blocks and stays idle",
      "Go's netpoller parks the goroutine and immediately schedules another goroutine on that OS thread",
      "The runtime spawns a new 8MB thread",
      "The GC pauses all goroutines"
    ],
    "correctIndex": 1,
    "explanation": "Go integrates epoll/kqueue into its netpoller so network-blocked goroutines yield cleanly without tying up OS threads."
  },
  {
    "id": "q-05-4",
    "sectionId": "sec-05",
    "orderIndex": 4,
    "question": "Why do OS mutexes use Linux `futex` instead of pure spinlocks for longer waits?",
    "options": [
      "To burn 100% CPU",
      "To park waiting threads in the kernel so they don't waste CPU spinning",
      "To allocate more stack memory",
      "To bypass virtual memory"
    ],
    "correctIndex": 1,
    "explanation": "`futex` avoids burning CPU cycles by putting contended threads to sleep until unlocked."
  },
  {
    "id": "q-05-5",
    "sectionId": "sec-05",
    "orderIndex": 5,
    "question": "Why can one CPU core observe another core's writes out of source-code order without synchronization?",
    "options": [
      "TCP drops local RAM packets",
      "Both compilers and CPUs reorder independent reads/writes unless fenced via mutexes, channels, or atomics",
      "Go ignores variable types",
      "L1 cache is read-only"
    ],
    "correctIndex": 1,
    "explanation": "Store buffers and out-of-order execution reorder memory operations unless explicit synchronization establishes happens-before order."
  },
  {
    "id": "q-06-1",
    "sectionId": "sec-06",
    "orderIndex": 1,
    "question": "Why does calling `fs.readFileSync()` or parsing a massive JSON string inside a Node.js HTTP handler impact ALL users?",
    "options": [
      "Postgres locks globally",
      "Node.js runs JavaScript for every concurrent request on a single Event Loop thread",
      "V8 shuts down libuv",
      "TCP drops all keep-alives"
    ],
    "correctIndex": 1,
    "explanation": "Blocking the single Event Loop thread halts callback execution for every other active client on that server process."
  },
  {
    "id": "q-06-2",
    "sectionId": "sec-06",
    "orderIndex": 2,
    "question": "How much time does a desktop UI thread have per frame to sustain smooth 60 FPS scrolling?",
    "options": [
      "100 ms",
      "16.6 ms (8.3 ms at 120 FPS)",
      "1 second",
      "1 µs"
    ],
    "correctIndex": 1,
    "explanation": "1000 ms / 60 frames = 16.6 ms per frame budget for input, layout, paint, and compositing."
  },
  {
    "id": "q-06-3",
    "sectionId": "sec-06",
    "orderIndex": 3,
    "question": "What is the right way to handle CPU-intensive PDF generation or heavy crypto in a Node.js backend?",
    "options": [
      "Use sync functions for speed",
      "Offload to Worker Threads, a background job queue, or a Go/Rust worker service",
      "Increase HTTP timeout to 10 minutes",
      "Disable garbage collection"
    ],
    "correctIndex": 1,
    "explanation": "Offloading heavy CPU tasks keeps the main Node event loop free to serve fast I/O-bound requests."
  },
  {
    "id": "q-06-4",
    "sectionId": "sec-06",
    "orderIndex": 4,
    "question": "Where does Node.js execute non-blocking disk/DNS/async OS work behind the scenes?",
    "options": [
      "Inside the browser DOM",
      "In the OS kernel / libuv thread pool while JS resumes when callbacks queue",
      "Inside V8 hidden classes",
      "Inside Git objects"
    ],
    "correctIndex": 1,
    "explanation": "libuv delegates async OS I/O and thread-pool operations off the JS thread, queuing completion callbacks onto the event loop."
  },
  {
    "id": "q-06-5",
    "sectionId": "sec-06",
    "orderIndex": 5,
    "question": "Which security/perf bug can freeze a Node.js event loop even on a tiny string input?",
    "options": [
      "Catastrophic backtracking Regular Expression (ReDoS)",
      "Parameterized SQL",
      "HTTP 304 Not Modified",
      "Using const instead of let"
    ],
    "correctIndex": 0,
    "explanation": "Exponential regex backtracking executes synchronously on the single JS thread, locking up the entire server."
  },
  {
    "id": "q-07-1",
    "sectionId": "sec-07",
    "orderIndex": 1,
    "question": "What transport bottleneck does HTTP/3 (QUIC over UDP) eliminate compared to HTTP/2 over TCP?",
    "options": [
      "TLS encryption",
      "TCP Head-of-Line blocking where 1 lost packet stalls all multiplexed streams",
      "DNS resolution",
      "CORS headers"
    ],
    "correctIndex": 1,
    "explanation": "HTTP/2 shares one ordered TCP stream across all requests, so 1 dropped packet blocks every stream; QUIC isolates loss per stream."
  },
  {
    "id": "q-07-2",
    "sectionId": "sec-07",
    "orderIndex": 2,
    "question": "What is the exact difference between HTTP `502 Bad Gateway` and `504 Gateway Timeout` at a load balancer?",
    "options": [
      "502 = invalid/broken upstream response or reset; 504 = upstream took too long to reply",
      "502 = client auth error; 504 = disk full",
      "They mean the exact same thing",
      "504 = TLS cert expired"
    ],
    "correctIndex": 0,
    "explanation": "502 indicates a malformed/reset response from upstream (often keep-alive race or crash); 504 indicates the proxy timeout elapsed waiting."
  },
  {
    "id": "q-07-3",
    "sectionId": "sec-07",
    "orderIndex": 3,
    "question": "What does a valid TLS certificate actually prove, and what does it NOT prove?",
    "options": [
      "Proves the server has zero bugs",
      "Proves domain ownership (via CA) \u0026 encrypts traffic, NOT that the site is trustworthy or bug-free",
      "Proves the DB uses fsync",
      "Replaces password hashing"
    ],
    "correctIndex": 1,
    "explanation": "Phishing domains can get valid CA certificates too; TLS authenticates the domain and encrypts transport."
  },
  {
    "id": "q-07-4",
    "sectionId": "sec-07",
    "orderIndex": 4,
    "question": "Why can one expired key or mismatched DS record in DNSSEC take an entire site offline?",
    "options": [
      "Browsers delete CSS",
      "Validating recursive resolvers reject unsigned/invalid signatures even when origin servers are healthy",
      "TCP switches to UDP",
      "TLS forces 504"
    ],
    "correctIndex": 1,
    "explanation": "DNSSEC validation failure returns SERVFAIL from resolvers, making the domain unresolvable."
  },
  {
    "id": "q-07-5",
    "sectionId": "sec-07",
    "orderIndex": 5,
    "question": "Which 3 DNS/crypto records prevent transactional emails from landing in spam?",
    "options": [
      "TCP, UDP, QUIC",
      "SPF, DKIM, and DMARC",
      "CORS, CSP, HSTS",
      "WAL, MVCC, VACUUM"
    ],
    "correctIndex": 1,
    "explanation": "SPF lists authorized sender IPs, DKIM cryptographically signs headers/body, and DMARC sets failure alignment policy."
  },
  {
    "id": "q-08-1",
    "sectionId": "sec-08",
    "orderIndex": 1,
    "question": "In the browser event loop, what runs immediately after the Call Stack clears and BEFORE the next Macrotask (`setTimeout`)?",
    "options": [
      "All queued Microtasks (Promises)",
      "10 Macrotasks",
      "WebAssembly GC",
      "DNS prefetch"
    ],
    "correctIndex": 0,
    "explanation": "Every turn drains the entire Microtask queue before rendering (if due) and moving to the next single Macrotask."
  },
  {
    "id": "q-08-2",
    "sectionId": "sec-08",
    "orderIndex": 2,
    "question": "Which CSS properties can animate purely on the GPU compositor without re-running expensive Layout or Paint?",
    "options": [
      "width and top",
      "transform and opacity",
      "margin and padding",
      "font-size and border-width"
    ],
    "correctIndex": 1,
    "explanation": "`transform` and `opacity` skip Layout and Paint, running directly on GPU composite layers at 60/120 FPS."
  },
  {
    "id": "q-08-3",
    "sectionId": "sec-08",
    "orderIndex": 3,
    "question": "What causes 'layout thrashing' in browser JavaScript?",
    "options": [
      "Using CSS variables",
      "Interleaving DOM style writes and synchronous geometry reads (like offsetHeight) inside a loop",
      "Using React Query",
      "Compressing images"
    ],
    "correctIndex": 1,
    "explanation": "Reading geometry after a style mutation forces the browser to compute Layout synchronously right away."
  },
  {
    "id": "q-08-4",
    "sectionId": "sec-08",
    "orderIndex": 4,
    "question": "What primary advantage do React Server Components (RSC) provide over traditional client-side SPAs?",
    "options": [
      "Zero server CPU usage",
      "Data-fetching components execute strictly on the server with zero client JS bundle cost",
      "They eliminate PostgreSQL",
      "They run inside eBPF"
    ],
    "correctIndex": 1,
    "explanation": "RSC renders server-only components on the backend without shipping their code or dependencies to the browser bundle."
  },
  {
    "id": "q-08-5",
    "sectionId": "sec-08",
    "orderIndex": 5,
    "question": "What is the correct order of stages in the browser Critical Rendering Path?",
    "options": [
      "Paint → Layout → DOM → Composite",
      "HTML/CSS Parse → Render Tree → Layout → Paint → GPU Composite",
      "Composite → JS → CSSOM → Layout",
      "Macrotask → Layout → Microtask"
    ],
    "correctIndex": 1,
    "explanation": "The browser parses HTML/CSS into DOM+CSSOM, builds the Render Tree, computes box geometry (Layout), Paints pixels, and GPU-Composites layers."
  },
  {
    "id": "q-09-1",
    "sectionId": "sec-09",
    "orderIndex": 1,
    "question": "Why can a PostgreSQL table keep growing on disk under heavy UPDATE/DELETE churn even if live row count stays constant?",
    "options": [
      "B+Trees cannot delete keys",
      "MVCC writes new row versions and leaves dead tuples until AUTOVACUUM marks space reusable",
      "Postgres embeds query logs inside tables",
      "WAL files sit inside table columns"
    ],
    "correctIndex": 1,
    "explanation": "MVCC preserves old tuples for active snapshots; if vacuum lags or long transactions block it, dead tuples cause table bloat."
  },
  {
    "id": "q-09-2",
    "sectionId": "sec-09",
    "orderIndex": 2,
    "question": "Why does Postgres write to the sequential WAL + `fsync` before modifying 8KB B+Tree data pages?",
    "options": [
      "To skip indexes",
      "Sequential appends + fsync are fast and guarantee crash recovery if power fails mid-page-write",
      "To compress JSON",
      "To avoid MVCC"
    ],
    "correctIndex": 1,
    "explanation": "Random 8KB page updates are slow and tear-prone; WAL guarantees durability so dirty pages can flush asynchronously."
  },
  {
    "id": "q-09-3",
    "sectionId": "sec-09",
    "orderIndex": 3,
    "question": "Why do ClickHouse and DuckDB run analytical `SUM(price)` queries 10–100× faster than Postgres?",
    "options": [
      "They skip SQL parsing",
      "Columnar storage packs values contiguously into CPU cache lines and executes vectorized SIMD instructions",
      "They store all data in DNS",
      "They disable locks globally"
    ],
    "correctIndex": 1,
    "explanation": "Column stores avoid loading unused columns and run SIMD vector operations across tight L1/L2 cache batches."
  },
  {
    "id": "q-09-4",
    "sectionId": "sec-09",
    "orderIndex": 4,
    "question": "When should you prefer `WHERE id = $1 AND version = $2` (Optimistic Locking → HTTP 409) vs `SELECT ... FOR UPDATE`?",
    "options": [
      "Optimistic when contention is low/moderate; FOR UPDATE when hot rows face heavy simultaneous contention (like flash-sale tickets)",
      "FOR UPDATE for read-only dashboards",
      "Optimistic only in NoSQL",
      "Never use either"
    ],
    "correctIndex": 0,
    "explanation": "Optimistic locking avoids holding row locks across app logic and returns HTTP 409 on rare conflicts; FOR UPDATE serializes high-contention mutations cleanly."
  },
  {
    "id": "q-09-5",
    "sectionId": "sec-09",
    "orderIndex": 5,
    "question": "How can a fast Postgres query suddenly become 100× slower overnight with ZERO code deployments?",
    "options": [
      "HTML CSSOM changed",
      "Table statistics (ANALYZE) or data skew drifted, causing the Query Planner to flip from Index Scan to Seq Scan",
      "Go binary stripped symbols",
      "CPU L1 doubled"
    ],
    "correctIndex": 1,
    "explanation": "Postgres chooses plans from pg_statistic cost estimates; growth or skew can trigger a sudden plan flip."
  },
  {
    "id": "q-10-1",
    "sectionId": "sec-10",
    "orderIndex": 1,
    "question": "How do storage systems reject delayed writes from a stale partitioned leader after a GC pause?",
    "options": [
      "Comparing time.Now() timestamps",
      "Using monotonically increasing fencing tokens so storage rejects older epochs",
      "Restarting client browsers",
      "Disabling TCP ACKs"
    ],
    "correctIndex": 1,
    "explanation": "Physical clocks drift via NTP; monotonic fencing tokens issued per lease let storage reject any stale leader."
  },
  {
    "id": "q-10-2",
    "sectionId": "sec-10",
    "orderIndex": 2,
    "question": "Why is writing to Postgres and then producing to Kafka in app code prone to dual-write bugs?",
    "options": [
      "Kafka does not support JSON",
      "If the app crashes between the DB commit and Kafka publish, the two systems diverge permanently",
      "Postgres blocks TCP",
      "CRDTs overwrite Kafka"
    ],
    "correctIndex": 1,
    "explanation": "Use the Transactional Outbox + CDC (Debezium tailing Postgres WAL) so DB state and event stream stay atomic."
  },
  {
    "id": "q-10-3",
    "sectionId": "sec-10",
    "orderIndex": 3,
    "question": "What single data structure unifies Postgres WAL, Kafka Partitions, and Raft Consensus?",
    "options": [
      "Red-Black Tree",
      "The Append-Only Log",
      "Hash Table with chaining",
      "Graph adjacency matrix"
    ],
    "correctIndex": 1,
    "explanation": "All three rely on an ordered, immutable append-only log for sequential throughput and deterministic replay."
  },
  {
    "id": "q-10-4",
    "sectionId": "sec-10",
    "orderIndex": 4,
    "question": "Why can't you tell if Server B crashed vs experienced a 15-second GC pause over an asynchronous network?",
    "options": [
      "Partial failure: both look identical as an unanswered timeout from the caller's perspective",
      "Because TLS encrypts ping packets",
      "Because HTTP/3 disables ACKs",
      "Because Go has no timers"
    ],
    "correctIndex": 0,
    "explanation": "Timeout ambiguity is the fundamental reality of partial failures in distributed systems."
  },
  {
    "id": "q-10-5",
    "sectionId": "sec-10",
    "orderIndex": 5,
    "question": "What problem do CRDTs (Conflict-Free Replicated Data Types) solve?",
    "options": [
      "Compressing GPU HBM weights",
      "Allowing offline/concurrent replicas to merge edits deterministically without a central lock",
      "Preventing SQL injection",
      "Eliminating TLS handshakes"
    ],
    "correctIndex": 1,
    "explanation": "CRDTs guarantee strong eventual convergence via commutative/associative/idempotent merge rules."
  },
  {
    "id": "q-11-1",
    "sectionId": "sec-11",
    "orderIndex": 1,
    "question": "What causes a Metastable Failure (Retry Storm) even after a brief DB outage recovers?",
    "options": [
      "TLS certs expire",
      "Synchronized client retries multiply traffic (e.g. 5×), keeping the system pinned down indefinitely",
      "Postgres deletes indexes",
      "DNS switches to IPv6"
    ],
    "correctIndex": 1,
    "explanation": "Fix retry storms with exponential backoff + jitter, retry budgets (\u003c=10%), circuit breakers, and adaptive load shedding."
  },
  {
    "id": "q-11-2",
    "sectionId": "sec-11",
    "orderIndex": 2,
    "question": "Why should payment systems use an append-only Double-Entry Ledger + `Idempotency-Key` instead of `UPDATE balance = balance - 100`?",
    "options": [
      "SQL forbids subtraction",
      "Paired zero-sum debit/credit rows guarantee auditability and idempotency prevents duplicate charges on retries",
      "It avoids creating indexes",
      "It disables WAL fsync"
    ],
    "correctIndex": 1,
    "explanation": "Immutable paired entries give exact reconciliation and `Idempotency-Key` makes network timeouts safe to retry."
  },
  {
    "id": "q-11-3",
    "sectionId": "sec-11",
    "orderIndex": 3,
    "question": "How do you prevent a Redis Cache Stampede (Thundering Herd) when a hot cached key expires?",
    "options": [
      "Disable Redis eviction",
      "Coalesce concurrent cache misses per key using `singleflight` (or probabilistic early refresh)",
      "Set TTL to 1ms",
      "Use float64 keys"
    ],
    "correctIndex": 1,
    "explanation": "`singleflight` ensures only 1 in-flight DB fetch executes per missing key while concurrent callers share its result."
  },
  {
    "id": "q-11-4",
    "sectionId": "sec-11",
    "orderIndex": 4,
    "question": "How does Netflix's Adaptive Concurrency Limits improve over static max-thread config values?",
    "options": [
      "It tracks live request RTT/latency (mirroring TCP AIMD) and sheds excess traffic (503) before queues explode",
      "It restarts pods every 5 minutes",
      "It doubles DB connections automatically",
      "It disables timeouts"
    ],
    "correctIndex": 0,
    "explanation": "Static limits are wrong whenever downstream capacity shifts; RTT-driven limits keep latency bounded."
  },
  {
    "id": "q-11-5",
    "sectionId": "sec-11",
    "orderIndex": 5,
    "question": "What is the disciplined starting point for System Design before adding Kafka, Redis, or sharding?",
    "options": [
      "Start with 12 microservices and multi-region Raft",
      "Start from 1 server + 1 DB, identify what breaks first, and add components only for proven bottlenecks",
      "Start with Kubernetes Istio mesh",
      "Start by sharding every table into 64 shards"
    ],
    "correctIndex": 1,
    "explanation": "Every added distributed component introduces latency and failure modes—justify each one with a concrete bottleneck."
  },
  {
    "id": "q-12-1",
    "sectionId": "sec-12",
    "orderIndex": 1,
    "question": "Which two Linux kernel features isolate a Docker container without running a separate guest OS kernel?",
    "options": [
      "Hypervisor and BIOS",
      "Namespaces (visibility) and cgroups (CPU/RAM limits)",
      "eBPF and swap",
      "DNSSEC and NAT"
    ],
    "correctIndex": 1,
    "explanation": "Containers are normal Linux processes scoped by Namespaces (PID/net/mount) and capped by cgroups."
  },
  {
    "id": "q-12-2",
    "sectionId": "sec-12",
    "orderIndex": 2,
    "question": "When should you choose Firecracker MicroVMs (~125ms boot) over standard Docker containers?",
    "options": [
      "When serving static HTML",
      "When running untrusted user or AI-generated code where sharing the host kernel is too risky",
      "For local CSS linting",
      "When you want 0ms cold starts via JS"
    ],
    "correctIndex": 1,
    "explanation": "MicroVMs give each tenant an isolated guest kernel via KVM, preventing container-escape kernel exploits."
  },
  {
    "id": "q-12-3",
    "sectionId": "sec-12",
    "orderIndex": 3,
    "question": "How do Cloudflare Workers achieve ~0ms cold starts across thousands of tenants inside one OS process?",
    "options": [
      "Booting a full Ubuntu VM per request",
      "Running Chrome V8 Isolates (lightweight JS/Wasm sandboxes)",
      "Using Python multiprocessing",
      "Compiling Dockerfiles per HTTP call"
    ],
    "correctIndex": 1,
    "explanation": "V8 Isolates share one process/runtime with isolated memory heaps, booting in sub-milliseconds."
  },
  {
    "id": "q-12-4",
    "sectionId": "sec-12",
    "orderIndex": 4,
    "question": "Which two cloud networking behaviors are classic silent AWS/GCP FinOps bill killers?",
    "options": [
      "Localhost loopback and S3 lifecycle rules",
      "Chatty cross-AZ traffic and routing S3/ECR downloads through a NAT Gateway",
      "Using EBS gp3 instead of gp2",
      "Enabling gzip compression"
    ],
    "correctIndex": 1,
    "explanation": "Cross-AZ data transfer and NAT Gateway per-GB processing charges compound rapidly unless using Gateway VPC Endpoints and AZ-local routing."
  },
  {
    "id": "q-12-5",
    "sectionId": "sec-12",
    "orderIndex": 5,
    "question": "How does Docker's OverlayFS borrow from Linux `fork()` Copy-on-Write?",
    "options": [
      "It duplicates every base layer for every container at start",
      "Containers share read-only image layers and copy a file to the writable layer only when modified",
      "It stores files in DNS",
      "It requires fsync on every read"
    ],
    "correctIndex": 1,
    "explanation": "OverlayFS avoids duplicating shared base image files until a container actually writes to a file."
  },
  {
    "id": "q-13-1",
    "sectionId": "sec-13",
    "orderIndex": 1,
    "question": "Why is autoregressive LLM token generation typically GPU HBM memory-bandwidth bound rather than FLOPS bound?",
    "options": [
      "GPUs lack multipliers",
      "Each single decoded token must stream billions of weights from HBM for a tiny matrix-vector multiply",
      "Tokenizers run on tape",
      "Python GIL locks CUDA"
    ],
    "correctIndex": 1,
    "explanation": "Low arithmetic intensity during 1-token decode means HBM transfer speed limits throughput."
  },
  {
    "id": "q-13-2",
    "sectionId": "sec-13",
    "orderIndex": 2,
    "question": "How does Continuous Batching dramatically increase GPU utilization in production LLM serving?",
    "options": [
      "It drops half the layers",
      "It groups multiple users' active token steps into one GPU pass so HBM weight reads serve 32+ users at once",
      "It turns FP16 into float64",
      "It caches answers in DNS"
    ],
    "correctIndex": 1,
    "explanation": "Continuous batching inserts/retires requests at every token iteration, amortizing HBM weight reads across the whole batch."
  },
  {
    "id": "q-13-3",
    "sectionId": "sec-13",
    "orderIndex": 3,
    "question": "How does Speculative Decoding speed up LLM generation without changing output distribution?",
    "options": [
      "Skips attention layers",
      "A tiny draft model guesses K tokens sequentially; the large target model verifies all K in 1 parallel forward pass",
      "Compresses prompts with gzip",
      "Runs only on CPU"
    ],
    "correctIndex": 1,
    "explanation": "Verifying K candidate tokens costs roughly one HBM pass, accepting ~3–4 tokens per step losslessly—just like CPU branch prediction."
  },
  {
    "id": "q-13-4",
    "sectionId": "sec-13",
    "orderIndex": 4,
    "question": "What is the difference between Quantization and Distillation?",
    "options": [
      "Quantization shrinks weight bit-precision (FP16→INT8/INT4); Distillation trains a smaller student model to mimic a large teacher",
      "They are identical",
      "Quantization adds more layers",
      "Distillation only works on SQL"
    ],
    "correctIndex": 0,
    "explanation": "Quantization reduces numerical precision of existing weights; distillation trains a separate compact architecture."
  },
  {
    "id": "q-13-5",
    "sectionId": "sec-13",
    "orderIndex": 5,
    "question": "At the systems level, what is an AI Agent and what guardrails does it require?",
    "options": [
      "A neural compiler needing zero limits",
      "A while loop (LLM → tool call → observation) requiring max-step caps, timeouts, and idempotent tools",
      "A replacement for Postgres",
      "A single static SQL query"
    ],
    "correctIndex": 1,
    "explanation": "Without max-iteration budgets and idempotent tool execution, agent loops can spin indefinitely and mutate state repeatedly."
  },
  {
    "id": "q-14-1",
    "sectionId": "sec-14",
    "orderIndex": 1,
    "question": "Where do most critical security vulnerabilities occur, and how is SQL Injection eliminated?",
    "options": [
      "Inside CSS files; use gzip",
      "At trust boundaries where untrusted input enters an interpreter; eliminate SQLi with parameterized queries",
      "Inside CPU L1 cache; use SIMD",
      "Only in Go binaries; strip symbols"
    ],
    "correctIndex": 1,
    "explanation": "Parameterized queries keep untrusted data strictly separate from SQL syntax parsing."
  },
  {
    "id": "q-14-2",
    "sectionId": "sec-14",
    "orderIndex": 2,
    "question": "Why should passwords be hashed with `Argon2id` or `bcrypt` instead of `SHA-256`?",
    "options": [
      "SHA-256 isn't deterministic",
      "Argon2id/bcrypt are intentionally slow and memory-hard (+ salted), resisting GPU brute-force cracking",
      "SHA-256 encrypts data",
      "bcrypt runs inside DNS"
    ],
    "correctIndex": 1,
    "explanation": "Fast hashes like SHA-256 can be brute-forced at billions/sec on GPUs; memory-hard KDFs make cracking prohibitively expensive."
  },
  {
    "id": "q-14-3",
    "sectionId": "sec-14",
    "orderIndex": 3,
    "question": "What does `AES-256-GCM` provide that plain unauthenticated encryption or SHA-256 alone does not?",
    "options": [
      "Both confidentiality AND cryptographic tamper detection (AEAD)",
      "Zero-latency networking",
      "Hiding IP addresses",
      "Password recovery"
    ],
    "correctIndex": 0,
    "explanation": "AEAD ciphers like AES-256-GCM encrypt data and authenticate the ciphertext so any bit tampering fails decryption."
  },
  {
    "id": "q-14-4",
    "sectionId": "sec-14",
    "orderIndex": 4,
    "question": "Why do AI Agents acting on behalf of users need **scoped delegated tokens** instead of shared admin API keys?",
    "options": [
      "Admin keys are too short",
      "Delegated tokens tie actions to the authorizing human and cap blast radius if prompt-injected",
      "Tokens speed up HBM",
      "Admin keys break JSON"
    ],
    "correctIndex": 1,
    "explanation": "Least-privilege delegated tokens ensure an agent can only invoke tools and tenants authorized for that specific user."
  },
  {
    "id": "q-14-5",
    "sectionId": "sec-14",
    "orderIndex": 5,
    "question": "What threat does Post-Quantum Cryptography (e.g., ML-KEM key exchange) protect against TODAY?",
    "options": [
      "CSS layout thrashing",
      "'Harvest now, decrypt later' attacks where adversaries record encrypted traffic to crack once quantum computers mature",
      "NPM lockfile drift",
      "E2EE metadata leakage"
    ],
    "correctIndex": 1,
    "explanation": "Traffic recorded today using classical key exchange could be decrypted years later unless PQC key exchange is deployed now."
  },
  {
    "id": "q-15-1",
    "sectionId": "sec-15",
    "orderIndex": 1,
    "question": "If a page fans out to 20 backend calls in parallel and each has a 1% chance of being slow (p99), what % of user pages are slow?",
    "options": [
      "1%",
      "5%",
      "1 - 0.99^20 ≈ 18.2%",
      "20% exact"
    ],
    "correctIndex": 2,
    "explanation": "All 20 must be fast (0.99^20 ≈ 81.8%), so 1 - 0.99^20 ≈ 18.2% experience tail latency."
  },
  {
    "id": "q-15-2",
    "sectionId": "sec-15",
    "orderIndex": 2,
    "question": "Why must production services maintain headroom below ~75–80% utilization?",
    "options": [
      "Go GC stops above 80%",
      "Queueing theory shows wait times explode exponentially past ~80% utilization (the Utilization Cliff)",
      "TCP closes ports above 80%",
      "NVMe stops fsyncing"
    ],
    "correctIndex": 1,
    "explanation": "In M/M/1 queueing, wait scales with ρ/(1-ρ)—climbing past 80% turns tiny traffic ripples into huge queue backlogs."
  },
  {
    "id": "q-15-3",
    "sectionId": "sec-15",
    "orderIndex": 3,
    "question": "What is 2027 Multi-Agent KV-Cache Thrashing and how is it fixed?",
    "options": [
      "GPU fans spinning backwards",
      "Overcommitted agents evict each other's KV caches and burn GPU recomputing prompts; fixed by admission control",
      "Missing Tailwind classes",
      "Deleting .git/objects"
    ],
    "correctIndex": 1,
    "explanation": "Just like 1960s OS disk-swap thrashing when working sets exceed RAM, capping active concurrency (admission control) restores throughput."
  },
  {
    "id": "q-15-4",
    "sectionId": "sec-15",
    "orderIndex": 4,
    "question": "Which pair of tools lets you follow one slow request end-to-end across services AND inspect hot CPU/alloc functions in Go?",
    "options": [
      "git reflog \u0026 lsof",
      "OpenTelemetry Distributed Tracing \u0026 `go tool pprof` Flame Graphs",
      "SPF \u0026 DKIM",
      "OverlayFS \u0026 cgroups"
    ],
    "correctIndex": 1,
    "explanation": "OTel pinpoints which network/DB hop spent the time; pprof flame graphs show the exact hot code paths inside the Go service."
  },
  {
    "id": "q-15-5",
    "sectionId": "sec-15",
    "orderIndex": 5,
    "question": "What is the exact difference between Latency and Throughput?",
    "options": [
      "Latency = time for 1 request; Throughput = requests completed per second",
      "They are synonyms",
      "Throughput = RAM size; Latency = disk size",
      "Latency only applies to AI models"
    ],
    "correctIndex": 0,
    "explanation": "Batching can raise throughput while slightly increasing individual request latency; you must track both independently."
  }
];
