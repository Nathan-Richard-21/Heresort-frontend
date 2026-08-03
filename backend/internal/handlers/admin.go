package handlers

import (
	"net/http"

	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"

	"honeyhills-backend/internal/auth"
	"honeyhills-backend/internal/httpx"
	"honeyhills-backend/internal/models"
)

type AdminHandler struct {
	Users      *mongo.Collection
	Rooms      *mongo.Collection
	Bookings   *mongo.Collection
	Enquiries  *mongo.Collection
	JWTSecret  string
	JWTExpires string
}

func NewAdminHandler(db *mongo.Database, jwtSecret, jwtExpires string) *AdminHandler {
	return &AdminHandler{
		Users:      db.Collection("users"),
		Rooms:      db.Collection("rooms"),
		Bookings:   db.Collection("bookings"),
		Enquiries:  db.Collection("enquiries"),
		JWTSecret:  jwtSecret,
		JWTExpires: jwtExpires,
	}
}

type loginInput struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

// POST /api/v1/admin/login
func (h *AdminHandler) Login(w http.ResponseWriter, r *http.Request) {
	var in loginInput
	if err := httpx.DecodeJSON(r, &in); err != nil || in.Email == "" || in.Password == "" {
		httpx.WriteError(w, http.StatusBadRequest, "Email and password are required", "")
		return
	}

	var user models.User
	err := h.Users.FindOne(r.Context(), bson.M{"email": in.Email, "role": models.RoleAdmin}).Decode(&user)
	if err != nil || !auth.ComparePassword(user.Password, in.Password) {
		httpx.WriteError(w, http.StatusUnauthorized, "Invalid email or password", "")
		return
	}

	token, err := auth.GenerateToken(user.ID.Hex(), h.JWTSecret, h.JWTExpires)
	if err != nil {
		httpx.WriteError(w, http.StatusInternalServerError, "Login failed", err.Error())
		return
	}

	httpx.WriteJSON(w, http.StatusOK, map[string]interface{}{
		"token": token,
		"admin": user.ToJSON(),
	})
}

// GET /api/v1/admin/dashboard (admin)
func (h *AdminHandler) Dashboard(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	totalRooms, err := h.Rooms.CountDocuments(ctx, bson.M{})
	if err != nil {
		httpx.WriteError(w, http.StatusInternalServerError, "Failed to load dashboard", err.Error())
		return
	}
	activeRooms, err := h.Rooms.CountDocuments(ctx, bson.M{"isActive": true})
	if err != nil {
		httpx.WriteError(w, http.StatusInternalServerError, "Failed to load dashboard", err.Error())
		return
	}
	newEnquiries, err := h.Enquiries.CountDocuments(ctx, bson.M{"status": models.EnquiryNew})
	if err != nil {
		httpx.WriteError(w, http.StatusInternalServerError, "Failed to load dashboard", err.Error())
		return
	}

	cur, err := h.Bookings.Find(ctx, bson.M{})
	if err != nil {
		httpx.WriteError(w, http.StatusInternalServerError, "Failed to load dashboard", err.Error())
		return
	}
	var allBookings []models.Booking
	if err := cur.All(ctx, &allBookings); err != nil {
		httpx.WriteError(w, http.StatusInternalServerError, "Failed to load dashboard", err.Error())
		return
	}

	recentCur, err := h.Bookings.Find(ctx, bson.M{}, options.Find().SetSort(bson.D{{Key: "createdAt", Value: -1}}).SetLimit(5))
	if err != nil {
		httpx.WriteError(w, http.StatusInternalServerError, "Failed to load dashboard", err.Error())
		return
	}
	var recentBookings []models.Booking
	if err := recentCur.All(ctx, &recentBookings); err != nil {
		httpx.WriteError(w, http.StatusInternalServerError, "Failed to load dashboard", err.Error())
		return
	}

	var confirmed, pending, cancelled int
	var revenueTotal float64
	for _, b := range allBookings {
		switch b.Status {
		case models.BookingConfirmed:
			confirmed++
			revenueTotal += b.TotalAmount
		case models.BookingPending:
			pending++
		case models.BookingCancelled:
			cancelled++
		}
	}

	recentOut := make([]models.BookingJSON, 0, len(recentBookings))
	for _, b := range recentBookings {
		recentOut = append(recentOut, b.ToJSON())
	}

	httpx.WriteJSON(w, http.StatusOK, map[string]interface{}{
		"total_bookings":     len(allBookings),
		"confirmed_bookings": confirmed,
		"pending_bookings":   pending,
		"cancelled_bookings": cancelled,
		"new_enquiries":      newEnquiries,
		"total_rooms":        totalRooms,
		"active_rooms":       activeRooms,
		"revenue_total":      revenueTotal,
		"recent_bookings":    recentOut,
	})
}
