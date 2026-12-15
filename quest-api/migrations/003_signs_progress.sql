BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE users ADD COLUMN IF NOT EXISTS signs_progress jsonb NOT NULL DEFAULT '{}'::jsonb;
COMMIT;
