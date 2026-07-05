# Backend

Go GraphQL backend for the Discord clone slice.

Generated gqlgen files are intentionally not hand-written. After dependency
installation, run:

```powershell
go run github.com/99designs/gqlgen generate
go test ./...
```

Local run:

```powershell
docker compose -f ..\infra\docker-compose.yml up -d postgres
go run ./cmd/server
```

Default GraphQL endpoint: `http://127.0.0.1:8080/graphql`.
