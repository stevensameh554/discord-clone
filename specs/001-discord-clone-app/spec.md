# Feature Specification: Universal Discord Clone Slice

**Feature Branch**: `001-discord-clone-app`

**Created**: 2026-07-05

**Status**: Revised

**Input**: Build a Discord-style realtime chat demo that proves "ship across web
and mobile from the same codebase" using Expo Router, Go, GraphQL, and Postgres.

## User Scenarios & Testing

### User Story 1 - Sign In and Open the Seeded Server (Priority: P1)

A reviewer can sign in with a seeded account or create a new account, land in
the universal Expo app, and see a seeded server with multiple channels.

**Why this priority**: This proves the same React Native codebase runs on web
and mobile while keeping setup friction low.

**Independent Test**: Start the backend and Expo app, sign in as a seeded user,
and confirm the server/channel shell renders on desktop web and a narrow mobile
viewport.

**Acceptance Scenarios**:

1. **Given** a signed-out reviewer, **When** they sign in with seeded
   credentials, **Then** they enter the app without manual data setup.
2. **Given** a signed-in user, **When** the app loads, **Then** they see the
   seeded server, channels, and online users.
3. **Given** the app runs on web and Expo Go, **When** the same credentials are
   used, **Then** both clients connect to the same backend data.

### User Story 2 - Read and Send Channel Messages (Priority: P1)

A signed-in user can open a channel, read recent messages, page older messages,
and send a new message.

**Why this priority**: Message history and send flow are the core chat product.

**Independent Test**: Open a seeded channel, send a message, refresh, and verify
the message persists in Postgres and remains correctly ordered.

**Acceptance Scenarios**:

1. **Given** a channel has messages, **When** a user opens it, **Then** recent
   messages load in chronological context.
2. **Given** a user writes a non-empty message, **When** they send it, **Then**
   the mutation stores it and the message appears in the channel.
3. **Given** a channel has many messages, **When** the user requests older
   messages, **Then** cursor pagination returns the next page.

### User Story 3 - Realtime Cross-Client Delivery (Priority: P1)

Two active clients can watch the same channel and receive new messages through
GraphQL subscriptions over WebSocket.

**Why this priority**: This is the demo money-shot and the clearest proof of
the chosen stack.

**Independent Test**: Sign in as two seeded users in two tabs, or web plus
Expo Go, send from one client, and observe the other receive `messageAdded`
without refresh.

**Acceptance Scenarios**:

1. **Given** two clients subscribe to the same channel, **When** one sends a
   message, **Then** the other receives it within 2 seconds.
2. **Given** a client reconnects, **When** it resubscribes, **Then** new channel
   events continue without duplicate visible messages from history.
3. **Given** an invalid or expired token, **When** a subscription starts,
   **Then** the connection is rejected with an auth-safe error.

### User Story 4 - Presence Dots (Priority: P2)

Signed-in users can see simple online/offline presence for members in the
server, driven by active WebSocket connections.

**Why this priority**: Presence makes the realtime layer visible without adding
heavy social features.

**Independent Test**: Connect and disconnect a second client and confirm the
member list updates presence state.

**Acceptance Scenarios**:

1. **Given** a user opens the app, **When** the subscription connection is
   active, **Then** other clients see that user as online.
2. **Given** a user closes the client, **When** the connection ends, **Then**
   other clients see that user as offline.

## Functional Requirements

- **FR-001**: System MUST support sign up and sign in using email, password,
  username, and JWT authentication.
- **FR-002**: System MUST seed at least two reviewer accounts, one server, and
  multiple text channels.
- **FR-003**: System MUST expose GraphQL queries for `me`, `server(id)`,
  `channel(id)`, and `messages(channelId, after, limit)`.
- **FR-004**: System MUST expose GraphQL mutations for `signUp`, `signIn`, and
  `sendMessage(channelId, content)`.
- **FR-005**: System MUST expose GraphQL subscriptions for
  `messageAdded(channelId)` and `presenceChanged(serverId)`.
- **FR-006**: System MUST persist users, servers, channels, memberships, and
  messages in Postgres.
- **FR-007**: System MUST keep presence in memory and broadcast connection
  changes to subscribed users.
- **FR-008**: System MUST render one Expo Router app across web, iOS, and
  Android from the same source tree.
- **FR-009**: System MUST use the same GraphQL HTTP and WebSocket transport
  from web and mobile clients.
- **FR-010**: System MUST provide clear loading, empty, auth error, and send
  failure states for the primary chat journey.
- **FR-011**: System MUST document explicitly cut features in the README.
- **FR-012**: System MUST include light tests for auth, message persistence,
  subscription delivery, and the app message list.

## Explicitly Out of Scope

Friends, direct messages, roles and permissions matrix, invites, moderation,
notification center, file uploads, password reset, email verification, voice,
bots, and horizontal realtime fanout are deferred.

## Key Entities

- **User**: Account identity with email, username, password hash, and creation
  timestamp.
- **Server**: Seeded community space with owner and name.
- **Channel**: Text room within a server, ordered by position.
- **Membership**: Join record connecting a user to a server.
- **Message**: Channel message with author, content, and timestamp.
- **Presence**: In-memory connection state keyed by user and server.

## Success Criteria

- **SC-001**: A reviewer can sign in and send a first message in under 2
  minutes from a fresh local setup.
- **SC-002**: A message sent in one active client appears in another active
  subscribed client within 2 seconds for normal local and hosted review.
- **SC-003**: The same Expo app runs on web and in Expo Go without a separate
  React web app.
- **SC-004**: The backend stores messages in Postgres and serves them back after
  refresh.
- **SC-005**: Presence changes appear when a second client connects or
  disconnects.
- **SC-006**: README clearly states the deliberate scope cuts and the scale
  ceiling of the in-memory subscription hub.

## Assumptions

- The first hosted demo can run as a single Cloud Run instance.
- Cloud SQL Postgres is the default production database; Neon is an acceptable
  fallback if Cloud SQL setup blocks weekend delivery.
- Expo Go or EAS preview is sufficient to prove mobile delivery for review.
