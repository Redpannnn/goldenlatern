import { NextRequest, NextResponse } from "next/server";
import {
  getClient,
  genId,
  ensureTables,
  slugifyName,
  uniqueCode,
} from "@/lib/db";

/** GET /api/guests — daftar semua tamu. */
export async function GET() {
  try {
    const client = getClient();
    await ensureTables(client);
    const result = await client.execute(
      "SELECT id, code, name, createdAt FROM Guest ORDER BY createdAt DESC"
    );
    const rows = result.rows.map((r) => ({
      id: String(r.id),
      code: String(r.code),
      name: String(r.name),
      createdAt: String(r.createdAt),
    }));
    return NextResponse.json({ ok: true, rows });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}

/** POST /api/guests — tambah tamu.
 *  • { name, code? }               → single
 *  • { guests: [{ name, code? }] } → bulk (satu baris = satu tamu)
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const client = getClient();
    await ensureTables(client);

    // ── Bulk mode ──
    if (Array.isArray(body?.guests)) {
      const added: { id: string; code: string; name: string }[] = [];
      const errors: string[] = [];
      const taken = new Set<string>();

      for (let i = 0; i < body.guests.length; i++) {
        const g = body.guests[i];
        const name = typeof g?.name === "string" ? g.name.trim() : "";
        if (!name) {
          errors.push(`Baris ${i + 1}: nama kosong`);
          continue;
        }
        const base =
          typeof g?.code === "string" && g.code.trim()
            ? slugifyName(g.code)
            : slugifyName(name);
        const code = await uniqueCode(client, base, taken);
        const id = genId();
        await client.execute({
          sql: "INSERT INTO Guest (id, code, name, createdAt) VALUES (?, ?, ?, ?)",
          args: [id, code, name, new Date().toISOString()],
        });
        added.push({ id, code, name });
      }

      return NextResponse.json({
        ok: true,
        added: added.length,
        errors,
        guests: added,
      });
    }

    // ── Single mode ──
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const codeRaw = typeof body?.code === "string" ? body.code.trim() : "";
    if (!name) {
      return NextResponse.json(
        { ok: false, error: "Nama wajib diisi." },
        { status: 400 }
      );
    }
    const base = codeRaw ? slugifyName(codeRaw) : slugifyName(name);
    const code = await uniqueCode(client, base);
    const id = genId();
    await client.execute({
      sql: "INSERT INTO Guest (id, code, name, createdAt) VALUES (?, ?, ?, ?)",
      args: [id, code, name, new Date().toISOString()],
    });
    return NextResponse.json({ ok: true, guest: { id, code, name } });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}

/** PUT /api/guests?id=xxx — edit nama dan/atau kode tamu. */
export async function PUT(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json(
        { ok: false, error: "ID wajib diisi." },
        { status: 400 }
      );
    }
    const body = await req.json();
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const newCodeRaw = typeof body?.code === "string" ? body.code.trim() : "";
    if (!name) {
      return NextResponse.json(
        { ok: false, error: "Nama wajib diisi." },
        { status: 400 }
      );
    }

    const client = getClient();
    await ensureTables(client);
    const existing = await client.execute({
      sql: "SELECT id, code FROM Guest WHERE id = ?",
      args: [id],
    });
    if (existing.rows.length === 0) {
      return NextResponse.json(
        { ok: false, error: "Tamu tidak ditemukan." },
        { status: 404 }
      );
    }
    const oldCode = String(existing.rows[0].code);

    if (newCodeRaw) {
      const newCode = slugifyName(newCodeRaw);
      if (newCode !== oldCode) {
        const dup = await client.execute({
          sql: "SELECT 1 FROM Guest WHERE code = ? AND id != ?",
          args: [newCode, id],
        });
        if (dup.rows.length > 0) {
          return NextResponse.json(
            { ok: false, error: `Kode "${newCode}" sudah dipakai tamu lain.` },
            { status: 409 }
          );
        }
        await client.execute({
          sql: "UPDATE Guest SET name = ?, code = ? WHERE id = ?",
          args: [name, newCode, id],
        });
        return NextResponse.json({
          ok: true,
          guest: { id, name, code: newCode },
        });
      }
    }

    await client.execute({
      sql: "UPDATE Guest SET name = ? WHERE id = ?",
      args: [name, id],
    });
    return NextResponse.json({ ok: true, guest: { id, name, code: oldCode } });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}

/** DELETE /api/guests?id=xxx */
export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json(
        { ok: false, error: "ID wajib diisi." },
        { status: 400 }
      );
    }
    const client = getClient();
    await ensureTables(client);
    await client.execute({ sql: "DELETE FROM Guest WHERE id = ?", args: [id] });
    return NextResponse.json({ ok: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}
