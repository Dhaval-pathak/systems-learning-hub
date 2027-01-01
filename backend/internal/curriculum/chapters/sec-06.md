## 1. Desktop Window Compositors & Frame Budgets

Every modern desktop OS—macOS `WindowServer`, Linux `Wayland`, Windows `DWM`—separates applications from the physical display using a **Window Compositor**:
- Each application renders its window contents into an off-screen GPU buffer (**surface**).
- The Compositor combines all visible surfaces (applying shadows, transparency, and animations), sends the final image to the monitor, and routes mouse/keyboard events back to whichever window has focus.

### The 16.6 ms Law
To deliver smooth **60 FPS** scrolling and typing, the application's **Main UI Thread** must handle input, update state, and finish painting within:

$$\frac{1000\text{ ms}}{60\text{ frames}} = \mathbf{16.6\text{ ms}}\quad \left(\text{or } \mathbf{8.3\text{ ms}}\text{ at 120 FPS}\right)$$

Because one Main Thread handles **both** input events and frame rendering, reading a 50 MB JSON file synchronously on that thread blocks the loop for 400 ms—the OS marks the window **"App Not Responding."**

---

## 2. Never Block the Node.js Event Loop

A Node.js backend server is the exact server-side twin of a Desktop UI Main Thread: **one single Event Loop thread** executes TypeScript/JavaScript for *all* concurrently connected HTTP clients.

Consider what happens when User A hits an endpoint that calls a synchronous function:

```ts
// BAD: Blocks the single Event Loop thread for ALL 1,000 connected users!
app.get('/export', (req, res) => {
  const raw = fs.readFileSync('/data/large-report.json', 'utf8'); // 180ms stall
  const parsed = JSON.parse(raw);                                  // 350ms CPU stall
  const hash = bcrypt.hashSync(req.query.token as string, 12);     // 250ms CPU stall
  res.json({ count: parsed.length, hash });
});
```

While User A's 780 ms of synchronous work runs:
- User B's `/health` check freezes.
- User C's lightweight `/login` freezes.
- Load balancers see timeouts and trigger **504 Gateway Timeout** cascades!

### How to Keep Node.js Non-Blocking (TypeScript → Go)
1. **Never use `*Sync` APIs** (`readFileSync`, `bcrypt.hashSync`, `zlib.gzipSync`) inside request handlers.
2. **Watch hidden CPU bombs:** Massive `JSON.parse()` payloads, complex `RegExp` backtracking (**ReDoS**), and synchronous PDF/image generation all run on the JS thread.
3. **Offload heavy compute:**
   - Inside Node.js: move CPU-heavy tasks to **`worker_threads`** or a background queue (BullMQ / Kafka).
   - Across services: delegate CPU-heavy or high-fanout concurrency workloads to a **Go worker service**, where the G-M-P scheduler isolates slow tasks across OS cores without blocking other requests:

```ts
// GOOD (TypeScript): Async I/O + Worker Thread offload for heavy CPU work
import { Worker } from 'node:worker_threads';

function runCpuTask(payload: unknown): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const worker = new Worker('./dist/heavy-worker.js', { workerData: payload });
    worker.once('message', resolve);
    worker.once('error', reject);
  });
}
```
