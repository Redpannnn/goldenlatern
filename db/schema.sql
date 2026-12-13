-- ─────────────────────────────────────────────────────────────
--  Skema database (Turso / libSQL = SQLite-compatible)
--
--  TIDAK PERLU dijalankan manual: tabel dibuat OTOMATIS oleh
--  ensureTables() di src/lib/db.ts saat request pertama masuk
--  (self-healing migration). File ini hanya referensi struktur.
-- ─────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS "Guest" (
  "id"        TEXT NOT NULL PRIMARY KEY,
  "code"      TEXT NOT NULL,
  "name"      TEXT NOT NULL,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX IF NOT EXISTS "Guest_code_key" ON "Guest"("code");

CREATE TABLE IF NOT EXISTS "Rsvp" (
  "id"         TEXT NOT NULL PRIMARY KEY,
  "name"       TEXT NOT NULL,
  "attendance" TEXT NOT NULL,            -- "hadir" | "tidak" | "ragu"
  "count"      INTEGER NOT NULL DEFAULT 1,
  "message"    TEXT,
  "createdAt"  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
