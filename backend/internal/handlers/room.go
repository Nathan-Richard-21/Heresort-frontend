// Package handlers implements the HTTP handlers, one file per resource,
// mirroring src/controllers/*.js.
package handlers

import (
	"context"
	"net/http"

	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"

	"honeyhills-backend/internal/httpx"
	"honeyhills-backend/internal/models"
	"honeyhills-backend/internal/util"
)

type RoomHandler struct {
	Rooms    *mongo.Collection
	Bookings *mongo.Collection
}

func NewRoomHandler(db *mongo.Database) *RoomHandler {
	return &RoomHandler{Rooms: db.Collection("rooms"), Bookings: db.Collection("bookings")}
}

// GET /api/v1/rooms — only rooms visible on the website.
func (h *RoomHandler) GetRooms(w http.ResponseWriter, r *http.Request) {
	cur, err := h.Rooms.Find(r.Context(), bson.M{"isActive": true}, options.Find().SetSort(bson.D{{Key: "createdAt", Value: -1}}))
	if err != nil {
		httpx.WriteError(w, http.StatusInternalServerError, "Failed to fetch rooms", err.Error())
		return
	}
	defer cur.Close(r.Context())

	var rooms []models.Room
	if err := cur.All(r.Context(), &rooms); err != nil {
		httpx.WriteError(w, http.StatusInternalServerError, "Failed to fetch rooms", err.Error())
		return
	}

	out := make([]models.RoomJSON, 0, len(rooms))
	for _, rm := range rooms {
		out = append(out, rm.ToJSON())
	}
	httpx.WriteJSON(w, http.StatusOK, out)
}

// GET /api/v1/rooms/{idOrSlug} — matches by Mongo id or slug.
func (h *RoomHandler) GetRoomByIdOrSlug(w http.ResponseWriter, r *http.Request) {
	idOrSlug := r.PathValue("idOrSlug")

	var filter bson.M
	if oid, err := primitive.ObjectIDFromHex(idOrSlug); err == nil {
		filter = bson.M{"$or": []bson.M{{"_id": oid}, {"slug": idOrSlug}}}
	} else {
		filter = bson.M{"slug": idOrSlug}
	}

	var room models.Room
	err := h.Rooms.FindOne(r.Context(), filter).Decode(&room)
	if err == mongo.ErrNoDocuments || (err == nil && !room.IsActive) {
		httpx.WriteError(w, http.StatusNotFound, "Room not found", "")
		return
	}
	if err != nil {
		httpx.WriteError(w, http.StatusInternalServerError, "Failed to fetch room", err.Error())
		return
	}
	httpx.WriteJSON(w, http.StatusOK, room.ToJSON())
}

// GET /api/v1/rooms/{id}/availability?check_in=&check_out=
func (h *RoomHandler) GetRoomAvailability(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	checkInStr := r.URL.Query().Get("check_in")
	checkOutStr := r.URL.Query().Get("check_out")
	if checkInStr == "" || checkOutStr == "" {
		httpx.WriteError(w, http.StatusBadRequest, "check_in and check_out query params are required", "")
		return
	}

	oid, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		httpx.WriteError(w, http.StatusNotFound, "Room not found", "")
		return
	}

	var room models.Room
	if err := h.Rooms.FindOne(r.Context(), bson.M{"_id": oid}).Decode(&room); err == mongo.ErrNoDocuments {
		httpx.WriteError(w, http.StatusNotFound, "Room not found", "")
		return
	} else if err != nil {
		httpx.WriteError(w, http.StatusInternalServerError, "Failed to check availability", err.Error())
		return
	}

	checkIn, err1 := util.ParseDate(checkInStr)
	checkOut, err2 := util.ParseDate(checkOutStr)
	if err1 != nil || err2 != nil {
		httpx.WriteError(w, http.StatusBadRequest, "Failed to check availability", "invalid check_in or check_out date")
		return
	}

	available := room.IsActive
	if available {
		available, err = IsRoomAvailable(r.Context(), h.Bookings, oid, checkIn, checkOut, nil)
		if err != nil {
			httpx.WriteError(w, http.StatusInternalServerError, "Failed to check availability", err.Error())
			return
		}
	}

	httpx.WriteJSON(w, http.StatusOK, map[string]bool{"available": available})
}

// ---- Admin ----

// GET /api/v1/admin/rooms — includes inactive rooms.
func (h *RoomHandler) AdminListRooms(w http.ResponseWriter, r *http.Request) {
	cur, err := h.Rooms.Find(r.Context(), bson.M{}, options.Find().SetSort(bson.D{{Key: "createdAt", Value: -1}}))
	if err != nil {
		httpx.WriteError(w, http.StatusInternalServerError, "Failed to fetch rooms", err.Error())
		return
	}
	defer cur.Close(r.Context())

	var rooms []models.Room
	if err := cur.All(r.Context(), &rooms); err != nil {
		httpx.WriteError(w, http.StatusInternalServerError, "Failed to fetch rooms", err.Error())
		return
	}
	out := make([]models.RoomJSON, 0, len(rooms))
	for _, rm := range rooms {
		out = append(out, rm.ToJSON())
	}
	httpx.WriteJSON(w, http.StatusOK, out)
}

type roomInput struct {
	Name          string   `json:"name"`
	Slug          string   `json:"slug"`
	Description   string   `json:"description"`
	Category      string   `json:"category"`
	PricePerNight float64  `json:"price_per_night"`
	MaxGuests     int      `json:"max_guests"`
	Amenities     []string `json:"amenities"`
	Images        []string `json:"images"`
	IsActive      *bool    `json:"is_active"`
}

// resolveSlug mirrors Room.js's pre-validate hook: slugify the given slug
// (or the name if no slug was given), then uniquify against existing docs.
func (h *RoomHandler) resolveSlug(ctx context.Context, in roomInput, excludeID *primitive.ObjectID) string {
	base := util.Slugify(in.Slug)
	if base == "" {
		base = util.Slugify(in.Name)
	}
	if base == "" {
		base = "room"
	}

	candidate := base
	suffix := 1
	for {
		filter := bson.M{"slug": candidate}
		if excludeID != nil {
			filter["_id"] = bson.M{"$ne": *excludeID}
		}
		count, _ := h.Rooms.CountDocuments(ctx, filter)
		if count == 0 {
			break
		}
		suffix++
		candidate = base + "-" + itoa(suffix)
	}
	return candidate
}

func itoa(n int) string {
	if n == 0 {
		return "0"
	}
	neg := n < 0
	if neg {
		n = -n
	}
	var buf [20]byte
	i := len(buf)
	for n > 0 {
		i--
		buf[i] = byte('0' + n%10)
		n /= 10
	}
	if neg {
		i--
		buf[i] = '-'
	}
	return string(buf[i:])
}

// POST /api/v1/admin/rooms
func (h *RoomHandler) AdminCreateRoom(w http.ResponseWriter, r *http.Request) {
	var in roomInput
	if err := httpx.DecodeJSON(r, &in); err != nil {
		httpx.WriteError(w, http.StatusBadRequest, "Failed to create room", err.Error())
		return
	}
	if in.Name == "" || in.Description == "" || in.Category == "" {
		httpx.WriteError(w, http.StatusBadRequest, "Failed to create room", "name, description and category are required")
		return
	}

	room := models.Room{
		ID:            primitive.NewObjectID(),
		Name:          in.Name,
		Description:   in.Description,
		Category:      in.Category,
		PricePerNight: in.PricePerNight,
		MaxGuests:     in.MaxGuests,
		Amenities:     in.Amenities,
		Images:        in.Images,
		IsActive:      in.IsActive == nil || *in.IsActive,
	}
	room.Slug = h.resolveSlug(r.Context(), in, nil)
	now := nowUTC()
	room.CreatedAt, room.UpdatedAt = now, now

	if _, err := h.Rooms.InsertOne(r.Context(), room); err != nil {
		httpx.WriteError(w, http.StatusBadRequest, "Failed to create room", err.Error())
		return
	}
	httpx.WriteJSON(w, http.StatusCreated, room.ToJSON())
}

// PUT /api/v1/admin/rooms/{id}
func (h *RoomHandler) AdminUpdateRoom(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	oid, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		httpx.WriteError(w, http.StatusNotFound, "Room not found", "")
		return
	}

	var in roomInput
	if err := httpx.DecodeJSON(r, &in); err != nil {
		httpx.WriteError(w, http.StatusBadRequest, "Failed to update room", err.Error())
		return
	}

	update := bson.M{
		"name":          in.Name,
		"description":   in.Description,
		"category":      in.Category,
		"pricePerNight": in.PricePerNight,
		"maxGuests":     in.MaxGuests,
		"amenities":     in.Amenities,
		"images":        in.Images,
		"updatedAt":     nowUTC(),
	}
	if in.IsActive != nil {
		update["isActive"] = *in.IsActive
	}
	if in.Slug != "" || in.Name != "" {
		update["slug"] = h.resolveSlug(r.Context(), in, &oid)
	}

	res := h.Rooms.FindOneAndUpdate(
		r.Context(),
		bson.M{"_id": oid},
		bson.M{"$set": update},
		options.FindOneAndUpdate().SetReturnDocument(options.After),
	)

	var room models.Room
	if err := res.Decode(&room); err == mongo.ErrNoDocuments {
		httpx.WriteError(w, http.StatusNotFound, "Room not found", "")
		return
	} else if err != nil {
		httpx.WriteError(w, http.StatusBadRequest, "Failed to update room", err.Error())
		return
	}
	httpx.WriteJSON(w, http.StatusOK, room.ToJSON())
}

// DELETE /api/v1/admin/rooms/{id}
func (h *RoomHandler) AdminDeleteRoom(w http.ResponseWriter, r *http.Request) {
	oid, err := primitive.ObjectIDFromHex(r.PathValue("id"))
	if err != nil {
		httpx.WriteError(w, http.StatusNotFound, "Room not found", "")
		return
	}
	res, err := h.Rooms.DeleteOne(r.Context(), bson.M{"_id": oid})
	if err != nil {
		httpx.WriteError(w, http.StatusInternalServerError, "Failed to delete room", err.Error())
		return
	}
	if res.DeletedCount == 0 {
		httpx.WriteError(w, http.StatusNotFound, "Room not found", "")
		return
	}
	httpx.WriteJSON(w, http.StatusOK, map[string]bool{"deleted": true})
}
