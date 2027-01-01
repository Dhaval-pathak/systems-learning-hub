## 1. Critical Rendering Path & Browser Event Loop Order

Before a single pixel appears on screen, the browser transforms raw HTTP bytes through five deterministic stages:

1. **Parse HTML → DOM** and **Parse CSS → CSSOM** (CSS is *render-blocking*: the browser waits for stylesheets before painting so you don't see unstyled flashes).
2. **Render Tree:** Combines visible DOM nodes with computed CSS styles (`display: none` nodes are excluded).
3. **Layout (Reflow):** Computes exact `x, y, width, height` box geometry for every node.
4. **Paint:** Draws pixels, text, shadows, and borders onto raster layers.
5. **GPU Composite:** Combines layers on the GPU to display the final frame.

### Layout Thrashing vs. Compositor-Only Animations
If your TypeScript/JS code mutates a style and immediately reads a geometric property inside a loop, you force the browser to run synchronous **Layout** on every iteration:

```ts
// BAD: Forces synchronous Layout reflow on every single iteration!
for (const card of cards) {
  card.style.width = `${container.offsetWidth / 2}px`; // write, then read -> thrash!
}

// GOOD: Animate transform/opacity — skips Layout & Paint, runs purely on GPU!
card.style.transform = 'translateX(24px)';
```

### Exact Browser Event Loop Tick Order
Every browser tab runs one main thread executing this exact loop:
1. Run the synchronous **Call Stack** until empty.
2. Drain **ALL queued Microtasks** (`Promise.then`, `queueMicrotask`)—even new microtasks queued *by* microtasks!
3. If a 16.6 ms frame is due: run `requestAnimationFrame` → Layout → Paint → GPU Composite.
4. Pick **exactly ONE Macrotask** (`setTimeout`, click event, network callback), then repeat from Step 1.

> **Why Infinite Promises Freeze the Tab:** Because Step 2 drains the *entire* Microtask queue before Step 3 (Render) or Step 4 (`click` events), a recursive `Promise.resolve().then(loop)` starves painting forever!

---

## 2. Why Frontend Frameworks Exist: VDOM, Signals, SSR & RSC

Mutating DOM nodes manually works for 10 elements, but breaks down at 1,000 dynamic elements—it's too easy to leave stale DOM state or trigger accidental layout thrashing. Frameworks automate **State → DOM synchronization** using different trade-offs:

| Approach | How It Updates the DOM | Trade-Off |
| :--- | :--- | :--- |
| **React (Virtual DOM)** | Re-runs component functions in memory, diffs the lightweight VDOM tree against the previous one, and batches minimal DOM patches. | Simple mental model; re-renders subtrees unless memoized. |
| **Vue (Reactive Proxies)** | Wraps state in ES6 `Proxy` getters/setters to track *which* component read *which* property. | Fine-grained tracking without full-tree diffing. |
| **Svelte (Compiler)** | Compiles templates at build time into surgical `element.textContent = ...` mutations. | Tiny runtime bundle, no VDOM overhead. |
| **Signals (Solid / Angular)** | Explicit reactive graph primitives (`signal`, `computed`) updating only the exact DOM text/attribute bound to a signal. | Near-zero diffing cost on high-frequency updates. |

### SSR, Islands & React Server Components (RSC)
- **Client-Side SPA:** Sends an empty `<div id="root">` + 500 KB JS bundle → slow First Contentful Paint on weak mobile CPUs.
- **SSR (Server-Side Rendering):** Renders HTML on the server for instant first paint, then **hydrates** event listeners in the browser.
- **Islands Architecture (Astro):** Ships static HTML for 90% of the page and hydrates *only* interactive widgets.
- **React Server Components (RSC):** Runs data-fetching components *exclusively* on the server—their code and dependencies (e.g., Markdown/DB libraries) **never enter the client JS bundle**.
