# Contract: Realtime Subscriptions

Realtime behavior is delivered through GraphQL subscriptions over WebSocket
using the `graphql-ws` protocol.

## `messageAdded(channelId)`

Emits a full `Message` object after `sendMessage` writes to Postgres.

Payload:

```graphql
{
  id
  channelId
  content
  createdAt
  author {
    id
    username
    presence
  }
}
```

Client behavior:

- Append the message if its id is not already visible.
- Keep message order by `createdAt`.
- Do not require refresh to show messages from other active clients.

## `presenceChanged(serverId)`

Emits a `PresenceEvent` when a user connects or disconnects from the app's
subscription layer.

Payload:

```graphql
{
  serverId
  status
  user {
    id
    username
  }
}
```

Server behavior:

- Track active connections in memory.
- Mark a user online while at least one connection is active.
- Mark a user offline when their final connection closes.

## Scale Ceiling

The initial hub is single-process by design. Hosted review should run with one
Cloud Run instance. Horizontal scaling requires Redis or Postgres
`LISTEN/NOTIFY` for shared fanout.
