/**
 * ════════════════════════════════════════════════════════════════
 *  KONFIGURASI UTAMA — The Wedding of Maestro & Farida
 *  Template: GOLDEN-LANTERN
 * ════════════════════════════════════════════════════════════════
 *
 *  Semua aset diambil dari CDN jsDelivr dengan fallback ke
 *  raw.githubusercontent.com (lihat SmartImage.tsx).
 *  Semua angka posisi overlay diukur terhadap gambar 1080x1920.
 */

const CDN_G =
  "https://cdn.jsdelivr.net/gh/Redpannnn/aset-memoraa@main/GOLDEN-LANTERN";
const RAW_G =
  "https://raw.githubusercontent.com/Redpannnn/aset-memoraa/main/GOLDEN-LANTERN";
const CDN_M =
  "https://cdn.jsdelivr.net/gh/Redpannnn/aset-memoraa@main/Maestro-Septi";
const RAW_M =
  "https://raw.githubusercontent.com/Redpannnn/aset-memoraa/main/Maestro-Septi";

export const ASSET = {
  /** Slide 1 — cover undangan (ada "Kepada Yth." + tahun) */
  opening: [`${CDN_G}/OPENING.jpg`, `${RAW_G}/OPENING.jpg`],

  /** Slide 2 — doa */
  doa: [`${CDN_G}/DOA.jpg`, `${RAW_G}/DOA.jpg`],

  /** Slide 3 — mempelai (nama + orang tua sudah tercetak di gambar) */
  couple: [`${CDN_G}/COUPLE.jpg`, `${RAW_G}/COUPLE.jpg`],

  /** Slide 4 — akad & resepsi (detail acara tercetak di gambar) */
  event: [`${CDN_G}/EVENT.jpg`, `${RAW_G}/EVENT.jpg`],

  /** Wallpaper galeri & RSVP */
  bg: [`${CDN_G}/BG.jpg`, `${RAW_G}/BG.jpg`],

  /** Slide 7 — penutup */
  closing: [`${CDN_G}/CLOSING.jpg`, `${RAW_G}/CLOSING.jpg`],

  /** Foto galeri — 5 foto pasangan */
  gallery: [
    [`${CDN_M}/5.jpg`, `${RAW_M}/5.jpg`],
    [`${CDN_M}/6.jpg`, `${RAW_M}/6.jpg`],
    [`${CDN_M}/7.jpg`, `${RAW_M}/7.jpg`],
    [`${CDN_M}/8.jpg`, `${RAW_M}/8.jpg`],
    [`${CDN_M}/9.jpg`, `${RAW_M}/9.jpg`],
  ],

  /** Backsound musik — autoplay saat masuk slide 2 (setelah Open) */
  music: [
    "https://api.our-wedding.link/uploads/445f8490-f681-11f0-b05e-6d4bf25a0da6.mp3",
  ],
} as const;

export const WEDDING = {
  couple: "Maestro & Farida",
  groomShort: "Maestro",
  brideShort: "Farida",

  /** Acara 1 — Akad Nikah (detail sudah tercetak di EVENT.jpg) */
  akad: {
    dateLabel: "Sabtu, 10 Juli 2027",
    timeLabel: "Pukul 08.00 - 09.00",
    venue: "Rumah Mempelai Wanita",
    address:
      "Jl. Supriyadi, RT 10, RW 02, Ds. Margoagung, Kec. Sumberrejo, Kab. Bojonegoro, Jawa Timur",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Jl.+Supriyadi+Margoagung+Sumberrejo+Bojonegoro+Jawa+Timur",
  },

  /** Acara 2 — Resepsi */
  resepsi: {
    dateLabel: "Sabtu, 10 Juli 2027",
    timeLabel: "Pukul 09.00 - Selesai",
    venue: "Rumah Mempelai Wanita",
    address:
      "Jl. Supriyadi, RT 10, RW 02, Ds. Margoagung, Kec. Sumberrejo, Kab. Bojonegoro, Jawa Timur",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Jl.+Supriyadi+Margoagung+Sumberrejo+Bojonegoro+Jawa+Timur",
  },
};

/** Target countdown — akad nikah (gambar cover: Sabtu, 10 Juli 2027). */
export const WEDDING_DATE = "2027-07-10T08:00:00+07:00";

/**
 * Posisi overlay di OPENING.jpg (1080x1920) — cover undangan.
 *  • nameTopPct   → nama tamu, tepat di bawah "Bapak/Ibu/Saudara/i :"
 *  • buttonTopPct → tombol Open, tepat di bawah angka tahun "2027"
 */
export const COVER_LAYOUT = {
  natW: 1080,
  natH: 1920,
  nameTopPct: 0.848,
  nameMaxWidthPct: 0.72,
  buttonTopPct: 0.545,
};

/**
 * Posisi overlay di EVENT.jpg (1080x1920).
 *  • akadMaps.topPct    → tombol maps akad, di bawah blok alamat akad
 *  • resepsiMaps.topPct → tombol maps resepsi, di bawah blok alamat resepsi
 *  • countdown          → angka Hari/Jam/Menit/Detik tepat di atas
 *                         label "Hari Jam Menit Detik" yang sudah tercetak
 */
export const EVENT_LAYOUT = {
  mapsButton: {
    label: "Google Maps",
    bgColor: "#b96a3f",
    textColor: "#ffffff",
  },
  akadMaps: { topPct: 0.335 },
  resepsiMaps: { topPct: 0.735 },
  countdown: {
    /** Jarak dari bawah gambar (%) — angka melayang di atas label tercetak */
    bottomPct: 6.3,
    /** Lebar deretan 4 angka (%) terhadap lebar gambar */
    widthPct: 72,
    /** Warna angka countdown */
    color: "#b96a3f",
  },
};
