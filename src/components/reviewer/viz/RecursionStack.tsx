"use client";

import { useMemo, useState } from "react";
import { CodePane } from "../engine/CodePane";
import { useStepper } from "../engine/useStepper";
import { Console, Segmented, Slider, VizFrame } from "../engine/VizFrame";

type Mode = "fact" | "digits";
type SF = { n: number; ret?: number; waitingOn?: string };
type Frame = { line: number; stack: SF[]; out: string; note: string; calls: number };

const SPEC: Record<
  Mode,
  {
    name: string;
    code: (n: number) => string;
    isBase: (n: number) => boolean;
    baseVal: (n: number) => number;
    baseText: (n: number) => string;
    next: (n: number) => number;
    combine: (n: number, sub: number) => number;
    combineText: (n: number, sub: number) => string;
  }
> = {
  fact: {
    name: "fact",
    code: (n) => `int fact(int n) {
    if (n <= 1) return 1;          /* base case */
    return n * fact(n - 1);        /* recursive step */
}

int main(void) {
    printf("%d", fact(${n}));
    return 0;
}`,
    isBase: (n) => n <= 1,
    baseVal: () => 1,
    baseText: (n) => `${n} <= 1`,
    next: (n) => n - 1,
    combine: (n, sub) => n * sub,
    combineText: (n, sub) => `${n} × ${sub}`,
  },
  digits: {
    name: "sumDigits",
    code: (n) => `int sumDigits(int n) {
    if (n < 10) return n;                 /* base case */
    return n % 10 + sumDigits(n / 10);    /* recursive step */
}

int main(void) {
    printf("%d", sumDigits(${n}));
    return 0;
}`,
    isBase: (n) => n < 10,
    baseVal: (n) => n,
    baseText: (n) => `${n} < 10`,
    next: (n) => Math.floor(n / 10),
    combine: (n, sub) => (n % 10) + sub,
    combineText: (n, sub) => `${n % 10} + ${sub}`,
  },
};

function build(mode: Mode, start: number): Frame[] {
  const S = SPEC[mode];
  const stack: SF[] = [];
  const frames: Frame[] = [];
  let out = "";
  let calls = 0;
  const snap = (line: number, note: string) => frames.push({ line, note, out, calls, stack: stack.map((x) => ({ ...x })) });

  snap(7, `main calls ${S.name}(${start}).`);
  const call = (n: number): number => {
    calls++;
    stack.push({ n });
    const top = () => stack[stack.length - 1];
    snap(1, `Enter ${S.name}(${n}). This call gets its own copy of n = ${n} on top of the stack.`);
    if (S.isBase(n)) {
      const r = S.baseVal(n);
      top().ret = r;
      snap(2, `Base case: ${S.baseText(n)} is true, so return ${r} without calling again. Now the stack unwinds.`);
      stack.pop();
      return r;
    }
    snap(2, `Base case? ${S.baseText(n)} is false, so keep going.`);
    const nx = S.next(n);
    top().waitingOn = `${S.name}(${nx})`;
    snap(3, `Recursive step: this call pauses and waits for ${S.name}(${nx}), a smaller problem.`);
    const sub = call(nx);
    const r = S.combine(n, sub);
    top().waitingOn = undefined;
    top().ret = r;
    snap(3, `${S.name}(${nx}) returned ${sub}, so ${S.combineText(n, sub)} = ${r}. Return ${r} to the caller.`);
    stack.pop();
    return r;
  };
  const res = call(start);
  out = String(res);
  snap(7, `Back in main: print ${res}. ${calls} calls were stacked up, then unwound in reverse order.`);
  return frames;
}

export function RecursionStack() {
  const [mode, setMode] = useState<Mode>("fact");
  const [n, setN] = useState(4);
  const [digits, setDigits] = useState("4096");
  const value = mode === "fact" ? n : Math.max(0, Math.min(999999, parseInt(digits || "0", 10) || 0));
  const frames = useMemo(() => build(mode, value), [mode, value]);
  const s = useStepper(frames.length, `${mode}-${value}`);
  const f = frames[s.i];
  const S = SPEC[mode];

  return (
    <VizFrame
      title="Recursion: the stack grows, then unwinds"
      intro="Each call waits on top of the one before it. The base case is the floor that stops the fall."
      s={s}
      inputs={
        <>
          <Segmented<Mode>
            label="Function"
            value={mode}
            onChange={setMode}
            options={[
              { value: "fact", label: "factorial" },
              { value: "digits", label: "sum of digits" },
            ]}
          />
          {mode === "fact" ? (
            <Slider id="rec-n" label="n =" min={1} max={7} value={n} onChange={setN} />
          ) : (
            <label className="rv-slider" htmlFor="rec-digits">
              <span>number</span>
              <input
                id="rec-digits"
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={digits}
                onChange={(e) => setDigits(e.target.value.replace(/\D/g, ""))}
                className="rv-small-input"
              />
            </label>
          )}
        </>
      }
      code={<CodePane code={S.code(value)} active={f.line} />}
      stage={
        <div className="rv-stack-y">
          <div className="rv-callstack" aria-label="Call stack, newest call on top">
            <div className="rv-frame main"><span className="rv-frame-fn">main()</span></div>
            {f.stack.map((fr, k) => (
              <div key={`${k}-${fr.n}`} className={`rv-frame fresh${fr.ret !== undefined ? " done" : ""}`}>
                <span className="rv-frame-fn">{S.name}(n = {fr.n})</span>
                <span className="rv-frame-status">
                  {fr.ret !== undefined ? <>returns <b className="flash">{fr.ret}</b></> : fr.waitingOn ? <>waiting for {fr.waitingOn}…</> : "running"}
                </span>
              </div>
            ))}
          </div>
          <div className="rv-vars">
            <div className="rv-var"><span className="rv-var-name">stack depth</span><b key={f.stack.length} className="rv-var-val">{f.stack.length}</b></div>
            <div className="rv-var"><span className="rv-var-name">calls so far</span><b key={f.calls} className="rv-var-val">{f.calls}</b></div>
          </div>
          <Console text={f.out} />
        </div>
      }
      narration={f.note}
    />
  );
}
