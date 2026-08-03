package auth

import (
	"context"
	"net/http"
	"strings"

	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"
	"go.mongodb.org/mongo-driver/mongo"

	"honeyhills-backend/internal/httpx"
	"honeyhills-backend/internal/models"
)

type contextKey string

const adminContextKey contextKey = "admin"

// AdminFromContext retrieves the authenticated admin user set by RequireAdmin.
func AdminFromContext(ctx context.Context) (models.User, bool) {
	u, ok := ctx.Value(adminContextKey).(models.User)
	return u, ok
}

// RequireAdmin verifies the JWT and attaches the admin user to the request
// context, equivalent to protectAdmin in middleware/auth.js.
func RequireAdmin(users *mongo.Collection, jwtSecret string, next http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		authHeader := r.Header.Get("Authorization")
		var token string
		if strings.HasPrefix(authHeader, "Bearer ") {
			token = strings.TrimPrefix(authHeader, "Bearer ")
		}
		if token == "" {
			httpx.WriteError(w, http.StatusUnauthorized, "Not authorized, no token provided", "")
			return
		}

		userID, err := VerifyToken(token, jwtSecret)
		if err != nil {
			httpx.WriteError(w, http.StatusUnauthorized, "Not authorized, token failed or expired", "")
			return
		}

		oid, err := primitive.ObjectIDFromHex(userID)
		if err != nil {
			httpx.WriteError(w, http.StatusUnauthorized, "Not authorized", "")
			return
		}

		var user models.User
		if err := users.FindOne(r.Context(), bson.M{"_id": oid}).Decode(&user); err != nil || user.Role != models.RoleAdmin {
			httpx.WriteError(w, http.StatusUnauthorized, "Not authorized", "")
			return
		}

		ctx := context.WithValue(r.Context(), adminContextKey, user)
		next(w, r.WithContext(ctx))
	}
}
