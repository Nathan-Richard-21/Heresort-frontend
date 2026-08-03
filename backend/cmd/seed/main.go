// Seeds rooms, a featured testimonial, gallery images, and a default admin
// user, equivalent to src/seed/seed.js. Run with: go run ./cmd/seed
package main

import (
	"context"
	"log"
	"time"

	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"

	"honeyhills-backend/internal/auth"
	"honeyhills-backend/internal/config"
	"honeyhills-backend/internal/database"
	"honeyhills-backend/internal/models"
	"honeyhills-backend/internal/util"
)

func main() {
	cfg := config.Load()
	if cfg.MongoURI == "" {
		log.Fatal("MONGO_URI is required (set it in .env or the environment)")
	}

	db, client, err := database.Connect(cfg.MongoURI)
	if err != nil {
		log.Fatalf("MongoDB connection error: %v", err)
	}
	defer client.Disconnect(context.Background())

	ctx := context.Background()
	now := time.Now().UTC()
// Seeds rooms
	rooms := []models.Room{
		{
			ID:            primitive.NewObjectID(),
			Name:          "Room A",
			Description:   "Ocean view luxury suite with a private balcony and forest outlook.",
			Category:      "Guesthouse/B&B",
			PricePerNight: 585,
			MaxGuests:     1,
			Amenities:     []string{"WiFi", "TV", "Air Conditioning", "DSTV", "Room Service"},
			IsActive:      true,
			Images:        []string{"/img/IMG_0224.jpeg", "/img/IMG_0219.jpeg", "/img/IMG_0218.jpeg"},
			CreatedAt:     now,
			UpdatedAt:     now,
		},
		{
			ID:            primitive.NewObjectID(),
			Name:          "Room B",
			Description:   "Large room suitable for families, with plenty of natural light.",
			Category:      "Guesthouse/B&B",
			PricePerNight: 405,
			MaxGuests:     4,
			Amenities:     []string{"WiFi", "TV", "Air Conditioning", "DSTV", "Room Service"},
			IsActive:      true,
			Images:        []string{"/img/IMG_0238.jpeg", "/img/IMG_0237.jpeg", "/img/IMG_0231.jpeg", "/img/IMG_0230.jpeg"},
			CreatedAt:     now,
			UpdatedAt:     now,
		},
		{
			ID:            primitive.NewObjectID(),
			Name:          "Room E",
			Description:   "Our largest room, ideal for groups and extended stays.",
			Category:      "Guesthouse/B&B",
			PricePerNight: 540,
			MaxGuests:     4,
			Amenities:     []string{"WiFi", "TV", "Air Conditioning", "DSTV", "Room Service"},
			IsActive:      true,
			Images: []string{
				"/img/IMG_0201.jpeg",
				"/img/IMG_0202.jpeg",
				"/img/IMG_0204.jpeg",
				"/img/IMG_0205.jpeg",
				"/img/IMG_0208.jpeg",
			},
			CreatedAt: now,
			UpdatedAt: now,
		},
	}
	for i := range rooms {
		rooms[i].Slug = util.Slugify(rooms[i].Name)
	}
//a featured testimonial
	testimonials := []models.Testimonial{
		{
			ID:        primitive.NewObjectID(),
			GuestName: "Naledi M.",
			Title:     "Weekend getaway",
			Quote:     "Quiet, beautifully kept, and the staff made us feel completely at home.",
			Rating:    5,
			Featured:  true,
			CreatedAt: now,
			UpdatedAt: now,
		},
	}
// gallery images
	galleryImages := []models.GalleryImage{
		{ID: primitive.NewObjectID(), 
		 ImageURL: "/img/IMG_0006.jpeg", 
		 Category: "Exterior", 
		 AltText: "HoneyHills exterior view", 
		 CreatedAt: now, 
		 UpdatedAt: now},

		{ID: primitive.NewObjectID(), 
		 ImageURL: "/img/IMG_0240.jpeg", 
		 Category: "Lounge", 
		 AltText: "HoneyHills lounge area", 
		 CreatedAt: now, 
		 UpdatedAt: now},

		{ID: primitive.NewObjectID(), 
		 ImageURL: "/img/IMG_0201.jpeg", 
		 Category: "Rooms", 
		 AltText: "HoneyHills room interior", 
		 CreatedAt: now, 
		 UpdatedAt: now},
	}

	roomsCol := db.Collection("rooms")
	testimonialsCol := db.Collection("testimonials")
	galleryCol := db.Collection("galleryimages")
	usersCol := db.Collection("users")

	if _, err := roomsCol.DeleteMany(ctx, bson.M{}); err != nil {
		log.Fatalf("clear rooms: %v", err)
	}
	if _, err := testimonialsCol.DeleteMany(ctx, bson.M{}); err != nil {
		log.Fatalf("clear testimonials: %v", err)
	}
	if _, err := galleryCol.DeleteMany(ctx, bson.M{}); err != nil {
		log.Fatalf("clear gallery: %v", err)
	}

	roomDocs := make([]interface{}, len(rooms))
	for i, r := range rooms {
		roomDocs[i] = r
	}
	if _, err := roomsCol.InsertMany(ctx, roomDocs); err != nil {
		log.Fatalf("insert rooms: %v", err)
	}

	testimonialDocs := make([]interface{}, len(testimonials))
	for i, t := range testimonials {
		testimonialDocs[i] = t
	}
	if _, err := testimonialsCol.InsertMany(ctx, testimonialDocs); err != nil {
		log.Fatalf("insert testimonials: %v", err)
	}

	galleryDocs := make([]interface{}, len(galleryImages))
	for i, g := range galleryImages {
		galleryDocs[i] = g
	}
	if _, err := galleryCol.InsertMany(ctx, galleryDocs); err != nil {
		log.Fatalf("insert gallery: %v", err)
	}

	log.Printf("Seeded %d rooms, %d testimonial(s), %d gallery image(s).", len(rooms), len(testimonials), len(galleryImages))

	const adminEmail = "admin@heresorts.gmail.com"
	var existing models.User
	err = usersCol.FindOne(ctx, bson.M{"email": adminEmail}).Decode(&existing)
	if err != nil {
		hash, hashErr := auth.HashPassword("admin123")
		if hashErr != nil {
			log.Fatalf("hash admin password: %v", hashErr)
		}
		admin := models.User{
			ID:        primitive.NewObjectID(),
			Name:      "Estate Manager",
			Email:     adminEmail,
			Password:  hash,
			Role:      models.RoleAdmin,
			CreatedAt: now,
			UpdatedAt: now,
		}
		if _, err := usersCol.InsertOne(ctx, admin); err != nil {
			log.Fatalf("insert admin: %v", err)
		}
		log.Printf("Seeded admin user: %s / admin123 — change this password before launch.", adminEmail)
	} else {
		log.Println("Admin user already exists, left untouched.")
	}

	log.Println("Done.")
}
