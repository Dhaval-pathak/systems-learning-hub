package api

import (
	"context"
	"database/sql"
	"encoding/json"
	"errors"
	"net/http"
	"time"

	"god-level-tracker/internal/curriculum"
	"god-level-tracker/internal/db"
)

type Syncer interface {
	Enabled() bool
	ScheduleSync(exportFn func() (*db.ExportBundle, error))
	FlushNow(ctx context.Context, exportFn func() (*db.ExportBundle, error)) error
}

type Handler struct {
	store  *db.Store
	auth   *AuthManager
	syncer Syncer
}

func NewHandler(store *db.Store, auth *AuthManager, syncer Syncer) *Handler {
	if auth == nil {
		auth = NewAuthManagerFromEnv()
	}
	return &Handler{store: store, auth: auth, syncer: syncer}
}

func (h *Handler) Register(mux *http.ServeMux) {
	mux.HandleFunc("GET /api/health", h.health)
	mux.HandleFunc("GET /api/auth/me", h.authMe)
	mux.HandleFunc("POST /api/auth/login", h.authLogin)
	mux.HandleFunc("POST /api/auth/logout", h.authLogout)

	mux.HandleFunc("GET /api/courses", h.listCourses)
	mux.HandleFunc("GET /api/courses/{id}", h.getCourse)
	mux.HandleFunc("GET /api/sections/{id}", h.getSection)

	// Owner-protected write endpoints (strangers/guests use localStorage and cannot mutate SQLite).
	mux.HandleFunc("POST /api/courses/import", h.requireOwner(h.importCourse))
	mux.HandleFunc("PATCH /api/topics/{id}", h.requireOwner(h.updateTopic))
	mux.HandleFunc("PUT /api/sections/{id}/notes", h.requireOwner(h.saveNotes))
	mux.HandleFunc("POST /api/sections/{id}/quiz", h.requireOwner(h.recordQuiz))
	mux.HandleFunc("GET /api/export", h.requireOwner(h.exportData))
	mux.HandleFunc("POST /api/import", h.requireOwner(h.importData))
	mux.HandleFunc("POST /api/sync", h.requireOwner(h.forceSync))
}

func (h *Handler) requireOwner(next http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if !h.auth.VerifyRequest(r) {
			writeError(w, http.StatusUnauthorized, "owner authentication required")
			return
		}
		next(w, r)
	}
}

func (h *Handler) triggerSync() {
	if h.syncer != nil && h.syncer.Enabled() {
		h.syncer.ScheduleSync(h.store.Export)
	}
}

func WithCORS(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		origin := r.Header.Get("Origin")
		if origin != "" {
			w.Header().Set("Access-Control-Allow-Origin", origin)
			w.Header().Set("Access-Control-Allow-Credentials", "true")
		} else {
			w.Header().Set("Access-Control-Allow-Origin", "*")
		}
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type")
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		next.ServeHTTP(w, r)
	})
}

func (h *Handler) health(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, http.StatusOK, map[string]any{
		"status":          "ok",
		"storage":         "sqlite-embedded",
		"gistSyncEnabled": h.syncer != nil && h.syncer.Enabled(),
	})
}

func (h *Handler) listCourses(w http.ResponseWriter, r *http.Request) {
	isOwner := h.auth.VerifyRequest(r)
	courses, err := h.store.ListCourses(isOwner)
	if err != nil {
		writeError(w, http.StatusInternalServerError, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, courses)
}

func (h *Handler) getCourse(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	isOwner := h.auth.VerifyRequest(r)
	detail, err := h.store.GetCourse(id, isOwner)
	if errors.Is(err, sql.ErrNoRows) {
		writeError(w, http.StatusNotFound, "course not found")
		return
	}
	if err != nil {
		writeError(w, http.StatusInternalServerError, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, detail)
}

func (h *Handler) importCourse(w http.ResponseWriter, r *http.Request) {
	var bundle curriculum.CourseBundle
	if err := json.NewDecoder(r.Body).Decode(&bundle); err != nil {
		writeError(w, http.StatusBadRequest, "invalid course json")
		return
	}
	if err := h.store.ImportCourse(bundle); err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	h.triggerSync()
	writeJSON(w, http.StatusCreated, map[string]string{"status": "imported", "courseId": bundle.Course.ID})
}

func (h *Handler) getSection(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	isOwner := h.auth.VerifyRequest(r)
	detail, err := h.store.GetSection(id, isOwner)
	if errors.Is(err, sql.ErrNoRows) {
		writeError(w, http.StatusNotFound, "section not found")
		return
	}
	if err != nil {
		writeError(w, http.StatusInternalServerError, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, detail)
}

func (h *Handler) updateTopic(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	var req struct {
		Status     curriculum.TopicStatus `json:"status"`
		Confidence int                    `json:"confidence"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid json body")
		return
	}
	switch req.Status {
	case curriculum.StatusNotStarted, curriculum.StatusForgot, curriculum.StatusLearning, curriculum.StatusMastered:
	default:
		writeError(w, http.StatusBadRequest, "invalid status")
		return
	}
	if req.Confidence < 1 || req.Confidence > 5 {
		req.Confidence = 3
	}

	updated, err := h.store.UpdateTopic(id, req.Status, req.Confidence)
	if errors.Is(err, sql.ErrNoRows) {
		writeError(w, http.StatusNotFound, "topic not found")
		return
	}
	if err != nil {
		writeError(w, http.StatusInternalServerError, err.Error())
		return
	}
	h.triggerSync()
	writeJSON(w, http.StatusOK, updated)
}

func (h *Handler) saveNotes(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	var req struct {
		UserNotes string `json:"userNotes"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid json body")
		return
	}
	err := h.store.SaveSectionNotes(id, req.UserNotes)
	if errors.Is(err, sql.ErrNoRows) {
		writeError(w, http.StatusNotFound, "section not found")
		return
	}
	if err != nil {
		writeError(w, http.StatusInternalServerError, err.Error())
		return
	}
	h.triggerSync()
	writeJSON(w, http.StatusOK, map[string]string{"status": "saved"})
}

func (h *Handler) recordQuiz(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	var req struct {
		Score int `json:"score"`
		Total int `json:"total"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid json body")
		return
	}
	if req.Total < 0 || req.Score < 0 || req.Score > req.Total {
		writeError(w, http.StatusBadRequest, "invalid quiz score")
		return
	}
	err := h.store.RecordQuizScore(id, req.Score, req.Total)
	if errors.Is(err, sql.ErrNoRows) {
		writeError(w, http.StatusNotFound, "section not found")
		return
	}
	if err != nil {
		writeError(w, http.StatusInternalServerError, err.Error())
		return
	}
	h.triggerSync()
	writeJSON(w, http.StatusOK, map[string]any{"score": req.Score, "total": req.Total})
}

func (h *Handler) exportData(w http.ResponseWriter, r *http.Request) {
	bundle, err := h.store.Export()
	if err != nil {
		writeError(w, http.StatusInternalServerError, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, bundle)
}

func (h *Handler) importData(w http.ResponseWriter, r *http.Request) {
	var bundle db.ExportBundle
	if err := json.NewDecoder(r.Body).Decode(&bundle); err != nil {
		writeError(w, http.StatusBadRequest, "invalid backup json")
		return
	}
	if err := h.store.Import(bundle); err != nil {
		writeError(w, http.StatusInternalServerError, err.Error())
		return
	}
	h.triggerSync()
	writeJSON(w, http.StatusOK, map[string]string{"status": "imported"})
}

func (h *Handler) forceSync(w http.ResponseWriter, r *http.Request) {
	if h.syncer == nil || !h.syncer.Enabled() {
		writeError(w, http.StatusBadRequest, "gist sync not configured")
		return
	}
	ctx, cancel := context.WithTimeout(r.Context(), 12*time.Second)
	defer cancel()
	if err := h.syncer.FlushNow(ctx, h.store.Export); err != nil {
		writeError(w, http.StatusInternalServerError, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, map[string]string{"status": "synced"})
}

func writeJSON(w http.ResponseWriter, status int, payload any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(payload)
}

func writeError(w http.ResponseWriter, status int, message string) {
	writeJSON(w, status, map[string]string{"error": message})
}
