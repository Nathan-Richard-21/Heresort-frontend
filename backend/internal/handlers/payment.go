package handlers

import (
	"net/http"

	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"
	"go.mongodb.org/mongo-driver/mongo"

	"honeyhills-backend/internal/httpx"
	"honeyhills-backend/internal/mailer"
	"honeyhills-backend/internal/models"
)

type PaymentHandler struct {
	Bookings      *mongo.Collection
	Mailer        *mailer.Mailer
	FrontendURL   string
	YocoSecretKey string
}

func NewPaymentHandler(db *mongo.Database, m *mailer.Mailer, frontendURL, yocoSecretKey string) *PaymentHandler {
	return &PaymentHandler{
		Bookings:      db.Collection("bookings"),
		Mailer:        m,
		FrontendURL:   frontendURL,
		YocoSecretKey: yocoSecretKey,
	}
}

type checkoutInput struct {
	BookingID string `json:"booking_id"`
}

// POST /api/v1/payments/checkout
//
// MOCK PAYMENT FLOW: the room is already reserved the moment the booking is
// created (see BookingHandler.CreateBooking — a 'pending' booking blocks the
// dates). This endpoint stands in for a real payment gateway: while
// YOCO_SECRET_KEY is unset it immediately marks the booking 'confirmed' and
// reports back { dev: true }, which is the signal the frontend uses to skip
// any redirect and go straight to the confirmation page.
//
// TO SWITCH ON REAL PAYMENTS LATER: set YOCO_SECRET_KEY, then replace the
// `if` block below with a real call to the Yoco Online Payments API — create
// a checkout, return its redirect_url with dev: false, and move the "mark
// booking confirmed" step into a webhook handler (Yoco calls back on payment
// success) instead of doing it synchronously here.
func (h *PaymentHandler) Checkout(w http.ResponseWriter, r *http.Request) {
	var in checkoutInput
	if err := httpx.DecodeJSON(r, &in); err != nil || in.BookingID == "" {
		httpx.WriteError(w, http.StatusBadRequest, "booking_id is required", "")
		return
	}

	oid, err := primitive.ObjectIDFromHex(in.BookingID)
	if err != nil {
		httpx.WriteError(w, http.StatusNotFound, "Booking not found", "")
		return
	}

	var booking models.Booking
	if err := h.Bookings.FindOne(r.Context(), bson.M{"_id": oid}).Decode(&booking); err == mongo.ErrNoDocuments {
		httpx.WriteError(w, http.StatusNotFound, "Booking not found", "")
		return
	} else if err != nil {
		httpx.WriteError(w, http.StatusInternalServerError, "Checkout failed", err.Error())
		return
	}

	if booking.Status == models.BookingCancelled {
		httpx.WriteError(w, http.StatusConflict, "This booking was cancelled and can no longer be paid for", "")
		return
	}

	if h.YocoSecretKey != "" {
		// Real gateway configured here
		httpx.WriteError(w, http.StatusNotImplemented, "Live payments are not implemented yet. Remove YOCO_SECRET_KEY from .env to use the mock flow.", "")
		return
	}

	// --- Mock confirmation ---
	if booking.Status == models.BookingPending {
		booking.Status = models.BookingConfirmed
		booking.UpdatedAt = nowUTC()
		if _, err := h.Bookings.UpdateOne(r.Context(), bson.M{"_id": oid}, bson.M{"$set": bson.M{
			"status":    booking.Status,
			"updatedAt": booking.UpdatedAt,
		}}); err != nil {
			httpx.WriteError(w, http.StatusInternalServerError, "Checkout failed", err.Error())
			return
		}

		if booking.ConfirmationEmailsSentAt == nil {
			result := h.Mailer.SendBookingConfirmationEmails(booking)
			if result.Sent {
				sentAt := nowUTC()
				booking.ConfirmationEmailsSentAt = &sentAt
				_, _ = h.Bookings.UpdateOne(r.Context(), bson.M{"_id": oid}, bson.M{"$set": bson.M{
					"confirmationEmailsSentAt": sentAt,
				}})
			}
		}
	}

	httpx.WriteJSON(w, http.StatusOK, map[string]interface{}{
		"redirect_url": h.FrontendURL + "/confirmation/" + booking.ID.Hex(),
		"dev":          true,
	})
}
