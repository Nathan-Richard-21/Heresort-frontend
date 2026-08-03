package handlers

import (
	"net/http"

	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"

	"honeyhills-backend/internal/httpx"
	"honeyhills-backend/internal/mailer"
	"honeyhills-backend/internal/models"
)

type ContactHandler struct {
	Enquiries *mongo.Collection
	Mailer    *mailer.Mailer
}

func NewContactHandler(db *mongo.Database, m *mailer.Mailer) *ContactHandler {
	return &ContactHandler{Enquiries: db.Collection("enquiries"), Mailer: m}
}

type contactInput struct {
	Name    string `json:"name"`
	Email   string `json:"email"`
	Phone   string `json:"phone"`
	Message string `json:"message"`
}

// POST /api/v1/contact
func (h *ContactHandler) SendContact(w http.ResponseWriter, r *http.Request) {
	var in contactInput
	if err := httpx.DecodeJSON(r, &in); err != nil {
		httpx.WriteError(w, http.StatusBadRequest, "Failed to send message", err.Error())
		return
	}
	if in.Name == "" || in.Email == "" || in.Message == "" {
		httpx.WriteError(w, http.StatusBadRequest, "name, email and message are required", "")
		return
	}

	now := nowUTC()
	enquiry := models.Enquiry{
		ID:        primitive.NewObjectID(),
		Name:      in.Name,
		Email:     in.Email,
		Phone:     in.Phone,
		Message:   in.Message,
		Status:    models.EnquiryNew,
		CreatedAt: now,
		UpdatedAt: now,
	}

	if _, err := h.Enquiries.InsertOne(r.Context(), enquiry); err != nil {
		httpx.WriteError(w, http.StatusBadRequest, "Failed to send message", err.Error())
		return
	}

	// Fire-and-forget, never blocks the response — matches contactController.js.
	go h.Mailer.SendContactAcknowledgement(enquiry)

	httpx.WriteJSON(w, http.StatusCreated, map[string]string{"message": "Thank you — we'll be in touch soon."})
}

// GET /api/v1/admin/enquiries
func (h *ContactHandler) AdminListEnquiries(w http.ResponseWriter, r *http.Request) {
	cur, err := h.Enquiries.Find(r.Context(), bson.M{}, options.Find().SetSort(bson.D{{Key: "createdAt", Value: -1}}))
	if err != nil {
		httpx.WriteError(w, http.StatusInternalServerError, "Failed to fetch enquiries", err.Error())
		return
	}
	defer cur.Close(r.Context())

	var enquiries []models.Enquiry
	if err := cur.All(r.Context(), &enquiries); err != nil {
		httpx.WriteError(w, http.StatusInternalServerError, "Failed to fetch enquiries", err.Error())
		return
	}
	out := make([]models.EnquiryJSON, 0, len(enquiries))
	for _, e := range enquiries {
		out = append(out, e.ToJSON())
	}
	httpx.WriteJSON(w, http.StatusOK, out)
}
