package graph

import (
	"context"
	"crypto/rand"
	"encoding/base32"
	"strings"

	"github.com/jackc/pgx/v5"
	"github.com/steve/discord-clone/backend/graph/model"
)

// generateInviteCode returns a short, shareable, URL-safe code for a server.
func generateInviteCode() (string, error) {
	buf := make([]byte, 5)
	if _, err := rand.Read(buf); err != nil {
		return "", err
	}
	code := base32.StdEncoding.WithPadding(base32.NoPadding).EncodeToString(buf)
	return strings.ToUpper(code), nil
}

// loadServer returns a fully hydrated server (owner, channels, members). The
// viewer-dependent fields (memberCount, viewerIs*, inviteCode) are filled in by
// the Server field resolvers.
func (r *Resolver) loadServer(ctx context.Context, id string) (*model.Server, error) {
	server := &model.Server{}
	var ownerID string
	err := r.DB.QueryRow(ctx, `select id, name, is_public, owner_id from servers where id = $1`, id).
		Scan(&server.ID, &server.Name, &server.IsPublic, &ownerID)
	if err != nil {
		return nil, err
	}
	if server.Owner, err = r.userByID(ctx, ownerID); err != nil {
		return nil, err
	}
	if server.Channels, err = r.channelsForServer(ctx, id); err != nil {
		return nil, err
	}
	if server.Members, err = r.membersForServer(ctx, id); err != nil {
		return nil, err
	}
	return server, nil
}

// scanServerSummaries builds lightweight servers (no channels/members loaded)
// for list views such as myServers and searchServers. Rows must be
// (id, name, is_public, owner_id).
func (r *Resolver) scanServerSummaries(ctx context.Context, rows pgx.Rows) ([]*model.Server, error) {
	type record struct {
		id      string
		name    string
		public  bool
		ownerID string
	}
	records := []record{}
	for rows.Next() {
		var rec record
		if err := rows.Scan(&rec.id, &rec.name, &rec.public, &rec.ownerID); err != nil {
			rows.Close()
			return nil, err
		}
		records = append(records, rec)
	}
	rows.Close()
	if err := rows.Err(); err != nil {
		return nil, err
	}

	servers := make([]*model.Server, 0, len(records))
	for _, rec := range records {
		owner, err := r.userByID(ctx, rec.ownerID)
		if err != nil {
			return nil, err
		}
		servers = append(servers, &model.Server{
			ID:       rec.id,
			Name:     rec.name,
			IsPublic: rec.public,
			Owner:    owner,
			Channels: []*model.Channel{},
			Members:  []*model.User{},
		})
	}
	return servers, nil
}

func (r *Resolver) ownerOf(ctx context.Context, serverID string) (string, error) {
	var ownerID string
	err := r.DB.QueryRow(ctx, `select owner_id from servers where id = $1`, serverID).Scan(&ownerID)
	return ownerID, err
}

func (r *Resolver) isMember(ctx context.Context, userID, serverID string) (bool, error) {
	var exists bool
	err := r.DB.QueryRow(ctx,
		`select exists(select 1 from memberships where user_id = $1 and server_id = $2)`,
		userID, serverID).Scan(&exists)
	return exists, err
}

func (r *Resolver) serverIDForChannel(ctx context.Context, channelID string) (string, error) {
	var serverID string
	err := r.DB.QueryRow(ctx, `select server_id from channels where id = $1`, channelID).Scan(&serverID)
	return serverID, err
}

func (r *Resolver) channelsForServer(ctx context.Context, serverID string) ([]*model.Channel, error) {
	rows, err := r.DB.Query(ctx, `select id, server_id, name, position, to_char(created_at at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') from channels where server_id = $1 order by position asc`, serverID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	channels := []*model.Channel{}
	for rows.Next() {
		channel := &model.Channel{}
		if err := rows.Scan(&channel.ID, &channel.ServerID, &channel.Name, &channel.Position, &channel.CreatedAt); err != nil {
			return nil, err
		}
		channels = append(channels, channel)
	}
	return channels, rows.Err()
}

func (r *Resolver) membersForServer(ctx context.Context, serverID string) ([]*model.User, error) {
	rows, err := r.DB.Query(ctx, `
		select u.id, u.email, u.username, to_char(u.created_at at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS"Z"')
		from memberships m
		join users u on u.id = m.user_id
		where m.server_id = $1
		order by u.username asc
	`, serverID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	users := []*model.User{}
	for rows.Next() {
		user := &model.User{}
		if err := rows.Scan(&user.ID, &user.Email, &user.Username, &user.CreatedAt); err != nil {
			return nil, err
		}
		user.Presence = model.PresenceStatusOffline
		users = append(users, user)
	}
	return users, rows.Err()
}

func (r *Resolver) userByID(ctx context.Context, userID string) (*model.User, error) {
	var user model.User
	err := r.DB.QueryRow(ctx, `select id, email, username, to_char(created_at at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') from users where id = $1`, userID).
		Scan(&user.ID, &user.Email, &user.Username, &user.CreatedAt)
	user.Presence = model.PresenceStatusOffline
	return &user, err
}

func (r *Resolver) messageByID(ctx context.Context, messageID string) (*model.Message, error) {
	var message model.Message
	message.Author = &model.User{}
	err := r.DB.QueryRow(ctx, `
		select
			m.id,
			m.channel_id,
			m.content,
			to_char(m.created_at at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'),
			u.id,
			u.email,
			u.username,
			to_char(u.created_at at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS"Z"')
		from messages m
		join users u on u.id = m.author_id
		where m.id = $1
	`, messageID).Scan(&message.ID, &message.ChannelID, &message.Content, &message.CreatedAt, &message.Author.ID, &message.Author.Email, &message.Author.Username, &message.Author.CreatedAt)
	message.Author.Presence = model.PresenceStatusOffline
	return &message, err
}
