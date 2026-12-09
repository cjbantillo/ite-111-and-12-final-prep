"use client";

import { useMemo, useState } from "react";
import { CodePane } from "../engine/CodePane";
import { VizFrame } from "../engine/VizFrame";

const CODE = `/* A: check every number, no early exit */
for (i = 2; i < n; i++)
    if (n % i == 0) divisors++;

/* B: stop at the first divisor */
for (i = 2; i < n; i++)
    if (n % i == 0) { isPrime = 0; break; }

/* C: stop early AND only go up to sqrt(n) */
for (i = 2; i * i <= n; i++)
    if (n % i == 0) { isPrime = 0; break; }`;

function count(n: number) {
  let a = 0, b = 0, c = 0, prime = n >= 2;
  for (let i = 2; i < n; i++) a++;
  for (let i = 2; i < n; i++) {
    b++;
    if (n % i === 0) { prime = false; break; }
  }
  for (let i = 2; i * i <= n; i++) {
    c++;
    if (n % i === 0) break;
  }
  return { a, b, c, prime };
}

const PRESETS = [97, 1000, 7919, 999983];
const fmt = (x: number) => x.toLocaleString("en-US");

export function OptimizationRace() {
  const [raw, setRaw] = useState("7919");
  const n = Math.max(2, Math.min(2_000_000, parseInt(raw || "2", 10) || 2));
  const r = useMemo(() => count(n), [n]);
  const max = Math.max(r.a, 1);
  const bars = [
    { k: "A", label: "Check everything", v: r.a },
    { k: "B", label: "Stop at first divisor", v: r.b },
    { k: "C", label: "Stop early + only to √n", v: r.c },
  ];

  return (
    <VizFrame
      title="Loop race: same answer, very different work"
      intro="Enter a number and compare how many loop passes each version needs to decide whether it is prime."
      inputs={
        <>
          <label className="rv-slider" htmlFor="race-n">
            <span>n =</span>
            <input id="race-n" type="text" inputMode="numeric" maxLength={7} value={raw} onChange={(e) => setRaw(e.target.value.replace(/\D/g, ""))} className="rv-small-input" />
          </label>
          <div className="row">
            {PRESETS.map((p) => (
              <button key={p} type="button" className="btn ghost small" onClick={() => setRaw(String(p))} aria-pressed={n === p}>{fmt(p)}</button>
            ))}
          </div>
        </>
      }
      code={<CodePane code={CODE} />}
      stage={
        <div className="rv-stack-y">
          <p style={{ margin: 0 }}><b>{fmt(n)}</b> is {r.prime ? <span className="rv-ok">prime</span> : <span className="rv-bad">not prime</span>}.</p>
          <div className="rv-race">
            {bars.map((b) => (
              <div key={b.k} className="rv-race-row">
                <span className="rv-race-label"><b>{b.k}</b> {b.label}</span>
                <div className="rv-race-track"><span className={`rv-race-bar k${b.k}`} style={{ width: `${Math.max(0.6, (b.v / max) * 100)}%` }} /></div>
                <span className="num">{fmt(b.v)}</span>
              </div>
            ))}
          </div>
          <p className="note" style={{ margin: 0 }}>
            {r.c > 0 && r.a / r.c >= 2 ? <>A needs about {fmt(Math.round(r.a / r.c))} times as many passes as C. </> : null}
            For a prime, B never finds a divisor to stop at, so only the √n bound saves work.
          </p>
        </div>
      }
      narration={r.prime ? `Because ${fmt(n)} is prime, no divisor is ever found: A and B both test all ${fmt(r.a)} candidates. C stops at √${fmt(n)} ≈ ${fmt(Math.floor(Math.sqrt(n)))} after ${fmt(r.c)} passes.` : `${fmt(n)} has a divisor, so B and C stop as soon as they find the first one (${fmt(r.b)} and ${fmt(r.c)} passes). A keeps going for all ${fmt(r.a)}.`}
    />
  );
}
