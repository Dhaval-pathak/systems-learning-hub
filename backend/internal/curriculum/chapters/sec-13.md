## 1. Why LLM Decoding Is HBM Memory-Bandwidth Bound

When serving a 70-billion-parameter LLM, engineers often assume the bottleneck is GPU math (**FLOPS**). In reality, LLM inference has two completely different phases:

1. **Prefill (Reading your prompt):** All prompt tokens are processed **in parallel** as large matrix-matrix multiplications → **Compute (FLOPS) bound**.
2. **Decode (Generating output token-by-token):** Each generated token depends on the previous one. Generating **1 token** requires streaming **billions of weights from GPU HBM memory** into compute cores just to perform a tiny matrix-vector multiply! Because HBM bandwidth (~3 TB/s) takes far longer than the math itself, **decoding is Memory-Bandwidth Bound**.

### Production Serving Optimizations
- **Continuous Batching:** Instead of waiting for the longest user reply in a static batch to finish, continuous batching swaps finished requests out and new requests in **at every single token step**—so one HBM weight read serves 32+ users at once.
- **Quantization (`FP16` → `INT8` / `INT4`):** Compresses weights from 16 bits down to 8 or 4 bits, cutting VRAM usage by 2–4× and speeding up HBM weight streaming proportionally.

---

## 2. Fine-Tuning vs. Distillation & Bounded Agent Loops

### Choosing the Right Model Adaptation
- **Pre-training:** Learns broad world knowledge and reasoning from trillions of tokens (months, millions of dollars).
- **Fine-Tuning (LoRA / Full):** Adapts an existing model's tone, schema adherence, or domain style using thousands of curated examples.
- **Distillation:** Trains a small, fast **student model** (e.g., 8B) to mimic the outputs of a giant **teacher model** (e.g., 70B+) for a narrow production task at 10× lower latency.

### AI Agents Are Simply Bounded `while` Loops
Strip away framework buzzwords and an AI Agent is a simple loop:

```ts
// TypeScript Agent Loop (with mandatory safety bounds!)
for (let step = 0; step < MAX_STEPS; step++) {
  const response = await llm.generate({ messages, tools });
  if (!response.toolCalls.length) return response.text;

  for (const call of response.toolCalls) {
    const result = await executeToolWithTimeout(call, 8_000);
    messages.push({ role: 'tool', id: call.id, content: result });
  }
}
throw new Error('Agent exceeded MAX_STEPS budget');
```

In production (like RAG + tool-calling systems), **always** enforce `MAX_STEPS`, per-tool timeouts, and **idempotent** tool handlers—an unbounded agent loop can drain token budgets and repeat mutations indefinitely.

---

## 3. Speculative Decoding (CPU Branch Prediction in AI)

Because GPU decoding is HBM-bandwidth bound, verifying **5 candidate tokens** in one parallel forward pass takes almost the **exact same time** as generating **1 token**!

**Speculative Decoding** exploits this directly (mirroring CPU Branch Prediction from Section 3):
1. A tiny, ultra-fast **Draft Model** (e.g., 1B params) guesses the next $K$ tokens sequentially (`K = 4` or `5`).
2. The huge **Target Model** (e.g., 70B params) scores all $K$ guessed tokens **in one single parallel forward pass**.
3. Matching tokens are **accepted losslessly**; the first mismatch is discarded and replaced by the target model's true token.

Result: **2× to 3× faster token generation** with **mathematically identical output quality**!
