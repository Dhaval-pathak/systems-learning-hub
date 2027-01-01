package curriculum

import (
	"embed"
	"fmt"
	"strings"
)

//go:embed chapters/*.md
var chapterFS embed.FS

func loadChapter(sectionID, fallback string) string {
	data, err := chapterFS.ReadFile(fmt.Sprintf("chapters/%s.md", sectionID))
	if err != nil {
		return fallback
	}
	return strings.TrimSpace(string(data))
}
