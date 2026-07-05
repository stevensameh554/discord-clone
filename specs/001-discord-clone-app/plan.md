# Implementation Plan: Universal Discord Clone Slice

**Branch**: `001-discord-clone-app` | **Date**: 2026-07-05 |
**Spec**: [spec.md](./spec.md)

## Summary

Replace the off-stack Flutter and TypeScript/file-database direction with a
single Expo Router universal app and a Go GraphQL backend backed by Postgres.
The MVP is a small but complete realtime channel chat: auth, seeded server,
channels, message history, send message, `messageAdded` subscription, and
presence.

## Technical Context

**Client**: Expo Router, React Native, React Native Web, TypeScript, urql,
`graphql-ws`.

**Backend**: Go, gqlgen, pgx/Postgres, JWT auth, gqlgen WebSocket transport.

**Shared Contract**: GraphQL SDL in `shared/schema.graphql`; generated
TypeScript types and urql operations consumed by the app.

**Storage**: Postgres tables for users, servers, channels, memberships, and
messages. Presence is in-memory only.

**Testing**: Go resolver/service tests, one Postgres integration test,
subscription smoke test, and focused Expo component/hook tests.

**Deployment**: Cloud Run for backend, Cloud SQL Postgres, Firebase Hosting for
Expo web export, Expo Go or EAS preview for mobile.

## Project Structure

```text
backend/
|-- cmd/server/
|-- graph/
|-- internal/
|   |-- auth/
|   |-- db/
|   |-- graphctx/
|   `-- realtime/
`-- migrations/

app/
|-- app/
|-- src/
|   |-- components/
|   |-- graphql/
|   `-- state/
`-- package.json

shared/
|-- schema.graphql
|-- codegen.ts
`-- package.json

infra/
|-- docker-compose.yml
|-- Dockerfile.backend
`-- cloud-run.md
```

## Complexity Tracking

The in-memory subscription hub is an intentional single-instance simplification.
It keeps the demo honest and fast to ship. Horizontal scale would move fanout to
Redis or Postgres `LISTEN/NOTIFY` behind the same GraphQL subscription API.

## Validation Gates

1. `go test ./...` passes in `backend/`.
2. Subscription smoke test proves two clients receive `messageAdded`.
3. `npm run typecheck` and `npm test` pass in `app/`.
4. Expo web export runs and can be hosted statically.
5. README includes live backend URL, web URL, and Expo QR when deployed.
