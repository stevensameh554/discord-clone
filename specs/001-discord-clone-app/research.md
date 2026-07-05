# Phase 0 Research: Universal Discord Clone Slice

## Decision: Use Expo Router as the only client

**Rationale**: The company's strongest signal is "ship across web and mobile
from the same codebase." Expo Router gives one React Native codebase that runs
on web through `react-native-web` and on iOS/Android through Expo.

**Rejected alternatives**:
- Separate React web plus native mobile app: more work and weaker story.
- Flutter: off-stack for this company.

## Decision: Use Go, gqlgen, and Postgres for the backend

**Rationale**: Go matches the target backend stack, gqlgen gives typed GraphQL
resolvers and subscriptions, and Postgres is the right durable store for the
minimal relational model.

**Rejected alternatives**:
- Hand-rolled HTTP plus JSON file DB: fast, but off-stack and not production
  credible.
- Microservices: unnecessary for the vertical slice.

## Decision: Use GraphQL subscriptions over WebSocket

**Rationale**: Queries, mutations, and realtime events share one contract. The
Expo app can use the same urql/graphql-ws transport on web and mobile.

**Rejected alternatives**:
- Polling: fails the realtime demo.
- Separate REST plus custom WebSocket protocol: more surface area without more
  reviewer value.

## Decision: Keep presence in memory

**Rationale**: Presence represents connected clients, not durable business
state. Keeping it in memory avoids schema and cleanup complexity.

**Scale ceiling**: Single Cloud Run instance only. Multi-instance scale would
replace in-memory fanout with Redis or Postgres `LISTEN/NOTIFY`.

## Decision: Ruthlessly cut non-core Discord features

**Rationale**: Friends, DMs, roles, invites, moderation, notifications, files,
and voice dilute the demo. The strongest hiring signal is a polished realtime
web/mobile slice, not a wide unfinished clone.
