package handlers

import (
	"context"
	"math"
	"net/http"
	"time"

	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"

	"honeyhills-backend/internal/httpx"
	"honeyhills-backend/internal/models"
	"honeyhills-backend/internal/util"
)

type BookingHandler struct {
	Bookings *mongo.Collection
	Rooms    *mongo.Collection
}

func NewBookingHandler(db *mongo.Database) *BookingHandler {
	return &BookingHandler{Bookings: db.Collection("bookings"), Rooms: db.Collection("rooms")}
}

// IsRoomAvailable checks whether a room is free for the given date range
//  
// the slot isheld as soon as the booking is created, before payment ever completes.
// Mirrors bookingController.js's isRoomAvailable.
func IsRoomAvailable(ctx context.Context, bookings *mongo.Collection, roomID primitive.ObjectID, checkIn, checkOut time.Time, excludeBookingID *primitive.ObjectID) (bool, error) {
	filter := bson.M{
		"room":     roomID,
		"status":   bson.M{"$ne": models.BookingCancelled},
		"checkIn":  bson.M{"$lt": checkOut},
		"checkOut": bson.M{"$gt": checkIn},
	}
	if excludeBookingID != nil {
		filter["_id"] = bson.M{"$ne": *excludeBookingID}
	}

	err := bookings.FindOne(ctx, filter).Err()
	if err == mongo.ErrNoDocuments {
		return true, nil
	}
	if err != nil {
		return false, err
	}
	return false, nil
}

type guestInfoInput struct {
	FirstName string `json:"first_name"`
	LastName  string `json:"last_name"`
	Email     string `json:"email"`
	Phone     string `json:"phone"`
	Notes     string `json:"notes"`
}

type createBookingInput struct {
	RoomID    string         `json:"room_id"`
	GuestInfo guestInfoInput `json:"guest_info"`
	CheckIn   string         `json:"check_in"`
	CheckOut  string         `json:"check_out"`
	NumGuests int            `json:"num_guests"`
}

// POST /api/v1/bookings
func (h *BookingHandler) CreateBooking(w http.ResponseWriter, r *http.Request) {
	var in createBookingInput
	if err := httpx.DecodeJSON(r, &in); err != nil {
		httpx.WriteError(w, http.StatusBadRequest, "Failed to create booking", err.Error())
		return
	}

	if in.RoomID == "" || in.GuestInfo.Email == "" || in.CheckIn == "" || in.CheckOut == "" || in.NumGuests == 0 {
		httpx.WriteError(w, http.StatusBadRequest, "room_id, guest_info, check_in, check_out and num_guests are required", "")
		return
	}
	if in.GuestInfo.FirstName == "" || in.GuestInfo.LastName == "" || in.GuestInfo.Email == "" || in.GuestInfo.Phone == "" {
		httpx.WriteError(w, http.StatusBadRequest, "guest_info requires first_name, last_name, email and phone", "")
		return
	}

	roomID, err := primitive.ObjectIDFromHex(in.RoomID)
	if err != nil {
		httpx.WriteError(w, http.StatusNotFound, "Room not found", "")
		return
	}

	var room models.Room
	if err := h.Rooms.FindOne(r.Context(), bson.M{"_id": roomID}).Decode(&room); err == mongo.ErrNoDocuments || (err == nil && !room.IsActive) {
		httpx.WriteError(w, http.StatusNotFound, "Room not found", "")
		return
	} else if err != nil {
		httpx.WriteError(w, http.StatusInternalServerError, "Failed to create booking", err.Error())
		return
	}

	if in.NumGuests > room.MaxGuests {
		httpx.WriteError(w, http.StatusBadRequest, "This room sleeps a maximum of "+itoa(room.MaxGuests)+" guests", "")
		return
	}

	checkIn, err1 := util.ParseDate(in.CheckIn)
	checkOut, err2 := util.ParseDate(in.CheckOut)
	if err1 != nil || err2 != nil || !checkOut.After(checkIn) {
		httpx.WriteError(w, http.StatusBadRequest, "check_out must be a valid date after check_in", "")
		return
	}

	available, err := IsRoomAvailable(r.Context(), h.Bookings, roomID, checkIn, checkOut, nil)
	if err != nil {
		httpx.WriteError(w, http.StatusInternalServerError, "Failed to create booking", err.Error())
		return
	}
	if !available {
		httpx.WriteError(w, http.StatusConflict, "Room is not available for the selected dates", "")
		return
	}

	nights := int(math.Ceil(checkOut.Sub(checkIn).Hours() / 24))
	totalAmount := float64(nights) * room.PricePerNight

	// Creating the booking here with status 'pending' is what reserves the
	// room: IsRoomAvailable above already treats non-cancelled bookings as
	// blocking, so from this point on nobody else can book the same dates,
	// even before payment happens.
	now := nowUTC()
	booking := models.Booking{
		ID:       primitive.NewObjectID(),
		Room:     roomID,
		RoomName: room.Name,
		GuestInfo: models.GuestInfo{
			FirstName: in.GuestInfo.FirstName,
			LastName:  in.GuestInfo.LastName,
			Email:     in.GuestInfo.Email,
			Phone:     in.GuestInfo.Phone,
			Notes:     in.GuestInfo.Notes,
		},
		CheckIn:     checkIn,
		CheckOut:    checkOut,
		NumGuests:   in.NumGuests,
		Nights:      nights,
		TotalAmount: totalAmount,
		Currency:    "ZAR",
		Status:      models.BookingPending,
		Reference:   util.GenerateReference(),
		CreatedAt:   now,
		UpdatedAt:   now,
	}

	if _, err := h.Bookings.InsertOne(r.Context(), booking); err != nil {
		httpx.WriteError(w, http.StatusBadRequest, "Failed to create booking", err.Error())
		return
	}
	httpx.WriteJSON(w, http.StatusCreated, booking.ToJSON())
}

// GET /api/v1/bookings/{id} — used by the confirmation page.
func (h *BookingHandler) GetBookingByID(w http.ResponseWriter, r *http.Request) {
	oid, err := primitive.ObjectIDFromHex(r.PathValue("id"))
	if err != nil {
		httpx.WriteError(w, http.StatusNotFound, "Booking not found", "")
		return
	}

	var booking models.Booking
	if err := h.Bookings.FindOne(r.Context(), bson.M{"_id": oid}).Decode(&booking); err == mongo.ErrNoDocuments {
		httpx.WriteError(w, http.StatusNotFound, "Booking not found", "")
		return
	} else if err != nil {
		httpx.WriteError(w, http.StatusInternalServerError, "Failed to fetch booking", err.Error())
		return
	}
	httpx.WriteJSON(w, http.StatusOK, booking.ToJSON())
}

// GET /api/v1/admin/bookings
func (h *BookingHandler) AdminListBookings(w http.ResponseWriter, r *http.Request) {
	cur, err := h.Bookings.Find(r.Context(), bson.M{}, options.Find().SetSort(bson.D{{Key: "createdAt", Value: -1}}))
	if err != nil {
		httpx.WriteError(w, http.StatusInternalServerError, "Failed to fetch bookings", err.Error())
		return
	}
	defer cur.Close(r.Context())

	var bookings []models.Booking
	if err := cur.All(r.Context(), &bookings); err != nil {
		httpx.WriteError(w, http.StatusInternalServerError, "Failed to fetch bookings", err.Error())
		return
	}
	out := make([]models.BookingJSON, 0, len(bookings))
	for _, b := range bookings {
		out = append(out, b.ToJSON())
	}
	httpx.WriteJSON(w, http.StatusOK, out)
}
