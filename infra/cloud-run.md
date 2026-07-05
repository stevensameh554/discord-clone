# GCP Deployment Notes

## Backend

Build and deploy the backend container to Cloud Run:

```powershell
gcloud builds submit --tag gcr.io/PROJECT_ID/discord-clone-backend -f infra/Dockerfile.backend .
gcloud run deploy discord-clone-backend `
  --image gcr.io/PROJECT_ID/discord-clone-backend `
  --region us-central1 `
  --allow-unauthenticated `
  --set-env-vars JWT_SECRET=REPLACE_ME `
  --set-env-vars DATABASE_URL=postgres://USER:PASSWORD@HOST:5432/DB?sslmode=require
```

For the first review slice, keep Cloud Run at one instance so the in-memory
subscription hub stays correct:

```powershell
gcloud run services update discord-clone-backend `
  --region us-central1 `
  --min-instances 1 `
  --max-instances 1
```

## Database

Default to Cloud SQL Postgres. If weekend setup friction is high, Neon is an
acceptable managed Postgres fallback. The schema and app do not depend on
provider-specific features.

## Web

```powershell
cd app
npm install
npx expo export --platform web
firebase deploy --only hosting
```

Set these environment variables before exporting:

```powershell
$env:EXPO_PUBLIC_GRAPHQL_HTTP_URL="https://BACKEND_URL/graphql"
$env:EXPO_PUBLIC_GRAPHQL_WS_URL="wss://BACKEND_URL/graphql"
```

## Mobile

Use Expo Go or EAS preview. Add the generated QR/link to the README after the
backend URL is live.
