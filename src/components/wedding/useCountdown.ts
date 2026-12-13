"use client";

import { useEffect, useMemo, useState } from "react";

export type Countdown = {
  d: number;
  h: number;
  m: number;
  s: number;
  done: boolean;
};

function compute(target: number): Countdown {
  const diff = Math.max(0, target - Date.now());
  return {
    d: Math.floor(diff / 86_400_000),
    h: Math.floor(diff / 3_600_000) % 24,
    m: Math.floor(diff / 60_000) % 60,
    s: Math.floor(diff / 1000) % 60,
    done: diff <= 0,
  };
}

/** Countdown per detik menuju tanggal target (akad nikah). */
export function useCountdown(targetISO: string): Countdown {
  const target = useMemo(() => new Date(targetISO).getTime(), [targetISO]);
  const [t, setT] = useState<Countdown>(() => compute(target));

  useEffect(() => {
    const id = setInterval(() => setT(compute(target)), 1000);
    return () => clearInterval(id);
  }, [target]);

  return t;
}
