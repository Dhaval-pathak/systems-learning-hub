package api

import (
	"crypto/hmac"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"os"
	"strconv"
	"strings"
	"time"

	"golang.org/x/crypto/bcrypt"
)

const sessionCookieName = "gl_owner_session"

type AuthManager struct {
	configured bool
	passHash   []byte
	secret     []byte
}

func NewAuthManagerFromEnv() *AuthManager {
	secret := []byte(os.Getenv("AUTH_SECRET"))
	if len(secret) == 0 {
		secret = make([]byte, 32)
		if _, err := rand.Read(secret); err != nil {
			secret = []byte("fallback-ephemeral-secret-change-in-prod")
		}
	}

	if hashEnv := strings.TrimSpace(os.Getenv("ADMIN_PASSWORD_HASH")); hashEnv != "" {
		return &AuthManager{
			configured: true,
			passHash:   []byte(hashEnv),
			secret:     secret,
		}
	}

	if plain := os.Getenv("ADMIN_PASSWORD"); plain != "" {
		hash, err := bcrypt.GenerateFromPassword([]byte(plain), bcrypt.DefaultCost)
		if err != nil {
			log.Fatalf("bcrypt admin password error: %v", err)
		}
		return &AuthManager{
			configured: true,
			passHash:   hash,
			secret:     secret,
		}
	}

	return &AuthManager{
		configured: false,
		secret:     secret,
	}
}

func (a *AuthManager) Configured() bool {
	return a != nil && a.configured
}

func (a *AuthManager) VerifyPassword(password string) bool {
	if !a.Configured() || password == "" {
		return false
	}
	return bcrypt.CompareHashAndPassword(a.passHash, []byte(password)) == nil
}

func (a *AuthManager) IssueToken(ttl time.Duration) string {
	exp := time.Now().Add(ttl).Unix()
	payload := fmt.Sprintf("owner|%d", exp)
	mac := hmac.New(sha256.New, a.secret)
	mac.Write([]byte(payload))
	sig := base64.RawURLEncoding.EncodeToString(mac.Sum(nil))
	return base64.RawURLEncoding.EncodeToString([]byte(payload)) + "." + sig
}

func (a *AuthManager) VerifyRequest(r *http.Request) bool {
	if !a.Configured() {
		return false
	}
	cookie, err := r.Cookie(sessionCookieName)
	if err != nil || cookie.Value == "" {
		return false
	}
	parts := strings.Split(cookie.Value, ".")
	if len(parts) != 2 {
		return false
	}
	payloadBytes, err := base64.RawURLEncoding.DecodeString(parts[0])
	if err != nil {
		return false
	}
	sigBytes, err := base64.RawURLEncoding.DecodeString(parts[1])
	if err != nil {
		return false
	}

	mac := hmac.New(sha256.New, a.secret)
	mac.Write(payloadBytes)
	expected := mac.Sum(nil)
	if !hmac.Equal(sigBytes, expected) {
		return false
	}

	fields := strings.Split(string(payloadBytes), "|")
	if len(fields) != 2 || fields[0] != "owner" {
		return false
	}
	exp, err := strconv.ParseInt(fields[1], 10, 64)
	if err != nil {
		return false
	}
	return time.Now().Unix() < exp
}

func (a *AuthManager) SetSessionCookie(w http.ResponseWriter, r *http.Request) {
	isHTTPS := r.TLS != nil || strings.EqualFold(r.Header.Get("X-Forwarded-Proto"), "https")
	http.SetCookie(w, &http.Cookie{
		Name:     sessionCookieName,
		Value:    a.IssueToken(30 * 24 * time.Hour),
		Path:     "/",
		HttpOnly: true,
		Secure:   isHTTPS,
		SameSite: http.SameSiteLaxMode,
		MaxAge:   30 * 24 * 3600,
	})
}

func (a *AuthManager) ClearSessionCookie(w http.ResponseWriter, r *http.Request) {
	isHTTPS := r.TLS != nil || strings.EqualFold(r.Header.Get("X-Forwarded-Proto"), "https")
	http.SetCookie(w, &http.Cookie{
		Name:     sessionCookieName,
		Value:    "",
		Path:     "/",
		HttpOnly: true,
		Secure:   isHTTPS,
		SameSite: http.SameSiteLaxMode,
		MaxAge:   -1,
	})
}

func (h *Handler) authMe(w http.ResponseWriter, r *http.Request) {
	isOwner := h.auth.VerifyRequest(r)
	role := "guest"
	if isOwner {
		role = "owner"
	}
	writeJSON(w, http.StatusOK, map[string]any{
		"authenticated":   isOwner,
		"role":            role,
		"authConfigured":  h.auth.Configured(),
		"gistSyncEnabled": h.syncer != nil && h.syncer.Enabled(),
	})
}

func (h *Handler) authLogin(w http.ResponseWriter, r *http.Request) {
	if !h.auth.Configured() {
		writeError(w, http.StatusServiceUnavailable, "Owner login is not configured. Set ADMIN_PASSWORD in environment variables.")
		return
	}
	var req struct {
		Password string `json:"password"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid json body")
		return
	}
	if !h.auth.VerifyPassword(req.Password) {
		writeError(w, http.StatusUnauthorized, "invalid password")
		return
	}
	h.auth.SetSessionCookie(w, r)
	writeJSON(w, http.StatusOK, map[string]any{
		"authenticated":   true,
		"role":            "owner",
		"gistSyncEnabled": h.syncer != nil && h.syncer.Enabled(),
	})
}

func (h *Handler) authLogout(w http.ResponseWriter, r *http.Request) {
	h.auth.ClearSessionCookie(w, r)
	writeJSON(w, http.StatusOK, map[string]any{
		"authenticated": false,
		"role":          "guest",
	})
}
