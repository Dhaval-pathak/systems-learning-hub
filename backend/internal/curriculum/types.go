package curriculum

// TopicStatus tracks self-paced mastery state for each subtopic.
type TopicStatus string

const (
	StatusNotStarted TopicStatus = "not_started"
	StatusForgot     TopicStatus = "forgot"
	StatusLearning   TopicStatus = "learning"
	StatusMastered   TopicStatus = "mastered"
)

// Course groups an ordered curriculum track so future courses can be added cleanly.
type Course struct {
	ID            string `json:"id"`
	Slug          string `json:"slug"`
	Title         string `json:"title"`
	Description   string `json:"description"`
	SourceURL     string `json:"sourceUrl"`
	Level         string `json:"level"`
	OrderIndex    int    `json:"orderIndex"`
	ModulesCount  int    `json:"modulesCount"`
	TopicsTotal   int    `json:"topicsTotal"`
	TopicsMastered int   `json:"topicsMastered"`
	TopicsForgot  int    `json:"topicsForgot"`
}

type Section struct {
	ID                 string   `json:"id"`
	CourseID           string   `json:"courseId"`
	OrderIndex         int      `json:"orderIndex"`
	Title              string   `json:"title"`
	TimeRange          string   `json:"timeRange"`
	Subtitle           string   `json:"subtitle"`
	MentalModel        string   `json:"mentalModel"`
	MentalModelBullets []string `json:"mentalModelBullets"`
	MermaidDiagram     string   `json:"mermaidDiagram"`
	ConnectionHint     string   `json:"connectionHint,omitempty"`
	CliWarmup          string   `json:"cliWarmup,omitempty"`
	DeepDiveMD         string   `json:"deepDiveMd"`
	StackTieIn         string   `json:"stackTieIn"`
	UserNotes          string   `json:"userNotes"`
	QuizBestScore      int      `json:"quizBestScore"`
	QuizTotal          int      `json:"quizTotal"`
	UpdatedAt          string   `json:"updatedAt"`
	Topics             []Topic  `json:"topics,omitempty"`
}

type Topic struct {
	ID          string      `json:"id"`
	SectionID   string      `json:"sectionId"`
	OrderIndex  int         `json:"orderIndex"`
	Title       string      `json:"title"`
	Summary     string      `json:"summary"`
	KeyDetails  string      `json:"keyDetails"`
	ProdFailure string      `json:"prodFailure"`
	CodeSnippet string      `json:"codeSnippet,omitempty"`
	CodeLang    string      `json:"codeLang,omitempty"`
	Status      TopicStatus `json:"status"`
	Confidence  int         `json:"confidence"`
	UpdatedAt   string      `json:"updatedAt"`
}

type QuizQuestion struct {
	ID           string   `json:"id"`
	SectionID    string   `json:"sectionId"`
	OrderIndex   int      `json:"orderIndex"`
	Question     string   `json:"question"`
	Options      []string `json:"options"`
	CorrectIndex int      `json:"correctIndex"`
	Explanation  string   `json:"explanation"`
}

// CourseBundle allows importing new courses from JSON without schema changes.
type CourseBundle struct {
	Course    Course         `json:"course"`
	Sections  []Section      `json:"sections"`
	Questions []QuizQuestion `json:"questions"`
}
