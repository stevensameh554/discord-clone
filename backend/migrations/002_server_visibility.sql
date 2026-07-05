alter table servers add column if not exists is_public boolean not null default true;
alter table servers add column if not exists invite_code text;

-- Backfill invite codes for any server created before this column existed.
update servers
set invite_code = upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))
where invite_code is null;

alter table servers alter column invite_code set not null;

create unique index if not exists servers_invite_code_key on servers (invite_code);

create index if not exists servers_public_name_idx
  on servers (lower(name))
  where is_public;
