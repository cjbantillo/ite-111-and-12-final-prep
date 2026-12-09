"use client";

import { useMemo, useState } from "react";
import { CodePane } from "../engine/CodePane";
import { useStepper } from "../engine/useStepper";
import { Console, Segmented, Slider, VarBox, VizFrame } from "../engine/VizFrame";

type Kind = "for" | "while" | "do";
type Phase = "declare" | "init" | "check" | "body" | "update" | "exit";
type Row = { pass: number; i: number; sum: number };
type Frame = { line: number; phase: Phase; i: number | null; sum: number; out: string; cond?: boolean; note: string; rows: Row[] };

const code = (k: Kind, s: number, l: number) =>
  ({
    for: `int i, sum = 0;
for (i = ${s}; i <= ${l}; i++) {
    sum += i;
    printf("%d ", i);
}
printf("\\nsum = %d", sum);`,
    while: `int i = ${s}, sum = 0;
while (i <= ${l}) {
    sum += i;
    printf("%d ", i);
    i++;
}
printf("\\nsum = %d", sum);`,
    do: `int i = ${s}, sum = 0;
do {
    sum += i;
    printf("%d ", i);
    i++;
} while (i <= ${l});
printf("\\nsum = %d", sum);`,
  })[k];

const LINES: Record<Kind, { check: number; body: number; print: number; update: number; exit: number }> = {
  for: { check: 2, body: 3, print: 4, update: 2, exit: 6 },
  while: { check: 2, body: 3, print: 4, update: 5, exit: 7 },
  do: { check: 6, body: 3, print: 4, update: 5, exit: 7 },
};

function build(kind: Kind, start: number, limit: number): Frame[] {
  const L = LINES[kind];
  const frames: Frame[] = [];
  const rows: Row[] = [];
  let i: number | null = null;
  let sum = 0;
  let out = "";
  let pass = 0;
  const push = (line: number, phase: Phase, note: string, cond?: boolean) =>
    frames.push({ line, phase, i, sum, out, cond, note, rows: [...rows] });

  if (kind === "for") {
    push(1, "declare", "Declare i and sum. sum starts at 0; i has no value yet.");
    i = start;
    push(2, "init", `Initialization runs exactly once: i = ${start}.`);
  } else {
    i = start;
    push(1, "init", `Declare and initialize in one line: i = ${start}, sum = 0.`);
  }

  const body = () => {
    pass++;
    sum += i as number;
    rows.push({ pass, i: i as number, sum });
    push(L.body, "body", `Pass ${pass}: sum += ${i}, so sum is now ${sum}.`);
    out += `${i} `;
    push(L.print, "body", `Print ${i} followed by a space.`);
    i = (i as number) + 1;
    push(L.update, "update", `Update: i++ moves i to ${i}. Without this line the loop would never end.`);
  };
  const check = () => {
    const c = (i as number) <= limit;
    push(L.check, "check", `Condition: ${i} <= ${limit} is ${c ? "true, so the body runs" : "false, so the loop ends"}.`, c);
    return c;
  };

  if (kind === "do") {
    push(2, "body", "do-while jumps straight into the body. The condition is only checked at the bottom.");
    do body();
    while (check());
  } else {
    while (check()) body();
  }
  out += `\nsum = ${sum}`;
  push(L.exit, "exit", `After the loop, print the total. The body ran ${pass} time${pass === 1 ? "" : "s"}.`);
  return frames;
}

const PHASES: { id: Phase; label: string }[] = [
  { id: "init", label: "Initialization" },
  { id: "check", label: "Condition" },
  { id: "body", label: "Body" },
  { id: "update", label: "Update" },
  { id: "exit", label: "Done" },
];

export function LoopLab() {
  const [kind, setKind] = useState<Kind>("for");
  const [start, setStart] = useState(1);
  const [limit, setLimit] = useState(4);
  const frames = useMemo(() => build(kind, start, limit), [kind, start, limit]);
  const s = useStepper(frames.length, `${kind}-${start}-${limit}`);
  const f = frames[s.i];

  return (
    <VizFrame
      title="Loop lab: watch the four phases"
      intro={<>Pick a loop, then press Play. Try <b>start 6, end 4</b>: <code>for</code> and <code>while</code> never enter the body, but <code>do-while</code> runs it once.</>}
      s={s}
      inputs={
        <>
          <Segmented<Kind>
            label="Loop type"
            value={kind}
            onChange={setKind}
            options={[
              { value: "for", label: "for" },
              { value: "while", label: "while" },
              { value: "do", label: "do-while" },
            ]}
          />
          <Slider id="loop-start" label="start i =" min={0} max={9} value={start} onChange={setStart} />
          <Slider id="loop-limit" label="end (i <=)" min={0} max={9} value={limit} onChange={setLimit} />
        </>
      }
      code={<CodePane code={code(kind, start, limit)} active={f.line} />}
      stage={
        <div className="rv-stack-y">
          <div className="rv-phases" aria-label="Loop phase">
            {PHASES.map((p) => (
              <span key={p.id} className={`rv-chip${f.phase === p.id || (p.id === "init" && f.phase === "declare") ? " on" : ""}`}>{p.label}</span>
            ))}
          </div>
          <div className="rv-vars">
            <VarBox name="i" value={f.i ?? "?"} />
            <VarBox name="sum" value={f.sum} />
            <div className="rv-var">
              <span className="rv-var-name">i &lt;= {limit}</span>
              <b key={`${s.i}-${f.cond}`} className={`rv-var-val ${f.cond === undefined ? "" : f.cond ? "t" : "f"}`}>
                {f.cond === undefined ? "–" : f.cond ? "true" : "false"}
              </b>
            </div>
          </div>
          <Console text={f.out} />
          <div className="scroll">
            <table className="rv-trace">
              <caption>Trace table</caption>
              <thead><tr><th>Pass</th><th>i</th><th>sum after</th></tr></thead>
              <tbody>
                {f.rows.length === 0 && <tr><td colSpan={3} className="note">No passes yet</td></tr>}
                {f.rows.map((r) => (
                  <tr key={r.pass}><td>{r.pass}</td><td>{r.i}</td><td>{r.sum}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      }
      narration={f.note}
    />
  );
}
