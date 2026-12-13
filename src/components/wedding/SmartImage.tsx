"use client";

import { useEffect, useRef, useState } from "react";

type SmartImageProps = {
  /** Daftar sumber gambar — kalau gagal load, otomatis coba sumber berikutnya. */
  srcs: readonly string[];
  alt?: string;
  className?: string;
  style?: React.CSSProperties;
  eager?: boolean;
  /** Dipanggil sekali saat gambar pertama berhasil tampil. */
  onLoaded?: () => void;
};

/**
 * Image dengan fallback chain: jsDelivr → raw GitHub.
 * Kalau CDN utama gagal/rate-limit, otomatis pindah ke sumber berikutnya.
 *
 * Catatan: gambar eager di atas-the-fold bisa selesai load SEBELUM React
 * hydration memasang handler onLoad (SSR race). Karena itu saat mount kita
 * cek img.complete langsung — penting untuk fade-in cover undangan.
 */
export default function SmartImage({
  srcs,
  alt = "",
  className = "",
  style,
  eager = false,
  onLoaded,
}: SmartImageProps) {
  const [idx, setIdx] = useState(0);
  const [done, setDone] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const src = srcs[Math.min(idx, srcs.length - 1)];

  useEffect(() => {
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      setDone(true);
      onLoaded?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <img
      ref={imgRef}
      src={src}
      alt={alt}
      className={className}
      style={style}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      draggable={false}
      onLoad={() => {
        setDone(true);
        onLoaded?.();
      }}
      onError={() => {
        setIdx((i) => (i < srcs.length - 1 ? i + 1 : i));
      }}
      data-loaded={done ? "true" : "false"}
    />
  );
}
