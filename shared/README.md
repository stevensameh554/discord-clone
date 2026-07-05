# Shared GraphQL Contract

`schema.graphql` is the source of truth for backend gqlgen and client TypeScript
generation.

```powershell
npm install
npm run codegen
```

The generated client types land in `app/src/graphql/generated.ts`.
