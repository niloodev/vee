CREATE TABLE integrations (
  service TEXT PRIMARY KEY,
  accountId TEXT NOT NULL DEFAULT '',
  accountName TEXT NOT NULL DEFAULT '',
  access TEXT NOT NULL DEFAULT '',
  autoSync INTEGER NOT NULL DEFAULT 1,
  imported INTEGER NOT NULL DEFAULT 0,
  lastSyncAt TEXT,
  needsReconnect INTEGER NOT NULL DEFAULT 0,
  staleNotified INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE integration_links (
  service TEXT NOT NULL,
  externalId TEXT NOT NULL,
  itemUid TEXT,
  seen TEXT NOT NULL DEFAULT '',
  written TEXT NOT NULL DEFAULT '',
  PRIMARY KEY (service, externalId)
);
