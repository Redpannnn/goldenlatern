"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Volume2, VolumeX } from "lucide-react";
import { ASSET } from "@/lib/config";
import CoverSlide from "./CoverSlide";
import ImageSlide from "./ImageSlide";
import EventSlide from "./EventSlide";
import GallerySlide from "./GallerySlide";
import RsvpSlide from "./RsvpSlide";

type Phase = "cover" | "fading" | "open";

export default function Invitation() {
  const searchParams = useSearchParams();
  const code = (searchParams.get("to") ?? "").trim();

  /** cover → fading (fade-out 700ms) → open (cover unmount permanen) */
  const [phase, setPhase] = useState<Phase>("cover");
  const [isPlaying, setIsPlaying] = useState(false);
  const [resolvedName, setResolvedName] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const literalName = code
    ? decodeURIComponent(code).replace(/\+/g, " ")
    : "Tamu Undangan";
  const guestName = resolvedName ?? literalName;

  // Resolusi nama tamu dari database: /?to=<kode> → nama lengkap
  useEffect(() => {
    if (!code) return;
    let alive = true;
    fetch(`/api/guests/lookup?code=${encodeURIComponent(code.toLowerCase())}`)
      .then((r) => r.json())
      .then((data: { name?: string | null }) => {
        if (alive) setResolvedName(data?.name ?? literalName);
      })
      .catch(() => {
        if (alive) setResolvedName(literalName);
      });
    return () => {
      alive = false;
    };
  }, [code, literalName]);

  // Kunci scroll selagi cover masih tampil (slide 1 belum di-open)
  useEffect(() => {
    document.body.style.overflow = phase === "cover" ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [phase]);

  const playMusic = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = false;
    audio.volume = 1;
    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => setIsPlaying(true))
        .catch((err) => {
          console.warn("Autoplay tertahan browser:", err);
          setIsPlaying(false);
        });
    }
  };

  /**
   * Tombol Open di slide 1:
   *  1. musik langsung play (dadahan dari klik user — diizinkan browser)
   *  2. cover fade-out lalu tidak pernah muncul lagi (slide 2 ke atas)
   */
  const handleOpen = () => {
    if (phase !== "cover") return;
    playMusic();
    window.scrollTo(0, 0);
    setPhase("fading");
    setTimeout(() => setPhase("open"), 700);
  };

  // Fallback jika sentuhan pertama tertahan kebijakan browser
  useEffect(() => {
    if (phase === "cover" || isPlaying) return;

    const unlockAudio = () => {
      const audio = audioRef.current;
      if (audio && audio.paused) {
        audio
          .play()
          .then(() => setIsPlaying(true))
          .catch(() => {});
      }
    };

    window.addEventListener("touchstart", unlockAudio, { once: true });
    window.addEventListener("click", unlockAudio, { once: true });

    return () => {
      window.removeEventListener("touchstart", unlockAudio);
      window.removeEventListener("click", unlockAudio);
    };
  }, [phase, isPlaying]);

  const toggleMusic = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!audio.paused) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {});
    }
  };

  return (
    <div className="min-h-svh w-full bg-[#f7f1e6]">
      {/* Elemen audio — sumber dari config ASSET.music */}
      <audio
        ref={audioRef}
        src={ASSET.music[0]}
        loop
        preload="auto"
        playsInline
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onError={() => console.warn("Gagal memuat musik:", ASSET.music[0])}
      />

      {/* Slide 1 — cover (hilang permanen setelah open) */}
      {phase !== "open" && (
        <CoverSlide
          guestName={guestName}
          onOpen={handleOpen}
          fading={phase === "fading"}
        />
      )}

      {/* Slide 2-7 — cukup di-scroll */}
      {phase !== "cover" && (
        <main className="relative mx-auto w-full max-w-[480px] shadow-[0_0_60px_rgba(150,110,60,0.18)]">
          {/* Slide 2 — Doa */}
          <ImageSlide srcs={ASSET.doa} alt="Doa untuk kedua mempelai" eager />

          {/* Slide 3 — Mempelai */}
          <ImageSlide srcs={ASSET.couple} alt="Mempelai Maestro & Farida" />

          {/* Slide 4 — Akad & Resepsi + Maps + Countdown */}
          <EventSlide />

          {/* Slide 5 — Galeri foto */}
          <GallerySlide />

          {/* Slide 6 — RSVP & Ucapan */}
          <RsvpSlide guestName={guestName} />

          {/* Slide 7 — Penutup */}
          <ImageSlide srcs={ASSET.closing} alt="Penutup — Maestro & Farida" />

          {/* Tombol melayang Play/Pause musik */}
          <button
            type="button"
            onClick={toggleMusic}
            aria-label={isPlaying ? "Matikan musik" : "Putar musik"}
            className="fixed bottom-5 right-5 z-50 flex h-11 w-11 items-center justify-center rounded-full border border-white/75 bg-[#c07a50]/90 text-white shadow-lg backdrop-blur-md transition hover:opacity-90 active:scale-95"
          >
            {isPlaying ? (
              <Volume2 className="h-5 w-5 animate-pulse" aria-hidden />
            ) : (
              <VolumeX className="h-5 w-5" aria-hidden />
            )}
          </button>
        </main>
      )}
    </div>
  );
}
