import { CODING_MAX, TOTAL_MAX, gradeEquivalent } from "@/lib/exam/types";

export type SheetRow = { label: string; marks: ("" | "a" | "y" | "n")[]; score: number | null; max: number };

/** The cover score sheet: one bubble per written item, one bar per coding problem. */
export function ScoreSheet({
  rows,
  coding,
  total,
  caption,
}: {
  rows: SheetRow[];
  coding: { title: string; score: number | null; max: number }[];
  total: number | null;
  caption?: string;
}) {
  const codingSum = coding.every((c) => c.score === null) ? null : coding.reduce((t, c) => t + (c.score ?? 0), 0);
  const pct = total === null ? null : (total / TOTAL_MAX) * 100;
  return (
    <div className="paper" aria-label="Score sheet">
      <h3 style={{ fontSize: 17, display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
        <span>Score sheet</span>
        {caption && <span className="note">{caption}</span>}
      </h3>
      <div className="total">
        {total ?? "–"}
        <small> / {TOTAL_MAX}</small>
      </div>
      {rows.map((r) => (
        <div className="grow" key={r.label}>
          <span>{r.label}</span>
          <div className="bub">{r.marks.map((m, i) => <i key={i} className={m} />)}</div>
          <span className="num">{r.score ?? "–"} / {r.max}</span>
        </div>
      ))}
      <div className="grow">
        <span>Coding</span>
        <div style={{ display: "grid", gap: 4 }}>
          {coding.map((c) => (
            <div className="bar" key={c.title} title={c.title}>
              <b style={{ width: `${((c.score ?? 0) / c.max) * 100}%` }} />
            </div>
          ))}
        </div>
        <span className="num">{codingSum ?? "–"} / {CODING_MAX}</span>
      </div>
      <div className="row note" style={{ justifyContent: "space-between", marginTop: 10 }}>
        <span>{pct === null ? "" : `${pct.toFixed(1)}%`}</span>
        <span>{pct === null ? "Grade equivalent appears after grading" : `Grade equivalent: ${gradeEquivalent(pct)}`}</span>
      </div>
    </div>
  );
}
