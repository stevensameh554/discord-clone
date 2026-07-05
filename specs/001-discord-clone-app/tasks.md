# Tasks: Universal Discord Clone Slice

**Input**: Revised design documents in `/specs/001-discord-clone-app/`

## Phase 1: Clean Stack Reset

- [X] T001 Replace README with Expo + Go + GraphQL + Postgres direction
- [X] T002 Replace broad Discord spec with narrow realtime vertical slice
- [X] T003 Replace Flutter/TypeScript/file-DB plan with Expo Router and Go backend plan
- [X] T004 Document deliberate scope cuts and scale ceiling

## Phase 2: Shared Contract

- [X] T005 Create GraphQL SDL in `shared/schema.graphql`
- [X] T006 Create GraphQL codegen config in `shared/codegen.ts`
- [X] T007 Create shared package manifest in `shared/package.json`

## Phase 3: Go Backend Skeleton

- [X] T008 Create Go module in `backend/go.mod`
- [X] T009 Create gqlgen config in `backend/gqlgen.yml`
- [X] T010 Create server entrypoint in `backend/cmd/server/main.go`
- [X] T011 Create Postgres connection and migration hooks
- [X] T012 Create JWT auth helpers
- [X] T013 Create in-memory realtime hub
- [X] T014 Create GraphQL resolver skeleton for queries, mutations, and subscriptions
- [X] T015 Create initial migration and seed data

## Phase 4: Expo Universal App Skeleton

- [X] T016 Create Expo package manifest in `app/package.json`
- [X] T017 Create Expo Router layout and entry screen
- [X] T018 Create urql GraphQL client with HTTP and WS transports
- [X] T019 Create operations for auth, server, messages, and subscriptions
- [X] T020 Create responsive chat shell components

## Phase 5: Infra and Validation

- [X] T021 Create local Postgres compose file
- [X] T022 Create backend Dockerfile
- [X] T023 Document Cloud Run, Cloud SQL, Firebase Hosting, and Expo preview path
- [X] T024 Run `go mod tidy` once network access is available
- [X] T025 Run `npm install` in `app/` once network access is available
- [X] T026 Generate gqlgen and GraphQL client types
- [X] T027 Run backend tests after Go is installed and gqlgen files are generated
- [X] T028 Run Expo app typecheck and component smoke test
- [X] T029 Run Expo web export
