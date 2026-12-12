ALTER TABLE items ADD COLUMN uid TEXT NOT NULL DEFAULT '';
UPDATE items SET uid = lower(hex(randomblob(16)));
CREATE UNIQUE INDEX items_uid ON items (uid);
