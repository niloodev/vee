CREATE TABLE progress_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  uid TEXT NOT NULL UNIQUE,
  itemUid TEXT NOT NULL,
  minutes INTEGER NOT NULL,
  loggedAt TEXT NOT NULL
);
CREATE INDEX progress_log_loggedAt ON progress_log (loggedAt);
