## 1. IP Routing & TCP Congestion Control (AIMD)

The internet's **IP layer** is intentionally unreliable: packets can be dropped, duplicated, or reordered as routers forward them hop-by-hop knowing only the next hop.

**TCP** builds a reliable, ordered byte stream on top of lossy IP using sequence numbers, **ACKs**, and retransmissions. But TCP also solves a harder distributed problem: *how fast can I send without overwhelming a congested router 10 hops away that I cannot see?*

### AIMD (Additive Increase, Multiplicative Decrease)
1. **Slow Start:** Start with a small congestion window (`cwnd`), doubling it every RTT until hitting a threshold or packet loss.
2. **Additive Increase:** Grow `cwnd` slowly (+1 MSS per RTT) to probe for extra bandwidth.
3. **Multiplicative Decrease:** The moment packet loss or ECN/latency spikes occur, **cut `cwnd` sharply** (e.g., in half) to drain congested router queues.

*(We will see this exact AIMD algorithm reappear in Section 11 as Netflix Adaptive Concurrency Limits!)*

---

## 2. DNS, DNSSEC & TLS Certificates

### DNS & TTL Caching
DNS maps human domain names to IP addresses via hierarchical recursive resolvers. Every DNS record carries a **TTL (Time-to-Live)** telling resolvers how long to cache the IP.
- **Migration Gotcha:** Lower your DNS TTL (e.g., from `3600s` to `60s`) *at least one full old-TTL before* migrating servers, otherwise stale clients keep hitting the old IP for an hour.

### DNSSEC: Cryptographic Integrity With a Sharp Edge
Standard DNS is unauthenticated—an attacker on a network path can spoof DNS replies. **DNSSEC** cryptographically signs DNS records with public/private keys.
- **The Trap:** If you rotate your DNS signing key and forget to update the parent **`DS` record** at your domain registrar (or a key expires), validating resolvers (Cloudflare `1.1.1.1`, Google `8.8.8.8`) return `SERVFAIL`—taking your **entire domain offline globally** even when your servers are 100% healthy!

### What TLS Actually Proves
TLS (`HTTPS`) gives you two things:
1. **Encryption & Integrity** in transit (nobody on Wi-Fi/ISP can read or tamper with bytes).
2. **Domain Authentication** via a trusted Certificate Authority (proving you're talking to `api.example.com`).

> **Common Misconception:** A green padlock / valid TLS cert does **NOT** prove a website is trustworthy or bug-free—phishing sites get free Let's Encrypt certificates too!

---

## 3. HTTP/2 vs. HTTP/3 (QUIC)

### Why HTTP/2 Still Stalls on Mobile Networks
HTTP/1.1 opened ~6 separate TCP connections per domain. HTTP/2 improved this by **multiplexing** dozens of parallel requests over **1 single TCP connection**.
- **The Hidden Flaw (TCP Head-of-Line Blocking):** Because TCP guarantees strict byte-order delivery for the *entire* connection, **if 1 single TCP packet is lost**, the OS kernel holds back *all* HTTP/2 streams on that connection waiting for that one packet to retransmit!

### How HTTP/3 (QUIC) Fixes It
HTTP/3 throws away TCP and runs **QUIC over UDP**:
1. **Independent Streams:** Packet loss on Stream 1 only pauses Stream 1; Streams 2–20 keep flowing immediately.
2. **Built-in TLS 1.3:** Combines transport and crypto handshakes into **1 RTT** (or **0 RTT** on reconnect).
3. **Connection Migration:** QUIC identifies connections by a **Connection ID** rather than `(Client IP, Client Port)`. Walking out of Wi-Fi onto 5G changes your IP without dropping active streams!

---

## 4. Load Balancers (`502` vs `504`), Push Sockets & Email Auth

### `502 Bad Gateway` vs. `504 Gateway Timeout`
Every reverse proxy / ALB (Nginx, Envoy, AWS ALB, Heroku Router) distinguishes two distinct upstream failures:
- **`502 Bad Gateway`:** The proxy connected to your Node/Go app, but got an **invalid/truncated response or sudden TCP `RST`** (often caused by your app crashing mid-request, or a keep-alive timeout race where your app closed an idle socket right as the ALB reused it).
- **`504 Gateway Timeout`:** The upstream app accepted the connection, then **took longer than the proxy's read timeout** (e.g., Heroku's strict 30-second router timeout) to send headers.

### Mobile Push Notifications (Why Your Battery Lasts)
If 50 apps on your phone each held an open TCP socket for notifications, your radio would never sleep. Instead, iOS and Android maintain **one single persistent connection** to Apple (**APNs**) or Google (**FCM**), which wakes individual apps on demand.

### Email Deliverability: SPF, DKIM & DMARC
To keep transactional emails (password resets, receipts) out of Spam:
- **SPF:** DNS TXT record listing which IP addresses are allowed to send mail for your domain.
- **DKIM:** Cryptographic signature attached to email headers proving the message wasn't altered in transit.
- **DMARC:** DNS policy telling Gmail/Outlook whether to quarantine or reject emails that fail SPF/DKIM alignment.
