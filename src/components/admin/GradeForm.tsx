"use client";

import { useMemo, useState, useTransition } from "react";
import { saveGrade } from "@/app/actions/admin";
import { CopyButton } from "@/components/ui/CopyButton";
import { Html } from "@/components/ui/Html";
import type { Problem, RubricMarks } from "@/lib/exam/types";

export function GradeForm({
  attemptId,
  problems,
  code,
  initial,
  editable,
}: {
  attemptId: string;
  problems: Problem[];
  code: Record<string, string>;
  initial: RubricMarks;
  editable: boolean;
}) {
  const [marks, setMarks] = useState<RubricMarks>(() =>
    Object.fromEntries(problems.map((p) => [p.id, p.rubric.map((_, i) => Boolean(initial[p.id]?.[i]))])),
  );
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();

  const scores = useMemo(
    () => Object.fromEntries(problems.map((p) => [p.id, p.rubric.reduce((t, r, i) => t + (marks[p.id][i] ? r.points : 0), 0)])),
    [marks, problems],
  );
  const total = Object.values(scores).reduce((t, v) => t + v, 0);

  const toggle = (pid: string, i: number) => {
    setMsg(null);
    setMarks((m) => ({ ...m, [pid]: m[pid].map((v, j) => (j === i ? !v : v)) }));
  };
  const setAll = (pid: string, value: boolean) => {
    setMsg(null);
    setMarks((m) => ({ ...m, [pid]: m[pid].map(() => value) }));
  };

  const save = () =>
    start(async () => {
      const res = await saveGrade(attemptId, marks);
      setMsg(res.ok ? { ok: true, text: `Saved: coding ${res.codingScore} / 200` } : { ok: false, text: res.error ?? "Could not save." });
    });

  return (
    <>
      {problems.map((p, n) => (
        <article className="prob" key={p.id}>
          <div>
            <h3 style={{ fontSize: 22 }}>Problem {n + 1}. {p.title} <span className="pts">· {p.tag}</span></h3>
            <details>
              <summary>Task and sample run</summary>
              <Html as="div" html={p.task} />
              <pre>{p.sample}</pre>
            </details>
            <p style={{ marginTop: 12 }}><b>Student’s code</b></p>
            <pre style={{ maxHeight: 520 }}>{code[p.id] || "(no code submitted)"}</pre>
            {code[p.id] && <CopyButton text={code[p.id]} label="Copy student code" />}
          </div>
          <div>
            <h3 className="row" style={{ justifyContent: "space-between" }}>
              <span>Rubric</span>
              <span className="pts">{scores[p.id]} / 40</span>
            </h3>
            <div className="rub">
              {p.rubric.map((r, i) => (
                <label key={i}>
                  <input type="checkbox" checked={marks[p.id][i]} disabled={!editable} onChange={() => toggle(p.id, i)} />
                  <span>{r.label}</span>
                  <span className="num">{r.points}</span>
                </label>
              ))}
            </div>
            {editable && (
              <div className="row" style={{ marginTop: 8 }}>
                <button type="button" className="btn ghost small" onClick={() => setAll(p.id, true)}>Full marks</button>
                <button type="button" className="btn ghost small" onClick={() => setAll(p.id, false)}>Clear</button>
              </div>
            )}
            <details>
              <summary>Model solution</summary>
              <pre>{p.solution}</pre>
            </details>
          </div>
        </article>
      ))}

      {editable && (
        <div className="exambar" role="region" aria-label="Save grade">
          <div className="wrap">
            <span aria-live="polite">
              Coding total: <b>{total} / 200</b>
              {msg && <span style={{ marginLeft: 12, color: msg.ok ? "#9be3bd" : "#ffb3ab" }}>{msg.text}</span>}
            </span>
            <button type="button" className="btn danger" onClick={save} disabled={pending}>{pending ? "Saving…" : "Save grade"}</button>
          </div>
        </div>
      )}
    </>
  );
}
