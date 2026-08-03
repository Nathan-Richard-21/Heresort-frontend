package handlers

import (
	"net/http"

	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"

	"honeyhills-backend/internal/httpx"
	"honeyhills-backend/internal/models"
)

type GalleryHandler struct {
	Gallery *mongo.Collection
}

func NewGalleryHandler(db *mongo.Database) *GalleryHandler {
	return &GalleryHandler{Gallery: db.Collection("galleryimages")}
}

// GET /api/v1/gallery?category=
func (h *GalleryHandler) GetGallery(w http.ResponseWriter, r *http.Request) {
	filter := bson.M{}
	if category := r.URL.Query().Get("category"); category != "" {
		filter["category"] = category
	}

	cur, err := h.Gallery.Find(r.Context(), filter, options.Find().SetSort(bson.D{{Key: "createdAt", Value: -1}}))
	if err != nil {
		httpx.WriteError(w, http.StatusInternalServerError, "Failed to fetch gallery", err.Error())
		return
	}
	defer cur.Close(r.Context())

	var images []models.GalleryImage
	if err := cur.All(r.Context(), &images); err != nil {
		httpx.WriteError(w, http.StatusInternalServerError, "Failed to fetch gallery", err.Error())
		return
	}
	out := make([]models.GalleryImageJSON, 0, len(images))
	for _, img := range images {
		out = append(out, img.ToJSON())
	}
	httpx.WriteJSON(w, http.StatusOK, out)
}
