package web

import "embed"

// Dist holds the built React frontend when compiled into a single Go binary.
//go:embed all:dist
var Dist embed.FS
