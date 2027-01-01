package curriculum

func SeedCourses() []Course {
	return []Course{
		{
			ID:          "course-systems-2027",
			Slug:        "systems-2027",
			Title:       "God-Level Backend & Systems (2027)",
			Description: "Bottom-up systems mastery in video order: Git & Compilers → CPU & Linux → Concurrency & Network → Postgres, Distributed Logs, Cloud, AI Serving & Tail Latency.",
			SourceURL:   "https://www.youtube.com/watch?v=MvBQdxyJw9g",
			Level:       "1.5+ YOE → Senior/Staff",
			OrderIndex:  0,
		},
	}
}

func SeedSections() []Section {
	const cID = "course-systems-2027"
	sections := []Section{
		{
			ID:         "sec-00",
			CourseID:   cID,
			OrderIndex: 0,
			Title:      "0. The Dark Map & Master Cross-Area Ideas",
			TimeRange:  "00:00 – 03:32",
			Subtitle:   "Why systems intuition beats boilerplate & how 1960s OS paging fixed 2027 LLM VRAM waste",
			MentalModel: "Real engineering leverage comes from knowing where data lives, what the system is waiting on, and which classic CS primitive underpins modern 2027 tools.",
			MentalModelBullets: []string{
				"Stop guessing during outages: ask where the bytes live, what the thread is waiting on, and where failures hide.",
				"Modern breakthroughs rarely invent new math—they transplant proven OS, CPU, DB, and TCP primitives into new layers.",
				"Example: 1960s virtual memory paging solved 62–80% GPU KV-cache VRAM waste inside vLLM PagedAttention.",
			},
			MermaidDiagram: `flowchart LR
    OS["OS Virtual Memory<br/>(1960s Page Table)"] -->|"Paging blocks"| VLLM["vLLM PagedAttention<br/>(GPU KV Cache)"]
    CPU["CPU Cache + SIMD"] -->|"Vectorized batches"| OLAP["ClickHouse / DuckDB"]
    WAL["DB Write-Ahead Log"] -->|"Append-only order"| DIST["Kafka + Raft"]
    TCP["TCP AIMD Control"] -->|"Latency feedback"| NFLX["Adaptive Concurrency"]`,
			ConnectionHint: "How this connects: OS Paging → vLLM PagedAttention; CPU Speculation → LLM Speculative Decoding; DB WAL → Kafka & Raft.",
			CliWarmup:      "Pick 1 slow API endpoint in your own project and trace every hop: Client -> Proxy -> App -> DB -> Disk.",
			DeepDiveMD: `### Why This Roadmap Works
When AI writes application boilerplate, your leverage shifts beneath the framework.

### Route #1 Deep Dive: OS Paging → vLLM PagedAttention
- **The Problem:** During LLM generation, GPU KV Cache grows token-by-token. Contiguous max-length reservation left **62–80% of VRAM wasted** (internal fragmentation).
- **The 1960s OS Fix:** Virtual memory slices RAM into fixed-size pages mapped via a page table—allocating only on demand.
- **2027 Result (vLLM):** Splits KV cache into fixed blocks via a block table, cutting VRAM waste near zero and multiplying throughput.`,
			StackTieIn: "Directly bridges your Applied AI (Duckie RAG/tools) and Go/TS backend work—trace every abstraction down to OS/CPU/DB physics.",
			Topics: []Topic{
				{
					ID:          "t-00-1",
					SectionID:   "sec-00",
					OrderIndex:  1,
					Title:       "The Dark Map Mental Model",
					Summary:     "Lighting up layers beneath app code: Tools → Compilers → CPU → OS → Network → DB → Cloud → AI.",
					KeyDetails:  "For any slow request or crash, trace: (1) Where do the bytes live? (2) What resource is blocked? (3) Which trust/network boundary failed?",
					ProdFailure: "Treating frameworks and managed clouds as magic boxes leads to blind trial-and-error during p99 spikes or OOM kills.",
					Status:      StatusNotStarted,
					Confidence:  2,
				},
				{
					ID:          "t-00-2",
					SectionID:   "sec-00",
					OrderIndex:  2,
					Title:       "OS Paging → vLLM PagedAttention",
					Summary:     "1960s virtual memory page tables applied to GPU KV cache blocks.",
					KeyDetails:  "PagedAttention breaks contiguous KV tensors into fixed-size blocks mapped via logical-to-physical tables, enabling on-demand allocation and prefix sharing.",
					ProdFailure: "Naive LLM serving hits VRAM OOM at tiny batch sizes because pre-allocated max-length padding sits empty.",
					Status:      StatusNotStarted,
					Confidence:  1,
				},
				{
					ID:          "t-00-3",
					SectionID:   "sec-00",
					OrderIndex:  3,
					Title:       "Cross-Layer Pattern Recognition",
					Summary:     "Mapping 2027 tools (eBPF, DuckDB, Kafka, Speculative Decoding) back to classic CS primitives.",
					KeyDetails:  "Ask of every new tool: What bottleneck does it fix, and which older layer solved that exact trade-off decades ago?",
					ProdFailure: "Re-learning identical trade-offs (latency vs throughput, memory vs compute) under different product marketing names.",
					Status:      StatusNotStarted,
					Confidence:  2,
				},
			},
		},
		{
			ID:         "sec-01",
			CourseID:   cID,
			OrderIndex: 1,
			Title:      "1. Daily Tools: Git Internals, Build Systems & The Shell",
			TimeRange:  "03:33 – 04:38",
			Subtitle:   "Content-addressed .git/objects, build cache trust, fork()+execve(), pipes, and POSIX signals",
			MentalModel: "Git is an immutable SHA-keyed object store, build systems are input-hashed DAGs, and shells orchestrate fork()+execve() with kernel pipes.",
			MentalModelBullets: []string{
				"Git stores blobs, trees, and commits by SHA hash; branches are just 41-byte files holding a commit hash.",
				"git rebase never 'moves' commits—it replays diffs into brand-new SHA commits (old ones stay 30 days in reflog).",
				"Shells run fork() + execve(); SIGTERM lets your Go/Node server drain requests, while SIGKILL (kill -9) kills instantly.",
			},
			MermaidDiagram: `flowchart LR
    SH["Shell Parses Cmd"] -->|"fork()"| CH["Child Process"]
    CH -->|"execve()"| BIN["Target Binary"]
    C1["cmd1 stdout FD 1"] -->|"Kernel Ring Pipe"| C2["cmd2 stdin FD 0"]
    K8S["K8s SIGTERM"] -->|"Graceful Drain"| SRV["srv.Shutdown(ctx)"]`,
			ConnectionHint: "How this connects: Git's content-addressed SHA storage reappears in Docker image layers (Section 12).",
			CliWarmup:      "git cat-file -t HEAD ; git cat-file -p HEAD ; git reflog -n 5",
			DeepDiveMD: `### 1.1 Git Internals (.git/objects)
Every blob (file), tree (directory), and commit (snapshot + parent SHA) is immutable and content-addressed.

### 1.2 Build Cache Lies
Go build cache, Turborepo, Bazel, and Vite hash declared inputs. Undeclared inputs (timestamps, ambient env vars, network calls) cause stale build artifacts.

### 1.3 Pipes & Signals
Pipes use a fixed kernel ring buffer with automatic backpressure. Always handle ` + "`" + `SIGTERM` + "`" + ` in containers so in-flight HTTP/DB work drains cleanly.`,
			StackTieIn: "Every Go HTTP server you deploy (Heroku/Docker/K8s) needs signal.NotifyContext for zero-downtime SIGTERM draining.",
			Topics: []Topic{
				{
					ID:          "t-01-1",
					SectionID:   "sec-01",
					OrderIndex:  1,
					Title:       "Git Content-Addressed Storage & Rebase",
					Summary:     "Blobs, trees, commits, 41-byte branch refs, and why rebase writes new commits.",
					KeyDetails:  "Changing a parent hash changes the commit's SHA. Rebase creates new commits and shifts the branch ref; old commits stay recoverable via git reflog for ~30 days.",
					ProdFailure: "Botched rebase panic or force-pushing shared branches without knowing git reflog can restore previous tips.",
					CodeSnippet: "git cat-file -p HEAD\ngit reflog --date=iso",
					CodeLang:    "bash",
					Status:      StatusNotStarted,
					Confidence:  3,
				},
				{
					ID:          "t-01-2",
					SectionID:   "sec-01",
					OrderIndex:  2,
					Title:       "Build Systems & Cache Poisoning",
					Summary:     "Input-hashed caching (Go cache, Turborepo, Bazel, Vite) and undeclared inputs.",
					KeyDetails:  "Hermetic builds declare all sources, flags, and env vars. Ambient state or network fetches outside the cache key poison outputs.",
					ProdFailure: "CI ships a stale bundle pointing at yesterday's API endpoint because an env var wasn't in the cache key.",
					Status:      StatusNotStarted,
					Confidence:  2,
				},
				{
					ID:          "t-01-3",
					SectionID:   "sec-01",
					OrderIndex:  3,
					Title:       "Shell Execution, Pipes & Graceful Shutdown Signals",
					Summary:     "fork() + execve(), pipe backpressure, and SIGTERM vs SIGKILL.",
					KeyDetails:  "Kubernetes sends SIGTERM before SIGKILL. Catch SIGTERM with signal.NotifyContext and call srv.Shutdown with a timeout.",
					ProdFailure: "Shell-form Dockerfile CMD eats SIGTERM as PID 1 → K8s force-kills after 30s → dropped client writes.",
					CodeSnippet: "ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)\ndefer stop()\n<-ctx.Done()\n_ = srv.Shutdown(shutdownCtx)",
					CodeLang:    "go",
					Status:      StatusNotStarted,
					Confidence:  3,
				},
			},
		},
		{
			ID:         "sec-02",
			CourseID:   cID,
			OrderIndex: 2,
			Title:      "2. Languages, Compilers & Runtimes",
			TimeRange:  "04:39 – 05:45",
			Subtitle:   "AST → IR → Machine Code vs JIT, Undefined Behavior, Go Tri-Color GC vs V8 Generational GC",
			MentalModel: "Source code is only an input specification—runtime behavior comes from IR optimizations, GC pause characteristics, and JIT assumptions.",
			MentalModelBullets: []string{
				"Compilers lower Source → AST → Type Check → IR Optimizer → Machine Code (Go/Rust) or Bytecode + JIT (V8/JVM).",
				"In C/C++, Undefined Behavior lets optimizers delete 'impossible' safety checks (like NULL checks after dereferencing).",
				"Go optimizes GC for <1ms pauses (Tri-Color Mark-Sweep); V8 optimizes throughput (Young/Old Gen + TurboFan JIT hidden classes).",
			},
			MermaidDiagram: `flowchart LR
    SRC["Source Code"] --> AST["Lexer + Parser<br/>(AST)"]
    AST --> TC["Type Checker"]
    TC --> IR["IR Optimizer<br/>(Inlining / DCE)"]
    IR --> AOT["Native Binary<br/>(Go / Rust / C)"]
    IR --> JIT["Bytecode + JIT<br/>(V8 / JVM)"]`,
			ConnectionHint: "How this connects: Runtime JIT compilation reappears inside the Linux kernel as eBPF JIT (Section 4).",
			CliWarmup:      "go build -gcflags=\"-m\" ./...   # inspect compiler escape analysis & inlining",
			DeepDiveMD: `### Go vs. Node.js (V8) Under the Hood
- **Go Binaries:** Bundle Go runtime (GC + G-M-P scheduler), stdlib, reflection metadata, and DWARF debug info (` + "`" + `-ldflags="-s -w"` + "`" + ` strips debug tables).
- **Go GC:** Concurrent Tri-Color Mark-and-Sweep tuned for sub-millisecond STW pauses.
- **V8:** Fast Scavenger cleans Young Generation; Mark-Sweep-Compact cleans Old Gen; TurboFan compiles hot JS functions assuming consistent object shapes ("hidden classes").`,
			StackTieIn: "Directly answers senior Go vs Node.js runtime interview questions: GC pause behavior, escape analysis, and V8 deoptimization.",
			Topics: []Topic{
				{
					ID:          "t-02-1",
					SectionID:   "sec-02",
					OrderIndex:  1,
					Title:       "Compiler Pipeline & Undefined Behavior (UB)",
					Summary:     "AST, IR optimization passes (inlining, DCE), and UB-driven check elimination.",
					KeyDetails:  "Dereferencing ptr in C proves ptr != NULL under UB rules, letting -O2 legally strip subsequent NULL checks.",
					ProdFailure: "Security bounds checks silently vanish under release optimization in native C/C++ dependencies.",
					Status:      StatusNotStarted,
					Confidence:  2,
				},
				{
					ID:          "t-02-2",
					SectionID:   "sec-02",
					OrderIndex:  2,
					Title:       "Go Binary Anatomy & Tri-Color GC",
					Summary:     "Static runtime bundling and <1ms Concurrent Tri-Color Mark-and-Sweep.",
					KeyDetails:  "Go uses escape analysis to keep short-lived values on the stack; heap-escaping allocations trigger concurrent GC cycles with write barriers.",
					ProdFailure: "High heap allocation rates in hot handlers burn 30%+ CPU in GC pacing and inflate p99.",
					CodeSnippet: "go build -ldflags=\"-s -w\" -o app .\ngo build -gcflags=\"-m\" ./...",
					CodeLang:    "bash",
					Status:      StatusNotStarted,
					Confidence:  2,
				},
				{
					ID:          "t-02-3",
					SectionID:   "sec-02",
					OrderIndex:  3,
					Title:       "V8 Generational GC & JIT Deoptimization",
					Summary:     "Young/Old Gen collection, TurboFan speculative compilation, and consistent object shapes.",
					KeyDetails:  "V8 tracks hidden classes (Maps). Mutating object shapes dynamically causes polymorphic deopts back to the Ignition interpreter.",
					ProdFailure: "Hot-path object shape mutations or Old Gen pressure trigger 100ms+ Mark-Sweep-Compact freezes in Node.js APIs.",
					Status:      StatusNotStarted,
					Confidence:  2,
				},
			},
		},
		{
			ID:         "sec-03",
			CourseID:   cID,
			OrderIndex: 3,
			Title:      "3. The CPU & Memory Hierarchy",
			TimeRange:  "05:46 – 07:10",
			Subtitle:   "Pipelining, branch prediction, 64-byte cache lines, SIMD, and IEEE-754 money traps",
			MentalModel: "Arithmetic on a CPU core takes <1ns, whereas fetching from DRAM takes ~100ns—data locality and predictability decide real speed.",
			MentalModelBullets: []string{
				"CPUs always fetch 64-byte cache lines (not 1 byte); contiguous slices hit L1 (~1ns), while pointer chasing stalls on DRAM (~100ns).",
				"Branch prediction executes guessed if-branches ahead of time; misprediction flushes the pipeline.",
				"Never store money in float64 (0.1 + 0.2 != 0.3); always use integer minor units (paise/cents).",
			},
			MermaidDiagram: `flowchart LR
    L1["L1/L2 Cache (SRAM)<br/>~1–15 ns"] -->|"100x slower"| DRAM["Main Memory (DRAM)<br/>~80–100 ns"]
    DRAM -->|"1,000x slower"| NVME["NVMe SSD (Flash)<br/>~50–150 us"]
    GPU["GPU HBM<br/>3+ TB/s bandwidth"]`,
			ConnectionHint: "How this connects: 64-byte cache lines + SIMD power ClickHouse/DuckDB (Sec 9); branch speculation reappears in Speculative Decoding (Sec 13).",
			CliWarmup:      "go test -bench=. -benchmem ./...   # compare []Item vs []*Item slice iteration allocations & ns/op",
			DeepDiveMD: `### Memory Tiers
- **L1/L2/L3 Cache (SRAM):** 32 KB – 64 MB (~1–15 ns)
- **RAM (DRAM):** 8 GB – 1 TB (~80–100 ns)
- **GPU HBM:** 24–192 GB (3+ TB/s bandwidth)
- **NVMe SSD:** 512 GB – 16 TB (~50–150 µs)

### SIMD & Floating Point
SIMD vector registers (AVX-512 / NEON) compute 4–16 numbers per clock cycle. Binary IEEE-754 floats cannot represent base-10 0.1 cleanly.`,
			StackTieIn: "Always use int64 paise/cents in Postgres/Go payment ledgers, and prefer contiguous struct slices over pointer slices.",
			Topics: []Topic{
				{
					ID:          "t-03-1",
					SectionID:   "sec-03",
					OrderIndex:  1,
					Title:       "Pipelining, Out-of-Order & Branch Prediction",
					Summary:     "Speculative execution across branches and costly pipeline flushes on misprediction.",
					KeyDetails:  "CPUs guess branch outcomes to keep execution units full. Mispredictions discard ~15–20 pipeline stages of work.",
					ProdFailure: "Random unpredictable branches inside tight hot loops cut throughput multiple-fold.",
					Status:      StatusNotStarted,
					Confidence:  2,
				},
				{
					ID:          "t-03-2",
					SectionID:   "sec-03",
					OrderIndex:  2,
					Title:       "64-Byte Cache Lines, Spatial Locality & SIMD",
					Summary:     "Why arrays crush linked lists and how vector instructions power analytics & ML.",
					KeyDetails:  "Sequential memory accesses trigger hardware prefetchers into L1. SIMD applies one instruction across 4–16 packed values.",
					ProdFailure: "Pointer-heavy object graphs stall CPU cores waiting on DRAM at <10% efficiency.",
					Status:      StatusNotStarted,
					Confidence:  2,
				},
				{
					ID:          "t-03-3",
					SectionID:   "sec-03",
					OrderIndex:  3,
					Title:       "IEEE-754 Floating Point & Money Precision",
					Summary:     "Why 0.1 + 0.2 != 0.3 and non-associative float rounding breaks ledgers.",
					KeyDetails:  "Store financial amounts as int64 minor units (paise/cents) or fixed-point decimals, never binary float64.",
					ProdFailure: "Rounding drift causes debit/credit ledger mismatches by ₹0.01 at scale.",
					Status:      StatusNotStarted,
					Confidence:  4,
				},
			},
		},
		{
			ID:         "sec-04",
			CourseID:   cID,
			OrderIndex: 4,
			Title:      "4. The Operating System — Linux Internals",
			TimeRange:  "07:11 – 09:07",
			Subtitle:   "Virtual memory, OOM Killer (137), Page Cache + fsync, FD leaks, io_uring & eBPF",
			MentalModel: "Every file write, socket read, and byte of RAM flows through kernel syscalls, page tables, and the RAM Page Cache.",
			MentalModelBullets: []string{
				"write(fd, data) only lands in the kernel's RAM Page Cache—databases call fsync() so power loss doesn't lose committed data.",
				"Containers hitting memory limits get killed by the Linux OOM Killer (SIGKILL, exit code 137).",
				"Sockets share File Descriptor limits (EMFILE); deleted open logs hold disk space until closed (lsof +L1).",
			},
			MermaidDiagram: `flowchart LR
    APP["App write()"] -->|"Copies to RAM"| PC["Kernel Page Cache<br/>(Volatile RAM)"]
    PC -->|"fsync()"| DISK["NVMe Physical Disk<br/>(Durable)"]
    EBPF["eBPF Bytecode"] -->|"Kernel Verifier"| JIT["In-Kernel JIT<br/>(Native Machine Code)"]`,
			ConnectionHint: "How this connects: Virtual memory pages → vLLM KV cache; Compiler JIT → eBPF; Page Cache + fsync → Postgres WAL.",
			CliWarmup:      "ulimit -n ; ss -tunap | head -n 10   # inspect FD limits and open sockets",
			DeepDiveMD: `### Crucial Storage Truth
Calling ` + "`" + `write()` + "`" + ` does NOT persist to disk—dirty pages stay in RAM until background writeback or explicit ` + "`" + `fsync()` + "`" + `.

### Modern Linux Primitives
- **io_uring:** Shared user/kernel ring buffers batching hundreds of async I/O ops with near-zero syscalls.
- **eBPF:** Static Verifier proves safety (bounded loops, valid memory) then JIT-compiles programs inside the kernel.`,
			StackTieIn: "Explains K8s exit 137 OOMKills, Go resp.Body.Close() EMFILE leaks, and why disabling fsync corrupts Postgres.",
			Topics: []Topic{
				{
					ID:          "t-04-1",
					SectionID:   "sec-04",
					OrderIndex:  1,
					Title:       "Syscalls, Virtual Memory & Linux OOM Killer",
					Summary:     "User/kernel traps, MMU page tables, minor/major faults, and exit code 137.",
					KeyDetails:  "MMU maps virtual pages to physical frames. Exceeding container cgroup RAM triggers SIGKILL (exit 137) on the highest-scoring process.",
					ProdFailure: "Unbounded request buffers trigger silent exit-137 pod restarts without app shutdown logs.",
					Status:      StatusNotStarted,
					Confidence:  2,
				},
				{
					ID:          "t-04-2",
					SectionID:   "sec-04",
					OrderIndex:  2,
					Title:       "Page Cache & fsync Durability",
					Summary:     "Why write() only hits RAM and how fsync() guarantees crash-safe commits.",
					KeyDetails:  "Kernel buffers writes in dirty page cache pages. Databases fsync WAL files before acknowledging transactions.",
					ProdFailure: "Skipping fsync loses acknowledged transactions during sudden host power loss.",
					Status:      StatusNotStarted,
					Confidence:  2,
				},
				{
					ID:          "t-04-3",
					SectionID:   "sec-04",
					OrderIndex:  3,
					Title:       "Prod Linux Debugging (EMFILE & lsof +L1)",
					Summary:     "File descriptor exhaustion and phantom disk usage from deleted open files.",
					KeyDetails:  "Unlinking a file removes its name, not its disk blocks, while any process still holds an open FD.",
					ProdFailure: "Unclosed HTTP resp.Body leaks hit ulimit -n; deleting a huge log fails to free disk until restart.",
					CodeSnippet: "ulimit -n\nlsof +L1",
					CodeLang:    "bash",
					Status:      StatusNotStarted,
					Confidence:  2,
				},
				{
					ID:          "t-04-4",
					SectionID:   "sec-04",
					OrderIndex:  4,
					Title:       "io_uring & eBPF (In-Kernel JIT)",
					Summary:     "Zero-syscall ring buffers and verified in-kernel observability/networking.",
					KeyDetails:  "eBPF runs a static safety Verifier then JIT-compiles bytecode into native kernel instructions.",
					ProdFailure: "High-IOPS workloads bottleneck on syscall overhead without batching or io_uring.",
					Status:      StatusNotStarted,
					Confidence:  1,
				},
			},
		},
		{
			ID:         "sec-05",
			CourseID:   cID,
			OrderIndex: 5,
			Title:      "5. Concurrency — Hardware to Go & Node.js",
			TimeRange:  "09:08 – 10:26",
			Subtitle:   "Futex mutexes, CAS atomics, memory ordering, false sharing, Go G-M-P vs Node async/await",
			MentalModel: "Concurrency fails at CPU cache-coherency and memory-reordering boundaries—synchronization is about both correctness and cache-line isolation.",
			MentalModelBullets: []string{
				"Compare-and-Swap (LOCK CMPXCHG) is the atomic CPU building block behind lock-free code and mutexes (futex).",
				"False Sharing: two threads updating separate variables inside the SAME 64-byte cache line thrash L1 caches across cores.",
				"Go's M:N (G-M-P) scheduler multiplexes 100k+ 2KB goroutines onto OS threads via the netpoller; Node runs JS on 1 thread.",
			},
			MermaidDiagram: `flowchart LR
    G["Goroutines (2KB stack)<br/>G1..G100k"] -->|"Scheduled onto"| P["Logical Procs (P)<br/>Local Run Queues"]
    P -->|"Bound to"| M["OS Threads (M)<br/>GOMAXPROCS"]
    G -->|"Blocked on Net I/O"| NP["Netpoller (epoll/kqueue)"]`,
			ConnectionHint: "How this connects: False sharing builds directly on 64-byte CPU cache lines (Sec 3) and explains single-threaded Node limits (Sec 6).",
			CliWarmup:      "go test -race -count=1 ./...   # detect data races dynamically at runtime",
			DeepDiveMD: `### Hardware to Runtime
- **OS Thread:** ~1–8 MB stack + kernel context switch. Linux ` + "`" + `futex` + "`" + ` sleeps contended threads instead of spinning.
- **Memory Ordering:** Compilers & CPUs reorder independent reads/writes unless synchronized by mutexes, channels, or atomics.
- **False Sharing Fix:** Pad hot per-core fields to 64 bytes (` + "`" + `_ [56]byte` + "`" + `).`,
			StackTieIn: "Core to StageDrop (100 concurrent goroutines, zero double-bookings) and Go vs Node.js concurrency interviews.",
			Topics: []Topic{
				{
					ID:          "t-05-1",
					SectionID:   "sec-05",
					OrderIndex:  1,
					Title:       "Threads, Futex Mutexes & Compare-and-Swap (CAS)",
					Summary:     "Thread stack cost, futex sleeping, and atomic LOCK CMPXCHG loops.",
					KeyDetails:  "CAS updates *addr from old to new only if *addr == old, enabling lock-free retries.",
					ProdFailure: "Unsynchronized read-modify-write drops increments under concurrent traffic.",
					CodeSnippet: "for {\n\told := atomic.LoadInt64(c)\n\tif atomic.CompareAndSwapInt64(c, old, old+1) { return }\n}",
					CodeLang:    "go",
					Status:      StatusNotStarted,
					Confidence:  3,
				},
				{
					ID:          "t-05-2",
					SectionID:   "sec-05",
					OrderIndex:  2,
					Title:       "Memory Ordering & Cache-Line False Sharing",
					Summary:     "Why adjacent struct fields cripple multi-core scaling.",
					KeyDetails:  "Without memory barriers/mutexes, cores observe updates out of order. Separate hot counters by 64 bytes.",
					ProdFailure: "Per-worker slice counters become slower with 8 cores than with 1 core due to cache-line ping-pong.",
					Status:      StatusNotStarted,
					Confidence:  1,
				},
				{
					ID:          "t-05-3",
					SectionID:   "sec-05",
					OrderIndex:  3,
					Title:       "Go G-M-P Scheduler vs. Node.js async/await",
					Summary:     "M:N goroutine work-stealing + netpoller vs single-threaded libuv event loop.",
					KeyDetails:  "Go parks I/O-blocked goroutines in the netpoller while OS threads keep running other goroutines.",
					ProdFailure: "Unbounded goroutines leak memory; CPU work on Node's event loop stalls every request.",
					Status:      StatusNotStarted,
					Confidence:  3,
				},
			},
		},
		{
			ID:         "sec-06",
			CourseID:   cID,
			OrderIndex: 6,
			Title:      "6. Desktop UI Thread & Node.js Event Loop",
			TimeRange:  "10:27 – 12:33",
			Subtitle:   "Compositor frame budgets (16.6ms) and why blocking a single-threaded event loop freezes every user",
			MentalModel: "Desktop UIs and Node.js servers share the exact same single-threaded event-loop architecture—never block it with sync I/O or heavy CPU work.",
			MentalModelBullets: []string{
				"Desktop compositors budget 16.6ms per frame (60 FPS); sync disk reads on the UI thread freeze the window.",
				"Node.js runs JS for ALL concurrent HTTP clients on ONE event loop thread.",
				"Offload sync/CPU work (giant JSON.parse, bcrypt, PDF/images) to Worker Threads, queues, or Go workers.",
			},
			MermaidDiagram: `flowchart LR
    REQ["1,000 Concurrent Clients"] --> EL["Single Node.js<br/>Event Loop Thread"]
    EL -->|"Sync fs.readFileSync / CPU"| FREEZE["ALL Clients Frozen!"]
    EL -->|"Offload to"| WT["Worker Threads /<br/>Queue / Go Worker"]`,
			ConnectionHint: "How this connects: Desktop UI Main Thread freezes are the exact twin of Node.js Event Loop starvation.",
			CliWarmup:      "node --prof server.js   # or measure event-loop lag with perf_hooks.monitorEventLoopDelay()",
			DeepDiveMD: `### Shared Single-Thread Rule
Whether painting frames in Wayland/macOS WindowServer or handling HTTP in Express/Fastify, the single loop must stay sub-millisecond per tick.`,
			StackTieIn: "Essential for your TypeScript / Node.js resume track—explain exactly how you keep Node non-blocking under heavy RAG/JSON payloads.",
			Topics: []Topic{
				{
					ID:          "t-06-1",
					SectionID:   "sec-06",
					OrderIndex:  1,
					Title:       "Window Compositors & 16.6ms Frame Budgets",
					Summary:     "GPU surface compositing and why sync work triggers App Not Responding.",
					KeyDetails:  "The compositor merges window buffers each vsync (16.6ms at 60Hz, 8.3ms at 120Hz).",
					ProdFailure: "Main-thread file reads or synchronous layout loops cause dropped frames and OS freeze dialogs.",
					Status:      StatusNotStarted,
					Confidence:  2,
				},
				{
					ID:          "t-06-2",
					SectionID:   "sec-06",
					OrderIndex:  2,
					Title:       "Never Block the Node.js Event Loop",
					Summary:     "How one slow sync call stalls every concurrent user and how to offload safely.",
					KeyDetails:  "Use Worker Threads, async streaming parsers, BullMQ/Kafka queues, or delegate heavy compute to a Go service.",
					ProdFailure: "One 800ms JSON.parse or catastrophic regex ReDoS spikes p99 latency across unrelated routes.",
					Status:      StatusNotStarted,
					Confidence:  3,
				},
			},
		},
		{
			ID:         "sec-07",
			CourseID:   cID,
			OrderIndex: 7,
			Title:      "7. The Network",
			TimeRange:  "12:34 – 13:47",
			Subtitle:   "TCP AIMD congestion control, DNSSEC, TLS, HTTP/2 vs HTTP/3 (QUIC), 502/504 & Email Auth",
			MentalModel: "Networks drop and reorder packets constantly; TCP, TLS, DNS, and QUIC are state machines for reliability, identity, and bandwidth probing.",
			MentalModelBullets: []string{
				"TCP Congestion Control (AIMD) ramps sending rate until packet loss/RTT spikes, then backs off multiplicatively.",
				"HTTP/2 multiplexes over 1 TCP connection (1 lost packet stalls ALL streams); HTTP/3 (QUIC over UDP) isolates streams and survives Wi-Fi → 5G drops.",
				"502 = upstream returned broken/reset response; 504 = upstream timed out.",
			},
			MermaidDiagram: `flowchart LR
    H2["HTTP/2 (1 TCP Stream)"] -->|"1 Lost Packet"| STALL["Stalls ALL Multiplexed Streams"]
    H3["HTTP/3 (QUIC / UDP)"] -->|"Independent Streams"| ISO["Stalls Only Affected Stream"]
    LB["Reverse Proxy / ALB"] -->|"Conn Reset"| E502["502 Bad Gateway"]
    LB -->|"Timeout"| E504["504 Gateway Timeout"]`,
			ConnectionHint: "How this connects: TCP AIMD congestion control reappears in Netflix Adaptive Concurrency Limits (Section 11).",
			CliWarmup:      "curl -w \"dns:%{time_namelookup} tls:%{time_appconnect} total:%{time_total}\\n\" -o /dev/null -s https://example.com",
			DeepDiveMD: `### DNSSEC, TLS & Deliverability
- **DNSSEC:** Signs DNS records; one expired key or mismatched DS record breaks resolution globally.
- **TLS:** Proves domain ownership via CA + encrypts traffic (does not prove site safety).
- **Email Auth:** Configure SPF (allowed IPs), DKIM (signature), and DMARC (policy).`,
			StackTieIn: "Every ALB/Nginx deploy and backend interview checks 502 vs 504, keep-alive mismatches, and HTTP/2 vs QUIC.",
			Topics: []Topic{
				{
					ID:          "t-07-1",
					SectionID:   "sec-07",
					OrderIndex:  1,
					Title:       "IP Routing & TCP Congestion Control (AIMD)",
					Summary:     "Hop-by-hop forwarding, ACKs/retransmits, slow start, and multiplicative backoff.",
					KeyDetails:  "TCP discovers bottleneck capacity dynamically from packet loss and RTT feedback.",
					ProdFailure: "Packet loss collapses throughput when congestion windows halve repeatedly.",
					Status:      StatusNotStarted,
					Confidence:  2,
				},
				{
					ID:          "t-07-2",
					SectionID:   "sec-07",
					OrderIndex:  2,
					Title:       "DNS, DNSSEC & TLS Certificates",
					Summary:     "TTL caching, DNSSEC key-rotation outages, and what TLS actually guarantees.",
					KeyDetails:  "TLS proves domain ownership and encrypts in transit; mismatched DNSSEC DS records cause resolvers to reject domains.",
					ProdFailure: "Botched DNSSEC rotation takes a healthy site offline globally.",
					Status:      StatusNotStarted,
					Confidence:  2,
				},
				{
					ID:          "t-07-3",
					SectionID:   "sec-07",
					OrderIndex:  3,
					Title:       "HTTP/2 vs HTTP/3 (QUIC)",
					Summary:     "Eliminating TCP Head-of-Line blocking and mobile handoff drops with UDP + QUIC.",
					KeyDetails:  "QUIC embeds TLS 1.3, isolates stream loss, and tracks Connection IDs across IP changes.",
					ProdFailure: "Lossy mobile networks suffer multi-second stalls on HTTP/2 due to single-TCP HoL blocking.",
					Status:      StatusNotStarted,
					Confidence:  2,
				},
				{
					ID:          "t-07-4",
					SectionID:   "sec-07",
					OrderIndex:  4,
					Title:       "Proxies (502/504), Push Sockets & SPF/DKIM/DMARC",
					Summary:     "Load balancer failure codes, shared APNs/FCM push sockets, and email deliverability.",
					KeyDetails:  "502 = upstream connection reset/invalid; 504 = upstream timeout. Phones share one persistent APNs/FCM socket.",
					ProdFailure: "Idle keep-alive timeout shorter on Go/Node than ALB causes sporadic 502 races.",
					Status:      StatusNotStarted,
					Confidence:  2,
				},
			},
		},
		{
			ID:         "sec-08",
			CourseID:   cID,
			OrderIndex: 8,
			Title:      "8. The Browser & Frontend Frameworks",
			TimeRange:  "13:48 – 14:54",
			Subtitle:   "Critical rendering path, event loop tick order, and why VDOM, Signals, SSR & RSC exist",
			MentalModel: "Browsers execute Call Stack → ALL Microtasks → Render Frame → 1 Macrotask; frameworks tame state-to-DOM syncing without layout thrashing.",
			MentalModelBullets: []string{
				"Rendering pipeline: HTML/CSS Parse → Render Tree → Layout (geometry) → Paint → GPU Composite.",
				"Browser Event Loop drains ALL Microtasks (Promises) right after the Call Stack before painting or picking 1 Macrotask.",
				"React (VDOM), Vue (Proxies), Svelte (compiled updates), Islands, and RSC solve DOM sync and JS bundle cost differently.",
			},
			MermaidDiagram: `flowchart LR
    CS["1. Call Stack<br/>(Sync JS)"] --> MT["2. Drain ALL<br/>Microtasks (Promises)"]
    MT --> RAF["3. Render Frame<br/>(Layout -> Paint -> GPU)"]
    RAF --> MAC["4. Pick 1 Macrotask<br/>(setTimeout / Click)"]
    MAC --> CS`,
			ConnectionHint: "How this connects: Chrome V8 Isolates from the browser sandbox later power Cloudflare Workers in the cloud (Section 12).",
			CliWarmup:      "Open DevTools Performance tab and record a scroll—watch Layout vs Composite-only frames.",
			DeepDiveMD: `### Rendering & Hydration
- Reading ` + "`" + `offsetHeight` + "`" + ` immediately after mutating styles forces synchronous **layout thrashing**.
- Animating ` + "`" + `transform` + "`" + ` and ` + "`" + `opacity` + "`" + ` stays purely on the **GPU compositor**.
- **SSR + Islands / RSC:** Deliver fast first paint and execute data-fetching components on the server with zero client JS.`,
			StackTieIn: "Directly reinforces your React + TanStack Query UI work—avoid microtask starvation and unnecessary client bundle hydration.",
			Topics: []Topic{
				{
					ID:          "t-08-1",
					SectionID:   "sec-08",
					OrderIndex:  1,
					Title:       "Critical Rendering Path & Browser Event Loop",
					Summary:     "Layout → Paint → GPU Composite and Call Stack → Microtasks → rAF → Macrotask.",
					KeyDetails:  "All queued Promises run before the next frame paint or setTimeout callback.",
					ProdFailure: "Recursive Promise chains starve rendering; alternating DOM style writes/reads cause layout thrashing.",
					Status:      StatusNotStarted,
					Confidence:  2,
				},
				{
					ID:          "t-08-2",
					SectionID:   "sec-08",
					OrderIndex:  2,
					Title:       "VDOM, Reactivity, SSR & React Server Components",
					Summary:     "Why frameworks exist and how SSR, Islands, and RSC cut hydration bloat.",
					KeyDetails:  "RSC keeps data-fetching components purely server-side so client bundles stay lean.",
					ProdFailure: "Shipping megabytes of hydration JS tanks mobile INP and LCP.",
					Status:      StatusNotStarted,
					Confidence:  3,
				},
			},
		},
		{
			ID:         "sec-09",
			CourseID:   cID,
			OrderIndex: 9,
			Title:      "9. Database Internals & Columnar Analytics",
			TimeRange:  "14:55 – 16:50",
			Subtitle:   "8KB B+Tree pages, WAL + fsync, Postgres MVCC & VACUUM bloat, locking, and vectorized DuckDB/ClickHouse",
			MentalModel: "OLTP databases trade write amplification for crash-safe WAL + non-blocking MVCC snapshots; OLAP engines pack columns contiguously for CPU SIMD.",
			MentalModelBullets: []string{
				"Postgres indexes sit in 8KB B+Tree pages (3–4 hops for billions of rows); writes hit sequential WAL + fsync first.",
				"MVCC creates new row versions on UPDATE; dead tuples cause table bloat if AUTOVACUUM falls behind.",
				"Columnar stores (ClickHouse/DuckDB) pack one column contiguously into CPU cache lines + SIMD (10–100× faster analytics).",
			},
			MermaidDiagram: `flowchart LR
    WR["SQL INSERT / UPDATE"] -->|"1. Sequential + fsync"| WAL["Write-Ahead Log<br/>(Crash Safe)"]
    WAL -->|"2. Async flush"| BP["8KB B+Tree / Heap<br/>(MVCC Tuple Versions)"]
    OLAP["ClickHouse / DuckDB"] -->|"Contiguous Columns"| SIMD["CPU Cache + SIMD<br/>(10-100x Analytics)"]`,
			ConnectionHint: "How this connects: Postgres WAL is the exact same append-only log primitive used in Kafka & Raft (Section 10).",
			CliWarmup:      "EXPLAIN (ANALYZE, BUFFERS) SELECT * FROM ledger_entries WHERE account_id = 'acc_1';",
			DeepDiveMD: `### Concurrency Control Gap: Pessimistic vs Optimistic Locking
- **Pessimistic (` + "`" + `SELECT ... FOR UPDATE` + "`" + `):** Locks matching rows during the transaction—ideal for hot contended inventory/tickets (StageDrop).
- **Optimistic (` + "`" + `WHERE id = $1 AND version = $2` + "`" + `):** Checks version on commit; if 0 rows updated, returns **HTTP 409 Conflict** (Highspring multi-tenant pattern).`,
			StackTieIn: "Core to your Highspring multi-tenant Postgres (row-level locking, HTTP 409) and StageDrop zero-double-booking architecture.",
			Topics: []Topic{
				{
					ID:          "t-09-1",
					SectionID:   "sec-09",
					OrderIndex:  1,
					Title:       "8KB B+Tree Pages & Write-Ahead Log (WAL)",
					Summary:     "3–4 hop B+Tree lookups and sequential WAL + fsync durability.",
					KeyDetails:  "Appending sequentially to WAL is orders of magnitude faster and crash-safer than random 8KB page writes.",
					ProdFailure: "Saturated WAL disk IOPS stalls every transaction across the primary DB.",
					Status:      StatusNotStarted,
					Confidence:  3,
				},
				{
					ID:          "t-09-2",
					SectionID:   "sec-09",
					OrderIndex:  2,
					Title:       "PostgreSQL MVCC, Dead Tuples & VACUUM Bloat",
					Summary:     "Why UPDATE appends new tuples and what happens when AUTOVACUUM lags.",
					KeyDetails:  "Readers see consistent snapshots via xmin/xmax without blocking writers; long transactions block vacuum cleanup.",
					ProdFailure: "Update-heavy queue tables bloat 10× on disk despite constant live rows, wrecking buffer cache hit rates.",
					Status:      StatusNotStarted,
					Confidence:  2,
				},
				{
					ID:          "t-09-3",
					SectionID:   "sec-09",
					OrderIndex:  3,
					Title:       "Row Locking vs Optimistic Concurrency (HTTP 409) & Planner Flips",
					Summary:     "FOR UPDATE vs version checks, ANALYZE stats drift, and async failover RPO.",
					KeyDetails:  "Use FOR UPDATE on hot contended rows; use WHERE version = ? + HTTP 409 when conflicts are rare. Stale stats flip Index Scans to Seq Scans.",
					ProdFailure: "Query planner flips overnight with zero code change; async primary failover drops the last ms of committed writes.",
					CodeSnippet: "UPDATE bookings SET status = 'confirmed', version = version + 1\nWHERE id = $1 AND version = $2;",
					CodeLang:    "sql",
					Status:      StatusNotStarted,
					Confidence:  3,
				},
				{
					ID:          "t-09-4",
					SectionID:   "sec-09",
					OrderIndex:  4,
					Title:       "Columnar DBs (ClickHouse / DuckDB) + CPU SIMD",
					Summary:     "Vectorized execution over contiguous column batches in CPU L1/L2 cache.",
					KeyDetails:  "Avoids reading unused row columns and executes SUM/AVG over packed vectors via SIMD.",
					ProdFailure: "Running heavy OLAP aggregations on an OLTP Postgres primary evicts hot transactional cache pages.",
					Status:      StatusNotStarted,
					Confidence:  2,
				},
			},
		},
		{
			ID:         "sec-10",
			CourseID:   cID,
			OrderIndex: 10,
			Title:      "10. Distributed Systems & The Universal Log",
			TimeRange:  "16:51 – 19:16",
			Subtitle:   "Partial failure, clock skew, Raft leases & fencing tokens, CRDTs, CDC & Append-Only Logs",
			MentalModel: "Across a network, timeout ≠ dead and physical clocks drift; Raft consensus, monotonic fencing tokens, and append-only logs enforce global order.",
			MentalModelBullets: []string{
				"Partial Failure & Clock Skew: never distinguish crash vs GC pause by timeout alone, and never order distributed writes via time.Now().",
				"Storage rejects zombie partitioned leaders using monotonically increasing fencing tokens.",
				"Postgres WAL, Kafka Partitions, and Raft Consensus are all built on the exact same Append-Only Log primitive.",
			},
			MermaidDiagram: `flowchart LR
    PG["Postgres WAL<br/>(Local Log)"] -->|"Debezium CDC"| KFK["Kafka Partition<br/>(Replicated Log)"]
    L1["Stale Leader<br/>(Token = 33)"] -->|"Rejected!"| ST["Storage<br/>(Current Token = 34)"]
    L2["Valid Leader<br/>(Token = 34)"] -->|"Accepted"| ST`,
			ConnectionHint: "How this connects: The Append-Only Log unifies Postgres WAL (Sec 9), Kafka partitions, and Raft replication.",
			CliWarmup:      "Map a dual-write bug in your own stack (DB + Kafka/Webhook) to the Transactional Outbox + CDC pattern.",
			DeepDiveMD: `### Avoiding Dual-Write Bugs
Never write to Postgres and then publish to Kafka inside app code without an **Outbox table + CDC (Debezium)**—crashing between the two leaves state permanently diverged.

### Consistency & CRDTs
Know Linearizable vs Eventual consistency, and how CRDTs merge offline collaborative edits deterministically.`,
			StackTieIn: "Directly strengthens your StageDrop transactional outbox + Kafka stories and distributed systems interview rounds.",
			Topics: []Topic{
				{
					ID:          "t-10-1",
					SectionID:   "sec-10",
					OrderIndex:  1,
					Title:       "Partial Failure, Clock Skew & Fencing Tokens",
					Summary:     "Ambiguous timeouts, NTP drift, and rejecting zombie leaders via monotonic tokens.",
					KeyDetails:  "If Leader A pauses on GC while its lease expires and Leader B gets token 34, storage rejects A's stale writes carrying token 33.",
					ProdFailure: "Split-brain leaders overwrite committed state concurrently.",
					Status:      StatusNotStarted,
					Confidence:  2,
				},
				{
					ID:          "t-10-2",
					SectionID:   "sec-10",
					OrderIndex:  2,
					Title:       "Consistency, CRDTs & CDC Outbox Pattern",
					Summary:     "Linearizable vs Eventual, offline CRDT merges, and atomic DB-to-Kafka streaming.",
					KeyDetails:  "Write events into an Outbox table inside the same DB transaction, then stream via WAL CDC (Debezium) to Kafka.",
					ProdFailure: "App writes DB then crashes before Kafka produce → downstream billing/search permanently misses events.",
					Status:      StatusNotStarted,
					Confidence:  2,
				},
				{
					ID:          "t-10-3",
					SectionID:   "sec-10",
					OrderIndex:  3,
					Title:       "The Universal Append-Only Log (WAL / Kafka / Raft)",
					Summary:     "How one sequential append-only structure drives local durability, streaming, and consensus.",
					KeyDetails:  "Append-only logs maximize sequential I/O and give replicas a deterministic total order to replay.",
					ProdFailure: "Misconfigured Kafka partition keys break causal ordering per entity.",
					Status:      StatusNotStarted,
					Confidence:  3,
				},
			},
		},
		{
			ID:         "sec-11",
			CourseID:   cID,
			OrderIndex: 11,
			Title:      "11. System Design, Caching & Adaptive Limits",
			TimeRange:  "19:17 – 21:40",
			Subtitle:   "Bottleneck-driven scaling, double-entry ledgers, Redis caching, retry storms & adaptive concurrency",
			MentalModel: "Start from 1 server + 1 DB, protect correctness with idempotency & double-entry ledgers, and prevent feedback-loop collapses with jitter + adaptive shedding.",
			MentalModelBullets: []string{
				"Double-Entry Ledger + Idempotency-Key: never mutate balance in place; append paired zero-sum debit/credit rows.",
				"Retry Storms (Metastable Failures): fix with exponential backoff + jitter, retry budgets (<=10%), and circuit breakers.",
				"Redis & Adaptive Limits: defend caches against stampedes (singleflight) and shed overload (503) via live latency feedback.",
			},
			MermaidDiagram: `flowchart LR
    REQ["Incoming Request<br/>(+ Idempotency-Key)"] --> LIM["Adaptive Concurrency<br/>(Latency Feedback)"]
    LIM -->|"Overloaded"| S503["Fast Shed 503"]
    LIM -->|"Allowed"| CACHE["Redis Cache<br/>(singleflight / LRU)"]
    CACHE -->|"Atomic Tx"| LEDGER["Double-Entry Ledger<br/>(-500 / +500)"]`,
			ConnectionHint: "How this connects: Netflix Adaptive Concurrency mirrors TCP AIMD congestion control (Section 7).",
			CliWarmup:      "Write a Go helper implementing full-jitter exponential backoff + golang.org/x/sync/singleflight cache lookup.",
			DeepDiveMD: `### Caching & Redis Internals (Gap Addition)
- **Eviction:** ` + "`" + `allkeys-lru` + "`" + ` / ` + "`" + `allkeys-lfu` + "`" + ` when Redis hits ` + "`" + `maxmemory` + "`" + `.
- **Cache Stampede:** When a hot key expires, 1,000 requests hit the DB at once. Fix with **` + "`" + `singleflight` + "`" + `** request coalescing or probabilistic early expiration.
- **Distributed Locks:** Redis ` + "`" + `SET key val NX PX` + "`" + ` alone is unsafe across failover without fencing tokens.`,
			StackTieIn: "Directly powers your active HLD prep (Pastebin, Distributed Rate Limiter) and StageDrop Redis + Go idempotency design.",
			Topics: []Topic{
				{
					ID:          "t-11-1",
					SectionID:   "sec-11",
					OrderIndex:  1,
					Title:       "Double-Entry Ledgers & API Idempotency Keys",
					Summary:     "Immutable zero-sum debit/credit rows and safe client retries.",
					KeyDetails:  "Pair every transfer into balanced rows keyed by tx_id/idempotency_key so retries return the original result without double charging.",
					ProdFailure: "In-place UPDATE balance -= 100 without idempotency keys double-debits on timeout retries.",
					CodeSnippet: "INSERT INTO ledger_entries (tx_id, account_id, amount_paise) VALUES\n  ('tx_901', 'acc_alice', -50000),\n  ('tx_901', 'acc_bob',   +50000);",
					CodeLang:    "sql",
					Status:      StatusNotStarted,
					Confidence:  3,
				},
				{
					ID:          "t-11-2",
					SectionID:   "sec-11",
					OrderIndex:  2,
					Title:       "Redis Internals, Eviction & Cache Stampede",
					Summary:     "allkeys-lru, singleflight coalescing, cache penetration, and lock safety.",
					KeyDetails:  "Coalesce concurrent cache misses with singleflight; cache negative nulls briefly against penetration; pair locks with DB fencing tokens.",
					ProdFailure: "Hot-key expiry sends 5,000 simultaneous queries to Postgres (thundering herd), crashing the primary.",
					Status:      StatusNotStarted,
					Confidence:  2,
				},
				{
					ID:          "t-11-3",
					SectionID:   "sec-11",
					OrderIndex:  3,
					Title:       "Metastable Retry Storms & Adaptive Concurrency",
					Summary:     "Backoff + jitter, retry budgets, circuit breakers, and latency-driven load shedding.",
					KeyDetails:  "Static thread pools fail as load shifts. Adaptive concurrency tracks live RTT (like TCP AIMD) and sheds excess requests early (503).",
					ProdFailure: "A 2-second DB hiccup turns into a 45-minute self-inflicted retry outage.",
					Status:      StatusNotStarted,
					Confidence:  1,
				},
			},
		},
		{
			ID:         "sec-12",
			CourseID:   cID,
			OrderIndex: 12,
			Title:      "12. The Cloud, Containers & Isolation",
			TimeRange:  "21:41 – 24:30",
			Subtitle:   "Namespaces + cgroups, Firecracker microVMs, V8 Isolates, OverlayFS CoW, K8s & FinOps traps",
			MentalModel: "Docker containers are Linux processes scoped by Namespaces (visibility) and cgroups (limits); serverless isolates trade kernel isolation for millisecond boot.",
			MentalModelBullets: []string{
				"Containers share the host Linux kernel (Namespaces + cgroups); untrusted code needs Firecracker MicroVMs (~125ms boot, own kernel).",
				"Cloud primitives recycle classic CS ideas: V8 Isolates (Browser), SHA-256 image layers (Git), OverlayFS Copy-on-Write (OS fork).",
				"K8s runs endless desired-vs-actual reconciliation loops; cross-AZ egress & NAT Gateways are silent FinOps bill killers.",
			},
			MermaidDiagram: `flowchart LR
    PROC["Linux Process"] --> NS["Namespaces<br/>(PID / Net / Mount View)"]
    PROC --> CG["cgroups<br/>(CPU / RAM Caps)"]
    UNTRUST["Untrusted Code"] --> FC["Firecracker MicroVM<br/>(Own Guest Kernel)"]
    EDGE["Serverless Edge"] --> V8["V8 Isolates<br/>(~0ms Cold Start)"]`,
			ConnectionHint: "How this connects: Git SHA hashes → Docker layers; Browser V8 → Cloudflare Workers; OS fork() CoW → OverlayFS.",
			CliWarmup:      "docker inspect --format='{{.GraphDriver.Name}}' <image>   # verify overlay2 Copy-on-Write layers",
			DeepDiveMD: `### Cloud Primitives & Terraform
- **VPC:** Software-defined private network; **EBS:** network block disk surviving EC2 stop; **S3:** 11-nines object store.
- **Terraform:** ` + "`" + `plan` + "`" + ` succeeds locally while ` + "`" + `apply` + "`" + ` can still fail from IAM permissions, API quotas, or live state drift.`,
			StackTieIn: "Essential for Docker, Kubernetes, AWS/GCP deployments, and cloud cost/security interview questions.",
			Topics: []Topic{
				{
					ID:          "t-12-1",
					SectionID:   "sec-12",
					OrderIndex:  1,
					Title:       "Containers (Namespaces + cgroups) vs MicroVMs & V8 Isolates",
					Summary:     "Isolation spectrum from shared-process V8 Isolates to Docker to Firecracker MicroVMs.",
					KeyDetails:  "Use V8 Isolates (~0ms cold start) for trusted multi-tenant JS/Wasm, Docker for trusted services, and Firecracker MicroVMs for untrusted code sandboxes.",
					ProdFailure: "Running untrusted LLM-generated code in shared-kernel Docker risks host kernel escapes.",
					Status:      StatusNotStarted,
					Confidence:  3,
				},
				{
					ID:          "t-12-2",
					SectionID:   "sec-12",
					OrderIndex:  2,
					Title:       "Cloud Primitives, K8s Reconciliation & FinOps",
					Summary:     "VPC, EBS vs S3, K8s control loops, Terraform apply traps, and cross-AZ/NAT egress.",
					KeyDetails:  "K8s controllers continuously heal drift toward desired state. Route S3/ECR traffic via VPC Gateway Endpoints instead of NAT Gateways.",
					ProdFailure: "Pulling container images or S3 objects through a NAT Gateway across AZs silently doubles cloud bills.",
					Status:      StatusNotStarted,
					Confidence:  2,
				},
				{
					ID:          "t-12-3",
					SectionID:   "sec-12",
					OrderIndex:  3,
					Title:       "Content-Addressed Layers & OverlayFS Copy-on-Write",
					Summary:     "SHA-256 Docker image caching and copy-on-write container filesystems.",
					KeyDetails:  "OverlayFS shares read-only base layers across containers and copies a file to the writable upper layer only when modified.",
					ProdFailure: "Writing large temp files inside containers triggers CoW duplication and fills node overlay2 disk.",
					Status:      StatusNotStarted,
					Confidence:  2,
				},
			},
		},
		{
			ID:         "sec-13",
			CourseID:   cID,
			OrderIndex: 13,
			Title:      "13. AI Models as Systems & Speculative Decoding",
			TimeRange:  "24:31 – 26:28",
			Subtitle:   "HBM memory-bandwidth limits, continuous batching, quantization, agent loops & Speculative Decoding",
			MentalModel: "Autoregressive LLM token decoding is bound by GPU HBM memory bandwidth, not FLOPS—serving optimizations maximize useful tokens per HBM weight pass.",
			MentalModelBullets: []string{
				"Every decoded token streams billions of weights from HBM for a tiny multiply—so continuous batching shares 1 read across 32+ users.",
				"Quantization (FP16 → INT8/INT4) cuts VRAM 2–4× and boosts decode speed proportionally.",
				"Speculative Decoding pairs a tiny draft model (guesses K tokens) with parallel target verification—exact mirror of CPU branch prediction.",
			},
			MermaidDiagram: `flowchart LR
    DR["Tiny Draft Model<br/>(Guesses K Tokens)"] -->|"1 Parallel Pass"| TGT["Large Target Model<br/>(Verifies All K)"]
    TGT -->|"Accept Matches"| OUT["2-3x Faster Output"]
    TGT -->|"Discard Misses"| DR`,
			ConnectionHint: "How this connects: Speculative Decoding mirrors CPU Branch Prediction (Sec 3); Agents are tool-calling while loops.",
			CliWarmup:      "Compute KV-cache VRAM growth for 32 concurrent 8K-context requests vs HBM capacity on a 24GB GPU.",
			DeepDiveMD: `### Training & Agents
- **Pre-training** learns world knowledge; **Fine-tuning** adapts style/domain; **Distillation** trains a small fast student from a large teacher.
- **Agents:** A bounded ` + "`" + `while` + "`" + ` loop: LLM → tool call → execute tool → append observation → repeat until done or max-steps.`,
			StackTieIn: "Directly elevates your Duckie (production Gemini RAG + 20 native tools) architecture narrative.",
			Topics: []Topic{
				{
					ID:          "t-13-1",
					SectionID:   "sec-13",
					OrderIndex:  1,
					Title:       "HBM Bandwidth, Continuous Batching & Quantization",
					Summary:     "Why LLM decode is memory-bound and how batching + INT8/INT4 boost throughput.",
					KeyDetails:  "Prefill is compute-bound; token-by-token decode is HBM-bandwidth bound. Continuous batching swaps finished requests at every step.",
					ProdFailure: "Static batching forces short replies to wait on long ones, wasting GPU slots.",
					Status:      StatusNotStarted,
					Confidence:  2,
				},
				{
					ID:          "t-13-2",
					SectionID:   "sec-13",
					OrderIndex:  2,
					Title:       "Fine-Tuning vs Distillation & Bounded Agent Loops",
					Summary:     "Choosing adaptation strategies and guarding tool-calling loops.",
					KeyDetails:  "Always bound agent loops with max iterations, per-tool timeouts, and idempotent side effects.",
					ProdFailure: "Unbounded agent loops burn token budgets and repeat non-idempotent API mutations.",
					Status:      StatusNotStarted,
					Confidence:  3,
				},
				{
					ID:          "t-13-3",
					SectionID:   "sec-13",
					OrderIndex:  3,
					Title:       "Speculative Decoding (CPU Branch Prediction in AI)",
					Summary:     "Draft model guesses K tokens sequentially; target model verifies all K in 1 pass.",
					KeyDetails:  "Verifying K tokens takes nearly the same HBM read as generating 1 token, yielding lossless 2–3× speedups.",
					ProdFailure: "Low acceptance rate from a poorly aligned draft model adds wasted draft latency.",
					Status:      StatusNotStarted,
					Confidence:  1,
				},
			},
		},
		{
			ID:         "sec-14",
			CourseID:   cID,
			OrderIndex: 14,
			Title:      "14. Security & Cryptography",
			TimeRange:  "26:29 – 28:35",
			Subtitle:   "Trust boundaries, supply chain & reproducible builds, Argon2id, delegated agent auth, AES-GCM & PQC",
			MentalModel: "Vulnerabilities happen where untrusted bytes cross into trusted interpreters; crypto separates integrity (hashes), authenticated secrecy (AEAD), and slow KDFs.",
			MentalModelBullets: []string{
				"Defend trust boundaries: parameterized SQL, memory-safe languages + ASLR, lockfile hashes + Reproducible Builds.",
				"Hash passwords with slow memory-hard Argon2id/bcrypt; give AI agents scoped delegated tokens tied to the human.",
				"SHA-256 = integrity only; AES-256-GCM = confidentiality + tamper detection; ML-KEM (PQC) stops harvest-now-decrypt-later.",
			},
			MermaidDiagram: `flowchart LR
    USR["Human User"] -->|"Scoped Delegated Token"| AG["AI Agent"]
    AG -->|"Least-Privilege Claim"| API["Backend API<br/>(Verify Signature + Tenant)"]
    DATA["Sensitive Payload"] -->|"AES-256-GCM"| AEAD["Encrypted + Auth Tag<br/>(Rejects Tampering)"]`,
			ConnectionHint: "How this connects: Multi-tenant isolation in Postgres (Sec 9) depends on never trusting client-sent tenant IDs.",
			CliWarmup:      "npm audit --audit-level=high ; govulncheck ./...",
			DeepDiveMD: `### E2EE & Supply Chain Reality
- **E2EE Metadata:** Hides message body, NOT who messaged whom, when, or frequency.
- **Supply Chain:** Malicious npm/PyPI postinstall scripts run with full CI/dev privileges; lockfile pinning + minimal deps + sandboxes reduce blast radius.`,
			StackTieIn: "Protects Highspring multi-tenant SaaS boundaries and Duckie AI tool-execution permissions.",
			Topics: []Topic{
				{
					ID:          "t-14-1",
					SectionID:   "sec-14",
					OrderIndex:  1,
					Title:       "Trust Boundaries & Supply Chain Defense",
					Summary:     "Parameterized SQL, ASLR + memory safety, lockfiles, and Reproducible Builds.",
					KeyDetails:  "Reproducible builds prove a production binary matches exact audited source code without hidden build-time injection.",
					ProdFailure: "A typosquatted npm/PyPI package exfiltrates CI secrets during install.",
					Status:      StatusNotStarted,
					Confidence:  3,
				},
				{
					ID:          "t-14-2",
					SectionID:   "sec-14",
					OrderIndex:  2,
					Title:       "Argon2id Passwords & Delegated Agent Auth",
					Summary:     "Slow memory-hard password hashing and least-privilege delegated tokens for AI agents.",
					KeyDetails:  "Never trust client-supplied IDs; embed actor + delegator + narrow scopes inside short-lived signed tokens.",
					ProdFailure: "Granting an AI agent a static admin key turns prompt injection into full tenant wipeout.",
					Status:      StatusNotStarted,
					Confidence:  2,
				},
				{
					ID:          "t-14-3",
					SectionID:   "sec-14",
					OrderIndex:  3,
					Title:       "SHA-256, AES-256-GCM, E2EE Metadata & PQC (ML-KEM)",
					Summary:     "Integrity vs AEAD encryption, metadata leaks, and post-quantum key exchange.",
					KeyDetails:  "AES-GCM rejects modified ciphertext automatically. PQC (ML-KEM) protects today's captured TLS traffic from future quantum decryption.",
					ProdFailure: "Unauthenticated AES-CBC allows padding-oracle or bit-flipping tampering attacks.",
					Status:      StatusNotStarted,
					Confidence:  2,
				},
			},
		},
		{
			ID:         "sec-15",
			CourseID:   cID,
			OrderIndex: 15,
			Title:      "15. Performance, Tail Latency & Multi-Agent Thrashing",
			TimeRange:  "28:36 – 32:21",
			Subtitle:   "OpenTelemetry + pprof flame graphs, 80% utilization cliff, p99 amplification & KV-Cache thrashing",
			MentalModel: "Never optimize blindly—trace one slow request end-to-end, keep utilization below the ~80% queueing cliff, and bound fan-out & AI concurrency.",
			MentalModelBullets: []string{
				"Follow 1 slow request across Browser → LB → App → DB using OpenTelemetry traces and Go pprof flame graphs.",
				"Queueing Theory Cliff: crossing ~75–80% utilization explodes queue wait exponentially; fan-out of 20 p99 calls = 18.2% slow pages.",
				"Multi-Agent KV-Cache Thrashing mirrors 1960s OS swap thrashing—fix both with admission control.",
			},
			MermaidDiagram: `flowchart LR
    U["User Request"] -->|"Fan-out N=20"| SVC["20 Parallel Calls<br/>(Each 1% slow)"]
    SVC -->|"1 - 0.99^20"| P18["18.2% Slow User Pages"]
    KV["Overcommitted AI Agents"] -->|"Evict & Recompute KV"| THR["100% GPU Thrashing<br/>(Fix: Admission Control)"]`,
			ConnectionHint: "How this connects: 1960s OS Page Thrashing reappears directly as 2027 Multi-Agent KV-Cache Thrashing.",
			CliWarmup:      "go tool pprof -http=:8081 http://localhost:6060/debug/pprof/profile?seconds=15",
			DeepDiveMD: `### Daily Systems Habit
Pick 1 dark area adjacent to your daily work, stay there until you can explain it without hand-waving, and map 1 new tool onto its older CS root.`,
			StackTieIn: "Use Go pprof + OpenTelemetry in production services and cite the 1 - 0.99^N tail amplification formula in HLD reviews.",
			Topics: []Topic{
				{
					ID:          "t-15-1",
					SectionID:   "sec-15",
					OrderIndex:  1,
					Title:       "End-to-End Tracing & Flame Graphs (OTel / pprof)",
					Summary:     "Pinpointing exact latency hops across Browser → LB → App → DB → Disk.",
					KeyDetails:  "Distributed traces find which service stalled; flame graphs reveal which function allocated memory or burned CPU.",
					ProdFailure: "Micro-optimizing a 1ms helper when 400ms is spent in an N+1 SQL query.",
					CodeSnippet: "import _ \"net/http/pprof\"\n// go tool pprof -http=:8081 http://localhost:6060/debug/pprof/profile?seconds=30",
					CodeLang:    "go",
					Status:      StatusNotStarted,
					Confidence:  2,
				},
				{
					ID:          "t-15-2",
					SectionID:   "sec-15",
					OrderIndex:  2,
					Title:       "80% Utilization Cliff & Tail Latency Amplification",
					Summary:     "Exponential M/M/1 queueing past ~80% utilization and 1 - 0.99^N fan-out math.",
					KeyDetails:  "With 20 parallel calls each having 1% tail risk, 1 - 0.99^20 ≈ 18.2% of requests hit a slow tail. Mitigate with headroom + hedged requests.",
					ProdFailure: "Running services at 90% CPU triggers sudden exponential latency collapse on minor spikes.",
					Status:      StatusNotStarted,
					Confidence:  2,
				},
				{
					ID:          "t-15-3",
					SectionID:   "sec-15",
					OrderIndex:  3,
					Title:       "1960s OS Thrashing → Multi-Agent KV-Cache Thrashing",
					Summary:     "When overcommitted agents evict and recompute KV caches in a loop.",
					KeyDetails:  "Just like RAM swap thrashing, running too many concurrent agents forces endless KV eviction & prefill recomputation. Fix: admission control.",
					ProdFailure: "Accepting unbounded agent runs drops useful GPU throughput near zero.",
					Status:      StatusNotStarted,
					Confidence:  1,
				},
			},
		},
	}

	for i := range sections {
		sections[i].DeepDiveMD = loadChapter(sections[i].ID, sections[i].DeepDiveMD)
	}
	return sections
}
