package graph

import (
	"context"
	"net/http"
	"time"

	"github.com/99designs/gqlgen/graphql/handler/transport"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/steve/discord-clone/backend/internal/auth"
	"github.com/steve/discord-clone/backend/internal/realtime"
)

type Resolver struct {
	DB     *pgxpool.Pool
	Auth   *auth.Service
	Hub    *realtime.Hub
	NowUTC func() time.Time
}

func (r *Resolver) WebsocketInit(ctx context.Context, initPayload transport.InitPayload) (context.Context, *transport.InitPayload, error) {
	raw := initPayload.GetString("Authorization")
	if raw == "" {
		raw = initPayload.GetString("authorization")
	}
	const prefix = "Bearer "
	if len(raw) > len(prefix) && raw[:len(prefix)] == prefix {
		userID, err := r.Auth.ParseToken(raw[len(prefix):])
		if err != nil {
			return ctx, nil, err
		}
		return auth.WithUserID(ctx, userID), &initPayload, nil
	}
	return ctx, &initPayload, nil
}

func requireUser(ctx context.Context) (string, error) {
	userID, ok := auth.UserID(ctx)
	if !ok {
		return "", http.ErrNoCookie
	}
	return userID, nil
}
