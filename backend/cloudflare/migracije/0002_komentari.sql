CREATE TABLE IF NOT EXISTS komentari (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nadimak TEXT NOT NULL,
  komentar TEXT NOT NULL,
  vrijeme_unosa TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
) STRICT;
