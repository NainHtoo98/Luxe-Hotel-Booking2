CREATE TABLE IF NOT EXISTS auth_users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  phone TEXT,
  role TEXT NOT NULL CHECK(role IN ('customer','admin','staff')),
  created_at TEXT NOT NULL,
  password_salt TEXT,
  password_hash TEXT,
  password_iterations INTEGER
);

CREATE TABLE IF NOT EXISTS auth_config (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

INSERT OR IGNORE INTO auth_config(key,value) VALUES ('token_secret',lower(hex(randomblob(32))));
INSERT OR IGNORE INTO auth_users (id,email,full_name,phone,role,created_at) VALUES
  ('user-admin','admin@luxehotel.com','Arthur Pendelton (Admin)','+1 (555) 000-LUXE','admin','2026-12-07T08:06:04.902Z'),
  ('user-demo-1','eleanor.vance@example.com','Eleanor Vance','+1 (555) 234-5678','customer','2026-12-07T08:06:04.902Z'),
  ('user-1796631358121','nainghtooa088@gmail.com','nainghtooa088',NULL,'customer','2026-12-07T08:15:58.121Z');
