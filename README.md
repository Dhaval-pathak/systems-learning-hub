# Self-Paced Engineering & Systems Learning Platform

Multi-course, mobile-friendly learning platform built with **Go**, **Embedded Pure-Go SQLite** (`modernc.org/sqlite`, zero external DB), **React + TanStack Query**, **Zustand**, **React Router**, and **Mermaid** diagrams.

- **Live App:** https://systems-learning-hub-d116c1939fb7.herokuapp.com/
- **Engineering Rules:** [AGENTS.md](./AGENTS.md)

## Key Features
- **Open Catalog + Navbar Admin Login:**
  - Visitors open `/` immediately with zero login gate and track progress in browser `localStorage`.
  - Click **Login** in the top navbar to sign in as Owner (`bcrypt` + signed `HttpOnly` cookie) for cross-device SQLite persistence.
- **Zero External Database + Heroku Persistence:**
  - Locally and on volume-backed Docker hosts, persists in `backend/data/learning.db`.
  - On **Heroku (Eco / Basic)**, syncs `learning-progress.json` to a Private GitHub Gist automatically on boot, writes, and `SIGTERM` when `SYNC_GIST_ID` + `GITHUB_TOKEN` are set.
- **Dual Eye-Friendly Themes:** GitHub-inspired lighter Dark Mode (`#0d1117` / `#161b22`) and Low-Glare Soft Light Mode (`#eef1f5` / `#f8fafc`).
- **Multi-Course Architecture:** Course #1 (*God-Level Backend & Systems 2027*, Sections `00`–`15`, **80 quiz questions = 5 per module**, 16 Mermaid diagrams) plus `+ Add Course JSON`.

---

## Run Locally
```powershell
cd backend
$env:ADMIN_PASSWORD = "your-secret-password"
go run .
```
Open `http://localhost:8080`, then click **Login** in the navbar to sign in as Owner.

## Run with Docker Compose
```powershell
docker compose up --build -d
```

## Deploy to Heroku (Container Stack, $0 Extra DB Cost)
```powershell
heroku stack:set container
heroku config:set ADMIN_PASSWORD="your-strong-password" AUTH_SECRET="long-random-secret" SYNC_GIST_ID="your-gist-id" GITHUB_TOKEN="ghp_xxx"
git push heroku main
```

## CI/CD (GitHub Actions)
- **Pull Requests to `main`:** Automatically runs frontend TypeScript/Vite build, Go unit tests (`go test -count=1 -v ./...`), and `Dockerfile` build validation via [ci-cd.yml](.github/workflows/ci-cd.yml).
- **Merges / Pushes to `main`:** Automatically builds and releases the Docker image to Heroku and verifies `/api/health` (requires `HEROKU_API_KEY` in GitHub Repository Secrets).
