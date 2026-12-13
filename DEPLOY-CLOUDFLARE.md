# Deploy Guide — Undangan GOLDEN-LANTERN (Maestro & Farida) · Cloudflare Pages + Turso

Paket ini adalah project **Next.js 16 + TypeScript** lengkap, siap deploy ke
**Cloudflare Pages** (dashboard) dengan database **Turso (libSQL)**.

Layer database **contek pola dari `github.com/Redpannnn/ariflathifa`**:
pakai `@libsql/client` langsung (bukan Prisma client) + self-healing migration
(`CREATE TABLE IF NOT EXISTS`), jadi **nggak perlu jalankan migrasi manual**
saat pindah ke Turso. Tabel `Guest` & `Rsvp` dibuat otomatis saat request
pertama masuk.

---

## 0. Isi Paket & Quick Start

```
golden-lantern/
├── src/                  # Aplikasi (7 slide + guest manager)
├── db/schema.sql         # Referensi struktur tabel (dibuat otomatis saat runtime)
├── open-next.config.ts   # Adapter OpenNext → Cloudflare
├── .env.example          # Contoh environment variables
├── DEPLOY-CLOUDFLARE.md  # File panduan ini
└── package.json          # Script `pages:build` (menulis wrangler.toml saat build)
```

```bash
# 1. Install dependencies
npm install        # atau: bun install

# 2. Setup env (development lokal boleh tanpa Turso — fallback SQLite file)
cp .env.example .env

# 3. Jalankan lokal
npm run dev

# 4. Setup Turso (langkah 1 di bawah), isi DATABASE_URL + DATABASE_AUTH_TOKEN di .env

# 5. Deploy — Cloudflare Pages DASHBOARD (git-connected) → langkah 3
#    (kalau deploy gagal, cek Troubleshooting di langkah 4)
```

## 1. Setup Turso

```bash
# Install CLI Turso (sekali saja)
curl -sSfL https://get.turso.com | sh

# Login
turso auth login

# Buat database (pilih region terdekat, cth: sin = Singapore)
turso db create golden-lantern --location sin

# Ambil URL database
turso db show golden-lantern --url
# contoh output: libsql://golden-lantern-<org>.turso.io

# Buat token akses (simpan baik-baik)
turso db tokens create golden-lantern
```

Tidak perlu buat tabel manual — `ensureTables()` di `src/lib/db.ts`
membuat tabel `Guest` & `Rsvp` otomatis saat request pertama.
`db/schema.sql` hanya referensi struktur (Guest: id, code, name, createdAt ·
Rsvp: id, name, attendance, count, message, createdAt).

## 2. Environment Variables

| Key | Value | Keterangan |
|---|---|---|
| `DATABASE_URL` | `libsql://...turso.io` | Wajib di production → pakai Turso |
| `DATABASE_AUTH_TOKEN` | token dari `turso db tokens create` | Wajib untuk Turso remote |

- `DATABASE_URL` kosong / `file:...` → SQLite file lokal (`db/`), cocok buat
  development. Di serverless/Workers file ini ephemeral — production **wajib**
  set Turso.
- **Jalur Pages dashboard**: set dua variabel ini di *Cloudflare Dashboard →
  Workers & Pages → <project pages> → Settings → Variables and Secrets*
  (isi juga untuk *Preview* environment kalau mau test branch deploy).
- Tidak ada langkah `prisma migrate` — runtime memakai `@libsql/client`
  langsung (`src/lib/db.ts`).

## 3. Deploy A — Cloudflare Pages DASHBOARD (git-connected) ← cara termudah

Konfigurasi build **sudah tersedia** di script `pages:build` — script ini
menjalankan OpenNext, menyalin output ke format Pages (`_worker.js` +
`_routes.json`), dan menulis `wrangler.toml` untuk Pages.

1. **Push repo ini ke GitHub** (mis. `Redpannnn/golden-lantern`).
2. Buka **Cloudflare Dashboard → Workers & Pages → Create → Pages tab →
   Connect to Git**, pilih repo.
3. Isi konfigurasi build:
   - **Project name**: `golden-lantern` (bebas)
   - **Production branch**: `main`
   - **Framework preset**: `Next.js`
   - **Build command**: `npm run pages:build`
   - **Build output directory**: `.open-next/assets`
4. Sebelum deploy pertama, buka **Settings → Variables and Secrets**, tambah:
   - `DATABASE_URL` = `libsql://golden-lantern-<org>.turso.io`
   - `DATABASE_AUTH_TOKEN` = token Turso
5. **Save and Deploy**. Deploy berikutnya otomatis tiap push ke `main`.
6. (Opsional) Domain sendiri: *Pages project → Custom domains*.

> **PENTING — jangan taruh `wrangler.json` / `wrangler.jsonc` di root repo.**
> Script `pages:build` menulis `wrangler.toml` (di-git-ignore) berisi
> `pages_build_output_dir` + flag `nodejs_compat` — config inilah yang dibaca
> Cloudflare Pages. Kalau ada `wrangler.json`/`wrangler.jsonc` di root, Pages
> membaca file itu duluan, menganggapnya bukan config Pages, lalu `_worker.js`
> di-bundle **tanpa** `nodejs_compat` → gagal dengan error
> `Could not resolve "fs" / "path" / ...` (lihat Troubleshooting di langkah 4).

## 4. Troubleshooting Deploy

**Gejala**: build Next.js sukses (npm install ✓, next build ✓, OpenNext ✓),
tapi di tahap terakhir muncul:

```
✘ [ERROR] Build failed with 13 errors:
  Could not resolve "fs" / "path" / "crypto" / "async_hooks" / ...
  The package "fs" wasn't found on the file system but is built into node.
    - Add the "nodejs_compat" compatibility flag to your project.
...
Failed building Pages Functions.
```

Log yang jadi petunjuknya:

```
Found wrangler.json file. Reading build configuration...
A Wrangler configuration file was found but it does not appear to be valid.
Did you mean to use wrangler.toml to configure Pages? If so, then make sure
the file is valid and contains the `pages_build_output_dir` property.
Skipping file and continuing.
```

**Penyebab**: ada `wrangler.json` / `wrangler.jsonc` di root repo. Itu config
gaya Workers (tidak punya `pages_build_output_dir`), jadi Cloudflare Pages
me-skip-nya dan bundling `_worker.js` berjalan **tanpa** flag
`nodejs_compat` — semua import Node built-in dari runtime Next.js/OpenNext
(`fs`, `path`, `crypto`, `async_hooks`, dst.) tidak bisa di-resolve.

**Solusi**: hapus `wrangler.json` / `wrangler.jsonc` dari root repo (lewat
GitHub web UI juga bisa: buka file → ikon titik tiga → Delete file → commit),
lalu deploy ulang. Root hanya boleh berisi `wrangler.toml` hasil generate
script `pages:build` — file itu di-git-ignore dan dibuat ulang tiap build,
jadi jangan di-commit.

> `nodejs_compat` memang wajib: runtime Next.js/OpenNext mengimpor banyak
> modul Node, dan `src/lib/db.ts` juga mengimpor `node:fs`/`node:path` untuk
> mode SQLite lokal (di production jalur itu tidak pernah dieksekusi karena
> `DATABASE_URL` selalu `libsql://`).

**Deploy sukses tapi halaman tamu/RSVP error 500?** Pastikan `DATABASE_URL` &
`DATABASE_AUTH_TOKEN` sudah di-set di *Settings → Variables and Secrets*
(Production dan Preview), lalu redeploy — tanpa itu API `/api/guests` &
`/api/rsvp` tidak bisa konek ke Turso.

## 5. Setelah deploy

| Halaman | URL |
|---|---|
| Undangan | `https://<project>.pages.dev/` |
| Guest Manager | `https://<project>.pages.dev/?manage` |
| Link tamu | `https://<project>.pages.dev/?to=<kode-tamu>` |

- Tamu dengan link `/?to=<kode>` → nama tamu otomatis muncul di cover
  (di bawah "Kepada Yth.") dan jadi prefill form RSVP.
- Guest Manager (`/?manage`) untuk tambah/edit/hapus tamu (single & bulk),
  salin link per tamu, dan lihat semua RSVP + ucapan.
- Guest Manager saat ini terbuka untuk siapa saja yang tahu URL-nya. Kalau
  mau lebih aman, tambahkan secret `ADMIN_PASSWORD` dan cek di
  `src/app/api/guests/route.ts`.

## 6. Catatan Asset

Semua gambar & musik diambil langsung dari CDN (tanpa di-bundle ke repo):

| Aset | Sumber |
|---|---|
| Slide 1-4, BG, CLOSING | `cdn.jsdelivr.net/gh/Redpannnn/aset-memoraa@main/GOLDEN-LANTERN/*` |
| Foto galeri (5-9.jpg) | `.../Maestro-Septi/5..9.jpg` |
| Musik | `api.our-wedding.link/uploads/445f8490-...-6d4bf25a0da6.mp3` |

Urutan fallback tiap gambar (lihat `SmartImage.tsx`): **jsDelivr → raw
GitHub** — kalau CDN gagal/rate-limit, otomatis coba `raw.githubusercontent.com`.

## 7. Kustomisasi Cepat

| Yang mau diubah | File |
|---|---|
| Tanggal/jam/alamat akad & resepsi, link Google Maps | `src/lib/config.ts` → `WEDDING` |
| Target countdown | `src/lib/config.ts` → `WEDDING_DATE` |
| Posisi nama tamu & tombol Open di cover | `src/lib/config.ts` → `COVER_LAYOUT` |
| Posisi tombol maps & countdown di slide acara | `src/lib/config.ts` → `EVENT_LAYOUT` |
| Sumber gambar / musik / foto galeri | `src/lib/config.ts` → `ASSET` |
| Warna tema (terracotta/gold) | class `bg-[#b96a3f]` dst. di `src/components/wedding/*` |
| Judul & SEO | `src/app/layout.tsx` |

## 8. Tips Operasional

- **Free tier Turso** jauh lebih dari cukup (ratusan tamu + RSVP).
- Bulk add tamu: pakai "Tambah Cepat" di Guest Manager (satu baris = satu tamu).
- Bagikan link `/?to=<kode>` per tamu — nama tamu otomatis muncul di cover,
  dan nama itu juga jadi prefill form RSVP.
- Kalau ganti gambar template di repo aset (ukuran tetap 1080x1920), posisi
  overlay tidak perlu diubah. Kalau ukuran beda, sesuaikan `COVER_LAYOUT`
  & `EVENT_LAYOUT` di `src/lib/config.ts`.
