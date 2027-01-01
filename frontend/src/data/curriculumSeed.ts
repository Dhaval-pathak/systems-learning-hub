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
    "deepDiveMd": "### Why This Roadmap Works\nWhen AI writes application boilerplate, your leverage shifts beneath the framework.\n\n### Route #1 Deep Dive: OS Paging → vLLM PagedAttention\n- **The Problem:** During LLM generation, GPU KV Cache grows token-by-token. Contiguous max-length reservation left **62–80% of VRAM wasted** (internal fragmentation).\n- **The 1960s OS Fix:** Virtual memory slices RAM into fixed-size pages mapped via a page table—allocating only on demand.\n- **2027 Result (vLLM):** Splits KV cache into fixed blocks via a block table, cutting VRAM waste near zero and multiplying throughput.",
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
    "deepDiveMd": "### 1.1 Git Internals (.git/objects)\nEvery blob (file), tree (directory), and commit (snapshot + parent SHA) is immutable and content-addressed.\n\n### 1.2 Build Cache Lies\nGo build cache, Turborepo, Bazel, and Vite hash declared inputs. Undeclared inputs (timestamps, ambient env vars, network calls) cause stale build artifacts.\n\n### 1.3 Pipes \u0026 Signals\nPipes use a fixed kernel ring buffer with automatic backpressure. Always handle `SIGTERM` in containers so in-flight HTTP/DB work drains cleanly.",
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
    "deepDiveMd": "### Go vs. Node.js (V8) Under the Hood\n- **Go Binaries:** Bundle Go runtime (GC + G-M-P scheduler), stdlib, reflection metadata, and DWARF debug info (`-ldflags=\"-s -w\"` strips debug tables).\n- **Go GC:** Concurrent Tri-Color Mark-and-Sweep tuned for sub-millisecond STW pauses.\n- **V8:** Fast Scavenger cleans Young Generation; Mark-Sweep-Compact cleans Old Gen; TurboFan compiles hot JS functions assuming consistent object shapes (\"hidden classes\").",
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
    "deepDiveMd": "### Memory Tiers\n- **L1/L2/L3 Cache (SRAM):** 32 KB – 64 MB (~1–15 ns)\n- **RAM (DRAM):** 8 GB – 1 TB (~80–100 ns)\n- **GPU HBM:** 24–192 GB (3+ TB/s bandwidth)\n- **NVMe SSD:** 512 GB – 16 TB (~50–150 µs)\n\n### SIMD \u0026 Floating Point\nSIMD vector registers (AVX-512 / NEON) compute 4–16 numbers per clock cycle. Binary IEEE-754 floats cannot represent base-10 0.1 cleanly.",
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
    "deepDiveMd": "### Crucial Storage Truth\nCalling `write()` does NOT persist to disk—dirty pages stay in RAM until background writeback or explicit `fsync()`.\n\n### Modern Linux Primitives\n- **io_uring:** Shared user/kernel ring buffers batching hundreds of async I/O ops with near-zero syscalls.\n- **eBPF:** Static Verifier proves safety (bounded loops, valid memory) then JIT-compiles programs inside the kernel.",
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
    "deepDiveMd": "### Hardware to Runtime\n- **OS Thread:** ~1–8 MB stack + kernel context switch. Linux `futex` sleeps contended threads instead of spinning.\n- **Memory Ordering:** Compilers \u0026 CPUs reorder independent reads/writes unless synchronized by mutexes, channels, or atomics.\n- **False Sharing Fix:** Pad hot per-core fields to 64 bytes (`_ [56]byte`).",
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
    "deepDiveMd": "### Shared Single-Thread Rule\nWhether painting frames in Wayland/macOS WindowServer or handling HTTP in Express/Fastify, the single loop must stay sub-millisecond per tick.",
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
    "deepDiveMd": "### DNSSEC, TLS \u0026 Deliverability\n- **DNSSEC:** Signs DNS records; one expired key or mismatched DS record breaks resolution globally.\n- **TLS:** Proves domain ownership via CA + encrypts traffic (does not prove site safety).\n- **Email Auth:** Configure SPF (allowed IPs), DKIM (signature), and DMARC (policy).",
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
    "deepDiveMd": "### Rendering \u0026 Hydration\n- Reading `offsetHeight` immediately after mutating styles forces synchronous **layout thrashing**.\n- Animating `transform` and `opacity` stays purely on the **GPU compositor**.\n- **SSR + Islands / RSC:** Deliver fast first paint and execute data-fetching components on the server with zero client JS.",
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
    "deepDiveMd": "### Concurrency Control Gap: Pessimistic vs Optimistic Locking\n- **Pessimistic (`SELECT ... FOR UPDATE`):** Locks matching rows during the transaction—ideal for hot contended inventory/tickets (StageDrop).\n- **Optimistic (`WHERE id = $1 AND version = $2`):** Checks version on commit; if 0 rows updated, returns **HTTP 409 Conflict** (Highspring multi-tenant pattern).",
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
    "deepDiveMd": "### Avoiding Dual-Write Bugs\nNever write to Postgres and then publish to Kafka inside app code without an **Outbox table + CDC (Debezium)**—crashing between the two leaves state permanently diverged.\n\n### Consistency \u0026 CRDTs\nKnow Linearizable vs Eventual consistency, and how CRDTs merge offline collaborative edits deterministically.",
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
    "deepDiveMd": "### Caching \u0026 Redis Internals (Gap Addition)\n- **Eviction:** `allkeys-lru` / `allkeys-lfu` when Redis hits `maxmemory`.\n- **Cache Stampede:** When a hot key expires, 1,000 requests hit the DB at once. Fix with **`singleflight`** request coalescing or probabilistic early expiration.\n- **Distributed Locks:** Redis `SET key val NX PX` alone is unsafe across failover without fencing tokens.",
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
    "deepDiveMd": "### Cloud Primitives \u0026 Terraform\n- **VPC:** Software-defined private network; **EBS:** network block disk surviving EC2 stop; **S3:** 11-nines object store.\n- **Terraform:** `plan` succeeds locally while `apply` can still fail from IAM permissions, API quotas, or live state drift.",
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
    "deepDiveMd": "### Training \u0026 Agents\n- **Pre-training** learns world knowledge; **Fine-tuning** adapts style/domain; **Distillation** trains a small fast student from a large teacher.\n- **Agents:** A bounded `while` loop: LLM → tool call → execute tool → append observation → repeat until done or max-steps.",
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
    "deepDiveMd": "### E2EE \u0026 Supply Chain Reality\n- **E2EE Metadata:** Hides message body, NOT who messaged whom, when, or frequency.\n- **Supply Chain:** Malicious npm/PyPI postinstall scripts run with full CI/dev privileges; lockfile pinning + minimal deps + sandboxes reduce blast radius.",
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
    "deepDiveMd": "### Daily Systems Habit\nPick 1 dark area adjacent to your daily work, stay there until you can explain it without hand-waving, and map 1 new tool onto its older CS root.",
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
