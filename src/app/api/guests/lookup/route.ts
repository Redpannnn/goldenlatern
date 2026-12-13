import { NextRequest, NextResponse } from "next/server";
import { getClient, ensureTables } from "@/lib/db";

/**
 * GET /api/guests/lookup?code=xxx → { ok, name: string | null }
 *
 * Resolusi nama tamu di cover undangan:
 *   • code terdaftar  → nama lengkap tamu
 *   • code tidak ada  → null (cover tampilkan literal dari URL, fail gracefully)
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const code = (searchParams.get("code") ?? "").trim().toLowerCase();
    if (!code) {
      return NextResponse.json({ ok: true, name: null });
    }
    const client = getClient();
    await ensureTables(client);
    const result = await client.execute({
      sql: "SELECT name FROM Guest WHERE code = ?",
      args: [code],
    });
    const name = result.rows.length > 0 ? String(result.rows[0].name) : null;
    return NextResponse.json({ ok: true, name });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json(
      { ok: false, error: msg, name: null },
      { status: 500 }
    );
  }
}
