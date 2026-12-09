"use client";

import { useState } from "react";
import { CodePane } from "../engine/CodePane";
import { Console, VizFrame } from "../engine/VizFrame";

const CODE = `int calls = 0;                /* global: whole program */

void counter(void) {
    static int c = 0;         /* created once, kept */
    int d = 0;                /* created fresh each call */
    c++;
    d++;
    calls++;
    printf("c=%d d=%d\\n", c, d);
}`;

export function StaticCounter() {
  const [n, setN] = useState(0);
  const log = Array.from({ length: n }, (_, k) => `c=${k + 1} d=1`).join("\n");

  return (
    <VizFrame
      title="Local, static and global: who remembers?"
      intro="Call the function a few times. A local is reborn every call; a static local and a global keep their values."
      code={<CodePane code={CODE} active={n === 0 ? undefined : 9} />}
      stage={
        <div className="rv-stack-y">
          <div className="row">
            <button type="button" className="btn" onClick={() => setN((x) => x + 1)}>Call counter()</button>
            <button type="button" className="btn ghost" onClick={() => setN(0)} disabled={n === 0}>Restart program</button>
          </div>
          <div className="rv-memory">
            <div className="rv-mem-zone">
              <span className="rv-mem-label">Lives for the whole program</span>
              <div className="rv-vars">
                <div className="rv-var"><span className="rv-var-name">calls (global)</span><b key={`g${n}`} className="rv-var-val">{n}</b></div>
                <div className="rv-var"><span className="rv-var-name">c (static)</span><b key={`c${n}`} className="rv-var-val">{n}</b></div>
              </div>
            </div>
            <div className="rv-mem-zone stack">
              <span className="rv-mem-label">Stack frame of the current call</span>
              {n === 0 ? (
                <p className="note">No call yet. Press the button.</p>
              ) : (
                <div key={n} className="rv-frame fresh">
                  <span className="rv-frame-fn">counter() · call #{n}</span>
                  <div className="rv-frame-vars">
                    <span className="rv-slot"><span className="rv-slot-name">d</span><b className="flash">1</b></span>
                  </div>
                  <span className="rv-copy-tag">starts at 0 again</span>
                </div>
              )}
            </div>
          </div>
          <Console text={log} />
        </div>
      }
      narration={
        n === 0
          ? "Nothing has run yet."
          : n === 1
            ? "First call: c and d both go from 0 to 1."
            : `Call #${n}: c kept counting to ${n} because static variables survive between calls, but d was created again at 0, so it prints 1 every time.`
      }
    />
  );
}
