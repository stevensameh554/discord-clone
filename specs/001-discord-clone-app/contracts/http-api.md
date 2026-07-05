# Contract: GraphQL API

The application exposes a single GraphQL endpoint at `/graphql` over HTTP for
queries and mutations. The same path accepts WebSocket connections for
subscriptions.

## Authentication

Mutations:

```graphql
signUp(email: String!, username: String!, password: String!): AuthPayload!
signIn(email: String!, password: String!): AuthPayload!
```

`AuthPayload` returns a JWT and the signed-in `User`.

Authenticated HTTP requests send:

```text
Authorization: Bearer <token>
```

Authenticated WebSocket connections pass the same header value in
`connectionParams.Authorization`.

## Queries

```graphql
me: User
server(id: ID!): Server!
channel(id: ID!): Channel!
messages(channelId: ID!, after: String, limit: Int = 30): MessageConnection!
```

Rules:

- `me` returns null when no valid token is present.
- `server` returns the seeded server and its channels/members.
- `messages` returns channel messages ordered by `createdAt, id`.
- `limit` is capped server-side.
- `after` is a cursor reserved for pagination.

## Mutations

```graphql
sendMessage(channelId: ID!, content: String!): Message!
```

Rules:

- User must be signed in.
- Content is trimmed and cannot be empty.
- The message is persisted before `messageAdded` is published.
- Typed GraphQL errors are enough for auth and validation failures.

## Subscriptions

```graphql
messageAdded(channelId: ID!): Message!
presenceChanged(serverId: ID!): PresenceEvent!
```

Rules:

- `messageAdded` emits after Postgres commit.
- `presenceChanged` reflects in-memory subscription connection state.
- Web and mobile use the same `graphql-ws` transport.
