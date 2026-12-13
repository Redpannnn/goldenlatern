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
├── wrangler.jsonc        # Konfigurasi Cloudflare (jalur deploy via CLI)
├── open-next.config.ts   # Adapter OpenNext → Cloudflare
├── .env.example          # Contoh environment variables
├── DEPLOY-CLOUDFLARE.md  # File panduan ini
└── package.json          # Ada script `pages:build`, `deploy`, `preview:cf`
```

```bash
# 1. Install dependencies
npm install        # atau: bun install

# 2. Setup env (development lokal boleh tanpa Turso — fallback SQLite file)
cp .env.example .env

# 3. Jalankan lokal
npm run dev

# 4. Setup Turso (langkah 1 di bawah), isi DATABASE_URL + DATABASE_AUTH_TOKEN di .env

# 5. Deploy — pilih SALAH SATU jalur di bawah
#    A. Cloudflare Pages DASHBOARD (git-connected) → langkah 3
#    B. CLI wrangler (Workers)                     → langkah 4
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
- **Jalur Workers CLI**:

```bash
npx wrangler secret put DATABASE_URL
npx wrangler secret put DATABASE_AUTH_TOKEN
```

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

> Catatan: `pages:build` menulis `wrangler.toml` (di-git-ignore) hanya untuk
> flag `nodejs_compat` & compatibility date — nggak perlu di-commit.

## 4. Deploy B — CLI (Cloudflare Workers)

Alternatif tanpa dashboard, hasilnya URL `*.workers.dev`:

```bash
npx wrangler login          # sekali saja
npm run deploy              # opennextjs-cloudflare build && deploy
```

Untuk mencoba hasil build secara lokal:

```bash
npm run preview:cf
```

Catatan penting:
- `nodejs_compat = true` sudah di-set di `wrangler.jsonc` — dibutuhkan karena
  `src/lib/db.ts` mengimpor `node:fs`/`node:path` untuk mode file lokal
  (di Workers jalur ini tidak pernah dieksekusi karena `DATABASE_URL` pasti
  `libsql://`).
- Koneksi ke Turso dari Workers memakai HTTP — sudah didukung
  `@libsql/client` secara default.
- Kalau `wrangler.jsonc` bermasalah dengan versi adapter terbaru, jalankan
  `npx opennextjs-cloudflare init` untuk regenerasi.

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
