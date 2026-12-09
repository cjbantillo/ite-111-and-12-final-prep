"use client";

import { useMemo, useState } from "react";
import { CodePane } from "../engine/CodePane";
import { useStepper } from "../engine/useStepper";
import { Console, Segmented, VarBox, VizFrame } from "../engine/VizFrame";

type Op = "sum" | "max" | "reverse" | "search";
type Item = { id: number; v: number };
type Frame = {
  line: number;
  order: Item[];
  ptr: number | null;
  ptr2: number | null;
  hi: number[];
  vars: [string, string | number][];
  note: string;
  out: string;
};

const CODE: Record<Op, string> = {
  sum: `int i, sum = 0;
for (i = 0; i < n; i++)
    sum += a[i];
printf("average = %.2f", (float)sum / n);`,
  max: `int i, max = a[0];
for (i = 1; i < n; i++)
    if (a[i] > max)
        max = a[i];
printf("max = %d", max);`,
  reverse: `int i, t;
for (i = 0; i < n / 2; i++) {
    t = a[i];                 /* swap the two ends */
    a[i] = a[n - 1 - i];
    a[n - 1 - i] = t;
}`,
  search: `int i, found = 0;
for (i = 0; i < n; i++)
    if (a[i] == target) {
        printf("found at index %d\\n", i);
        found = 1;
    }
if (!found) printf("not found\\n");`,
};

function build(op: Op, values: number[], target: number): Frame[] {
  const n = values.length;
  let order: Item[] = values.map((v, id) => ({ id, v }));
  const frames: Frame[] = [];
  let out = "";
  const push = (line: number, note: string, ptr: number | null, vars: [string, string | number][], hi: number[] = [], ptr2: number | null = null) =>
    frames.push({ line, order: order.map((x) => ({ ...x })), ptr, ptr2, hi, vars, note, out });

  if (op === "sum") {
    let sum = 0;
    push(1, "Start the accumulator at 0. Forgetting this gives a garbage total.", null, [["i", "–"], ["sum", 0]]);
    for (let i = 0; i < n; i++) {
      sum += order[i].v;
      push(3, `i = ${i}: add a[${i}] = ${order[i].v}, so sum = ${sum}.`, i, [["i", i], ["sum", sum]]);
    }
    out = `average = ${(sum / n).toFixed(2)}`;
    push(4, `Loop ended at i = ${n} (i < n is false). Cast to float before dividing, or ${sum} / ${n} would drop the decimals.`, null, [["i", n], ["sum", sum]]);
  } else if (op === "max") {
    let max = order[0].v;
    let at = 0;
    push(1, `Assume the first element is the largest: max = a[0] = ${max}.`, 0, [["i", "–"], ["max", max]], [0]);
    for (let i = 1; i < n; i++) {
      const bigger = order[i].v > max;
      push(3, `i = ${i}: is ${order[i].v} > ${max}? ${bigger ? "Yes." : "No, keep the current max."}`, i, [["i", i], ["max", max]], [at]);
      if (bigger) {
        max = order[i].v;
        at = i;
        push(4, `New max = ${max} (at index ${i}).`, i, [["i", i], ["max", max]], [at]);
      }
    }
    out = `max = ${max}`;
    push(5, `Done: the largest value is ${max}, found at index ${at}.`, null, [["i", n], ["max", max]], [at]);
  } else if (op === "reverse") {
    push(1, `Swap pairs from both ends toward the middle: n / 2 = ${Math.floor(n / 2)} swaps.`, null, [["i", "–"], ["t", "–"]]);
    for (let i = 0; i < Math.floor(n / 2); i++) {
      const j = n - 1 - i;
      push(2, `i = ${i}: swap a[${i}] and a[${j}].`, i, [["i", i], ["t", "–"]], [], j);
      const t = order[i].v;
      push(3, `t = a[${i}] saves ${t} so it isn’t lost.`, i, [["i", i], ["t", t]], [], j);
      [order[i], order[j]] = [order[j], order[i]];
      order = [...order];
      push(5, `a[${i}] and a[${j}] trade places.`, i, [["i", i], ["t", t]], [i, j], j);
    }
    out = order.map((x) => x.v).join(" ");
    push(6, `Stop at i = ${Math.floor(n / 2)}. Going further would swap everything back!`, null, [["i", Math.floor(n / 2)], ["t", "–"]], order.map((_, k) => k));
  } else {
    let found = 0;
    const hits: number[] = [];
    push(1, `Look for ${target}. The flag found starts at 0 (false).`, null, [["i", "–"], ["found", 0]]);
    for (let i = 0; i < n; i++) {
      const hit = order[i].v === target;
      push(3, `i = ${i}: is a[${i}] (${order[i].v}) == ${target}? ${hit ? "Yes!" : "No."}`, i, [["i", i], ["found", found]], hits);
      if (hit) {
        hits.push(i);
        found = 1;
        out += `found at index ${i}\n`;
        push(5, `Print the index and set found = 1. Keep looking for more matches.`, i, [["i", i], ["found", found]], [...hits]);
      }
    }
    if (!found) out += "not found\n";
    push(7, found ? `Done: ${target} appears ${hits.length} time${hits.length === 1 ? "" : "s"}.` : `The loop finished without a match, so found is still 0: print not found.`, null, [["i", n], ["found", found]], hits);
  }
  return frames;
}

const parse = (s: string) =>
  s
    .split(/[\s,]+/)
    .map((x) => parseInt(x, 10))
    .filter((x) => Number.isFinite(x))
    .map((x) => Math.max(-99, Math.min(999, x)))
    .slice(0, 8);

export function ArrayLab() {
  const [op, setOp] = useState<Op>("max");
  const [text, setText] = useState("18, 25, 12, 25, 20, 9");
  const [target, setTarget] = useState("25");
  const parsed = parse(text);
  const values = parsed.length >= 2 ? parsed : [18, 25, 12, 25, 20, 9];
  const t = parseInt(target, 10) || 0;
  const key = `${op}-${values.join(",")}-${t}`;
  const frames = useMemo(() => build(op, values, t), [key]); // eslint-disable-line react-hooks/exhaustive-deps
  const s = useStepper(frames.length, key);
  const f = frames[s.i];
  const n = values.length;

  const shuffle = () => setText(Array.from({ length: 6 }, () => Math.floor(Math.random() * 50) + 1).join(", "));

  return (
    <VizFrame
      title="Array lab: one name, many numbered boxes"
      intro="The arrow is the loop index i. Edit the values, pick an algorithm, and watch it walk the array."
      s={s}
      inputs={
        <>
          <Segmented<Op>
            label="Algorithm"
            value={op}
            onChange={setOp}
            options={[
              { value: "sum", label: "sum & average" },
              { value: "max", label: "find max" },
              { value: "reverse", label: "reverse" },
              { value: "search", label: "search" },
            ]}
          />
          <label className="rv-slider grow" htmlFor="arr-values">
            <span>values (2–8)</span>
            <input id="arr-values" type="text" value={text} onChange={(e) => setText(e.target.value)} className="rv-small-input wide" />
          </label>
          {op === "search" && (
            <label className="rv-slider" htmlFor="arr-target">
              <span>target</span>
              <input id="arr-target" type="text" inputMode="numeric" value={target} onChange={(e) => setTarget(e.target.value.replace(/[^\d-]/g, "").slice(0, 4))} className="rv-small-input" />
            </label>
          )}
          <button type="button" className="btn ghost small" onClick={shuffle}>Random values</button>
        </>
      }
      code={<CodePane code={CODE[op]} active={f.line} />}
      stage={
        <div className="rv-stack-y">
          <div className="scroll">
            <div className="rv-arr" style={{ ["--n" as string]: n, minWidth: n * 52 }} role="img" aria-label={`Array: ${f.order.map((x) => x.v).join(", ")}`}>
              {[...f.order]
                .map((item, pos) => ({ item, pos }))
                .sort((a, b) => a.item.id - b.item.id)
                .map(({ item, pos }) => (
                  <div key={item.id} className="rv-arr-cell" style={{ ["--pos" as string]: pos }}>
                    <span className={`rv-box${f.hi.includes(pos) ? " hi" : ""}${f.ptr === pos || f.ptr2 === pos ? " cur" : ""}`}>{item.v}</span>
                  </div>
                ))}
              {Array.from({ length: n }, (_, k) => (
                <span key={`idx${k}`} className="rv-arr-idx" style={{ ["--pos" as string]: k }}>a[{k}]</span>
              ))}
              {f.ptr !== null && (
                <span className="rv-arr-ptr" style={{ ["--pos" as string]: f.ptr }} aria-hidden>▲ i</span>
              )}
              {f.ptr2 !== null && (
                <span className="rv-arr-ptr two" style={{ ["--pos" as string]: f.ptr2 }} aria-hidden>▲ n-1-i</span>
              )}
            </div>
          </div>
          <div className="rv-vars">
            {f.vars.map(([k, v]) => <VarBox key={k} name={k} value={v} />)}
            <VarBox name="n" value={n} />
          </div>
          <Console text={f.out} />
        </div>
      }
      narration={f.note}
    />
  );
}
