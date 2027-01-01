package db

import (
	"database/sql"
	"encoding/json"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"strings"
	"time"

	"god-level-tracker/internal/curriculum"
	_ "modernc.org/sqlite"
)

// Store wraps an embedded pure-Go SQLite database (no external DB required).
type Store struct {
	sql *sql.DB
}

type CourseDetail struct {
	Course   curriculum.Course    `json:"course"`
	Sections []curriculum.Section `json:"sections"`
}

type SectionDetail struct {
	Section   curriculum.Section        `json:"section"`
	Topics    []curriculum.Topic        `json:"topics"`
	Questions []curriculum.QuizQuestion `json:"questions"`
}

type ExportBundle struct {
	Version    string                    `json:"version"`
	ExportedAt string                    `json:"exportedAt"`
	Courses    []curriculum.CourseBundle `json:"courses,omitempty"`
	Topics     []TopicProgressSnapshot   `json:"topics"`
	Notes      []SectionNotesSnapshot    `json:"notes"`
}

type TopicProgressSnapshot struct {
	ID         string                 `json:"id"`
	Status     curriculum.TopicStatus `json:"status"`
	Confidence int                    `json:"confidence"`
}

type SectionNotesSnapshot struct {
	ID            string `json:"id"`
	UserNotes     string `json:"userNotes"`
	QuizBestScore int    `json:"quizBestScore"`
	QuizTotal     int    `json:"quizTotal"`
}

func Open(dbPath string) (*Store, error) {
	if dbPath != ":memory:" {
		if err := os.MkdirAll(filepath.Dir(dbPath), 0o755); err != nil {
			return nil, fmt.Errorf("create db dir: %w", err)
		}
	}

	conn, err := sql.Open("sqlite", dbPath)
	if err != nil {
		return nil, fmt.Errorf("open sqlite: %w", err)
	}
	conn.SetMaxOpenConns(1)

	s := &Store{sql: conn}
	if err := s.migrate(); err != nil {
		_ = conn.Close()
		return nil, err
	}
	if err := s.seed(); err != nil {
		_ = conn.Close()
		return nil, err
	}
	return s, nil
}

func (s *Store) Close() error {
	return s.sql.Close()
}

func (s *Store) migrate() error {
	stmts := []string{
		`PRAGMA journal_mode=WAL;`,
		`PRAGMA foreign_keys=ON;`,
		`CREATE TABLE IF NOT EXISTS courses (
			id TEXT PRIMARY KEY,
			slug TEXT NOT NULL UNIQUE,
			title TEXT NOT NULL,
			description TEXT NOT NULL,
			source_url TEXT NOT NULL DEFAULT '',
			level TEXT NOT NULL DEFAULT '',
			order_index INTEGER NOT NULL DEFAULT 0
		);`,
		`CREATE TABLE IF NOT EXISTS sections (
			id TEXT PRIMARY KEY,
			course_id TEXT NOT NULL DEFAULT 'course-systems-2027',
			order_index INTEGER NOT NULL,
			title TEXT NOT NULL,
			time_range TEXT NOT NULL,
			subtitle TEXT NOT NULL,
			mental_model TEXT NOT NULL,
			mental_model_bullets_json TEXT NOT NULL DEFAULT '[]',
			mermaid_diagram TEXT NOT NULL DEFAULT '',
			connection_hint TEXT NOT NULL DEFAULT '',
			cli_warmup TEXT NOT NULL DEFAULT '',
			deep_dive_md TEXT NOT NULL,
			stack_tie_in TEXT NOT NULL,
			user_notes TEXT NOT NULL DEFAULT '',
			quiz_best_score INTEGER NOT NULL DEFAULT 0,
			quiz_total INTEGER NOT NULL DEFAULT 0,
			updated_at TEXT NOT NULL DEFAULT ''
		);`,
		`CREATE TABLE IF NOT EXISTS topics (
			id TEXT PRIMARY KEY,
			section_id TEXT NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
			order_index INTEGER NOT NULL,
			title TEXT NOT NULL,
			summary TEXT NOT NULL,
			key_details TEXT NOT NULL,
			prod_failure TEXT NOT NULL,
			code_snippet TEXT NOT NULL DEFAULT '',
			code_lang TEXT NOT NULL DEFAULT '',
			status TEXT NOT NULL DEFAULT 'not_started',
			confidence INTEGER NOT NULL DEFAULT 2,
			updated_at TEXT NOT NULL DEFAULT ''
		);`,
		`CREATE TABLE IF NOT EXISTS quiz_questions (
			id TEXT PRIMARY KEY,
			section_id TEXT NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
			order_index INTEGER NOT NULL,
			question TEXT NOT NULL,
			options_json TEXT NOT NULL,
			correct_index INTEGER NOT NULL,
			explanation TEXT NOT NULL
		);`,
		`DROP TABLE IF EXISTS cross_routes;`,
		`DROP TABLE IF EXISTS habit_logs;`,
	}

	for _, stmt := range stmts {
		if _, err := s.sql.Exec(stmt); err != nil {
			return fmt.Errorf("migrate failed on %q: %w", stmt[:min(40, len(stmt))], err)
		}
	}

	if err := s.ensureColumn("sections", "course_id", "TEXT NOT NULL DEFAULT 'course-systems-2027'"); err != nil {
		return err
	}
	if err := s.ensureColumn("sections", "mental_model_bullets_json", "TEXT NOT NULL DEFAULT '[]'"); err != nil {
		return err
	}
	if err := s.ensureColumn("sections", "mermaid_diagram", "TEXT NOT NULL DEFAULT ''"); err != nil {
		return err
	}
	if err := s.ensureColumn("sections", "connection_hint", "TEXT NOT NULL DEFAULT ''"); err != nil {
		return err
	}
	if err := s.ensureColumn("sections", "cli_warmup", "TEXT NOT NULL DEFAULT ''"); err != nil {
		return err
	}

	return nil
}

func (s *Store) ensureColumn(table, column, colDef string) error {
	rows, err := s.sql.Query(fmt.Sprintf(`PRAGMA table_info(%s)`, table))
	if err != nil {
		return err
	}
	defer rows.Close()

	for rows.Next() {
		var cid int
		var name, ctype string
		var notnull int
		var dflt sql.NullString
		var pk int
		if err := rows.Scan(&cid, &name, &ctype, &notnull, &dflt, &pk); err != nil {
			return err
		}
		if name == column {
			return nil
		}
	}
	_, err = s.sql.Exec(fmt.Sprintf(`ALTER TABLE %s ADD COLUMN %s %s`, table, column, colDef))
	return err
}

func (s *Store) seed() error {
	tx, err := s.sql.Begin()
	if err != nil {
		return err
	}
	defer func() { _ = tx.Rollback() }()

	now := time.Now().UTC().Format(time.RFC3339)

	for _, c := range curriculum.SeedCourses() {
		if _, err := tx.Exec(`
			INSERT INTO courses (id, slug, title, description, source_url, level, order_index)
			VALUES (?, ?, ?, ?, ?, ?, ?)
			ON CONFLICT(id) DO UPDATE SET
				slug = excluded.slug,
				title = excluded.title,
				description = excluded.description,
				source_url = excluded.source_url,
				level = excluded.level,
				order_index = excluded.order_index`,
			c.ID, c.Slug, c.Title, c.Description, c.SourceURL, c.Level, c.OrderIndex,
		); err != nil {
			return fmt.Errorf("seed course %s: %w", c.ID, err)
		}
	}

	for _, sec := range curriculum.SeedSections() {
		bulletsBytes, err := json.Marshal(sec.MentalModelBullets)
		if err != nil {
			return err
		}
		if _, err := tx.Exec(`
			INSERT INTO sections (
				id, course_id, order_index, title, time_range, subtitle, mental_model,
				mental_model_bullets_json, mermaid_diagram, connection_hint, cli_warmup,
				deep_dive_md, stack_tie_in, user_notes, quiz_best_score, quiz_total, updated_at
			) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '', 0, 0, ?)
			ON CONFLICT(id) DO UPDATE SET
				course_id = excluded.course_id,
				order_index = excluded.order_index,
				title = excluded.title,
				time_range = excluded.time_range,
				subtitle = excluded.subtitle,
				mental_model = excluded.mental_model,
				mental_model_bullets_json = excluded.mental_model_bullets_json,
				mermaid_diagram = excluded.mermaid_diagram,
				connection_hint = excluded.connection_hint,
				cli_warmup = excluded.cli_warmup,
				deep_dive_md = excluded.deep_dive_md,
				stack_tie_in = excluded.stack_tie_in`,
			sec.ID, sec.CourseID, sec.OrderIndex, sec.Title, sec.TimeRange, sec.Subtitle,
			sec.MentalModel, string(bulletsBytes), sec.MermaidDiagram, sec.ConnectionHint,
			sec.CliWarmup, sec.DeepDiveMD, sec.StackTieIn, now,
		); err != nil {
			return fmt.Errorf("seed section %s: %w", sec.ID, err)
		}

		for _, t := range sec.Topics {
			if _, err := tx.Exec(`
				INSERT INTO topics (
					id, section_id, order_index, title, summary, key_details,
					prod_failure, code_snippet, code_lang, status, confidence, updated_at
				) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
				ON CONFLICT(id) DO UPDATE SET
					section_id = excluded.section_id,
					order_index = excluded.order_index,
					title = excluded.title,
					summary = excluded.summary,
					key_details = excluded.key_details,
					prod_failure = excluded.prod_failure,
					code_snippet = excluded.code_snippet,
					code_lang = excluded.code_lang`,
				t.ID, t.SectionID, t.OrderIndex, t.Title, t.Summary, t.KeyDetails,
				t.ProdFailure, t.CodeSnippet, t.CodeLang, string(t.Status), t.Confidence, now,
			); err != nil {
				return fmt.Errorf("seed topic %s: %w", t.ID, err)
			}
		}
	}

	for _, q := range curriculum.SeedQuizQuestions() {
		optBytes, err := json.Marshal(q.Options)
		if err != nil {
			return err
		}
		if _, err := tx.Exec(`
			INSERT INTO quiz_questions (
				id, section_id, order_index, question, options_json, correct_index, explanation
			) VALUES (?, ?, ?, ?, ?, ?, ?)
			ON CONFLICT(id) DO UPDATE SET
				section_id = excluded.section_id,
				order_index = excluded.order_index,
				question = excluded.question,
				options_json = excluded.options_json,
				correct_index = excluded.correct_index,
				explanation = excluded.explanation`,
			q.ID, q.SectionID, q.OrderIndex, q.Question, string(optBytes), q.CorrectIndex, q.Explanation,
		); err != nil {
			return fmt.Errorf("seed quiz %s: %w", q.ID, err)
		}
	}

	return tx.Commit()
}

func (s *Store) ListCourses(includeProgress bool) ([]curriculum.Course, error) {
	rows, err := s.sql.Query(`
		SELECT
			c.id, c.slug, c.title, c.description, c.source_url, c.level, c.order_index,
			COUNT(DISTINCT s.id) AS modules_count,
			COUNT(t.id) AS topics_total,
			COALESCE(SUM(CASE WHEN t.status = 'mastered' THEN 1 ELSE 0 END), 0) AS topics_mastered,
			COALESCE(SUM(CASE WHEN t.status = 'forgot' THEN 1 ELSE 0 END), 0) AS topics_forgot
		FROM courses c
		LEFT JOIN sections s ON s.course_id = c.id
		LEFT JOIN topics t ON t.section_id = s.id
		GROUP BY c.id
		ORDER BY c.order_index ASC`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	courses := make([]curriculum.Course, 0)
	for rows.Next() {
		var c curriculum.Course
		if err := rows.Scan(
			&c.ID, &c.Slug, &c.Title, &c.Description, &c.SourceURL, &c.Level, &c.OrderIndex,
			&c.ModulesCount, &c.TopicsTotal, &c.TopicsMastered, &c.TopicsForgot,
		); err != nil {
			return nil, err
		}
		if !includeProgress {
			c.TopicsMastered = 0
			c.TopicsForgot = 0
		}
		courses = append(courses, c)
	}
	return courses, rows.Err()
}

func (s *Store) GetCourse(idOrSlug string, includeProgress bool) (*CourseDetail, error) {
	var c curriculum.Course
	err := s.sql.QueryRow(`
		SELECT id, slug, title, description, source_url, level, order_index
		FROM courses WHERE id = ? OR slug = ?`, idOrSlug, idOrSlug).Scan(
		&c.ID, &c.Slug, &c.Title, &c.Description, &c.SourceURL, &c.Level, &c.OrderIndex,
	)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, err
	}
	if err != nil {
		return nil, err
	}

	secRows, err := s.sql.Query(`
		SELECT id, course_id, order_index, title, time_range, subtitle, mental_model,
		       mental_model_bullets_json, mermaid_diagram, connection_hint, cli_warmup,
		       deep_dive_md, stack_tie_in, user_notes, quiz_best_score, quiz_total, updated_at
		FROM sections WHERE course_id = ? ORDER BY order_index ASC`, c.ID)
	if err != nil {
		return nil, err
	}
	defer secRows.Close()

	sections := make([]curriculum.Section, 0)
	secMap := make(map[string]int)
	for secRows.Next() {
		var sec curriculum.Section
		var bulletsJSON string
		if err := secRows.Scan(
			&sec.ID, &sec.CourseID, &sec.OrderIndex, &sec.Title, &sec.TimeRange, &sec.Subtitle,
			&sec.MentalModel, &bulletsJSON, &sec.MermaidDiagram, &sec.ConnectionHint, &sec.CliWarmup,
			&sec.DeepDiveMD, &sec.StackTieIn, &sec.UserNotes, &sec.QuizBestScore, &sec.QuizTotal, &sec.UpdatedAt,
		); err != nil {
			return nil, err
		}
		_ = json.Unmarshal([]byte(bulletsJSON), &sec.MentalModelBullets)
		if !includeProgress {
			sec.UserNotes = ""
			sec.QuizBestScore = 0
			sec.QuizTotal = 0
		}
		sec.Topics = make([]curriculum.Topic, 0)
		secMap[sec.ID] = len(sections)
		sections = append(sections, sec)
	}
	if err := secRows.Err(); err != nil {
		return nil, err
	}

	topicRows, err := s.sql.Query(`
		SELECT t.id, t.section_id, t.order_index, t.title, t.summary, t.key_details,
		       t.prod_failure, t.code_snippet, t.code_lang, t.status, t.confidence, t.updated_at
		FROM topics t
		JOIN sections s ON s.id = t.section_id
		WHERE s.course_id = ?
		ORDER BY t.order_index ASC`, c.ID)
	if err != nil {
		return nil, err
	}
	defer topicRows.Close()

	for topicRows.Next() {
		var t curriculum.Topic
		var statusStr string
		if err := topicRows.Scan(
			&t.ID, &t.SectionID, &t.OrderIndex, &t.Title, &t.Summary, &t.KeyDetails,
			&t.ProdFailure, &t.CodeSnippet, &t.CodeLang, &statusStr, &t.Confidence, &t.UpdatedAt,
		); err != nil {
			return nil, err
		}
		if includeProgress {
			t.Status = curriculum.TopicStatus(statusStr)
		} else {
			t.Status = curriculum.StatusNotStarted
			t.Confidence = 2
		}
		if idx, ok := secMap[t.SectionID]; ok {
			sections[idx].Topics = append(sections[idx].Topics, t)
			c.TopicsTotal++
			if t.Status == curriculum.StatusMastered {
				c.TopicsMastered++
			} else if t.Status == curriculum.StatusForgot {
				c.TopicsForgot++
			}
		}
	}
	c.ModulesCount = len(sections)

	return &CourseDetail{
		Course:   c,
		Sections: sections,
	}, topicRows.Err()
}

func (s *Store) ImportCourse(bundle curriculum.CourseBundle) error {
	if strings.TrimSpace(bundle.Course.ID) == "" || strings.TrimSpace(bundle.Course.Title) == "" {
		return errors.New("course id and title are required")
	}
	if strings.TrimSpace(bundle.Course.Slug) == "" {
		bundle.Course.Slug = bundle.Course.ID
	}

	tx, err := s.sql.Begin()
	if err != nil {
		return err
	}
	defer func() { _ = tx.Rollback() }()
	if err := importCourseTx(tx, bundle); err != nil {
		return err
	}
	return tx.Commit()
}

func importCourseTx(tx *sql.Tx, bundle curriculum.CourseBundle) error {
	now := time.Now().UTC().Format(time.RFC3339)

	if _, err := tx.Exec(`
		INSERT INTO courses (id, slug, title, description, source_url, level, order_index)
		VALUES (?, ?, ?, ?, ?, ?, ?)
		ON CONFLICT(id) DO UPDATE SET
			slug = excluded.slug, title = excluded.title, description = excluded.description,
			source_url = excluded.source_url, level = excluded.level, order_index = excluded.order_index`,
		bundle.Course.ID, bundle.Course.Slug, bundle.Course.Title, bundle.Course.Description,
		bundle.Course.SourceURL, bundle.Course.Level, bundle.Course.OrderIndex,
	); err != nil {
		return err
	}

	for _, sec := range bundle.Sections {
		if sec.CourseID == "" {
			sec.CourseID = bundle.Course.ID
		}
		bulletsBytes, _ := json.Marshal(sec.MentalModelBullets)
		if _, err := tx.Exec(`
			INSERT OR IGNORE INTO sections (
				id, course_id, order_index, title, time_range, subtitle, mental_model,
				mental_model_bullets_json, mermaid_diagram, connection_hint, cli_warmup,
				deep_dive_md, stack_tie_in, user_notes, quiz_best_score, quiz_total, updated_at
			) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '', 0, 0, ?)`,
			sec.ID, sec.CourseID, sec.OrderIndex, sec.Title, sec.TimeRange, sec.Subtitle,
			sec.MentalModel, string(bulletsBytes), sec.MermaidDiagram, sec.ConnectionHint,
			sec.CliWarmup, sec.DeepDiveMD, sec.StackTieIn, now,
		); err != nil {
			return err
		}
		for _, t := range sec.Topics {
			st := t.Status
			if st == "" {
				st = curriculum.StatusNotStarted
			}
			conf := t.Confidence
			if conf == 0 {
				conf = 2
			}
			if _, err := tx.Exec(`
				INSERT OR IGNORE INTO topics (
					id, section_id, order_index, title, summary, key_details,
					prod_failure, code_snippet, code_lang, status, confidence, updated_at
				) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
				t.ID, sec.ID, t.OrderIndex, t.Title, t.Summary, t.KeyDetails,
				t.ProdFailure, t.CodeSnippet, t.CodeLang, string(st), conf, now,
			); err != nil {
				return err
			}
		}
	}

	for _, q := range bundle.Questions {
		optBytes, err := json.Marshal(q.Options)
		if err != nil {
			return err
		}
		if _, err := tx.Exec(`
			INSERT OR IGNORE INTO quiz_questions (
				id, section_id, order_index, question, options_json, correct_index, explanation
			) VALUES (?, ?, ?, ?, ?, ?, ?)`,
			q.ID, q.SectionID, q.OrderIndex, q.Question, string(optBytes), q.CorrectIndex, q.Explanation,
		); err != nil {
			return err
		}
	}
	return nil
}

func (s *Store) GetSection(sectionID string, includeProgress bool) (*SectionDetail, error) {
	var sec curriculum.Section
	var bulletsJSON string
	err := s.sql.QueryRow(`
		SELECT id, course_id, order_index, title, time_range, subtitle, mental_model,
		       mental_model_bullets_json, mermaid_diagram, connection_hint, cli_warmup,
		       deep_dive_md, stack_tie_in, user_notes, quiz_best_score, quiz_total, updated_at
		FROM sections WHERE id = ?`, sectionID).Scan(
		&sec.ID, &sec.CourseID, &sec.OrderIndex, &sec.Title, &sec.TimeRange, &sec.Subtitle,
		&sec.MentalModel, &bulletsJSON, &sec.MermaidDiagram, &sec.ConnectionHint, &sec.CliWarmup,
		&sec.DeepDiveMD, &sec.StackTieIn, &sec.UserNotes, &sec.QuizBestScore, &sec.QuizTotal, &sec.UpdatedAt,
	)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, err
	}
	if err != nil {
		return nil, err
	}
	_ = json.Unmarshal([]byte(bulletsJSON), &sec.MentalModelBullets)
	if !includeProgress {
		sec.UserNotes = ""
		sec.QuizBestScore = 0
		sec.QuizTotal = 0
	}

	topicRows, err := s.sql.Query(`
		SELECT id, section_id, order_index, title, summary, key_details,
		       prod_failure, code_snippet, code_lang, status, confidence, updated_at
		FROM topics WHERE section_id = ? ORDER BY order_index ASC`, sectionID)
	if err != nil {
		return nil, err
	}
	defer topicRows.Close()

	topics := make([]curriculum.Topic, 0)
	for topicRows.Next() {
		var t curriculum.Topic
		var statusStr string
		if err := topicRows.Scan(
			&t.ID, &t.SectionID, &t.OrderIndex, &t.Title, &t.Summary, &t.KeyDetails,
			&t.ProdFailure, &t.CodeSnippet, &t.CodeLang, &statusStr, &t.Confidence, &t.UpdatedAt,
		); err != nil {
			return nil, err
		}
		if includeProgress {
			t.Status = curriculum.TopicStatus(statusStr)
		} else {
			t.Status = curriculum.StatusNotStarted
			t.Confidence = 2
		}
		topics = append(topics, t)
	}
	if err := topicRows.Err(); err != nil {
		return nil, err
	}

	qRows, err := s.sql.Query(`
		SELECT id, section_id, order_index, question, options_json, correct_index, explanation
		FROM quiz_questions WHERE section_id = ? ORDER BY order_index ASC`, sectionID)
	if err != nil {
		return nil, err
	}
	defer qRows.Close()

	questions := make([]curriculum.QuizQuestion, 0)
	for qRows.Next() {
		var q curriculum.QuizQuestion
		var optJSON string
		if err := qRows.Scan(&q.ID, &q.SectionID, &q.OrderIndex, &q.Question, &optJSON, &q.CorrectIndex, &q.Explanation); err != nil {
			return nil, err
		}
		if err := json.Unmarshal([]byte(optJSON), &q.Options); err != nil {
			return nil, err
		}
		questions = append(questions, q)
	}
	if err := qRows.Err(); err != nil {
		return nil, err
	}

	return &SectionDetail{
		Section:   sec,
		Topics:    topics,
		Questions: questions,
	}, nil
}

func (s *Store) UpdateTopic(topicID string, status curriculum.TopicStatus, confidence int) (*curriculum.Topic, error) {
	now := time.Now().UTC().Format(time.RFC3339)
	res, err := s.sql.Exec(`
		UPDATE topics SET status = ?, confidence = ?, updated_at = ? WHERE id = ?`,
		string(status), confidence, now, topicID,
	)
	if err != nil {
		return nil, err
	}
	n, err := res.RowsAffected()
	if err != nil {
		return nil, err
	}
	if n == 0 {
		return nil, sql.ErrNoRows
	}

	var t curriculum.Topic
	var statusStr string
	err = s.sql.QueryRow(`
		SELECT id, section_id, order_index, title, summary, key_details,
		       prod_failure, code_snippet, code_lang, status, confidence, updated_at
		FROM topics WHERE id = ?`, topicID).Scan(
		&t.ID, &t.SectionID, &t.OrderIndex, &t.Title, &t.Summary, &t.KeyDetails,
		&t.ProdFailure, &t.CodeSnippet, &t.CodeLang, &statusStr, &t.Confidence, &t.UpdatedAt,
	)
	if err != nil {
		return nil, err
	}
	t.Status = curriculum.TopicStatus(statusStr)
	return &t, nil
}

func (s *Store) SaveSectionNotes(sectionID, notes string) error {
	now := time.Now().UTC().Format(time.RFC3339)
	res, err := s.sql.Exec(`UPDATE sections SET user_notes = ?, updated_at = ? WHERE id = ?`, notes, now, sectionID)
	if err != nil {
		return err
	}
	n, err := res.RowsAffected()
	if err != nil {
		return err
	}
	if n == 0 {
		return sql.ErrNoRows
	}
	return nil
}

func (s *Store) RecordQuizScore(sectionID string, score, total int) error {
	now := time.Now().UTC().Format(time.RFC3339)
	res, err := s.sql.Exec(`
		UPDATE sections
		SET quiz_best_score = CASE WHEN ? > quiz_best_score THEN ? ELSE quiz_best_score END,
		    quiz_total = ?,
		    updated_at = ?
		WHERE id = ?`, score, score, total, now, sectionID)
	if err != nil {
		return err
	}
	n, err := res.RowsAffected()
	if err != nil {
		return err
	}
	if n == 0 {
		return sql.ErrNoRows
	}
	return nil
}

func (s *Store) Export() (*ExportBundle, error) {
	bundle := &ExportBundle{
		Version:    "2.1",
		ExportedAt: time.Now().UTC().Format(time.RFC3339),
	}

	// Preserve any custom-added courses across ephemeral container restarts.
	courses, err := s.ListCourses(true)
	if err != nil {
		return nil, err
	}
	for _, c := range courses {
		if c.ID == "course-systems-2027" {
			continue
		}
		detail, err := s.GetCourse(c.ID, true)
		if err != nil {
			return nil, err
		}
		var qs []curriculum.QuizQuestion
		for _, sec := range detail.Sections {
			secDetail, err := s.GetSection(sec.ID, true)
			if err != nil {
				return nil, err
			}
			qs = append(qs, secDetail.Questions...)
		}
		bundle.Courses = append(bundle.Courses, curriculum.CourseBundle{
			Course:    detail.Course,
			Sections:  detail.Sections,
			Questions: qs,
		})
	}

	tRows, err := s.sql.Query(`SELECT id, status, confidence FROM topics`)
	if err != nil {
		return nil, err
	}
	defer tRows.Close()
	for tRows.Next() {
		var item TopicProgressSnapshot
		var st string
		if err := tRows.Scan(&item.ID, &st, &item.Confidence); err != nil {
			return nil, err
		}
		item.Status = curriculum.TopicStatus(st)
		bundle.Topics = append(bundle.Topics, item)
	}

	sRows, err := s.sql.Query(`SELECT id, user_notes, quiz_best_score, quiz_total FROM sections`)
	if err != nil {
		return nil, err
	}
	defer sRows.Close()
	for sRows.Next() {
		var item SectionNotesSnapshot
		if err := sRows.Scan(&item.ID, &item.UserNotes, &item.QuizBestScore, &item.QuizTotal); err != nil {
			return nil, err
		}
		bundle.Notes = append(bundle.Notes, item)
	}

	return bundle, nil
}

func (s *Store) Import(bundle ExportBundle) error {
	tx, err := s.sql.Begin()
	if err != nil {
		return err
	}
	defer func() { _ = tx.Rollback() }()
	now := time.Now().UTC().Format(time.RFC3339)

	for _, cb := range bundle.Courses {
		if err := importCourseTx(tx, cb); err != nil {
			return err
		}
	}

	for _, t := range bundle.Topics {
		if _, err := tx.Exec(`UPDATE topics SET status = ?, confidence = ?, updated_at = ? WHERE id = ?`,
			string(t.Status), t.Confidence, now, t.ID); err != nil {
			return err
		}
	}
	for _, n := range bundle.Notes {
		if _, err := tx.Exec(`UPDATE sections SET user_notes = ?, quiz_best_score = ?, quiz_total = ?, updated_at = ? WHERE id = ?`,
			n.UserNotes, n.QuizBestScore, n.QuizTotal, now, n.ID); err != nil {
			return err
		}
	}
	return tx.Commit()
}
