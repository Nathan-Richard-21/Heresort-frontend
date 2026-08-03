# HoneyHills backend — Go port

A straight port of the original Express + Mongoose backend to Go, same API
shape, same MongoDB collections, same behavior. The frontend should not need
any changes — routes, request bodies, and response JSON (snake_case) are
identical.

## Stack

- **Router**: standard library `net/http` (Go 1.22+ method/path patterns —
  no gorilla/mux or chi needed).
- **Database**: `go.mongodb.org/mongo-driver` (official MongoDB driver).
- **Auth**: `golang.org/x/crypto/bcrypt` for password hashing; JWT (HS256) is
  hand-rolled with the standard library (`crypto/hmac`) rather than pulling
  in a third dependency — the tokens are standard HS256 JWTs, interchangeable
  with any other library.
- **Email**: standard library `net/smtp` talking to Gmail over STARTTLS
  (port 587) with your Gmail App Password — no NodeMailer-equivalent package
  needed.

## Project layout

```
cmd/api/main.go        entrypoint 
cmd/seed/main.go        seed script 
internal/config          .env loading
internal/database         Mongo connection
internal/models            documents + JSON DTOs 
internal/auth               JWT + bcrypt + admin middleware
internal/mailer             booking/contact confirmation emails
internal/handlers          one file per resource 
internal/server              route wiring + CORS/recovery middleware
internal/httpx               small JSON response helpers
internal/util                  slugify, date parsing, booking reference generation
```

## Setup

```bash
cp .env
# fill in MONGO_URI, JWT_SECRET, GMAIL_USER, GMAIL_APP_PASSWORD, etc.


go mod tidy   # fetches go.mongodb.org/mongo-driver and golang.org/x/crypto
go run ./cmd/seed   # optional: seed sample rooms/testimonials/gallery/admin
go run ./cmd/api
```

Requires Go 1.22+ (for `net/http`'s method+path routing) and network access
for `go mod tidy` to fetch dependencies — this environment couldn't run that
step or compile the code, so please run `go build ./...` after `go mod tidy`
and let me know if anything doesn't compile.

