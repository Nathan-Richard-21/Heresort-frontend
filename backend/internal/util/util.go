
package util

import (
	"crypto/rand"
	"encoding/hex"
	"fmt"
	"regexp"
	"strconv"
	"strings"
	"time"
)

var (
	nonWordRe  = regexp.MustCompile(`[^\w\s-]`)
	spacesRe   = regexp.MustCompile(`[\s_]+`)
	trimDashRe = regexp.MustCompile(`^-+|-+$`)
)


func Slugify(text string) string {
	s := strings.ToLower(strings.TrimSpace(text))
	s = nonWordRe.ReplaceAllString(s, "")
	s = spacesRe.ReplaceAllString(s, "-")
	s = trimDashRe.ReplaceAllString(s, "")
	return s
}

var dateLayouts = []string{
	time.RFC3339,
	"2006-01-02T15:04:05.000Z",
	"2006-01-02",
}


func ParseDate(s string) (time.Time, error) {
	var lastErr error
	for _, layout := range dateLayouts {
		if t, err := time.Parse(layout, s); err == nil {
			return t, nil
		} else {
			lastErr = err
		}
	}
	return time.Time{}, lastErr
}

func GenerateReference() string {
	ts := strings.ToUpper(strconv.FormatInt(time.Now().UnixMilli(), 36))
	b := make([]byte, 2)
	_, _ = rand.Read(b)
	return fmt.Sprintf("HH-%s-%s", ts, strings.ToUpper(hex.EncodeToString(b)))
}
