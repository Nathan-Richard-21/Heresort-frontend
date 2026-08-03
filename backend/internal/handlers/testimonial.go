package handlers

import (
	"net/http"

	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"

	"honeyhills-backend/internal/httpx"
	"honeyhills-backend/internal/models"
)

type TestimonialHandler struct {
	Testimonials *mongo.Collection
}

func NewTestimonialHandler(db *mongo.Database) *TestimonialHandler {
	return &TestimonialHandler{Testimonials: db.Collection("testimonials")}
}

// GET /api/v1/testimonials
func (h *TestimonialHandler) GetTestimonials(w http.ResponseWriter, r *http.Request) {
	cur, err := h.Testimonials.Find(r.Context(), bson.M{"featured": true}, options.Find().SetSort(bson.D{{Key: "createdAt", Value: -1}}))
	if err != nil {
		httpx.WriteError(w, http.StatusInternalServerError, "Failed to fetch testimonials", err.Error())
		return
	}
	defer cur.Close(r.Context())

	var testimonials []models.Testimonial
	if err := cur.All(r.Context(), &testimonials); err != nil {
		httpx.WriteError(w, http.StatusInternalServerError, "Failed to fetch testimonials", err.Error())
		return
	}
	out := make([]models.TestimonialJSON, 0, len(testimonials))
	for _, t := range testimonials {
		out = append(out, t.ToJSON())
	}
	httpx.WriteJSON(w, http.StatusOK, out)
}
