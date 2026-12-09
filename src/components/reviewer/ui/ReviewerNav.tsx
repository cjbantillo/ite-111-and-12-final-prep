"use client";

import { useEffect, useState } from "react";

export type NavItem = { id: string; label: string; ite12?: boolean };

/** Sticky topic bar with scroll progress and the current section highlighted. */
export function ReviewerNav({ items }: { items: NavItem[] }) {
  const [active, setActive] = useState(items[0]?.id);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter((x): x is HTMLElement => !!x);
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (vis[0]) setActive(vis[0].target.id);
      },
      { rootMargin: "-20% 0px -65% 0px" },
    );
    els.forEach((el) => io.observe(el));
    const onScroll = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      setProgress(max > 0 ? h.scrollTop / max : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [items]);

  return (
    <nav className="rv-nav" aria-label="Reviewer topics">
      <div className="rv-nav-in">
        {items.map((i, k) => (
          <a key={i.id} href={`#${i.id}`} aria-current={active === i.id ? "true" : undefined}>
            <span className="rv-nav-n">{k + 1}</span>
            {i.label}
            {i.ite12 && <span className="rv-nav-tag">ITE 12</span>}
          </a>
        ))}
      </div>
      <span className="rv-nav-progress" style={{ transform: `scaleX(${progress})` }} aria-hidden />
    </nav>
  );
}
