package db

import (
	"context"
	"fmt"
	"os"
	"path/filepath"
	"sort"
	"strings"

	"github.com/jackc/pgx/v5/pgxpool"
)

func Connect(ctx context.Context, databaseURL string) (*pgxpool.Pool, error) {
	return pgxpool.New(ctx, databaseURL)
}

// Migrate runs every *.sql file in the migrations directory in lexical order.
// Each file is idempotent (create/alter ... if not exists), so re-running on an
// already-migrated database is a no-op.
func Migrate(ctx context.Context, pool *pgxpool.Pool) error {
	entries, err := os.ReadDir("migrations")
	if err != nil {
		return err
	}
	names := make([]string, 0, len(entries))
	for _, entry := range entries {
		if !entry.IsDir() && strings.HasSuffix(entry.Name(), ".sql") {
			names = append(names, entry.Name())
		}
	}
	sort.Strings(names)
	for _, name := range names {
		sqlBytes, err := os.ReadFile(filepath.Join("migrations", name))
		if err != nil {
			return err
		}
		if _, err := pool.Exec(ctx, string(sqlBytes)); err != nil {
			return fmt.Errorf("migration %s: %w", name, err)
		}
	}
	return nil
}

func Seed(ctx context.Context, pool *pgxpool.Pool, passwordHash string) error {
	// The seeded users carry a bcrypt hash, so this insert is parameterized and
	// must run as a single statement (pgx uses the extended protocol whenever
	// arguments are present, which rejects multi-command strings).
	if _, err := pool.Exec(ctx, `
insert into users (id, email, username, password_hash)
values
  ('00000000-0000-0000-0000-000000000001', 'owner@example.com', 'Owner', $1),
  ('00000000-0000-0000-0000-000000000002', 'maya@example.com', 'Maya', $1)
on conflict (email) do nothing;
`, passwordHash); err != nil {
		return err
	}

	// The remaining seed rows take no arguments, so they can share one call over
	// the simple query protocol, which does allow multiple statements.
	_, err := pool.Exec(ctx, `
insert into servers (id, name, owner_id, is_public, invite_code)
values ('10000000-0000-0000-0000-000000000001', 'Launch Room', '00000000-0000-0000-0000-000000000001', true, 'LAUNCH')
on conflict (id) do nothing;

insert into memberships (user_id, server_id)
values
  ('00000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001'),
  ('00000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001')
on conflict do nothing;

insert into channels (id, server_id, name, position)
values
  ('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'general', 1),
  ('20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001', 'shipping', 2),
  ('20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000001', 'mobile-demo', 3)
on conflict (id) do nothing;

insert into messages (id, channel_id, author_id, content)
values
  ('30000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Expo web and mobile are connected to the same GraphQL backend.'),
  ('30000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002', 'Open a second client and send a message to test realtime delivery.')
on conflict (id) do nothing;
`)
	return err
}
