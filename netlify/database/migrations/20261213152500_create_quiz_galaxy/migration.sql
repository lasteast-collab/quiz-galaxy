-- Galaxy Quiz shared storage.
-- Teacher content (subjects, topics, questions, sets, games) as JSON documents keyed by id.
CREATE TABLE items (
  id         TEXT PRIMARY KEY,
  kind       TEXT NOT NULL CHECK (kind IN ('subject','topic','question','set','game')),
  data       JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX items_kind_idx ON items (kind);

-- The two student profiles. Passcodes are stored only as salted scrypt hashes.
CREATE TABLE students (
  id         TEXT PRIMARY KEY,
  data       JSONB NOT NULL,
  pin_hash   TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Every exercise, test and game result (append-only).
CREATE TABLE activity (
  id         TEXT PRIMARY KEY,
  student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  data       JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX activity_student_idx ON activity (student_id, created_at);

-- Settings, the teacher passcode hash and the one-time seeding marker.
CREATE TABLE meta (
  key   TEXT PRIMARY KEY,
  value JSONB NOT NULL
);
