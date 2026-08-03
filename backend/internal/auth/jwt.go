
package auth

import (
	"crypto/hmac"
	"crypto/sha256"
	"encoding/base64"
	"encoding/json"
	"errors"
	"strconv"
	"strings"
	"time"

	"golang.org/x/crypto/bcrypt"
)

var ErrInvalidToken = errors.New("token invalid or expired")

type claims struct {
	ID  string `json:"id"`
	Iat int64  `json:"iat"`
	Exp int64  `json:"exp"`
}

func b64(b []byte) string {
	return base64.RawURLEncoding.EncodeToString(b)
}

// GenerateToken mirrors jwt.sign({ id }, JWT_SECRET, { expiresIn }).
func GenerateToken(userID, secret, expiresIn string) (string, error) {
	header := b64([]byte(`{"alg":"HS256","typ":"JWT"}`))

	now := time.Now()
	c := claims{ID: userID, Iat: now.Unix(), Exp: now.Add(ParseExpiry(expiresIn)).Unix()}
	claimsBytes, err := json.Marshal(c)
	if err != nil {
		return "", err
	}
	payload := b64(claimsBytes)

	signingInput := header + "." + payload
	sig := sign(signingInput, secret)
	return signingInput + "." + b64(sig), nil
}

// VerifyToken mirrors jwt.verify(token, JWT_SECRET) and returns the user id
// stored in the "id" claim.
func VerifyToken(token, secret string) (string, error) {
	parts := strings.Split(token, ".")
	if len(parts) != 3 {
		return "", ErrInvalidToken
	}
	signingInput := parts[0] + "." + parts[1]
	expected := sign(signingInput, secret)

	given, err := base64.RawURLEncoding.DecodeString(parts[2])
	if err != nil || !hmac.Equal(expected, given) {
		return "", ErrInvalidToken
	}

	payloadBytes, err := base64.RawURLEncoding.DecodeString(parts[1])
	if err != nil {
		return "", ErrInvalidToken
	}
	var c claims
	if err := json.Unmarshal(payloadBytes, &c); err != nil {
		return "", ErrInvalidToken
	}
	if time.Now().Unix() > c.Exp {
		return "", ErrInvalidToken
	}
	return c.ID, nil
}

func sign(input, secret string) []byte {
	mac := hmac.New(sha256.New, []byte(secret))
	mac.Write([]byte(input))
	return mac.Sum(nil)
}

// ParseExpiry supports the same shorthand jsonwebtoken accepts for
// JWT_EXPIRES_IN.
func ParseExpiry(s string) time.Duration {
	s = strings.TrimSpace(s)
	if s == "" {
		return 7 * 24 * time.Hour
	}
	if d, err := time.ParseDuration(s); err == nil {
		return d
	}
	if strings.HasSuffix(s, "d") {
		if n, err := strconv.Atoi(strings.TrimSuffix(s, "d")); err == nil {
			return time.Duration(n) * 24 * time.Hour
		}
	}
	return 7 * 24 * time.Hour
}

// HashPassword mirrors bcrypt.hash(password, salt) in User.js's pre-save hook.
func HashPassword(password string) (string, error) {
	hash, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	return string(hash), err
}

// ComparePassword mirrors User.js's comparePassword instance method.
func ComparePassword(hash, password string) bool {
	return bcrypt.CompareHashAndPassword([]byte(hash), []byte(password)) == nil
}
