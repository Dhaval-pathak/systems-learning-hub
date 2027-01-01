package syncer

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"sync"
	"testing"

	"god-level-tracker/internal/curriculum"
	"god-level-tracker/internal/db"
)

func TestGistSyncFlushAndRestore(t *testing.T) {
	var mu sync.Mutex
	storedContent := ""

	mockGitHub := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		mu.Lock()
		defer mu.Unlock()

		switch r.Method {
		case http.MethodPatch:
			var body struct {
				Files map[string]struct {
					Content string `json:"content"`
				} `json:"files"`
			}
			if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
				t.Fatal(err)
			}
			storedContent = body.Files[gistFileName].Content
			w.WriteHeader(http.StatusOK)
			_, _ = w.Write([]byte(`{"id":"gist-1"}`))
		case http.MethodGet:
			resp := map[string]any{
				"files": map[string]any{
					gistFileName: map[string]string{
						"content": storedContent,
					},
				},
			}
			_ = json.NewEncoder(w).Encode(resp)
		default:
			w.WriteHeader(http.StatusMethodNotAllowed)
		}
	}))
	defer mockGitHub.Close()

	// 1. Store A records progress + notes and flushes to mock Gist
	storeA, err := db.Open(":memory:")
	if err != nil {
		t.Fatal(err)
	}
	defer storeA.Close()

	if _, err := storeA.UpdateTopic("t-01-1", curriculum.StatusMastered, 5); err != nil {
		t.Fatal(err)
	}
	if err := storeA.SaveSectionNotes("sec-01", "Survived Heroku restart!"); err != nil {
		t.Fatal(err)
	}

	syncClient := New("gist-1", "tok-123", mockGitHub.URL)
	if err := syncClient.FlushNow(context.Background(), storeA.Export); err != nil {
		t.Fatalf("flush failed: %v", err)
	}

	// 2. Brand-new Store B (simulating fresh Heroku dyno) restores from mock Gist
	storeB, err := db.Open(":memory:")
	if err != nil {
		t.Fatal(err)
	}
	defer storeB.Close()

	if err := syncClient.Restore(context.Background(), storeB); err != nil {
		t.Fatalf("restore failed: %v", err)
	}

	sec, err := storeB.GetSection("sec-01", true)
	if err != nil {
		t.Fatal(err)
	}
	if sec.Section.UserNotes != "Survived Heroku restart!" || sec.Topics[0].Status != curriculum.StatusMastered {
		t.Fatalf("restored data mismatch: %+v", sec)
	}
}
