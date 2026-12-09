"use client";

import { useState } from "react";

export type QuickCheckItem = { q: string; code?: string; options: string[]; answer: number; why: string };

function One({ item, n }: { item: QuickCheckItem; n: number }) {
  const [pick, setPick] = useState<number | null>(null);
  const done = pick !== null;
  const right = pick === item.answer;
  return (
    <div className="rv-qc">
      <p className="rv-qc-q"><b>{n}.</b> {item.q}</p>
      {item.code && <pre className="rv-qc-code">{item.code}</pre>}
      <div className="rv-qc-opts" role="radiogroup" aria-label={`Question ${n}`}>
        {item.options.map((o, k) => {
          const state = !done ? "" : k === item.answer ? "good" : k === pick ? "bad" : "dim";
          return (
            <button key={k} type="button" role="radio" aria-checked={pick === k} disabled={done} className={`rv-qc-opt ${state}`} onClick={() => setPick(k)}>
              <span className="rv-qc-letter">{String.fromCharCode(65 + k)}</span>
              <span>{o}</span>
            </button>
          );
        })}
      </div>
      {done && (
        <div className={`rv-qc-fb ${right ? "good" : "bad"}`} role="status">
          <b>{right ? "Correct." : `Not quite: the answer is ${String.fromCharCode(65 + item.answer)}.`}</b> {item.why}
          {!right && (
            <button type="button" className="rv-link" onClick={() => setPick(null)}>Try again</button>
          )}
        </div>
      )}
    </div>
  );
}

/** A few ungraded practice questions with instant feedback. */
export function QuickCheck({ items }: { items: QuickCheckItem[] }) {
  return (
    <section className="rv-qcs" aria-label="Quick check">
      <h4 className="rv-h4">Quick check</h4>
      <div className="rv-qc-grid">
        {items.map((it, k) => <One key={k} item={it} n={k + 1} />)}
      </div>
    </section>
  );
}
