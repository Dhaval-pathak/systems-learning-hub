package main

import (
	"bufio"
	"context"
	"errors"
	"io/fs"
	"log"
	"net/http"
	"os"
	"os/signal"
	"path/filepath"
	"strings"
	"syscall"
	"time"

	"god-level-tracker/internal/api"
	"god-level-tracker/internal/db"
	syncer "god-level-tracker/internal/sync"
	"god-level-tracker/web"
)

func loadDotEnv(paths ...string) {
	for _, p := range paths {
		f, err := os.Open(p)
		if err != nil {
			continue
		}
		sc := bufio.NewScanner(f)
		for sc.Scan() {
			line := strings.TrimSpace(sc.Text())
			if line == "" || strings.HasPrefix(line, "#") {
				continue
			}
			k, v, ok := strings.Cut(line, "=")
			if !ok {
				continue
			}
			k = strings.TrimSpace(k)
			v = strings.Trim(strings.TrimSpace(v), `"'`)
			if k != "" && os.Getenv(k) == "" {
				_ = os.Setenv(k, v)
			}
		}
		_ = f.Close()
	}
}

func main() {
	loadDotEnv(".env", filepath.Join("..", ".env"))
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	dbPath := os.Getenv("DB_PATH")
	if dbPath == "" {
		if os.Getenv("DYNO") != "" {
			// Heroku container writable temp path; snapshot sync restores/flushes to private Gist.
			dbPath = filepath.Join(os.TempDir(), "learning.db")
		} else {
			dbPath = filepath.Join("data", "learning.db")
		}
	}

	store, err := db.Open(dbPath)
	if err != nil {
		log.Fatalf("failed to open embedded sqlite db: %v", err)
	}
	defer func() { _ = store.Close() }()

	gistSync := syncer.NewFromEnv()
	if gistSync.Enabled() {
		restoreCtx, cancel := context.WithTimeout(context.Background(), 15*time.Second)
		if err := gistSync.Restore(restoreCtx, store); err != nil {
			log.Printf("warning: gist restore failed (continuing with local db): %v", err)
		}
		cancel()
	}

	authMgr := api.NewAuthManagerFromEnv()
	if !authMgr.Configured() {
		log.Println("info: ADMIN_PASSWORD not set; guests use localStorage and Owner Login is disabled")
	}

	mux := http.NewServeMux()
	api.NewHandler(store, authMgr, gistSync).Register(mux)

	distFS, err := fs.Sub(web.Dist, "dist")
	if err != nil {
		log.Fatalf("embedded dist error: %v", err)
	}
	fileServer := http.FileServer(http.FS(distFS))
	mux.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		if strings.HasPrefix(r.URL.Path, "/api/") {
			http.NotFound(w, r)
			return
		}
		clean := strings.TrimPrefix(filepath.ToSlash(filepath.Clean(r.URL.Path)), "/")
		if clean == "" || clean == "." {
			clean = "index.html"
		}
		if _, err := fs.Stat(distFS, clean); err != nil {
			r2 := r.Clone(r.Context())
			r2.URL.Path = "/"
			fileServer.ServeHTTP(w, r2)
			return
		}
		fileServer.ServeHTTP(w, r)
	})

	srv := &http.Server{
		Addr:              ":" + port,
		Handler:           api.WithCORS(mux),
		ReadHeaderTimeout: 5 * time.Second,
	}

	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	go func() {
		log.Printf("God-Level Systems Tracker running at http://localhost:%s (db: %s, gistSync: %v)",
			port, dbPath, gistSync.Enabled())
		if err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			log.Fatalf("server error: %v", err)
		}
	}()

	<-ctx.Done()
	log.Println("shutdown signal received; draining requests & flushing sync...")
	shutdownCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	if err := srv.Shutdown(shutdownCtx); err != nil {
		log.Printf("graceful shutdown error: %v", err)
	}
	if gistSync.Enabled() {
		flushCtx, flushCancel := context.WithTimeout(context.Background(), 10*time.Second)
		if err := gistSync.FlushNow(flushCtx, store.Export); err != nil {
			log.Printf("final gist flush error: %v", err)
		}
		flushCancel()
	}
}
