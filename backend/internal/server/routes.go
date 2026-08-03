
package server

import (
	"net/http"

	"go.mongodb.org/mongo-driver/mongo"

	"honeyhills-backend/internal/auth"
	"honeyhills-backend/internal/config"
	"honeyhills-backend/internal/handlers"
	"honeyhills-backend/internal/httpx"
	"honeyhills-backend/internal/mailer"
)


func NewRouter(db *mongo.Database, cfg config.Config) http.Handler {
	m := mailer.New(cfg.GmailUser, cfg.GmailAppPassword, cfg.BookingNotificationEmail)

	roomH := handlers.NewRoomHandler(db)
	bookingH := handlers.NewBookingHandler(db)
	paymentH := handlers.NewPaymentHandler(db, m, cfg.FrontendURL, cfg.YocoSecretKey)
	contactH := handlers.NewContactHandler(db, m)
	galleryH := handlers.NewGalleryHandler(db)
	testimonialH := handlers.NewTestimonialHandler(db)
	adminH := handlers.NewAdminHandler(db, cfg.JWTSecret, cfg.JWTExpiresIn)

	users := db.Collection("users")
	requireAdmin := func(h http.HandlerFunc) http.HandlerFunc {
		return auth.RequireAdmin(users, cfg.JWTSecret, h)
	}

	mux := http.NewServeMux()

	mux.HandleFunc("GET /api/health", func(w http.ResponseWriter, r *http.Request) {
		httpx.WriteJSON(w, http.StatusOK, map[string]string{"status": "ok"})
	})

	// Everything the frontend calls lives under /api/v1.
	mux.HandleFunc("GET /api/v1/rooms", roomH.GetRooms)
	mux.HandleFunc("GET /api/v1/rooms/{id}/availability", roomH.GetRoomAvailability)
	mux.HandleFunc("GET /api/v1/rooms/{idOrSlug}", roomH.GetRoomByIdOrSlug)

	mux.HandleFunc("POST /api/v1/bookings", bookingH.CreateBooking)
	mux.HandleFunc("GET /api/v1/bookings/{id}", bookingH.GetBookingByID)

	mux.HandleFunc("POST /api/v1/payments/checkout", paymentH.Checkout)

	mux.HandleFunc("POST /api/v1/contact", contactH.SendContact)

	mux.HandleFunc("GET /api/v1/gallery", galleryH.GetGallery)

	mux.HandleFunc("GET /api/v1/testimonials", testimonialH.GetTestimonials)

	mux.HandleFunc("POST /api/v1/admin/login", adminH.Login)
	mux.HandleFunc("GET /api/v1/admin/dashboard", requireAdmin(adminH.Dashboard))
	mux.HandleFunc("GET /api/v1/admin/rooms", requireAdmin(roomH.AdminListRooms))
	mux.HandleFunc("POST /api/v1/admin/rooms", requireAdmin(roomH.AdminCreateRoom))
	mux.HandleFunc("PUT /api/v1/admin/rooms/{id}", requireAdmin(roomH.AdminUpdateRoom))
	mux.HandleFunc("DELETE /api/v1/admin/rooms/{id}", requireAdmin(roomH.AdminDeleteRoom))
	mux.HandleFunc("GET /api/v1/admin/bookings", requireAdmin(bookingH.AdminListBookings))
	mux.HandleFunc("GET /api/v1/admin/enquiries", requireAdmin(contactH.AdminListEnquiries))

	
	mux.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		httpx.WriteError(w, http.StatusNotFound, "Route not found", "")
	})

	return withRecover(withCORS(mux))
}
