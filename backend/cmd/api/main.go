package main

import (
	"context"
	"log"
	"net/http"

	"honeyhills-backend/internal/config"
	"honeyhills-backend/internal/database"
	"honeyhills-backend/internal/server"
)

func main() {
	cfg := config.Load()

	if cfg.MongoURI == "" {
		log.Fatal("MONGO_URI is required ,ensure it is set correctly in .env or the environment)")
	}

	db, client, err := database.Connect(cfg.MongoURI)
	if err != nil {
		log.Fatalf("MongoDB connection error: %v", err)
	}
	defer client.Disconnect(context.Background())

	router := server.NewRouter(db, cfg)

	log.Printf("Server running on port %s", cfg.Port)
	if err := http.ListenAndServe(":"+cfg.Port, router); err != nil {
		log.Fatal(err)
	}
}
