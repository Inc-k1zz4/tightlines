CREATE TABLE IF NOT EXISTS fishing_parties (
  id TEXT PRIMARY KEY,
  organiser_id TEXT NOT NULL,
  organiser_name TEXT NOT NULL,
  water_id TEXT NOT NULL,
  water_name TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ,
  max_anglers INTEGER NOT NULL DEFAULT 6 CHECK (max_anglers BETWEEN 2 AND 30),
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'cancelled', 'completed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS fishing_parties_starts_at_idx ON fishing_parties (starts_at);
CREATE TABLE IF NOT EXISTS fishing_party_members (
  party_id TEXT NOT NULL REFERENCES fishing_parties(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL,
  display_name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'joined' CHECK (status IN ('joined', 'checked_in', 'left')),
  joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  checked_in_at TIMESTAMPTZ,
  PRIMARY KEY (party_id, user_id)
);
CREATE INDEX IF NOT EXISTS fishing_party_members_user_idx ON fishing_party_members (user_id);
CREATE TABLE IF NOT EXISTS fishing_party_messages (
  id TEXT PRIMARY KEY,
  party_id TEXT NOT NULL REFERENCES fishing_parties(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL,
  display_name TEXT NOT NULL,
  message TEXT NOT NULL CHECK (char_length(message) BETWEEN 1 AND 1000),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS fishing_party_messages_party_idx ON fishing_party_messages (party_id, created_at);
