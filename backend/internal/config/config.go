// Package config loads configuration from a .env file and the
// process environment, mirroring the original dotenv.config() call in server.js.
package config

import (
	"bufio"
	"os"
	"strings"
)

type Config struct {
	Port                      string
	FrontendURL               string
	MongoURI                  string
	JWTSecret                 string
	JWTExpiresIn              string
	YocoSecretKey             string
	GmailUser                 string
	GmailAppPassword          string
	BookingNotificationEmail  string
}

// LoadDotEnv reads key=value pairs from path into the process environment.
// Existing environment variables always win, matching dotenv's default
// behavior of not overriding variables that are already set.
func LoadDotEnv(path string) {
	f, err := os.Open(path)
	if err != nil {
		return
	}
	defer f.Close()

	scanner := bufio.NewScanner(f)
	for scanner.Scan() {
		line := strings.TrimSpace(scanner.Text())
		if line == "" || strings.HasPrefix(line, "#") {
			continue
		}
		parts := strings.SplitN(line, "=", 2)
		if len(parts) != 2 {
			continue
		}
		key := strings.TrimSpace(parts[0])
		val := strings.TrimSpace(parts[1])
		val = strings.Trim(val, `"'`)
		if _, exists := os.LookupEnv(key); !exists {
			os.Setenv(key, val)
		}
	}
}

func Load() Config {
	LoadDotEnv(".env")

	return Config{
		Port:                     getEnv("PORT", "8080"),
		FrontendURL:              os.Getenv("FRONTEND_URL"),
		MongoURI:                 os.Getenv("MONGO_URI"),
		JWTSecret:                os.Getenv("JWT_SECRET"),
		JWTExpiresIn:             getEnv("JWT_EXPIRES_IN", "7d"),
		YocoSecretKey:            os.Getenv("YOCO_SECRET_KEY"),
		GmailUser:                os.Getenv("GMAIL_USER"),
		GmailAppPassword:         os.Getenv("GMAIL_APP_PASSWORD"),
		BookingNotificationEmail: os.Getenv("BOOKING_NOTIFICATION_EMAIL"),
	}
}

func getEnv(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}
