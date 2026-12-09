"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getLockState } from "@/app/actions/exam";
import { VIOLATION_LIMIT, type LockState, type ViolationReason } from "@/lib/exam/lockdown";

/** How long the window may lose focus before it counts (ignores brief system pop-ups). */
const BLUR_GRACE_MS = 600;
/** fetch keepalive bodies are capped at 64 KB by browsers. */
const KEEPALIVE_MAX = 60_000;

export type LockNotice = { kind: "warn" | "submitted"; reason: ViolationReason; simulated?: boolean };

const newId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;

/**
 * Exam lock: leaving the page (tab/app switch, minimize, screen lock, reload, clicking outside the window)
 * is reported to the server. The first time is a warning; the second submits the exam.
 * Copy, paste, drag-and-drop and the context menu are blocked. In preview mode nothing is sent:
 * the admin sees what a student would see.
 */
export function useLockdown({
  enabled,
  preview,
  initialCount,
  getAnswers,
}: {
  enabled: boolean;
  preview: boolean;
  initialCount: number;
  getAnswers: () => { written: unknown; code: unknown };
}) {
  const [count, setCount] = useState(initialCount);
  const [notice, setNotice] = useState<LockNotice | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const away = useRef(false);
  const pending = useRef<{ id: string; reason: ViolationReason; acked: boolean } | null>(null);
  const countRef = useRef(initialCount);
  const answersRef = useRef(getAnswers);
  answersRef.current = getAnswers;

  const apply = useCallback((s: LockState, reason: ViolationReason) => {
    countRef.current = s.count;
    setCount(s.count);
    if (s.state === "submitted") {
      setSubmitted(true);
      setNotice({ kind: "submitted", reason });
    }
  }, []);

  const send = useCallback(
    async (id: string, reason: ViolationReason) => {
      let body = JSON.stringify({ id, reason, ...answersRef.current() });
      if (body.length > KEEPALIVE_MAX) body = JSON.stringify({ id, reason }); // server uses the last autosave
      const res = await fetch("/exam/lockdown", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body,
        keepalive: true,
        credentials: "same-origin",
      });
      if (!res.ok) throw new Error(String(res.status));
      return (await res.json()) as LockState;
    },
    [],
  );

  const report = useCallback(
    (reason: ViolationReason) => {
      if (away.current || submitted) return;
      away.current = true;
      if (preview) {
        const n = countRef.current + 1;
        countRef.current = n;
        setCount(n);
        pending.current = { id: "", reason, acked: true };
        return;
      }
      const p = { id: newId(), reason, acked: false };
      pending.current = p;
      send(p.id, reason)
        .then((s) => {
          p.acked = true;
          apply(s, reason);
        })
        .catch(() => {});
    },
    [preview, submitted, send, apply],
  );

  // Back on the page: show the warning, and make sure the server heard about it.
  const back = useCallback(async () => {
    if (!away.current) return;
    if (document.visibilityState !== "visible" || !document.hasFocus()) return;
    away.current = false;
    const p = pending.current;
    pending.current = null;
    if (!p) return;

    if (preview) {
      const n = countRef.current;
      setNotice({ kind: n >= VIOLATION_LIMIT ? "submitted" : "warn", reason: p.reason, simulated: true });
      return;
    }
    try {
      // Resend if the first report was lost (same id, so it never counts twice).
      const s = p.acked ? await getLockState() : await send(p.id, p.reason);
      apply(s, p.reason);
      if (s.state === "in_progress") setNotice({ kind: "warn", reason: p.reason });
    } catch {
      setNotice({ kind: "warn", reason: p.reason });
    }
  }, [preview, send, apply]);

  useEffect(() => {
    if (!enabled) return;

    const onVisibility = () => {
      if (document.visibilityState === "hidden") report("hidden");
      else void back();
    };
    let blurTimer: ReturnType<typeof setTimeout> | undefined;
    const onBlur = () => {
      clearTimeout(blurTimer);
      blurTimer = setTimeout(() => {
        if (document.visibilityState === "visible" && !document.hasFocus()) report("blur");
      }, BLUR_GRACE_MS);
    };
    const onFocus = () => {
      clearTimeout(blurTimer);
      void back();
    };
    const onPageHide = () => report("hidden");
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    const block = (e: Event) => e.preventDefault();
    const onBeforeInput = (e: InputEvent) => {
      if (e.inputType === "insertFromPaste" || e.inputType === "insertFromDrop" || e.inputType === "insertFromPasteAsQuotation") {
        e.preventDefault();
      }
    };

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("blur", onBlur);
    window.addEventListener("focus", onFocus);
    window.addEventListener("pagehide", onPageHide);
    window.addEventListener("beforeunload", onBeforeUnload);
    const blocked = ["copy", "cut", "paste", "drop", "dragstart", "contextmenu"] as const;
    blocked.forEach((t) => document.addEventListener(t, block, true));
    document.addEventListener("beforeinput", onBeforeInput, true);
    const root = document.documentElement.classList;
    root.add("exam-locked");
    if (!preview) root.add("exam-student"); // hide top-bar links and logout during a real exam

    return () => {
      clearTimeout(blurTimer);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("pagehide", onPageHide);
      window.removeEventListener("beforeunload", onBeforeUnload);
      blocked.forEach((t) => document.removeEventListener(t, block, true));
      document.removeEventListener("beforeinput", onBeforeInput, true);
      root.remove("exam-locked", "exam-student");
    };
  }, [enabled, preview, report, back]);

  // Keep a phone's screen on, so an auto-lock while thinking doesn't count as leaving.
  useEffect(() => {
    if (!enabled || !("wakeLock" in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    let stopped = false;
    const acquire = async () => {
      try {
        if (document.visibilityState === "visible" && !lock) {
          lock = await navigator.wakeLock.request("screen");
          lock.addEventListener("release", () => (lock = null));
          if (stopped) void lock.release();
        }
      } catch {}
    };
    void acquire();
    document.addEventListener("visibilitychange", acquire);
    return () => {
      stopped = true;
      document.removeEventListener("visibilitychange", acquire);
      void lock?.release();
    };
  }, [enabled]);

  const dismiss = () => setNotice(null);
  const resetPreview = () => {
    countRef.current = 0;
    setCount(0);
    setNotice(null);
    setSubmitted(false);
  };

  return { count, notice, submitted, dismiss, resetPreview, warningsLeft: Math.max(0, VIOLATION_LIMIT - 1 - count) };
}
