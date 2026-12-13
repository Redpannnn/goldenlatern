"use client";

import { MapPin } from "lucide-react";
import {
  ASSET,
  EVENT_LAYOUT,
  WEDDING,
  WEDDING_DATE,
} from "@/lib/config";
import { useCountdown } from "./useCountdown";
import SmartImage from "./SmartImage";

/**
 * Slide 4 — Akad & Resepsi (EVENT.jpg 1080x1920).
 *  • Detail acara (tanggal, jam, tempat, alamat) sudah tercetak di gambar.
 *  • Tombol Google Maps ditambahkan DI BAWAH blok alamat akad & resepsi.
 *  • Angka countdown (Hari, Jam, Menit, Detik) melayang tepat di atas
 *    label "Hari  Jam  Menit  Detik" yang sudah tercetak di bagian bawah.
 */
export default function EventSlide() {
  const t = useCountdown(WEDDING_DATE);

  const items = [
    { label: "Hari", value: t.d },
    { label: "Jam", value: t.h },
    { label: "Menit", value: t.m },
    { label: "Detik", value: t.s },
  ];

  const mapsBtn = (
    topPct: number,
    url: string,
    ariaLabel: string
  ): React.ReactNode => (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={ariaLabel}
      style={{
        top: `${topPct * 100}%`,
        backgroundColor: EVENT_LAYOUT.mapsButton.bgColor,
        color: EVENT_LAYOUT.mapsButton.textColor,
      }}
      className="absolute left-1/2 z-20 inline-flex -translate-x-1/2 items-center gap-[1.4cqw] whitespace-nowrap rounded-full px-[4.2cqw] py-[1.7cqw] text-[2.7cqw] font-medium tracking-wide shadow-[0_6px_18px_rgba(150,90,50,0.35)] transition hover:opacity-90 active:scale-95"
    >
      <MapPin className="h-[3cqw] w-[3cqw]" aria-hidden />
      {EVENT_LAYOUT.mapsButton.label}
    </a>
  );

  return (
    <section
      className="@container relative w-full overflow-hidden bg-[#faf4e8]"
      aria-label="Akad Nikah dan Resepsi"
    >
      {/* Gambar Slide 4 — detail acara tercetak di dalamnya */}
      <SmartImage
        srcs={ASSET.event}
        alt="Akad Nikah & Resepsi — Sabtu, 10 Juli 2027, Rumah Mempelai Wanita"
        className="block h-auto w-full select-none"
      />

      {/* Tombol Maps — Akad (di bawah alamat akad) */}
      {mapsBtn(
        EVENT_LAYOUT.akadMaps.topPct,
        WEDDING.akad.mapsUrl,
        "Buka lokasi Akad Nikah di Google Maps"
      )}

      {/* Tombol Maps — Resepsi (di bawah alamat resepsi) */}
      {mapsBtn(
        EVENT_LAYOUT.resepsiMaps.topPct,
        WEDDING.resepsi.mapsUrl,
        "Buka lokasi Resepsi di Google Maps"
      )}

      {/* Angka countdown — di atas label "Hari Jam Menit Detik" yang tercetak */}
      <div
        style={{
          bottom: `${EVENT_LAYOUT.countdown.bottomPct}%`,
          left: "50%",
          width: `${EVENT_LAYOUT.countdown.widthPct}%`,
          transform: "translateX(-50%)",
        }}
        className="absolute z-10"
      >
        <div className="grid grid-cols-4 gap-[2cqw]">
          {items.map((item) => (
            <span
              key={item.label}
              aria-label={`${item.label}: ${item.value}`}
              className="text-center font-elegant text-[8cqw] font-bold leading-none tabular-nums [text-shadow:0_1px_8px_rgba(255,255,255,0.85)]"
              style={{ color: EVENT_LAYOUT.countdown.color }}
            >
              {String(item.value).padStart(2, "0")}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
