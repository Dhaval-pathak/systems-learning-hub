## 1. Git Internals: Designing Version Control From First Principles

Suppose you are designing Git from scratch. You need to store 10,000 versions of a 50 MB codebase:
- **Naive Idea A (Full Folder Copies):** Copy all 50 MB on every commit → `10,000 × 50 MB = 500 GB`. Unusable.
- **Naive Idea B (Sequential Diffs):** Store only text patches (`diff1`, `diff2`, ...). Great for disk space, terrible for speed: checking out commit #9,000 requires replaying 9,000 patches, and branching/merging becomes fragile.

Git's insight is a **Content-Addressed Merkle DAG** stored inside `.git/objects`:

1. **Every object is named by the SHA hash of its content.** If two commits share 999 unchanged files, Git stores those 999 files **once** and both commits simply point to the same hashes.
2. **Three core object types:**
   - **Blob:** Raw file bytes (no filename, no permissions—just content).
   - **Tree:** A directory listing mapping filenames and permissions to Blob hashes or sub-Tree hashes.
   - **Commit:** A tiny text record pointing to one root **Tree** hash, zero or more **Parent Commit** hashes, author/committer metadata, and the commit message.

```text
Commit (sha: a94f...)
 ├── tree:   4b82...  ──► Tree ("src/") ──► Blob ("index.ts", sha: 91c0...)
 ├── parent: 7d11...
 └── msg:    "add graceful shutdown"
```

### Why `git rebase` Creates Brand-New Commits
Because a Commit's SHA hash is computed over its **Tree hash + Parent hash + Message + Timestamp**, **commits are strictly immutable**. You cannot "edit" a commit's parent without changing its SHA.

When you run `git rebase main`:
1. Git takes the diff of each commit on your feature branch.
2. It applies those diffs on top of `main`'s tip, creating **brand-new Commit objects** with new parent pointers and new SHA hashes.
3. It updates your branch file (`.git/refs/heads/feature`—literally a **41-byte text file** containing 40 hex characters + newline) to point to the new tip.

> **Safety Net (`git reflog`):** Your old pre-rebase commits are *not* deleted immediately. As long as they were referenced recently, Git keeps them in `.git/objects` for ~30 days. Running `git reflog` lists every previous position of `HEAD`, letting you `git reset --hard HEAD@{2}` to recover from almost any rebase mistake.

---

## 2. Build Systems & Why Caches Lie

Modern build tools—Turborepo, Vite, Bazel, Go's build cache—avoid rebuilding unchanged code by treating every build step as a **pure function**:

$$\text{Cache Key} = \text{Hash}(\text{Source Files} + \text{Flags} + \text{Declared Env Vars} + \text{Tool Version})$$

If the key matches an entry in the cache, the tool skips compilation and copies the saved output bundle or binary.

### How Cache Poisoning Happens
A build cache "lies" whenever a build step depends on an **undeclared input** that isn't part of the hash:
- Reading an ambient environment variable (like `VITE_API_URL`) that wasn't listed in `turbo.json` `env`.
- Embedding `Date.now()` or git dirty state during code generation.
- Fetching a mutable dependency over the network during build without pinning a lockfile hash.

When that happens, two builds with different behavior produce the **same cache key**, causing CI to ship yesterday's configuration.

---

## 3. Inside the Shell, Pipes & POSIX Signals

When you type `ls -la | grep main` and press Enter, the shell does **not** magically run `ls` inside itself. On POSIX/Linux systems:

1. **Parse:** The shell splits the command line and sees the pipe `|`.
2. **`pipe()`:** The shell asks the kernel to allocate an in-memory **64 KB ring buffer** with two File Descriptors: a write end and a read end.
3. **`fork()`:** The shell clones itself into child processes. Using Copy-on-Write memory pages, `fork()` is nearly instant.
4. **Wire File Descriptors (`dup2()`):**
   - In Child 1 (`ls`), `stdout` (FD `1`) is redirected to the pipe's write end.
   - In Child 2 (`grep`), `stdin` (FD `0`) is redirected to the pipe's read end.
5. **`execve()`:** Each child replaces its own process memory image with the target binary (`/bin/ls`, `/bin/grep`). Both run **concurrently**!
   - If `ls` writes faster than `grep` reads and the 64 KB pipe buffer fills up, the kernel **automatically pauses `ls`** (backpressure) until `grep` drains bytes.

### Signals & Graceful Shutdown (TypeScript / Node.js → Go)
Signals are asynchronous software interrupts delivered by the OS kernel to a process:
- **`SIGINT` (2):** Sent by `Ctrl+C` in your terminal. Catchable.
- **`SIGTERM` (15):** Sent by Kubernetes, Docker, or Heroku when stopping/replacing a pod or dyno. Catchable.
- **`SIGKILL` (9):** `kill -9`. Handled directly by the kernel—**cannot be caught or ignored**, killing the process immediately and severing active DB/HTTP connections.

**Common Production Bug (Dockerfile Shell Form):**
If your Dockerfile writes `CMD node dist/server.js` (shell form), `/bin/sh` becomes `PID 1` and spawns your app as a child. When Kubernetes or Heroku sends `SIGTERM` to `PID 1`, `/bin/sh` often ignores it—so your server never drains in-flight requests and gets `SIGKILL`ed 30 seconds later! Always use **exec form** (`ENTRYPOINT ["node", "dist/server.js"]` or `["/app/server"]`) and handle `SIGTERM`:

**TypeScript (Node.js HTTP Server):**
```ts
const shutdown = () => {
  server.close(() => {
    pool.end().finally(() => process.exit(0));
  });
  setTimeout(() => process.exit(1), 10_000).unref();
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
```

**Go (`signal.NotifyContext`):**
```go
ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
defer stop()

<-ctx.Done() // Blocks until Kubernetes/Heroku sends SIGTERM
shutdownCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
defer cancel()

_ = srv.Shutdown(shutdownCtx)
```
