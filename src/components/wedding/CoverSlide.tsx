"use client";

import { MailOpen } from "lucide-react";
import { ASSET, COVER_LAYOUT } from "@/lib/config";
import { useCoverRect } from "./useCoverRect";
import SmartImage from "./SmartImage";

type CoverSlideProps = {
  guestName: string;
  onOpen: () => void;
  /** true → cover sedang fade-out (setelah tombol Open ditekan) */
  fading?: boolean;
};

/**
 * Slide 1 — Cover undangan (OPENING.jpg 1080x1920).
 *  • Nama tamu tepat di bawah teks "Bapak/Ibu/Saudara/i :" (di bawah "Kepada Yth.")
 *  • Tombol Open tepat di bawah angka tahun (2027)
 *  • Setelah di-open, cover fade-out dan TIDAK muncul lagi.
 */
export default function CoverSlide({
  guestName,
  onOpen,
  fading = false,
}: CoverSlideProps) {
  const { ref, rect } = useCoverRect(
    COVER_LAYOUT.natW,
    COVER_LAYOUT.natH,
    "auto"
  );

  // Posisi overlay mengikuti koordinat gambar (persen dari tinggi natural)
  const nameTop = COVER_LAYOUT.nameTopPct * rect.dispH - rect.offY;
  const buttonTop = COVER_LAYOUT.buttonTopPct * rect.dispH - rect.offY;
  const nameSize = Math.max(26, Math.round(52 * rect.scale));
  const nameWidth = Math.round(COVER_LAYOUT.nameMaxWidthPct * rect.dispW);

  return (
    <div
      ref={ref}
      className={`fixed inset-0 z-[80] overflow-hidden bg-[#f7f1e6] transition-opacity duration-700 ${
        fading ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
      role="dialog"
      aria-label="Cover undangan"
    >
      <SmartImage
        srcs={ASSET.opening}
        alt="Cover undangan Maestro & Farida"
        eager
        className="absolute left-1/2 top-1/2 max-w-none -translate-x-1/2 -translate-y-1/2 select-none"
        style={{ width: rect.dispW, height: rect.dispH }}
      />

      {/* Nama tamu — persis di bawah "Kepada Yth. / Bapak Ibu Saudara i :" */}
      <div
        className="absolute inset-x-0 z-10 flex justify-center transition-[top] duration-200"
        style={{ top: nameTop }}
      >
        <span
          className="block break-words text-center font-script leading-snug text-[#c07a50] [text-shadow:0_1px_12px_rgba(255,255,255,0.9)]"
          style={{ fontSize: nameSize, maxWidth: nameWidth || undefined }}
        >
          {guestName}
        </span>
      </div>

      {/* Tombol Open — persis di bawah angka tahun */}
      <div
        className="absolute inset-x-0 z-10 flex justify-center transition-[top] duration-200"
        style={{ top: buttonTop }}
      >
        <button
          onClick={onOpen}
          className="animate-soft-pulse flex items-center gap-2 whitespace-nowrap rounded-full bg-[#c07a50] px-6 py-2.5 text-[11px] font-medium tracking-[0.25em] text-white shadow-[0_10px_28px_rgba(192,122,80,0.45)] transition-transform hover:scale-105 active:scale-95"
        >
          <MailOpen className="h-3.5 w-3.5" aria-hidden />
          OPEN
        </button>
      </div>
    </div>
  );
}
