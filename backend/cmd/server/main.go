package main

import (
	"context"
	"log"
	"net/http"
	"os"
	"time"

	"github.com/99designs/gqlgen/graphql/handler"
	"github.com/99designs/gqlgen/graphql/handler/transport"
	"github.com/99designs/gqlgen/graphql/playground"
	"github.com/gorilla/websocket"
	"github.com/steve/discord-clone/backend/graph"
	"github.com/steve/discord-clone/backend/graph/generated"
	"github.com/steve/discord-clone/backend/internal/auth"
	"github.com/steve/discord-clone/backend/internal/db"
	"github.com/steve/discord-clone/backend/internal/realtime"
)

func main() {
	ctx := context.Background()
	databaseURL := env("DATABASE_URL", "postgres://discord:discord@127.0.0.1:5432/discord?sslmode=disable")
	jwtSecret := env("JWT_SECRET", "local-dev-secret-change-me")
	addr := env("ADDR", ":8080")

	pool, err := db.Connect(ctx, databaseURL)
	if err != nil {
		log.Fatalf("connect postgres: %v", err)
	}
	defer pool.Close()

	authService := auth.NewService(jwtSecret)

	if err := db.Migrate(ctx, pool); err != nil {
		log.Fatalf("migrate: %v", err)
	}
	seedPasswordHash, err := authService.HashPassword("password123")
	if err != nil {
		log.Fatalf("hash seed password: %v", err)
	}
	if err := db.Seed(ctx, pool, seedPasswordHash); err != nil {
		log.Fatalf("seed: %v", err)
	}

	resolver := &graph.Resolver{
		DB:     pool,
		Auth:   authService,
		Hub:    realtime.NewHub(),
		NowUTC: time.Now,
	}

	srv := handler.New(generated.NewExecutableSchema(generated.Config{Resolvers: resolver}))
	srv.AddTransport(transport.POST{})
	srv.AddTransport(transport.Options{})
	srv.AddTransport(transport.Websocket{
		KeepAlivePingInterval: 20 * time.Second,
		InitFunc:              resolver.WebsocketInit,
		Upgrader: websocket.Upgrader{
			// The web and mobile clients connect from a different origin than the
			// API, so the subscription socket must accept cross-origin upgrades.
			CheckOrigin:     func(r *http.Request) bool { return true },
			ReadBufferSize:  1024,
			WriteBufferSize: 1024,
		},
	})

	http.Handle("/graphql", withCORS(resolver.Auth.Middleware(srv)))
	http.Handle("/", playground.Handler("Discord Clone GraphQL", "/graphql"))

	log.Printf("graphql server listening on %s", addr)
	log.Fatal(http.ListenAndServe(addr, nil))
}

// withCORS lets the browser and Expo web clients call the GraphQL API from a
// different origin. It reflects the request origin and short-circuits the
// preflight so credentials (the Authorization header) are allowed.
func withCORS(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		origin := r.Header.Get("Origin")
		if origin == "" {
			origin = "*"
		}
		w.Header().Set("Access-Control-Allow-Origin", origin)
		w.Header().Set("Vary", "Origin")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Authorization, Content-Type, X-Client-Platform")
		w.Header().Set("Access-Control-Allow-Credentials", "true")
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		next.ServeHTTP(w, r)
	})
}

func env(key string, fallback string) string {
	value := os.Getenv(key)
	if value == "" {
		return fallback
	}
	return value
}
