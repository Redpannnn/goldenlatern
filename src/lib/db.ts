/**
 * ─────────────────────────────────────────────────────────────────
 *  DATABASE LAYER — pola dari github.com/Redpannnn/ariflathifa
 * ─────────────────────────────────────────────────────────────────
 *
 *  Pakai @libsql/client langsung supaya jalan mulus di
 *  **Turso + Cloudflare Pages/Workers** tanpa migrasi manual.
 *
 *  STRATEGI (urutan prioritas):
 *   1. DATABASE_URL = libsql://... / https://... → remote Turso (+ DATABASE_AUTH_TOKEN)
 *   2. DATABASE_URL = file:...                   → SQLite file lokal
 *   3. Kosong/invalid                            → fallback file:./db/wedding.db
 *
 *  Tabel dibuat otomatis (CREATE TABLE IF NOT EXISTS) tiap kali
 *  ensureTables dipanggil di awal route handler — self-healing,
 *  nggak perlu jalankan migrasi manual, langsung aman dideploy.
 */
import { createClient, type Client } from "@libsql/client";
import fs from "fs";
import path from "path";

function resolveDbUrl(): { url: string; authToken?: string } {
  const raw = (process.env.DATABASE_URL ?? "").trim();
  const valid =
    raw &&
    raw !== "undefined" &&
    raw !== "null" &&
    (raw.startsWith("libsql:") ||
      raw.startsWith("http:") ||
      raw.startsWith("https:") ||
      raw.startsWith("file:"));

  if (valid) {
    // Remote Turso / libsql server
    if (
      raw.startsWith("libsql:") ||
      raw.startsWith("http:") ||
      raw.startsWith("https:")
    ) {
      return { url: raw, authToken: process.env.DATABASE_AUTH_TOKEN };
    }
    // file: — kalau relative, arahkan ke folder db/
    const filePath = raw.slice("file:".length);
    if (filePath && !path.isAbsolute(filePath)) {
      const dir = path.resolve(process.cwd(), "db");
      try {
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      } catch {
        // ignore
      }
      return { url: `file:${path.join(dir, filePath)}` };
    }
    return { url: raw };
  }

  // Fallback: SQLite file lokal di folder db/
  const dir = path.resolve(process.cwd(), "db");
  try {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  } catch {
    // ignore
  }
  return { url: `file:${path.join(dir, "wedding.db")}` };
}

const globalForLibsql = globalThis as unknown as {
  __weddingLibsqlClient: Client | undefined;
};

/** Singleton @libsql/client — aman untuk Turso & file lokal. */
export function getClient(): Client {
  if (globalForLibsql.__weddingLibsqlClient) {
    return globalForLibsql.__weddingLibsqlClient;
  }
  const { url, authToken } = resolveDbUrl();
  const isRemote = !url.startsWith("file:");
  console.log(
    `[db] Using ${isRemote ? "Turso/libsql (remote)" : "SQLite (local file)"}:`,
    url.replace(/:\/\/[^@]*/, "://***")
  );
  const client = createClient({ url, authToken });
  globalForLibsql.__weddingLibsqlClient = client;
  return client;
}

/** Cuid-like id generator. */
export function genId(): string {
  return (
    "c" + Date.now().toString(36) + Math.random().toString(36).slice(2, 10)
  );
}

/**
 * Pastikan tabel Guest & Rsvp sudah ada (idempotent, self-healing).
 * Dipanggil di awal tiap route handler.
 */
export async function ensureTables(client: Client): Promise<void> {
  await client.execute(`
    CREATE TABLE IF NOT EXISTS "Rsvp" (
      "id"         TEXT NOT NULL PRIMARY KEY,
      "name"       TEXT NOT NULL,
      "attendance" TEXT NOT NULL,
      "count"      INTEGER NOT NULL DEFAULT 1,
      "message"    TEXT,
      "createdAt"  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);
  await client.execute(`
    CREATE TABLE IF NOT EXISTS "Guest" (
      "id"        TEXT NOT NULL PRIMARY KEY,
      "code"      TEXT NOT NULL,
      "name"      TEXT NOT NULL,
      "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);
  await client.execute(
    `CREATE UNIQUE INDEX IF NOT EXISTS "Guest_code_key" ON "Guest"("code")`
  );
}

/** Bikin kode unik dari nama tamu (slug sederhana). */
export function slugifyName(name: string): string {
  return (
    name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "") || "tamu"
  );
}

/** Pastikan kode tamu unik — kalau tabrakan, tambahkan angka di belakang. */
export async function uniqueCode(
  client: Client,
  base: string,
  takenCodes: Set<string> = new Set(),
  excludeId?: string
): Promise<string> {
  let attempt = 1;
  let final = base;
  for (;;) {
    if (!takenCodes.has(final)) {
      const existing = await client.execute({
        sql: excludeId
          ? "SELECT 1 FROM Guest WHERE code = ? AND id != ?"
          : "SELECT 1 FROM Guest WHERE code = ?",
        args: excludeId ? [final, excludeId] : [final],
      });
      if (existing.rows.length === 0) break;
    }
    attempt++;
    final = `${base}-${attempt}`;
  }
  takenCodes.add(final);
  return final;
}
