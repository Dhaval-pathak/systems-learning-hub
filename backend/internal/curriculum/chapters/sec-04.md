## 1. Syscalls, Virtual Memory & The Linux OOM Killer

Your application runs in **User Space**—an unprivileged CPU ring where it cannot touch disk sectors, network cards, or another process's RAM directly. Whenever your Node.js or Go code reads a file, opens a TCP socket, or allocates memory from the OS, it must execute a **System Call (`syscall`)**: the CPU traps into **Kernel Space**, saves user registers, validates permissions, performs the hardware/driver work, and switches back.

### Virtual Memory: Every Process's Private Illusion
If two programs both ran directly against physical RAM addresses, Process A could accidentally overwrite Process B's memory, and allocating contiguous 2 GB buffers would quickly fragment physical RAM.

Linux solves this with **Virtual Memory**:
- Every process gets its own private virtual address space (`0x0000...` to `0x7FFF...`).
- The CPU's **MMU (Memory Management Unit)** + kernel **Page Table** translate 4 KB virtual pages into scattered physical RAM frames on every memory access (cached in a tiny hardware **TLB**).
- **Demand Paging:** Calling `malloc()` or `mmap()` only reserves virtual address range—no physical RAM is consumed until your code actually touches a page, triggering a **Page Fault**:
  - **Minor Page Fault:** The page is already in RAM (e.g., shared libc or zero-filled page); kernel just wires the Page Table entry. Fast (~microseconds).
  - **Major Page Fault:** The page must be read from disk/swap; stalls the thread (~milliseconds).

### The Linux OOM Killer (Exit Code 137)
When a Linux host—or a Kubernetes/Docker container hitting its `cgroup` memory limit—runs out of physical RAM, the kernel invokes the **OOM Killer**. It scores every running process by memory consumption (`oom_score`), picks the biggest offender, and sends **`SIGKILL` (signal 9)** immediately.

> **Why Exit Code 137 Matters:** In POSIX shells, killing a process by signal $N$ sets exit code $128 + N$. Since `SIGKILL = 9`, `128 + 9 = 137`. If your container restarts with `Exit Code 137` and zero shutdown logs, your app didn't crash from an unhandled exception—the kernel killed it for exceeding RAM!

---

## 2. Page Cache & `fsync()`: The Crucial Database Truth

Here is one of the most dangerous misconceptions in backend engineering: **calling `write(fd, data)` and receiving `OK` does NOT mean your data is on disk.**

Because NVMe/SSD writes are ~1,000× slower than RAM, Linux intercepts every buffered file write and copies it into an in-memory **Kernel Page Cache** (marking those pages *dirty*), returning success to your app in microseconds. A background kernel thread (`pdflush` / writeback) flushes dirty pages to physical storage lazily—sometimes 5 to 30 seconds later!

```text
App write(fd, data) ──► Kernel Page Cache (RAM, Volatile!) ──► returns OK immediately
                                  │
                                  ▼ (only when fsync(fd) is called)
                        NVMe SSD Controller ──► Durable Flash NAND
```

If power fails (or the host kernel panics) between `write()` and disk flush, **all "committed" writes sitting in the Page Cache vanish**.

### How Databases Guarantee Durability (TypeScript → Go)
Transactional databases (like PostgreSQL's WAL) call **`fsync()`** (or `fdatasync()`) before telling the client *"Transaction Committed."* `fsync()` blocks the calling thread until the storage controller confirms dirty pages are durably written to physical media.

**TypeScript (Node.js):**
```ts
import { open } from 'node:fs/promises';

const fh = await open('wal.log', 'a');
await fh.writeFile(Buffer.from('TX_COMMIT_901\n'));
await fh.sync(); // Calls fsync(2) — blocks until durable on disk!
await fh.close();
```

**Go:**
```go
f, _ := os.OpenFile("wal.log", os.O_APPEND|os.O_CREATE|os.O_WRONLY, 0o644)
_, _ = f.WriteString("TX_COMMIT_901\n")
_ = f.Sync() // Calls fsync(2) before returning ACK to client
_ = f.Close()
```

---

## 3. Classic Production Linux Debugging (`EMFILE` & Phantom Disk Space)

Two Linux operational failures show up constantly in production backend incidents:

### Failure 1: `EMFILE: Too Many Open Files`
In Unix, *"everything is a file."* Every open file, TCP socket, pipe, and `epoll` handle consumes a **File Descriptor (FD)** from a per-process kernel table capped by `ulimit -n` (often `1024` by default on older setups, or `65536` in containers).

In **Go**, forgetting `defer resp.Body.Close()` after `http.Get()` leaks the underlying TCP socket FD forever! Under load, your server exhausts `ulimit -n` and starts failing *every* new DB connection, file open, and incoming HTTP accept with `too many open files`.

### Failure 2: Disk 100% Full (`df`), Yet `du` Shows Free Space
Suppose a service writes a 40 GB log file `/var/log/app.log`, and an operator runs `rm /var/log/app.log` while the service is still running.
- `du` walks directory entries, sees `/var/log/app.log` is gone, and reports 40 GB free.
- `df` asks the filesystem superblock, which reports **0 bytes free**!
- **Why?** `rm` (`unlink`) only removes the filename pointer. As long as the running process holds an open FD to that inode, Linux keeps all 40 GB of disk blocks allocated.

```bash
ulimit -n        # Check max open FDs allowed for this process
lsof +L1         # Find deleted (unlinked) files still held open by a PID
ss -tunap        # Inspect live TCP sockets & owning processes
```

---

## 4. Modern Linux Primitives: `io_uring` & eBPF

### `io_uring`: Eliminating Syscall Overhead
After Spectre/Meltdown CPU mitigations, trapping from User Space to Kernel Space on every `read()`/`write()` syscall became measurably expensive at millions of IOPS. **`io_uring`** creates two lock-free ring buffers shared directly between User Space and Kernel Space:
1. Your app writes 100 I/O requests into the **Submission Queue (SQ)**.
2. The kernel processes them asynchronously and places results into the **Completion Queue (CQ)**.
3. Hundreds of I/O operations execute with **one (or zero) syscalls**.

### eBPF: In-Kernel JIT Observability & Networking
Traditionally, adding custom packet filtering or syscall tracing inside the Linux kernel required writing a C kernel module—where one null-pointer bug crashes the entire server!

**eBPF** transplants compiler JIT safety into the kernel:
1. You compile a small restricted program into **eBPF bytecode**.
2. Before loading it, the kernel runs a strict **Static Verifier** that proves the program has **no infinite loops** (bounded execution) and **no out-of-bounds memory reads**.
3. Once verified, the kernel **JIT-compiles** the bytecode into native machine code running at full speed inside kernel space—powering Cilium (K8s networking), Falco (security), and zero-instrumentation latency profiling.
