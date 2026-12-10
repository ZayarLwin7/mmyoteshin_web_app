-- -----------------------------------------------------------------------------
-- Search indexes: trigram GIN for leading-wildcard title search
-- -----------------------------------------------------------------------------
-- `/search` filters with `ILIKE '%term%'` on title/original_title. A leading
-- wildcard cannot use a btree, so every search seq-scans `movies`. At the
-- current catalogue size that scan is sub-millisecond, but it grows linearly
-- with the catalogue while search stays the one always-live, per-request
-- query. pg_trgm GIN indexes make `%term%` index-assisted as the catalogue
-- grows. Additive and backward-compatible: both statements are idempotent
-- and the app behaves identically if they are absent.

CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE INDEX IF NOT EXISTS movies_title_trgm_idx
  ON movies USING gin (title gin_trgm_ops);

CREATE INDEX IF NOT EXISTS movies_original_title_trgm_idx
  ON movies USING gin (original_title gin_trgm_ops);
