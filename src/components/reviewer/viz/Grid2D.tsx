"use client";

import { useMemo, useState } from "react";
import { CodePane } from "../engine/CodePane";
import { useStepper } from "../engine/useStepper";
import { Segmented, VarBox, VizFrame } from "../engine/VizFrame";

const S = [
  [120, 95, 130, 110],
  [90, 105, 98, 120],
  [150, 140, 125, 160],
];
const R = S.length;
const C = S[0].length;

type Order = "rows" | "cols";
type Frame = { line: number; r: number | null; c: number | null; seen: boolean[][]; rowT: number[]; colT: number[]; note: string };

const CODE: Record<Order, string> = {
  rows: `int s[3][4] = { ... };       /* 3 branches x 4 quarters */
for (r = 0; r < 3; r++)          /* outer: rows */
    for (c = 0; c < 4; c++) {    /* inner: columns */
        rowTotal[r] += s[r][c];
        colTotal[c] += s[r][c];
    }`,
  cols: `int s[3][4] = { ... };       /* 3 branches x 4 quarters */
for (c = 0; c < 4; c++)          /* outer: columns */
    for (r = 0; r < 3; r++) {    /* inner: rows */
        rowTotal[r] += s[r][c];
        colTotal[c] += s[r][c];
    }`,
};

function build(order: Order): Frame[] {
  const seen = S.map((row) => row.map(() => false));
  const rowT = Array(R).fill(0);
  const colT = Array(C).fill(0);
  const frames: Frame[] = [];
  const snap = (line: number, r: number | null, c: number | null, note: string) =>
    frames.push({ line, r, c, note, seen: seen.map((x) => [...x]), rowT: [...rowT], colT: [...colT] });
  snap(1, null, null, "s[r][c] means row r, column c. Both start at 0, so the last element is s[2][3].");
  const visit = (r: number, c: number) => {
    seen[r][c] = true;
    rowT[r] += S[r][c];
    colT[c] += S[r][c];
    snap(4, r, c, `s[${r}][${c}] = ${S[r][c]} → rowTotal[${r}] = ${rowT[r]}, colTotal[${c}] = ${colT[c]}.`);
  };
  if (order === "rows") for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) visit(r, c);
  else for (let c = 0; c < C; c++) for (let r = 0; r < R; r++) visit(r, c);
  const best = rowT.indexOf(Math.max(...rowT));
  snap(6, null, null, `All ${R * C} cells visited (${R} × ${C}). Best branch: B${best + 1} with ${rowT[best]}. Grand total: ${rowT.reduce((t, x) => t + x, 0)}.`);
  return frames;
}

export function Grid2D() {
  const [order, setOrder] = useState<Order>("rows");
  const frames = useMemo(() => build(order), [order]);
  const s = useStepper(frames.length, order);
  const f = frames[s.i];
  const grand = f.rowT.reduce((t, x) => t + x, 0);

  return (
    <VizFrame
      title="2D array: walking a table of sales"
      intro="Rows are branches, columns are quarters. Swap the loop order to see the same totals reached by a different path."
      s={s}
      inputs={
        <Segmented<Order>
          label="Traversal order"
          value={order}
          onChange={setOrder}
          options={[
            { value: "rows", label: "row by row" },
            { value: "cols", label: "column by column" },
          ]}
        />
      }
      code={<CodePane code={CODE[order]} active={f.line} />}
      stage={
        <div className="rv-stack-y">
          <div className="scroll">
            <table className="rv-mat">
              <thead>
                <tr>
                  <th />
                  {S[0].map((_, c) => <th key={c} className={f.c === c ? "on" : ""}>Q{c + 1}<small>c = {c}</small></th>)}
                  <th>rowTotal</th>
                </tr>
              </thead>
              <tbody>
                {S.map((row, r) => (
                  <tr key={r}>
                    <th className={f.r === r ? "on" : ""}>B{r + 1}<small>r = {r}</small></th>
                    {row.map((v, c) => (
                      <td key={c} className={`${f.seen[r][c] ? "seen" : ""}${f.r === r && f.c === c ? " cur" : ""}`}>{v}</td>
                    ))}
                    <td className="tot"><b key={f.rowT[r]}>{f.rowT[r]}</b></td>
                  </tr>
                ))}
                <tr>
                  <th>colTotal</th>
                  {f.colT.map((v, c) => <td key={c} className="tot"><b key={v}>{v}</b></td>)}
                  <td className="tot grand"><b key={grand}>{grand}</b></td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="rv-vars">
            <VarBox name="r" value={f.r ?? "–"} />
            <VarBox name="c" value={f.c ?? "–"} />
            <VarBox name="cells visited" value={f.seen.flat().filter(Boolean).length} />
          </div>
        </div>
      }
      narration={f.note}
    />
  );
}
