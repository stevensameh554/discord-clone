# Data Model: Universal Discord Clone Slice

## users

- `id`: UUID primary key
- `email`: unique email, lowercased
- `username`: display handle
- `password_hash`: bcrypt hash
- `created_at`: timestamp

## servers

- `id`: UUID primary key
- `name`: server name
- `owner_id`: foreign key to `users.id`
- `created_at`: timestamp

## channels

- `id`: UUID primary key
- `server_id`: foreign key to `servers.id`
- `name`: channel name
- `position`: integer ordering
- `created_at`: timestamp

## memberships

- `user_id`: foreign key to `users.id`
- `server_id`: foreign key to `servers.id`
- `joined_at`: timestamp

Composite primary key: `(user_id, server_id)`.

## messages

- `id`: UUID primary key
- `channel_id`: foreign key to `channels.id`
- `author_id`: foreign key to `users.id`
- `content`: non-empty text
- `created_at`: timestamp

Messages are ordered by `created_at, id`. Cursor pagination uses an encoded
cursor containing both values.

## Presence

Presence is not persisted. The Go process tracks active subscription
connections by user and server, then broadcasts `presenceChanged` events.
