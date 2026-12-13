"use client";

import { useState } from "react";
import SmartImage from "./SmartImage";

type ImageSlideProps = {
  /** Fallback chain sumber gambar (CDN → RAW). */
  srcs?: readonly string[];
  alt: string;
  eager?: boolean;
  /** Warna placeholder selagi gambar belum ter-load. */
  bg?: string;
};

/**
 * Section gambar dengan tinggi natural (mengikuti rasio asli gambar 9:16).
 * Dipakai untuk slide yang isinya murni gambar: DOA, COUPLE, CLOSING.
 */
export default function ImageSlide({
  srcs,
  alt,
  eager = false,
  bg = "#faf4e8",
}: ImageSlideProps) {
  const [loaded, setLoaded] = useState(false);

  // Pengaman: jika srcs kosong/undefined, jangan render apa-apa agar tidak crash
  if (!srcs || srcs.length === 0) return null;

  return (
    <section
      className="relative w-full overflow-hidden"
      style={{ backgroundColor: bg }}
      aria-label={alt}
    >
      <SmartImage
        srcs={srcs}
        alt={alt}
        eager={eager}
        onLoaded={() => setLoaded(true)}
        className={`block h-auto w-full select-none transition-opacity duration-700 ${
          loaded ? "opacity-100" : "opacity-0"
        }`}
      />
    </section>
  );
}
