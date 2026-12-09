"use client";

import { useEffect, useRef, useState } from "react";

const ANNOUNCE_AT = [30, 10, 5, 1]; // minutes left, read out by screen readers

const pad = (n: number) => String(n).padStart(2, "0");
function clock(ms: number) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return h ? `${h}:${pad(m)}:${pad(s % 60)}` : `${pad(m)}:${pad(s % 60)}`;
}

/** Countdown to `deadline` (epoch ms on this device's clock). Calls onExpire once at zero. */
export function ExamTimer({ deadline, onExpire }: { deadline: number; onExpire: () => void }) {
  const [left, setLeft] = useState<number | null>(null); // null until mounted, to avoid a hydration mismatch
  const [said, setSaid] = useState("");
  const fired = useRef(false);
  const announced = useRef(new Set<number>());
  const expire = useRef(onExpire);
  expire.current = onExpire;

  useEffect(() => {
    const tick = () => {
      const ms = deadline - Date.now();
      setLeft(ms);
      const min = Math.ceil(ms / 60_000);
      for (const a of ANNOUNCE_AT) {
        if (min <= a && ms > 0 && !announced.current.has(a)) {
          announced.current.add(a);
          if (min === a) setSaid(`${a} minute${a > 1 ? "s" : ""} left`);
        }
      }
      if (ms <= 0 && !fired.current) {
        fired.current = true;
        setSaid("Time is up");
        expire.current();
      }
    };
    tick();
    const t = setInterval(tick, 1000);
    // Timers pause in background tabs: re-check as soon as the page is visible again.
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [deadline]);

  const level = left === null ? "" : left <= 60_000 ? " crit" : left <= 5 * 60_000 ? " low" : "";
  return (
    <span className={`timer${level}`} role="timer" aria-label="Time left">
      <span aria-hidden className="timer-k">Time left</span>
      <b>{left === null ? "--:--" : clock(left)}</b>
      <span className="sr-only" aria-live="assertive">{said}</span>
    </span>
  );
}
