CREATE TABLE IF NOT EXISTS rezultati (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nadimak TEXT NOT NULL,
  minute INTEGER NOT NULL,
  kulen INTEGER NOT NULL,
  suveniri INTEGER NOT NULL,
  mama_pozivi INTEGER NOT NULL,
  odlicne_mini_igre INTEGER NOT NULL,
  bodovi INTEGER NOT NULL,
  vrijeme_unosa TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  put TEXT
) STRICT;
CREATE INDEX IF NOT EXISTS poredak ON rezultati (bodovi DESC, minute, id);
