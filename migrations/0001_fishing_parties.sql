create table if not exists fishing_parties (
  id uuid primary key default gen_random_uuid(),
  lake_id text not null,
  lake_name text not null,
  name text not null check (char_length(trim(name)) between 3 and 80),
  description text not null default '',
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  max_swims integer not null default 12 check (max_swims between 1 and 100),
  visibility text not null default 'public' check (visibility in ('public','private')),
  status text not null default 'scheduled' check (status in ('scheduled','live','completed','cancelled')),
  organiser_id text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at > starts_at)
);
create index if not exists fishing_parties_lake_dates_idx on fishing_parties(lake_id, starts_at, ends_at) where status in ('scheduled','live');

create table if not exists fishing_party_members (
  party_id uuid not null references fishing_parties(id) on delete cascade,
  user_id text not null,
  display_name text not null,
  role text not null default 'angler' check (role in ('organiser','angler')),
  peg_label text,
  checked_in_at timestamptz,
  primary key (party_id, user_id),
  unique (party_id, peg_label)
);
create index if not exists fishing_party_members_user_idx on fishing_party_members(user_id);

create table if not exists fishing_party_join_requests (
  id uuid primary key default gen_random_uuid(),
  party_id uuid not null references fishing_parties(id) on delete cascade,
  user_id text not null,
  display_name text not null,
  message text not null default '',
  status text not null default 'pending' check (status in ('pending','accepted','declined','withdrawn')),
  created_at timestamptz not null default now(),
  decided_at timestamptz,
  unique (party_id,user_id)
);
create index if not exists fishing_party_requests_party_idx on fishing_party_join_requests(party_id,status,created_at);

create table if not exists fishing_party_messages (
  id uuid primary key default gen_random_uuid(),
  party_id uuid not null references fishing_parties(id) on delete cascade,
  user_id text not null,
  display_name text not null,
  body text not null check (char_length(trim(body)) between 1 and 1500),
  created_at timestamptz not null default now()
);
create index if not exists fishing_party_messages_feed_idx on fishing_party_messages(party_id,created_at desc);

create table if not exists fishing_party_catches (
  id uuid primary key default gen_random_uuid(),
  party_id uuid not null references fishing_parties(id) on delete cascade,
  user_id text not null,
  display_name text not null,
  species text not null check (char_length(trim(species)) between 2 and 80),
  weight_grams integer check (weight_grams is null or weight_grams between 1 and 100000),
  peg_label text,
  photo_url text,
  notes text not null default '',
  caught_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index if not exists fishing_party_catches_leaderboard_idx on fishing_party_catches(party_id,weight_grams desc nulls last);

create table if not exists fishing_party_notifications (
  id uuid primary key default gen_random_uuid(),
  party_id uuid not null references fishing_parties(id) on delete cascade,
  recipient_id text not null,
  kind text not null check (kind in ('join_request','join_accepted','join_declined','message','catch')),
  payload jsonb not null default '{}'::jsonb,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists fishing_party_notifications_user_idx on fishing_party_notifications(recipient_id,created_at desc);
