package syncer

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"log"
	"net/http"
	"os"
	"sync"
	"time"

	"god-level-tracker/internal/db"
)

const gistFileName = "learning-progress.json"

// GistSyncer persists the owner's ExportBundle JSON to a private GitHub Gist
// so ephemeral containers (like Heroku Eco/Basic) retain progress with zero external DB.
type GistSyncer struct {
	gistID  string
	token   string
	baseURL string
	client  *http.Client

	mu       sync.Mutex
	timer    *time.Timer
	exportFn func() (*db.ExportBundle, error)
}

func NewFromEnv() *GistSyncer {
	gistID := os.Getenv("SYNC_GIST_ID")
	token := os.Getenv("GITHUB_TOKEN")
	if gistID == "" || token == "" {
		return nil
	}
	baseURL := os.Getenv("GITHUB_API_URL")
	if baseURL == "" {
		baseURL = "https://api.github.com"
	}
	return New(gistID, token, baseURL)
}

func New(gistID, token, baseURL string) *GistSyncer {
	return &GistSyncer{
		gistID:  gistID,
		token:   token,
		baseURL: baseURL,
		client:  &http.Client{Timeout: 12 * time.Second},
	}
}

func (g *GistSyncer) Enabled() bool {
	return g != nil && g.gistID != "" && g.token != ""
}

// Restore fetches the latest progress JSON from the private GitHub Gist and imports it into SQLite.
func (g *GistSyncer) Restore(ctx context.Context, store *db.Store) error {
	if !g.Enabled() {
		return nil
	}

	req, err := http.NewRequestWithContext(ctx, http.MethodGet, fmt.Sprintf("%s/gists/%s", g.baseURL, g.gistID), nil)
	if err != nil {
		return err
	}
	g.setHeaders(req)

	resp, err := g.client.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		body, _ := io.ReadAll(io.LimitReader(resp.Body, 1024))
		return fmt.Errorf("github gist GET %d: %s", resp.StatusCode, string(body))
	}

	var payload struct {
		Files map[string]struct {
			Content string `json:"content"`
		} `json:"files"`
	}
	if err := json.NewDecoder(resp.Body).Decode(&payload); err != nil {
		return err
	}

	f, ok := payload.Files[gistFileName]
	if !ok || f.Content == "" {
		log.Printf("gist sync: %s not found yet in gist %s; starting fresh", gistFileName, g.gistID)
		return nil
	}

	var bundle db.ExportBundle
	if err := json.Unmarshal([]byte(f.Content), &bundle); err != nil {
		return fmt.Errorf("invalid gist snapshot json: %w", err)
	}
	if len(bundle.Topics) == 0 && len(bundle.Notes) == 0 && len(bundle.Courses) == 0 {
		return nil
	}

	if err := store.Import(bundle); err != nil {
		return fmt.Errorf("restore bundle into sqlite: %w", err)
	}
	log.Printf("gist sync: restored %d topics and %d notes from private gist", len(bundle.Topics), len(bundle.Notes))
	return nil
}

// ScheduleSync debounces uploads so rapid status clicks batch into one Gist PATCH.
func (g *GistSyncer) ScheduleSync(exportFn func() (*db.ExportBundle, error)) {
	if !g.Enabled() {
		return
	}
	g.mu.Lock()
	defer g.mu.Unlock()

	g.exportFn = exportFn
	if g.timer != nil {
		g.timer.Stop()
	}
	g.timer = time.AfterFunc(2*time.Second, func() {
		ctx, cancel := context.WithTimeout(context.Background(), 12*time.Second)
		defer cancel()
		if err := g.FlushNow(ctx, exportFn); err != nil {
			log.Printf("gist sync background error: %v", err)
		}
	})
}

// FlushNow immediately uploads the current SQLite ExportBundle to the private GitHub Gist.
func (g *GistSyncer) FlushNow(ctx context.Context, exportFn func() (*db.ExportBundle, error)) error {
	if !g.Enabled() {
		return nil
	}
	g.mu.Lock()
	if g.timer != nil {
		g.timer.Stop()
		g.timer = nil
	}
	if exportFn == nil {
		exportFn = g.exportFn
	}
	g.mu.Unlock()

	if exportFn == nil {
		return errors.New("no export function configured")
	}

	bundle, err := exportFn()
	if err != nil {
		return err
	}
	pretty, err := json.MarshalIndent(bundle, "", "  ")
	if err != nil {
		return err
	}

	reqBody := map[string]any{
		"files": map[string]any{
			gistFileName: map[string]string{
				"content": string(pretty),
			},
		},
	}
	bodyBytes, err := json.Marshal(reqBody)
	if err != nil {
		return err
	}

	req, err := http.NewRequestWithContext(
		ctx,
		http.MethodPatch,
		fmt.Sprintf("%s/gists/%s", g.baseURL, g.gistID),
		bytes.NewReader(bodyBytes),
	)
	if err != nil {
		return err
	}
	g.setHeaders(req)
	req.Header.Set("Content-Type", "application/json")

	resp, err := g.client.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()

	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		msg, _ := io.ReadAll(io.LimitReader(resp.Body, 1024))
		return fmt.Errorf("github gist PATCH %d: %s", resp.StatusCode, string(msg))
	}
	return nil
}

func (g *GistSyncer) setHeaders(req *http.Request) {
	req.Header.Set("Authorization", "Bearer "+g.token)
	req.Header.Set("Accept", "application/vnd.github+json")
	req.Header.Set("User-Agent", "god-level-systems-tracker")
}
