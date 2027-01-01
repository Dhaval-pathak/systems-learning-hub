package main

import (
	"encoding/json"
	"fmt"
	"log"
	"os"

	"god-level-tracker/internal/curriculum"
)

func main() {
	coursesJSON, err := json.MarshalIndent(curriculum.SeedCourses(), "", "  ")
	if err != nil {
		log.Fatal(err)
	}
	secJSON, err := json.MarshalIndent(curriculum.SeedSections(), "", "  ")
	if err != nil {
		log.Fatal(err)
	}
	quizJSON, err := json.MarshalIndent(curriculum.SeedQuizQuestions(), "", "  ")
	if err != nil {
		log.Fatal(err)
	}

	out := fmt.Sprintf(`// Auto-generated from backend/internal/curriculum for static-site fallback mode.
import type { Course, QuizQuestion, Section } from '../types/curriculum';

export const SEED_COURSES: Course[] = %s;

export const SEED_SECTIONS: Section[] = %s;

export const SEED_QUESTIONS: QuizQuestion[] = %s;
`, string(coursesJSON), string(secJSON), string(quizJSON))

	if err := os.MkdirAll("../frontend/src/data", 0o755); err != nil {
		log.Fatal(err)
	}
	if err := os.WriteFile("../frontend/src/data/curriculumSeed.ts", []byte(out), 0o644); err != nil {
		log.Fatal(err)
	}
	fmt.Println("Generated ../frontend/src/data/curriculumSeed.ts")
}
