"use client";

import { useEffect, useState } from "react";

/**
 * Drives a precomputed list of animation frames.
 * `resetKey` changes whenever the frames are rebuilt (new inputs), which rewinds to step 1.
 */
export function useStepper(total: number, resetKey: string) {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);

  useEffect(() => {
    setI(0);
    setPlaying(false);
  }, [resetKey]);

  const last = Math.max(0, total - 1);
  const idx = Math.min(i, last);

  useEffect(() => {
    if (!playing) return;
    if (idx >= last) {
      setPlaying(false);
      return;
    }
    const t = window.setTimeout(() => setI((x) => Math.min(x + 1, last)), 1100 / speed);
    return () => window.clearTimeout(t);
  }, [playing, idx, last, speed]);

  return {
    i: idx,
    total,
    playing,
    speed,
    setSpeed,
    atStart: idx === 0,
    atEnd: idx >= last,
    toggle: () => {
      if (idx >= last) {
        setI(0);
        setPlaying(true);
      } else setPlaying((p) => !p);
    },
    next: () => {
      setPlaying(false);
      setI((x) => Math.min(x + 1, last));
    },
    prev: () => {
      setPlaying(false);
      setI((x) => Math.max(x - 1, 0));
    },
    reset: () => {
      setPlaying(false);
      setI(0);
    },
  };
}

export type Stepper = ReturnType<typeof useStepper>;
