"use client";

import { ASSET } from "@/lib/config";
import SmartImage from "./SmartImage";

/**
 * Slide 5 — Galeri foto (wallpaper BG.jpg).
 * 5 foto pasangan: foto pertama lebar penuh, 4 sisanya grid 2x2.
 * Gaya polaroid: bingkai putih + sudut membulat + bayangan lembut.
 */
export default function GallerySlide() {
  const photos = ASSET.gallery;

  return (
    <section
      className="relative min-h-svh w-full overflow-hidden bg-[#f7f1e6]"
      aria-label="Galeri foto"
    >
      {/* Wallpaper */}
      <SmartImage
        srcs={ASSET.bg}
        alt=""
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-white/20" aria-hidden />

      <div className="relative z-10 flex flex-col items-center px-5 pb-16 pt-[10svh]">
        <p
          className="font-script text-5xl leading-tight text-[#b96a3f] [text-shadow:0_1px_10px_rgba(255,255,255,0.8)]"
        >
          Our Gallery
        </p>
        <p className="mt-1 font-elegant text-xs italic tracking-widest text-[#a58a5f]">
          momen bahagia kami
        </p>

        <div className="mt-7 grid w-full max-w-[400px] grid-cols-2 gap-3">
          {/* Foto pertama — lebar penuh */}
          <figure className="col-span-2 overflow-hidden rounded-2xl border-4 border-white/85 bg-white shadow-[0_14px_36px_rgba(150,110,60,0.28)]">
            <SmartImage
              srcs={photos[0]}
              alt="Foto galeri 1"
              className="block aspect-[2/3] w-full select-none object-cover"
            />
          </figure>

          {photos.slice(1).map((srcs, i) => (
            <figure
              key={i}
              className="overflow-hidden rounded-2xl border-4 border-white/85 bg-white shadow-[0_10px_28px_rgba(150,110,60,0.25)]"
            >
              <SmartImage
                srcs={srcs}
                alt={`Foto galeri ${i + 2}`}
                className="block aspect-[2/3] w-full select-none object-cover"
              />
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
