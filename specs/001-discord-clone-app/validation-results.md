# Validation Results

**Updated**: 2026-07-05

## Current Status

The repo has been reset around the revised architecture: Expo Router universal
client, Go/gqlgen GraphQL backend, shared GraphQL SDL, and Postgres infra.

## Passed

- Portable Go `go1.22.12` installed under `.tools/go` for this workspace.
- `go run -mod=mod github.com/99designs/gqlgen generate` in `backend/`: passed.
- `go mod tidy` in `backend/`: passed.
- `go test ./...` in `backend/`: passed.
- `npm.cmd install` in `shared/`: passed.
- `npm.cmd run codegen` in `shared/`: passed and generated
  `app/src/graphql/generated.ts`.
- `npm.cmd install` in `app/`: passed after pinning `react-dom@18.2.0` and
  `react-test-renderer@18.2.0`.
- `npm.cmd run typecheck` in `app/`: passed.
- `npm.cmd test -- --runInBand` in `app/`: passed, 1 component smoke test.
- `npm.cmd run export:web` in `app/`: passed after switching Expo web output to
  single-page export.

## Runtime Verified (2026-07-05)

- Backend + Postgres brought up in Docker; migrations `001` + `002` applied and
  the database self-seeded on startup.
- Fixed three defects found only by running it live: multi-statement seed over
  the extended protocol, missing CORS/WebSocket-origin headers, and an empty
  author on `sendMessage`.
- API smoke suite (20/20) covering create/delete server, create/delete channel,
  public search + join, private invite-code join, and authorization: non-members
  cannot post, non-owners cannot manage channels or delete servers, private
  servers are hidden from search.
- Browser (Expo web) end-to-end: sign up / sign in, account switching, server
  rail, create + delete server, add + delete channel (owner-only controls hidden
  for non-owners), Discover search + join, invite codes, and realtime message +
  presence delivery across two users.

## Not Yet Run

- Hosted Cloud Run/Firebase deployment (needs a GCP account; `gcloud` and a local
  Go toolchain are not installed in this environment).

## Environment Notes

- System Go is still not installed on PATH. This repo uses the portable
  workspace-local toolchain at `.tools/go`, which is ignored by git.

## Notes

- `npm install` reports 32 third-party audit findings in the Expo dependency
  tree.
- `npm install` reports 16 high-severity third-party audit findings in the
  shared codegen dependency tree.
- Review with `npm audit` before release.
