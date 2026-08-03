// Package models defines the MongoDB documents 
package models

import (
	"time"

	"go.mongodb.org/mongo-driver/bson/primitive"
)

// ---- Room  ----

type Room struct {
	ID            primitive.ObjectID `bson:"_id,omitempty"`
	Name          string             `bson:"name"`
	Slug          string             `bson:"slug"`
	Description   string             `bson:"description"`
	Category      string             `bson:"category"`
	PricePerNight float64            `bson:"pricePerNight"`
	MaxGuests     int                `bson:"maxGuests"`
	Amenities     []string           `bson:"amenities"`
	Images        []string           `bson:"images"`
	IsActive      bool               `bson:"isActive"`
	CreatedAt     time.Time          `bson:"createdAt"`
	UpdatedAt     time.Time          `bson:"updatedAt"`
}

type RoomJSON struct {
	ID            string   `json:"id"`
	Name          string   `json:"name"`
	Slug          string   `json:"slug"`
	Description   string   `json:"description"`
	Category      string   `json:"category"`
	PricePerNight float64  `json:"price_per_night"`
	MaxGuests     int      `json:"max_guests"`
	Amenities     []string `json:"amenities"`
	Images        []string `json:"images"`
	IsActive      bool     `json:"is_active"`
}

func (r Room) ToJSON() RoomJSON {
	return RoomJSON{
		ID:            r.ID.Hex(),
		Name:          r.Name,
		Slug:          r.Slug,
		Description:   r.Description,
		Category:      r.Category,
		PricePerNight: r.PricePerNight,
		MaxGuests:     r.MaxGuests,
		Amenities:     nonNilStrings(r.Amenities),
		Images:        nonNilStrings(r.Images),
		IsActive:      r.IsActive,
	}
}

func nonNilStrings(s []string) []string {
	if s == nil {
		return []string{}
	}
	return s
}

// ---- Booking  ----

type GuestInfo struct {
	FirstName string `bson:"firstName"`
	LastName  string `bson:"lastName"`
	Email     string `bson:"email"`
	Phone     string `bson:"phone"`
	Notes     string `bson:"notes"`
}

type GuestInfoJSON struct {
	FirstName string `json:"first_name"`
	LastName  string `json:"last_name"`
	Email     string `json:"email"`
	Phone     string `json:"phone"`
	Notes     string `json:"notes"`
}

// Booking status values :
//
//	pending   -> booking created, dates reserved, payment not yet completed
//	confirmed -> payment completed (mock or real gateway)
//	cancelled -> released back onto the market
const (
	BookingPending   = "pending"
	BookingConfirmed = "confirmed"
	BookingCancelled = "cancelled"
)

type Booking struct {
	ID                       primitive.ObjectID `bson:"_id,omitempty"`
	Room                     primitive.ObjectID `bson:"room"`
	RoomName                 string             `bson:"roomName"`
	GuestInfo                GuestInfo          `bson:"guestInfo"`
	CheckIn                  time.Time          `bson:"checkIn"`
	CheckOut                 time.Time          `bson:"checkOut"`
	NumGuests                int                `bson:"numGuests"`
	Nights                   int                `bson:"nights"`
	TotalAmount              float64            `bson:"totalAmount"`
	Currency                 string             `bson:"currency"`
	Status                   string             `bson:"status"`
	Reference                string             `bson:"reference"`
	ConfirmationEmailsSentAt *time.Time         `bson:"confirmationEmailsSentAt"`
	CreatedAt                time.Time          `bson:"createdAt"`
	UpdatedAt                time.Time          `bson:"updatedAt"`
}

type BookingJSON struct {
	ID          string        `json:"id"`
	RoomID      string        `json:"room_id"`
	RoomName    string        `json:"room_name"`
	GuestInfo   GuestInfoJSON `json:"guest_info"`
	CheckIn     time.Time     `json:"check_in"`
	CheckOut    time.Time     `json:"check_out"`
	NumGuests   int           `json:"num_guests"`
	Nights      int           `json:"nights"`
	TotalAmount float64       `json:"total_amount"`
	Currency    string        `json:"currency"`
	Status      string        `json:"status"`
	Reference   string        `json:"reference"`
}

func (b Booking) ToJSON() BookingJSON {
	return BookingJSON{
		ID:       b.ID.Hex(),
		RoomID:   b.Room.Hex(),
		RoomName: b.RoomName,
		GuestInfo: GuestInfoJSON{
			FirstName: b.GuestInfo.FirstName,
			LastName:  b.GuestInfo.LastName,
			Email:     b.GuestInfo.Email,
			Phone:     b.GuestInfo.Phone,
			Notes:     b.GuestInfo.Notes,
		},
		CheckIn:     b.CheckIn,
		CheckOut:    b.CheckOut,
		NumGuests:   b.NumGuests,
		Nights:      b.Nights,
		TotalAmount: b.TotalAmount,
		Currency:    b.Currency,
		Status:      b.Status,
		Reference:   b.Reference,
	}
}

// ---- User / admin  ----

const (
	RoleGuest = "guest"
	RoleAdmin = "admin"
)

type User struct {
	ID        primitive.ObjectID `bson:"_id,omitempty"`
	Name      string             `bson:"name"`
	Email     string             `bson:"email"`
	Password  string             `bson:"password"`
	Role      string             `bson:"role"`
	CreatedAt time.Time          `bson:"createdAt"`
	UpdatedAt time.Time          `bson:"updatedAt"`
}

type UserJSON struct {
	ID    string `json:"id"`
	Email string `json:"email"`
	Name  string `json:"name"`
	Role  string `json:"role"`
}


func (u User) ToJSON() UserJSON {
	return UserJSON{ID: u.ID.Hex(), Email: u.Email, Name: u.Name, Role: u.Role}
}

// ---- Enquiry  ----

const (
	EnquiryNew     = "new"
	EnquiryRead    = "read"
	EnquiryReplied = "replied"
)

type Enquiry struct {
	ID        primitive.ObjectID `bson:"_id,omitempty"`
	Name      string             `bson:"name"`
	Email     string             `bson:"email"`
	Phone     string             `bson:"phone"`
	Message   string             `bson:"message"`
	Status    string             `bson:"status"`
	CreatedAt time.Time          `bson:"createdAt"`
	UpdatedAt time.Time          `bson:"updatedAt"`
}

type EnquiryJSON struct {
	ID        string    `json:"id"`
	Name      string    `json:"name"`
	Email     string    `json:"email"`
	Phone     string    `json:"phone,omitempty"`
	Message   string    `json:"message"`
	Status    string    `json:"status"`
	CreatedAt time.Time `json:"created_at"`
}

func (e Enquiry) ToJSON() EnquiryJSON {
	return EnquiryJSON{
		ID:        e.ID.Hex(),
		Name:      e.Name,
		Email:     e.Email,
		Phone:     e.Phone,
		Message:   e.Message,
		Status:    e.Status,
		CreatedAt: e.CreatedAt,
	}
}

// ---- GalleryImage  ----

type GalleryImage struct {
	ID        primitive.ObjectID `bson:"_id,omitempty"`
	ImageURL  string             `bson:"imageUrl"`
	Category  string             `bson:"category"`
	AltText   string             `bson:"altText"`
	CreatedAt time.Time          `bson:"createdAt"`
	UpdatedAt time.Time          `bson:"updatedAt"`
}

type GalleryImageJSON struct {
	ID       string `json:"id"`
	ImageURL string `json:"image_url"`
	Category string `json:"category"`
	AltText  string `json:"alt_text"`
}

func (g GalleryImage) ToJSON() GalleryImageJSON {
	return GalleryImageJSON{ID: g.ID.Hex(), ImageURL: g.ImageURL, Category: g.Category, AltText: g.AltText}
}

// ---- Testimonial  ----

type Testimonial struct {
	ID        primitive.ObjectID `bson:"_id,omitempty"`
	GuestName string             `bson:"guestName"`
	Title     string             `bson:"title"`
	Quote     string             `bson:"quote"`
	Rating    int                `bson:"rating"`
	Featured  bool               `bson:"featured"`
	CreatedAt time.Time          `bson:"createdAt"`
	UpdatedAt time.Time          `bson:"updatedAt"`
}

type TestimonialJSON struct {
	ID        string `json:"id"`
	GuestName string `json:"guest_name"`
	Title     string `json:"title"`
	Quote     string `json:"quote"`
	Rating    int    `json:"rating"`
}

func (t Testimonial) ToJSON() TestimonialJSON {
	return TestimonialJSON{ID: t.ID.Hex(), 
		GuestName: t.GuestName, 
		Title: t.Title, 
		Quote: t.Quote, 
		Rating: t.Rating}
}
