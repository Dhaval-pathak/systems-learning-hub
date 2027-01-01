# Repository Engineering Rules (`AGENTS.md`)

This repository hosts the **Self-Paced Multi-Course Learning & Progress Platform** (Go + Embedded SQLite + React + TanStack Query + Zustand + Mermaid). Every contributor or AI agent modifying this codebase must follow these rules strictly.

---

## 1. Mandatory Plan-First Gate
- **Always plan before coding** on any non-trivial change (new features, schema changes, UI redesigns, or adding new courses).
- Create or update a written implementation plan detailing affected files, schema/API changes, and verification steps, and **wait for explicit user approval** before editing source files.

---

## 2. Backend Rules (Go + Pure-Go Embedded SQLite)
- **Zero External Database:** Persistence MUST use embedded pure-Go SQLite (`modernc.org/sqlite`, `CGO_ENABLED=0`) stored at `DB_PATH` (default `data/learning.db`). Never introduce Postgres/MySQL/Redis server requirements to run the tracker itself.
- **Multi-Course Relational Schema:**
  - Hierarchy is `courses` → `sections` (modules) → `topics` + `quiz_questions`.
  - Migrations in `backend/internal/db/db.go` MUST be idempotent (`CREATE TABLE IF NOT EXISTS`, `INSERT OR IGNORE`, safe `ALTER TABLE` column checks) and **never overwrite existing user progress** (`topics.status`, `topics.confidence`, `sections.user_notes`, `sections.quiz_best_score`).
- **Single-Binary `embed.FS` SPA Fallback:**
  - `backend/main.go` serves compiled frontend assets from `backend/web/dist/` and falls back to `index.html` for all non-`/api/` routes so `BrowserRouter` deep links work on reload.
- **Owner Auth & Guest Isolation (`backend/internal/api/auth.go`):**
  - The main catalog (`/`) and all modules open directly with zero login wall.
  - Guests track progress strictly in browser `localStorage`; all server write endpoints (`PATCH /api/topics/*`, `PUT /api/sections/*/notes`, `POST /api/sections/*/quiz`, `POST /api/courses/import`, `GET /api/export`, `POST /api/import`, `POST /api/sync`) MUST require an authenticated Owner cookie (`bcrypt` + HMAC-signed `HttpOnly` cookie via `ADMIN_PASSWORD` / `ADMIN_PASSWORD_HASH` + `AUTH_SECRET`).
  - Public `GET` endpoints MUST strip owner notes/progress unless the request holds a valid Owner session cookie.
- **Heroku Zero-DB Persistence (`backend/internal/sync/gistsync.go`):**
  - When `SYNC_GIST_ID` and `GITHUB_TOKEN` env vars are set, restore `learning-progress.json` from the Private GitHub Gist on boot, debounce syncs after owner writes, and call `FlushNow` during `SIGTERM` graceful shutdown.
- **Graceful Shutdown:** Keep `signal.NotifyContext` handling `SIGINT` / `SIGTERM` with bounded `srv.Shutdown`.
- **Testing:** Run `go test -count=1 -v ./...` in `backend/` after any backend or curriculum change. Tests must verify exact module count, **5 quiz questions per module**, guest write blocking (`401`), owner progress isolation, Gist sync round-trip, and course import.

---

## 3. Frontend Rules (React + TanStack Query + Zustand + Mermaid)
- **State Separation:**
  - **TanStack Query** (`src/hooks/useRoadmap.ts`) owns all server/storage reads & optimistic mutations.
  - **Zustand** (`src/store/useTrackerStore.ts`, `persist` middleware) owns UI state: active `theme` (`dark` | `light`), `activeFilter`, `lastCourseId`, `lastSectionByCourse`, `searchOpen`, and collapsible preferences.
  - **Static-Site Fallback:** Keep `src/api/client.ts` working both against `/api/*` (Go + SQLite) and in `localStorage` fallback mode when deployed as static files (e.g. GitHub Pages / Vercel / Netlify).
- **Routing (`react-router-dom` `BrowserRouter`):**
  - `/` → Courses Catalog (`CoursesPage`)
  - `/courses/:courseId` → Ordered Course Curriculum (`CourseOverviewPage`)
  - `/courses/:courseId/learn/:sectionId` → Focused Module Lesson (`ModuleLessonPage`)
  - `/progress` → Progress Tracker, **Need Refresh** Gap Queue & Backup (`ProgressPage`)
  - `/tools` → Optional Interactive Simulators (linked only in footer; keep main nav minimal)
- **Calm UI & Dual Theme Discipline:**
  - **Lighter Dark Mode** (`data-theme="dark"`): GitHub Dark Default inspired (`#0d1117` canvas, `#161b22` surface, `#30363d` border, `#e6edf3` text, `#58a6ff` accent).
  - **Low-Glare Soft Light Mode** (`data-theme="light"`): Soft stone paper (`#eef1f5` canvas, `#f8fafc` surface, `#d0d7de` border, `#1f2328` text, `#0969da` accent). Never use blinding `#ffffff` page backgrounds.
  - Keep module pages calm and scannable: **Diagram → 3-Bullet Mental Model → Compact Subtopics (+ 1-line CLI warmup) → 5-Question Quiz → Quick Notes**.
- **Mermaid Diagrams:**
  - Render via `src/components/MermaidDiagram.tsx`, dynamically re-theming on `theme` change.
  - Always quote node labels containing parentheses, slashes, brackets, or special characters (e.g., `A["write() -> Page Cache"]`).

---

## 4. Adding Future Courses Checklist
When adding a new course (via `backend/internal/curriculum/seed.go` or `POST /api/courses/import`):
1. Assign a unique `id` and URL `slug` (e.g., `hld-2027`).
2. Keep modules strictly ordered (`orderIndex` `0..N`) with concise titles and subtitles.
3. Include **1 valid Mermaid diagram** per module.
4. Keep `mentalModelBullets` to **3 concise bullets** (put extended reading inside `deepDiveMd` collapsed drawer).
5. Include **1-line `cliWarmup`** where applicable for hands-on verification.
6. Include **exactly 5 `quiz_questions`** per module with clear `explanation` text.
7. Regenerate static fallback seed immediately:
   ```powershell
   cd backend
   go run ./cmd/export-ts
   ```

---

## 5. Docker & Pre-Finish Verification Gate
Before marking any task complete:
1. Sync static seed (`cd backend; go run ./cmd/export-ts`).
2. Build frontend (`cd frontend; npm run build`) and copy `dist/*` into `backend/web/dist/` (plus `404.html` copy of `index.html` for static hosts).
3. Run `cd backend; go test -count=1 -v ./...` and compile `go build -ldflags="-s -w" -o god-level-tracker.exe .`.
4. Smoke-test HTTP endpoints (`/api/health`, `/api/courses`, `/api/sections/sec-04`, SPA fallback) and verify `Dockerfile` / `docker-compose.yml` syntax/build.
