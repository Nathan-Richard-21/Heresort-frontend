// Package database wires up the MongoDB connection, equivalent to
// src/config/database.js's connectDB().
package database

import (
	"context"
	"fmt"
	"log"
	"strings"
	"time"

	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"
)

// Connect dials MongoDB and returns the default database for the given URI.
// Like mongoose.connect(MONGO_URI), the database name is taken from the URI
// path (e.g. mongodb://host/honeyhills -> "honeyhills"), falling back to
// "honeyhills" if the URI doesn't specify one.
func Connect(uri string) (*mongo.Database, *mongo.Client, error) {
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	client, err := mongo.Connect(ctx, options.Client().ApplyURI(uri))
	if err != nil {
		return nil, nil, fmt.Errorf("mongo connect: %w", err)
	}

	if err := client.Ping(ctx, nil); err != nil {
		return nil, nil, fmt.Errorf("mongo ping: %w", err)
	}

	dbName := dbNameFromURI(uri)
	log.Printf("MongoDB connected: database=%s", dbName)

	return client.Database(dbName), client, nil
}

func dbNameFromURI(uri string) string {
	rest := uri
	if idx := strings.Index(uri, "://"); idx != -1 {
		rest = uri[idx+3:]
	}
	slash := strings.Index(rest, "/")
	if slash == -1 {
		return "honeyhills"
	}
	afterSlash := rest[slash+1:]
	if q := strings.IndexAny(afterSlash, "?"); q != -1 {
		afterSlash = afterSlash[:q]
	}
	if afterSlash == "" {
		return "honeyhills"
	}
	return afterSlash
}
