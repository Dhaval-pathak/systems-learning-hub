## 1. Trust Boundaries & Supply Chain Defense

Almost every catastrophic security breach happens at a **Trust Boundary**—where untrusted external bytes cross into a trusted interpreter:

- **SQL Injection:** Concatenating user strings into SQL lets input become SQL syntax. **Fix:** Always use parameterized queries (`$1`, `?`) so the DB driver keeps data strictly separate from SQL parsing.
- **Buffer Overflows:** Writing past allocated memory bounds in C/C++ corrupts adjacent pointers/return addresses. **Fix:** Use memory-safe languages (**TypeScript, Go, Rust**) plus OS **ASLR** (Address Space Layout Randomization).
- **Supply Chain Attacks:** Running `npm install` or `pip install` executes package lifecycle scripts with your full laptop or CI permissions. **Defenses:** Commit lockfile hashes (`package-lock.json`), minimize dependencies, run `npm audit` / `govulncheck ./...`, and use **Reproducible Builds** (proving a deployed binary matches audited source byte-for-byte).

---

## 2. Password Hashing & Delegated Tokens for AI Agents

### Never Store Fast Hashes for Passwords
`SHA-256` is designed to be **fast** (billions of hashes/sec on a GPU). If your database leaks, attackers crack `SHA-256` passwords in minutes.
- Always use a slow, **memory-hard** Key Derivation Function (**`Argon2id`** or **`bcrypt`**) with a unique per-user cryptographic salt.
- Never trust client-sent `userId` or `tenantId` fields in JSON bodies—always derive identity from a server-verified, signed token (`HttpOnly` HMAC cookie or JWT).

### Delegated Auth for AI Agents
When an AI agent calls APIs on behalf of a human user, **never give the agent a static super-admin API key**. If prompt injection tricks the agent, it could delete every tenant's data!
- Issue **short-lived, scoped delegated tokens** carrying both `actor: "agent-id"` and `sub: "human-user-id"` with least-privilege permissions—capping the blast radius to only what that specific user authorized.

---

## 3. `SHA-256`, `AES-256-GCM`, E2EE Metadata & Post-Quantum Crypto

Know the exact job of each cryptographic primitive:

| Primitive | What It Guarantees | What It Does NOT Do |
| :--- | :--- | :--- |
| **`SHA-256` (Hash)** | **Integrity:** Proves bytes were not modified (one-way fingerprint). | Does **not** encrypt or hide secrets. |
| **`AES-256-GCM` (AEAD)** | **Confidentiality + Tamper Detection:** Encrypts data AND rejects any 1-bit ciphertext modification. | Does not hide message size or timing. |
| **E2EE Messaging** | Hides message content from the server. | Still leaks **metadata** (who messaged whom, when, and how often). |
| **PQC (`ML-KEM`)** | **Post-Quantum Key Exchange:** Stops *"harvest encrypted TLS traffic today, decrypt with quantum computers later"* attacks. | Does not fix weak app-layer auth or SQLi. |
