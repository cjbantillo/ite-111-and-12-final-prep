"use client";

import { useMemo, useState } from "react";
import { CodePane } from "../engine/CodePane";
import { useStepper } from "../engine/useStepper";
import { Console, Segmented, Slider, VarBox, VizFrame } from "../engine/VizFrame";

type Pattern = "triangle" | "table" | "stars";

const PATTERNS: Record<Pattern, { label: string; inner: (i: number, n: number) => number; cell: (i: number, j: number) => string; code: (n: number) => string; width: number }> = {
  triangle: {
    label: "Number triangle",
    inner: (i) => i,
    cell: (_i, j) => String(j),
    width: 1,
    code: (n) => `for (i = 1; i <= ${n}; i++) {
    for (j = 1; j <= i; j++)
        printf("%d", j);
    printf("\\n");
}`,
  },
  table: {
    label: "Times table",
    inner: (_i, n) => n,
    cell: (i, j) => String(i * j),
    width: 4,
    code: (n) => `for (i = 1; i <= ${n}; i++) {
    for (j = 1; j <= ${n}; j++)
        printf("%4d", i * j);
    printf("\\n");
}`,
  },
  stars: {
    label: "Shrinking stars",
    inner: (i, n) => n - i + 1,
    cell: () => "*",
    width: 1,
    code: (n) => `for (i = 1; i <= ${n}; i++) {
    for (j = 1; j <= ${n} - i + 1; j++)
        printf("*");
    printf("\\n");
}`,
  },
};

type Frame = { line: number; i: number | null; j: number | null; filled: number; out: string; note: string; inner: number };

function build(p: Pattern, n: number) {
  const P = PATTERNS[p];
  const order: { i: number; j: number; v: string }[] = [];
  const frames: Frame[] = [];
  let out = "";
  let inner = 0;
  for (let i = 1; i <= n; i++) {
    frames.push({ line: 1, i, j: null, filled: order.length, out, inner, note: `Outer loop: i = ${i}. The inner loop will run ${P.inner(i, n)} time${P.inner(i, n) === 1 ? "" : "s"} for this row.` });
    for (let j = 1; j <= P.inner(i, n); j++) {
      const v = P.cell(i, j);
      order.push({ i, j, v });
      inner++;
      out += P.width > 1 ? v.padStart(P.width) : v;
      frames.push({ line: 3, i, j, filled: order.length, out, inner, note: `Inner loop: i = ${i}, j = ${j} → print ${v}.` });
    }
    out += "\n";
    frames.push({ line: 4, i, j: null, filled: order.length, out, inner, note: `Row ${i} is finished, so print a newline. Back to the outer loop.` });
  }
  frames.push({ line: 5, i: null, j: null, filled: order.length, out, inner, note: `Done. The outer body ran ${n} times; the inner body ran ${inner} times in total.` });
  return { frames, order };
}

export function NestedLoopGrid() {
  const [pattern, setPattern] = useState<Pattern>("triangle");
  const [n, setN] = useState(4);
  const { frames, order } = useMemo(() => build(pattern, n), [pattern, n]);
  const s = useStepper(frames.length, `${pattern}-${n}`);
  const f = frames[s.i];
  const at = new Map(order.map((c, k) => [`${c.i}-${c.j}`, k]));

  return (
    <VizFrame
      title="Nested loops: rows and columns"
      intro="The outer loop picks the row (i); the inner loop walks across it (j). Each green cell is one run of the inner body."
      s={s}
      inputs={
        <>
          <Segmented<Pattern>
            label="Pattern"
            value={pattern}
            onChange={setPattern}
            options={(Object.keys(PATTERNS) as Pattern[]).map((k) => ({ value: k, label: PATTERNS[k].label }))}
          />
          <Slider id="nest-n" label="n =" min={1} max={6} value={n} onChange={setN} />
        </>
      }
      code={<CodePane code={PATTERNS[pattern].code(n)} active={f.line} />}
      stage={
        <div className="rv-stack-y">
          <div className="rv-vars">
            <VarBox name="i (row)" value={f.i ?? "–"} />
            <VarBox name="j (column)" value={f.j ?? "–"} />
            <VarBox name="inner runs" value={f.inner} />
          </div>
          <div className="rv-grid" style={{ gridTemplateColumns: `2.2em repeat(${n}, minmax(0, 1fr))` }} role="img" aria-label={`Grid of ${n} rows showing printed cells`}>
            <span />
            {Array.from({ length: n }, (_, c) => (
              <span key={`h${c}`} className={`rv-grid-h${f.j === c + 1 ? " on" : ""}`}>j={c + 1}</span>
            ))}
            {Array.from({ length: n }, (_, r) => (
              <Row key={r} r={r + 1} n={n} f={f} at={at} order={order} />
            ))}
          </div>
          <Console text={f.out} />
        </div>
      }
      narration={f.note}
    />
  );
}

function Row({ r, n, f, at, order }: { r: number; n: number; f: Frame; at: Map<string, number>; order: { v: string }[] }) {
  return (
    <>
      <span className={`rv-grid-h${f.i === r ? " on" : ""}`}>i={r}</span>
      {Array.from({ length: n }, (_, c) => {
        const k = at.get(`${r}-${c + 1}`);
        const filled = k !== undefined && k < f.filled;
        const cur = k !== undefined && k === f.filled - 1 && f.j !== null;
        return (
          <span key={c} className={`rv-gcell${filled ? " fill" : ""}${cur ? " cur" : ""}${k === undefined ? " skip" : ""}`}>
            {filled ? order[k!].v : ""}
          </span>
        );
      })}
    </>
  );
}
