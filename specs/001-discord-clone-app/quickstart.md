# Quickstart Validation Guide

## Prerequisites

- Docker Desktop
- Go
- Node.js LTS
- Expo CLI through `npx expo`

## Local Run

```powershell
docker compose -f infra/docker-compose.yml up -d postgres
cd backend
go run ./cmd/server

cd ..\app
npm install
npm run web
```

## Scenario 1: Seeded Sign In

1. Open the Expo web app.
2. Sign in as `owner@example.com` / `password123`.
3. Confirm the seeded server and channel list render.

Expected: the reviewer reaches the chat shell without setup.

## Scenario 2: Realtime Message

1. Open two browser tabs.
2. Sign in as `owner@example.com` and `maya@example.com`.
3. Open the same channel.
4. Send a message from one tab.

Expected: the second tab receives `messageAdded` without refresh.

## Scenario 3: Presence

1. Keep one signed-in client open.
2. Open and close a second client.

Expected: online/offline dots update through `presenceChanged`.

## Scenario 4: Mobile Proof

1. Start Expo.
2. Open the project in Expo Go or an EAS preview.
3. Sign in and send a message.

Expected: the same source app talks to the same GraphQL backend on mobile.

## Scenario 5: Hosted Review

1. Deploy backend to Cloud Run.
2. Deploy Expo web export to Firebase Hosting.
3. Add the live URL and Expo QR/EAS preview link to the README.

Expected: a reviewer can validate the same realtime slice without local setup.
