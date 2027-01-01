package api

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"

	"god-level-tracker/internal/curriculum"
	"god-level-tracker/internal/db"
)

func setupTestMux(t *testing.T) (*http.ServeMux, *AuthManager) {
	t.Helper()
	t.Setenv("ADMIN_PASSWORD", "super-secret-pass")
	t.Setenv("AUTH_SECRET", "test-hmac-secret")

	store, err := db.Open(":memory:")
	if err != nil {
		t.Fatalf("open in-memory db: %v", err)
	}
	t.Cleanup(func() { _ = store.Close() })

	authMgr := NewAuthManagerFromEnv()
	mux := http.NewServeMux()
	NewHandler(store, authMgr, nil).Register(mux)
	return mux, authMgr
}

func loginAsOwner(t *testing.T, mux *http.ServeMux) []*http.Cookie {
	t.Helper()
	req := httptest.NewRequest(http.MethodPost, "/api/auth/login", bytes.NewBufferString(`{"password":"super-secret-pass"}`))
	rec := httptest.NewRecorder()
	mux.ServeHTTP(rec, req)
	if rec.Code != http.StatusOK {
		t.Fatalf("login failed: %d %s", rec.Code, rec.Body.String())
	}
	cookies := rec.Result().Cookies()
	if len(cookies) == 0 {
		t.Fatal("expected session cookie after owner login")
	}
	return cookies
}

func TestCoursesModulesOrderAndFiveQuestionsEach(t *testing.T) {
	mux, _ := setupTestMux(t)

	// Guest can read catalog and all 16 sections without logging in
	req := httptest.NewRequest(http.MethodGet, "/api/courses", nil)
	rec := httptest.NewRecorder()
	mux.ServeHTTP(rec, req)
	if rec.Code != http.StatusOK {
		t.Fatalf("expected 200, got %d: %s", rec.Code, rec.Body.String())
	}
	var courses []curriculum.Course
	if err := json.Unmarshal(rec.Body.Bytes(), &courses); err != nil {
		t.Fatal(err)
	}
	if len(courses) != 1 || courses[0].Slug != "systems-2027" {
		t.Fatalf("unexpected seeded courses: %+v", courses)
	}

	req = httptest.NewRequest(http.MethodGet, "/api/courses/systems-2027", nil)
	rec = httptest.NewRecorder()
	mux.ServeHTTP(rec, req)
	if rec.Code != http.StatusOK {
		t.Fatalf("expected 200, got %d: %s", rec.Code, rec.Body.String())
	}
	var detail db.CourseDetail
	if err := json.Unmarshal(rec.Body.Bytes(), &detail); err != nil {
		t.Fatal(err)
	}
	if len(detail.Sections) != 16 {
		t.Fatalf("expected 16 sections (0..15), got %d", len(detail.Sections))
	}

	for i, sec := range detail.Sections {
		if sec.OrderIndex != i {
			t.Fatalf("section %s out of order: expected %d, got %d", sec.ID, i, sec.OrderIndex)
		}
		if sec.MermaidDiagram == "" {
			t.Fatalf("section %s missing MermaidDiagram", sec.ID)
		}
		sReq := httptest.NewRequest(http.MethodGet, "/api/sections/"+sec.ID, nil)
		sRec := httptest.NewRecorder()
		mux.ServeHTTP(sRec, sReq)
		if sRec.Code != http.StatusOK {
			t.Fatalf("get section %s expected 200, got %d", sec.ID, sRec.Code)
		}
		var secDetail db.SectionDetail
		if err := json.Unmarshal(sRec.Body.Bytes(), &secDetail); err != nil {
			t.Fatal(err)
		}
		if len(secDetail.Questions) != 5 {
			t.Fatalf("section %s expected 5 quiz questions, got %d", sec.ID, len(secDetail.Questions))
		}
	}
}

func TestGuestBlockedFromWritesAndOwnerIsolatedProgress(t *testing.T) {
	mux, _ := setupTestMux(t)

	// 1. Guest write MUST fail with 401 Unauthorized
	req := httptest.NewRequest(http.MethodPatch, "/api/topics/t-01-1", bytes.NewBufferString(`{"status":"mastered","confidence":5}`))
	rec := httptest.NewRecorder()
	mux.ServeHTTP(rec, req)
	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("guest PATCH expected 401, got %d", rec.Code)
	}

	// 2. Wrong password returns 401
	req = httptest.NewRequest(http.MethodPost, "/api/auth/login", bytes.NewBufferString(`{"password":"wrong"}`))
	rec = httptest.NewRecorder()
	mux.ServeHTTP(rec, req)
	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("wrong password expected 401, got %d", rec.Code)
	}

	// 3. Owner logs in and updates topic + notes + quiz
	cookies := loginAsOwner(t, mux)

	req = httptest.NewRequest(http.MethodPatch, "/api/topics/t-01-1", bytes.NewBufferString(`{"status":"mastered","confidence":5}`))
	for _, c := range cookies {
		req.AddCookie(c)
	}
	rec = httptest.NewRecorder()
	mux.ServeHTTP(rec, req)
	if rec.Code != http.StatusOK {
		t.Fatalf("owner PATCH expected 200, got %d: %s", rec.Code, rec.Body.String())
	}

	req = httptest.NewRequest(http.MethodPut, "/api/sections/sec-01/notes", bytes.NewBufferString(`{"userNotes":"Owner private note"}`))
	for _, c := range cookies {
		req.AddCookie(c)
	}
	rec = httptest.NewRecorder()
	mux.ServeHTTP(rec, req)
	if rec.Code != http.StatusOK {
		t.Fatalf("owner PUT notes expected 200, got %d", rec.Code)
	}

	// 4. Owner reads section -> sees private note & mastered status
	req = httptest.NewRequest(http.MethodGet, "/api/sections/sec-01", nil)
	for _, c := range cookies {
		req.AddCookie(c)
	}
	rec = httptest.NewRecorder()
	mux.ServeHTTP(rec, req)
	var ownerDetail db.SectionDetail
	if err := json.Unmarshal(rec.Body.Bytes(), &ownerDetail); err != nil {
		t.Fatal(err)
	}
	if ownerDetail.Section.UserNotes != "Owner private note" || ownerDetail.Topics[0].Status != curriculum.StatusMastered {
		t.Fatalf("owner progress missing: %+v", ownerDetail)
	}

	// 5. Guest reads same section -> sees clean slate (never sees owner's private notes or status!)
	req = httptest.NewRequest(http.MethodGet, "/api/sections/sec-01", nil)
	rec = httptest.NewRecorder()
	mux.ServeHTTP(rec, req)
	var guestDetail db.SectionDetail
	if err := json.Unmarshal(rec.Body.Bytes(), &guestDetail); err != nil {
		t.Fatal(err)
	}
	if guestDetail.Section.UserNotes != "" || guestDetail.Topics[0].Status != curriculum.StatusNotStarted {
		t.Fatalf("guest saw leaked owner data: %+v", guestDetail)
	}
}
