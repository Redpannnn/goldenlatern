"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import Link from "next/link";
import {
  CheckCircle2,
  Copy,
  ExternalLink,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
  X,
  XCircle,
  HelpCircle,
} from "lucide-react";
import { WEDDING } from "@/lib/config";

type Guest = { id: string; code: string; name: string; createdAt: string };
type Rsvp = {
  id: string;
  name: string;
  attendance: string;
  count: number;
  message: string | null;
  createdAt: string;
};

const ATTENDANCE_BADGE: Record<string, { label: string; className: string }> = {
  hadir: { label: "Hadir", className: "bg-[#b96a3f] text-white" },
  tidak: { label: "Tidak Hadir", className: "bg-[#9c6a52]/15 text-[#9c6a52]" },
  ragu: { label: "Masih Ragu", className: "bg-[#c9a15e]/20 text-[#96742e]" },
};

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/**
 * Guest Manager — panel admin buat atur nama tamu & lihat RSVP.
 * Diakses lewat /?manage (satu route dengan undangan).
 */
export default function GuestManager() {
  const [guests, setGuests] = useState<Guest[]>([]);
  const [rsvps, setRsvps] = useState<Rsvp[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"guests" | "rsvp">("guests");

  // Form tambah
  const [newName, setNewName] = useState("");
  const [newCode, setNewCode] = useState("");
  const [bulkText, setBulkText] = useState("");
  const [adding, setAdding] = useState(false);

  // Search & edit
  const [query, setQuery] = useState("");
  const [editGuest, setEditGuest] = useState<Guest | null>(null);
  const [editName, setEditName] = useState("");
  const [editCode, setEditCode] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Guest | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchGuests = useCallback(async () => {
    try {
      const res = await fetch("/api/guests", { cache: "no-store" });
      const data = await res.json();
      if (res.ok && data?.ok) setGuests(data.rows as Guest[]);
    } catch {
      toast.error("Gagal memuat daftar tamu");
    }
  }, []);

  const fetchRsvps = useCallback(async () => {
    try {
      const res = await fetch("/api/rsvp", { cache: "no-store" });
      const data = await res.json();
      if (res.ok && data?.ok) setRsvps(data.rows as Rsvp[]);
    } catch {
      toast.error("Gagal memuat RSVP");
    }
  }, []);

  useEffect(() => {
    Promise.all([fetchGuests(), fetchRsvps()]).finally(() =>
      setLoading(false)
    );
  }, [fetchGuests, fetchRsvps]);

  const filteredGuests = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return guests;
    return guests.filter(
      (g) =>
        g.name.toLowerCase().includes(q) || g.code.toLowerCase().includes(q)
    );
  }, [guests, query]);

  const stats = useMemo(() => {
    const hadir = rsvps.filter((r) => r.attendance === "hadir");
    return {
      totalGuests: guests.length,
      hadirCount: hadir.length,
      hadirPax: hadir.reduce((sum, r) => sum + r.count, 0),
      tidakCount: rsvps.filter((r) => r.attendance === "tidak").length,
      raguCount: rsvps.filter((r) => r.attendance === "ragu").length,
      totalRsvp: rsvps.length,
    };
  }, [guests, rsvps]);

  const addGuest = async () => {
    const name = newName.trim();
    if (!name) {
      toast.error("Nama tamu wajib diisi");
      return;
    }
    setAdding(true);
    try {
      const res = await fetch("/api/guests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, code: newCode.trim() || undefined }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok)
        throw new Error(data?.error ?? "Gagal tambah tamu");
      toast.success("Tamu ditambahkan", {
        description: `${name} — link /?to=${data.guest.code}`,
      });
      setNewName("");
      setNewCode("");
      fetchGuests();
    } catch (err) {
      toast.error("Gagal tambah tamu", {
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setAdding(false);
    }
  };

  const addBulk = async () => {
    const names = bulkText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    if (names.length === 0) {
      toast.error("Tulis minimal satu nama (satu baris = satu tamu)");
      return;
    }
    setAdding(true);
    try {
      const res = await fetch("/api/guests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guests: names.map((name) => ({ name })) }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok)
        throw new Error(data?.error ?? "Gagal tambah tamu");
      toast.success(`${data.added} tamu ditambahkan`, {
        description: data.errors?.length
          ? `Dilewati: ${data.errors.join(", ")}`
          : "Semua link undangan siap dibagikan",
      });
      setBulkText("");
      fetchGuests();
    } catch (err) {
      toast.error("Gagal tambah tamu", {
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setAdding(false);
    }
  };

  const openEdit = (g: Guest) => {
    setEditGuest(g);
    setEditName(g.name);
    setEditCode(g.code);
  };

  const saveEdit = async () => {
    if (!editGuest) return;
    const name = editName.trim();
    if (!name) {
      toast.error("Nama tamu wajib diisi");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(
        `/api/guests?id=${encodeURIComponent(editGuest.id)}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, code: editCode.trim() }),
        }
      );
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data?.error ?? "Gagal simpan");
      toast.success("Perubahan disimpan");
      setEditGuest(null);
      fetchGuests();
    } catch (err) {
      toast.error("Gagal simpan perubahan", {
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(
        `/api/guests?id=${encodeURIComponent(deleteTarget.id)}`,
        { method: "DELETE" }
      );
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data?.error ?? "Gagal hapus");
      toast.success("Tamu dihapus", { description: deleteTarget.name });
      setDeleteTarget(null);
      fetchGuests();
    } catch (err) {
      toast.error("Gagal hapus tamu", {
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setDeleting(false);
    }
  };

  const copyLink = async (code: string) => {
    const link = `${window.location.origin}/?to=${code}`;
    try {
      await navigator.clipboard.writeText(link);
      toast.success("Link undangan disalin", { description: link });
    } catch {
      toast.error("Gagal menyalin link", { description: link });
    }
  };

  return (
    <div className="min-h-svh w-full bg-[#f7f1e6] px-4 py-8 md:px-8">
      <div className="mx-auto w-full max-w-4xl space-y-6">
        {/* ── Header ── */}
        <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-script text-2xl text-[#b96a3f]">
              The Wedding of {WEDDING.couple}
            </p>
            <h1 className="font-elegant text-2xl font-bold tracking-wide text-[#7a5a35]">
              Guest Manager
            </h1>
          </div>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-[#d9bf90] bg-white px-4 py-2 text-sm font-medium text-[#b96a3f] transition hover:bg-[#b96a3f] hover:text-white"
          >
            <ExternalLink className="h-4 w-4" aria-hidden />
            Lihat Undangan
          </Link>
        </header>

        {/* ── Statistik ── */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-[#e3cfa5]/70 bg-white p-4">
            <p className="text-xs font-medium uppercase tracking-wider text-[#a58a5f]">
              Total Tamu
            </p>
            <p className="mt-1 font-elegant text-2xl font-bold text-[#7a5a35]">
              {stats.totalGuests}
            </p>
          </div>
          <div className="rounded-2xl border border-[#e3cfa5]/70 bg-white p-4">
            <p className="text-xs font-medium uppercase tracking-wider text-[#a58a5f]">
              Hadir
            </p>
            <p className="mt-1 font-elegant text-2xl font-bold text-[#b96a3f]">
              {stats.hadirCount}
              <span className="ml-1 text-sm font-medium text-[#a58a5f]">
                ({stats.hadirPax} pax)
              </span>
            </p>
          </div>
          <div className="rounded-2xl border border-[#e3cfa5]/70 bg-white p-4">
            <p className="text-xs font-medium uppercase tracking-wider text-[#a58a5f]">
              Tidak Hadir
            </p>
            <p className="mt-1 font-elegant text-2xl font-bold text-[#9c6a52]">
              {stats.tidakCount}
            </p>
          </div>
          <div className="rounded-2xl border border-[#e3cfa5]/70 bg-white p-4">
            <p className="text-xs font-medium uppercase tracking-wider text-[#a58a5f]">
              Total RSVP
            </p>
            <p className="mt-1 font-elegant text-2xl font-bold text-[#7a5a35]">
              {stats.totalRsvp}
            </p>
          </div>
        </div>

        {/* ── Tabs ── */}
        <div className="flex gap-2">
          <button
            onClick={() => setTab("guests")}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition ${
              tab === "guests"
                ? "bg-[#b96a3f] text-white shadow"
                : "border border-[#d9bf90] bg-white text-[#7a5a35] hover:bg-[#fdf6ea]"
            }`}
          >
            <Users className="h-4 w-4" aria-hidden />
            Tamu ({guests.length})
          </button>
          <button
            onClick={() => setTab("rsvp")}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition ${
              tab === "rsvp"
                ? "bg-[#b96a3f] text-white shadow"
                : "border border-[#d9bf90] bg-white text-[#7a5a35] hover:bg-[#fdf6ea]"
            }`}
          >
            RSVP ({rsvps.length})
          </button>
        </div>

        {tab === "guests" ? (
          <>
            {/* ── Tambah tamu ── */}
            <div className="rounded-3xl border border-[#e3cfa5]/70 bg-white p-5 shadow-sm">
              <h2 className="font-elegant text-lg font-semibold text-[#7a5a35]">
                Tambah Tamu
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_180px_auto]">
                <input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && addGuest()}
                  placeholder="Nama tamu (cth: Bpk. Ahmad & Keluarga)"
                  className="w-full rounded-xl border border-[#d9bf90]/60 bg-white px-3.5 py-2.5 text-sm text-[#7a5a35] placeholder:text-[#c2a878] focus:border-[#b96a3f] focus:outline-none focus:ring-2 focus:ring-[#b96a3f]/30"
                />
                <input
                  value={newCode}
                  onChange={(e) => setNewCode(e.target.value)}
                  placeholder="Kode custom (opsional)"
                  className="w-full rounded-xl border border-[#d9bf90]/60 bg-white px-3.5 py-2.5 text-sm text-[#7a5a35] placeholder:text-[#c2a878] focus:border-[#b96a3f] focus:outline-none focus:ring-2 focus:ring-[#b96a3f]/30"
                />
                <button
                  onClick={addGuest}
                  disabled={adding}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#b96a3f] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#a75a30] disabled:opacity-60"
                >
                  {adding ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                  ) : (
                    <Plus className="h-4 w-4" aria-hidden />
                  )}
                  Tambah
                </button>
              </div>

              <details className="mt-4">
                <summary className="cursor-pointer text-sm font-medium text-[#b96a3f]">
                  Tambah Cepat (bulk) — satu baris = satu tamu
                </summary>
                <textarea
                  value={bulkText}
                  onChange={(e) => setBulkText(e.target.value)}
                  rows={5}
                  placeholder={"Bpk. Ahmad & Ibu Rina\nKeluarga Bpk. Budi\nRina + Suami"}
                  className="mt-3 w-full resize-none rounded-xl border border-[#d9bf90]/60 bg-white px-3.5 py-2.5 text-sm text-[#7a5a35] placeholder:text-[#c2a878] focus:border-[#b96a3f] focus:outline-none focus:ring-2 focus:ring-[#b96a3f]/30"
                />
                <button
                  onClick={addBulk}
                  disabled={adding}
                  className="mt-3 inline-flex items-center gap-2 rounded-xl bg-[#7a5a35] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#684b2b] disabled:opacity-60"
                >
                  <Plus className="h-4 w-4" aria-hidden />
                  Tambah Semua
                </button>
              </details>
            </div>

            {/* ── Daftar tamu ── */}
            <div className="rounded-3xl border border-[#e3cfa5]/70 bg-white shadow-sm">
              <div className="flex items-center gap-3 border-b border-[#f0e3c8] p-5">
                <h2 className="font-elegant text-lg font-semibold text-[#7a5a35]">
                  Daftar Tamu
                </h2>
                <div className="relative ml-auto w-full max-w-[260px]">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#c2a878]"
                    aria-hidden
                  />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Cari nama / kode..."
                    className="w-full rounded-full border border-[#d9bf90]/60 bg-white py-2 pl-9 pr-3 text-sm text-[#7a5a35] placeholder:text-[#c2a878] focus:border-[#b96a3f] focus:outline-none focus:ring-2 focus:ring-[#b96a3f]/30"
                  />
                </div>
              </div>

              {loading ? (
                <div className="flex items-center justify-center gap-2 py-12 text-sm text-[#a58a5f]">
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                  Memuat...
                </div>
              ) : filteredGuests.length === 0 ? (
                <p className="py-12 text-center text-sm italic text-[#a58a5f]">
                  Belum ada tamu. Tambahkan tamu pertama di atas.
                </p>
              ) : (
                <ul className="divide-y divide-[#f0e3c8]">
                  {filteredGuests.map((g) => (
                    <li
                      key={g.id}
                      className="flex flex-wrap items-center gap-3 p-4 sm:flex-nowrap"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-[#7a5a35]">
                          {g.name}
                        </p>
                        <p className="mt-0.5 text-xs text-[#a58a5f]">
                          kode:{" "}
                          <span className="font-mono text-[#b96a3f]">
                            {g.code}
                          </span>{" "}
                          · {formatDate(g.createdAt)}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          onClick={() => copyLink(g.code)}
                          title="Salin link undangan"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#d9bf90] text-[#b96a3f] transition hover:bg-[#b96a3f] hover:text-white"
                        >
                          <Copy className="h-3.5 w-3.5" aria-hidden />
                        </button>
                        <a
                          href={`/?to=${g.code}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Buka undangan tamu ini"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#d9bf90] text-[#b96a3f] transition hover:bg-[#b96a3f] hover:text-white"
                        >
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                        </a>
                        <button
                          onClick={() => openEdit(g)}
                          title="Edit tamu"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#d9bf90] text-[#7a5a35] transition hover:bg-[#7a5a35] hover:text-white"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(g)}
                          title="Hapus tamu"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#e0b3a0] text-[#a34a2e] transition hover:bg-[#a34a2e] hover:text-white"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        ) : (
          /* ── Daftar RSVP ── */
          <div className="rounded-3xl border border-[#e3cfa5]/70 bg-white shadow-sm">
            <div className="border-b border-[#f0e3c8] p-5">
              <h2 className="font-elegant text-lg font-semibold text-[#7a5a35]">
                Konfirmasi Kehadiran &amp; Ucapan
              </h2>
            </div>
            {rsvps.length === 0 ? (
              <p className="py-12 text-center text-sm italic text-[#a58a5f]">
                Belum ada RSVP masuk.
              </p>
            ) : (
              <ul className="divide-y divide-[#f0e3c8]">
                {rsvps.map((r) => {
                  const badge =
                    ATTENDANCE_BADGE[r.attendance] ?? ATTENDANCE_BADGE.ragu;
                  return (
                    <li key={r.id} className="p-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-medium text-[#7a5a35]">
                          {r.name}
                        </p>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                        <span className="rounded-full bg-[#f3e8d2] px-2 py-0.5 text-[10px] font-medium text-[#96742e]">
                          {r.count} pax
                        </span>
                        <span className="ml-auto text-xs text-[#a58a5f]">
                          {formatDate(r.createdAt)}
                        </span>
                      </div>
                      {r.message && (
                        <p className="mt-2 whitespace-pre-line rounded-xl bg-[#fdf6ea] p-3 font-elegant text-sm text-[#7a5a35]">
                          &ldquo;{r.message}&rdquo;
                        </p>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}

        <p className="flex items-center gap-1.5 text-xs text-[#a58a5f]">
          <HelpCircle className="h-3.5 w-3.5" aria-hidden />
          Bagikan link per tamu:{" "}
          <code className="rounded bg-[#fdf6ea] px-1.5 py-0.5 font-mono text-[#b96a3f]">
            /?to=&lt;kode&gt;
          </code>{" "}
          — nama tamu otomatis muncul di cover &amp; prefill RSVP.
        </p>
      </div>

      {/* ── Modal edit ── */}
      {editGuest && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/40 p-4"
          onClick={() => setEditGuest(null)}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-elegant text-lg font-semibold text-[#7a5a35]">
                Edit Tamu
              </h3>
              <button
                onClick={() => setEditGuest(null)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#a58a5f] hover:bg-[#fdf6ea]"
                aria-label="Tutup"
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
            </div>
            <div className="mt-4 space-y-3">
              <input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder="Nama tamu"
                className="w-full rounded-xl border border-[#d9bf90]/60 bg-white px-3.5 py-2.5 text-sm text-[#7a5a35] focus:border-[#b96a3f] focus:outline-none focus:ring-2 focus:ring-[#b96a3f]/30"
              />
              <input
                value={editCode}
                onChange={(e) => setEditCode(e.target.value)}
                placeholder="Kode link (slug)"
                className="w-full rounded-xl border border-[#d9bf90]/60 bg-white px-3.5 py-2.5 text-sm text-[#7a5a35] focus:border-[#b96a3f] focus:outline-none focus:ring-2 focus:ring-[#b96a3f]/30"
              />
              <p className="text-xs text-[#a58a5f]">
                Link jadi:{" "}
                <code className="font-mono text-[#b96a3f]">
                  /?to={editCode.trim() || editGuest.code}
                </code>
              </p>
              <button
                onClick={saveEdit}
                disabled={saving}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#b96a3f] py-2.5 text-sm font-medium text-white transition hover:bg-[#a75a30] disabled:opacity-60"
              >
                {saving && (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                )}
                Simpan Perubahan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal hapus ── */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/40 p-4"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#a34a2e]/10 text-[#a34a2e]">
                <XCircle className="h-5 w-5" aria-hidden />
              </span>
              <div>
                <h3 className="font-elegant text-lg font-semibold text-[#7a5a35]">
                  Hapus tamu?
                </h3>
                <p className="mt-1 text-sm text-[#a58a5f]">
                  &ldquo;{deleteTarget.name}&rdquo; beserta link
                  undangannya akan dihapus permanen.
                </p>
              </div>
            </div>
            <div className="mt-5 flex gap-2">
              <button
                onClick={() => setDeleteTarget(null)}
                className="flex-1 rounded-xl border border-[#d9bf90] py-2.5 text-sm font-medium text-[#7a5a35] transition hover:bg-[#fdf6ea]"
              >
                Batal
              </button>
              <button
                onClick={confirmDelete}
                disabled={deleting}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#a34a2e] py-2.5 text-sm font-medium text-white transition hover:bg-[#8f3f26] disabled:opacity-60"
              >
                {deleting && (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                )}
                <CheckCircle2 className="h-4 w-4" aria-hidden />
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
