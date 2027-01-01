# Self-Paced Engineering & Systems Learning Platform

Multi-course, self-paced learning SPA built with **Go**, **Embedded Pure-Go SQLite** (`modernc.org/sqlite`, zero external DB), **React + TanStack Query**, **Zustand**, **React Router**, and **Mermaid** diagrams.

See [AGENTS.md](./AGENTS.md) for engineering rules, course authoring guidelines, and verification gates.

## Key Features
- **Open Catalog + Guest LocalStorage + Owner Login:**
  - Visitors open `/` immediately with zero login screen and track progress locally in browser `localStorage`.
  - Under **Profile & Progress** (`/progress`), **Owner Login** unlocks server-side SQLite persistence across all devices (`bcrypt` + signed `HttpOnly` cookie).
- **Zero External Database + Heroku Persistence:**
  - Locally and on persistent-volume Docker hosts, stores data in `data/learning.db`.
  - On **Heroku (Eco / Basic)** where container disks reset on sleep/redeploy, set `SYNC_GIST_ID` + `GITHUB_TOKEN` to sync a ~3 KB `learning-progress.json` snapshot to a free **Private GitHub Gist** automatically on boot, writes, and `SIGTERM`.
- **Dual Eye-Friendly Themes:** GitHub-inspired lighter Dark Mode (`#0d1117` / `#161b22`) and Low-Glare Soft Light Mode (`#eef1f5` / `#f8fafc`).
- **Multi-Course Architecture:** Course #1 (*God-Level Backend & Systems 2027*, Sections `00`–`15`, **80 quiz questions = 5 per module**, 16 Mermaid diagrams) plus `+ Add Course JSON`.

---

## Run Locally
```powershell
cd "c:\Users\HP\Downloads\god level system\backend"
$env:ADMIN_PASSWORD = "your-secret-password"
.\god-level-tracker.exe
```
Open `http://localhost:8080`, then go to **Profile & Progress** (`/progress`) to sign in as Owner.

---

## Deploy to Heroku (Docker Container Stack, $0 Extra DB Cost)
1. Create 1 **Private GitHub Gist** (any placeholder content like `{}` in `learning-progress.json`) and copy its Gist ID from the URL.
2. Create a GitHub Personal Access Token with **`gist`** scope only.
3. Deploy with Heroku CLI:
   ```powershell
   heroku stack:set container
   heroku config:set ADMIN_PASSWORD="your-strong-password" AUTH_SECRET="long-random-secret" SYNC_GIST_ID="your-gist-id" GITHUB_TOKEN="ghp_xxx"
   git push heroku main
   ```

## Run Locally with Docker Compose
```powershell
docker compose up --build -d
```
