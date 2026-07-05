<div align="center">

# Nexus

**A real-time Discord-style chat app built with one Expo codebase and a Go + GraphQL + PostgreSQL backend.**

![Go](https://img.shields.io/badge/Go-1.22-00ADD8?logo=go&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![Expo](https://img.shields.io/badge/Expo-51-000020?logo=expo&logoColor=white)
![GraphQL](https://img.shields.io/badge/GraphQL-Subscriptions-E10098?logo=graphql&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)

</div>

## Overview

Nexus is a focused full-stack chat product that mirrors the core workflow of a
Discord workspace: users can authenticate, create servers, add channels,
discover public communities, join by invite code, send messages in real time,
and see live member presence.

The client is a universal Expo Router app that targets web, iOS, and Android
from the same React Native codebase. The backend is a Go GraphQL API using
gqlgen, PostgreSQL, JWT authentication, and WebSocket subscriptions for live
messages and presence.

## Screenshots

| Workspace | Authentication |
|---|---|
| ![Nexus workspace with server rail, channels, messages, and members](docs/screenshots/Screenshot_24.png) | ![Nexus sign in screen](docs/screenshots/Screenshot_3.png) |

| Create Account | Create Server |
|---|---|
| ![Nexus create account screen](docs/screenshots/Screenshot_4.png) | ![Nexus create server modal](docs/screenshots/Screenshot_1.png) |

| Discover Servers |
|---|
| ![Nexus discover servers modal](docs/screenshots/Screenshot_2.png) |

## What It Demonstrates

- Universal app delivery with one Expo codebase for web, iOS, and Android.
- Real-time GraphQL subscriptions over WebSocket for messages and presence.
- A typed API contract shared between Go resolvers and TypeScript operations.
- JWT-based authentication with protected GraphQL operations.
- Server ownership rules for server and channel management.
- Public server discovery and private invite-code joining.
- PostgreSQL schema migrations and deterministic local seed data.
- A production-oriented deployment path for Cloud Run, Cloud SQL, and hosted web export.

## Features

- Sign up, sign in, and persist authenticated sessions.
- Create public or private servers with initial channels.
- Add and delete channels as the server owner.
- Search and join public servers.
- Join private servers with an invite code.
- Send real-time channel messages.
- Show online/offline presence from active subscription connections.
- Use responsive layouts across desktop web and smaller mobile screens.

## Tech Stack

| Layer | Technology |
|---|---|
| Client | Expo Router, React Native, React Native Web, TypeScript |
| Data Fetching | urql, GraphQL over HTTP, `graphql-ws` subscriptions |
| API | Go 1.22, gqlgen, Gorilla WebSocket |
| Auth | JWT, bcrypt password hashing |
| Database | PostgreSQL 16, pgx, SQL migrations |
| Shared Contract | GraphQL SDL, generated TypeScript operation types |
| Infra | Docker, Docker Compose, Cloud Run notes |

## Architecture

```mermaid
flowchart LR
  subgraph Client["Universal Expo client"]
    Web["Web app"]
    Mobile["iOS / Android"]
  end

  Web -->|"GraphQL HTTP + WebSocket"| API
  Mobile -->|"GraphQL HTTP + WebSocket"| API

  subgraph API["Go GraphQL API"]
    Resolvers["gqlgen resolvers"]
    Auth["JWT middleware"]
    Hub["In-memory realtime hub"]
  end

  API --> DB[("PostgreSQL")]
  Resolvers --> Hub
  Auth --> Resolvers
  Hub -. "messageAdded" .-> Web
  Hub -. "presenceChanged" .-> Web
  Hub -. "messageAdded" .-> Mobile
  Hub -. "presenceChanged" .-> Mobile
```

```text
discord-clone/
  app/        Universal Expo Router client
  backend/    Go GraphQL API, auth, migrations, realtime hub
  shared/     GraphQL schema and generated TypeScript types
  infra/      Docker, local Postgres, deployment notes
  docs/       Project screenshots and supporting documentation
```

The realtime hub is intentionally in memory, which is a clean fit for a single
backend instance. For horizontal scaling, the hub can be replaced with Redis or
PostgreSQL `LISTEN/NOTIFY` while keeping the GraphQL API shape intact.

## Run Locally

### Prerequisites

- Docker Desktop
- Node.js 20 or newer
- npm
- Go 1.22, unless you run the backend only through Docker

### 1. Start PostgreSQL

```powershell
docker compose -f infra/docker-compose.yml up -d postgres
```

### 2. Start the Go GraphQL API

```powershell
cd backend
go run ./cmd/server
```

The backend runs database migrations and seeds demo data on startup.

- GraphQL endpoint: `http://127.0.0.1:8080/graphql`
- GraphQL playground: `http://127.0.0.1:8080/`

### 3. Start the Expo App

Open a second terminal:

```powershell
cd app
npm install
npm run web
```

Expo will print the local web URL, usually `http://localhost:8081`.

### Demo Accounts

| Email | Password |
|---|---|
| `owner@example.com` | `password123` |
| `maya@example.com` | `password123` |

Sign in with both accounts in separate browser tabs to test live messages and
presence updates.

## Environment Variables

### Backend

| Variable | Default | Purpose |
|---|---|---|
| `DATABASE_URL` | `postgres://discord:discord@127.0.0.1:5432/discord?sslmode=disable` | PostgreSQL connection string |
| `JWT_SECRET` | `local-dev-secret-change-me` | JWT signing secret |
| `ADDR` | `:8080` | Backend bind address |

### Client

For hosted builds, set the GraphQL API URLs before exporting the web app:

```powershell
$env:EXPO_PUBLIC_GRAPHQL_HTTP_URL="https://YOUR_BACKEND_URL/graphql"
$env:EXPO_PUBLIC_GRAPHQL_WS_URL="wss://YOUR_BACKEND_URL/graphql"
npm run export:web
```

## Testing

```powershell
cd backend
go test ./...
```

```powershell
cd app
npm run typecheck
npm test
```

## Deployment Notes

The repository includes deployment notes in [`infra/cloud-run.md`](infra/cloud-run.md)
for a Cloud Run backend, managed PostgreSQL database, and exported Expo web
client.

For the current realtime implementation, run the backend as a single instance so
all WebSocket subscriptions share the same in-memory hub.

## Roadmap

- Deploy a public hosted demo.
- Add unread indicators and typing status.
- Add profile editing.
- Add file/image message attachments.
- Replace the in-memory realtime hub with Redis or PostgreSQL pub/sub for multi-instance scale.

## Author

**Steven Sameh**

- GitHub: [@stevensameh554](https://github.com/stevensameh554)
- Email: stevensameh554@gmail.com

<div align="center">
<sub>Built with Go, TypeScript, React, Expo, GraphQL, and PostgreSQL.</sub>
</div>
