"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { saveProgress, submitAttempt } from "@/app/actions/exam";
import { McQuestion } from "@/components/exam/McQuestion";
import { ProblemBrief } from "@/components/exam/ProblemBrief";
import { ScoreSheet } from "@/components/exam/ScoreSheet";
import { TraceQuestion } from "@/components/exam/TraceQuestion";
import { itemKey, itemPoints, type CodeAnswers, type PublicExam, type WrittenAnswers } from "@/lib/exam/types";

const AUTOSAVE_MS = 1500;

export function ExamClient({
  exam,
  initialWritten,
  initialCode,
}: {
  exam: PublicExam;
  initialWritten: WrittenAnswers;
  initialCode: CodeAnswers;
}) {
  const router = useRouter();
  const [written, setWritten] = useState<WrittenAnswers>(initialWritten);
  const [code, setCode] = useState<CodeAnswers>(initialCode);
  const [status, setStatus] = useState<{ kind: "idle" | "saving" | "saved" | "error"; text: string }>({ kind: "idle", text: "All answers saved" });
  const [confirming, setConfirming] = useState(false);
  const [submitting, startSubmit] = useTransition();
  const dirty = useRef(false);
  const latest = useRef({ written, code });
  latest.current = { written, code };

  const totalItems = exam.sections.reduce((t, s) => t + s.items.length, 0);
  const answered = Object.values(written).filter((v) => v !== "").length;
  const drafted = exam.problems.filter((p) => (code[p.id] ?? "").trim() !== "").length;

  const save = useCallback(async () => {
    if (!dirty.current) return;
    dirty.current = false;
    setStatus({ kind: "saving", text: "Saving…" });
    const res = await saveProgress(latest.current);
    if (res.ok) {
      setStatus({ kind: "saved", text: `Saved ${new Date(res.savedAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}` });
    } else {
      dirty.current = true;
      setStatus({ kind: "error", text: res.error });
    }
  }, []);

  // Debounced autosave after each change.
  useEffect(() => {
    if (!dirty.current) return;
    const t = setTimeout(save, AUTOSAVE_MS);
    return () => clearTimeout(t);
  }, [written, code, save]);

  // Warn before leaving with unsaved changes.
  useEffect(() => {
    const onLeave = (e: BeforeUnloadEvent) => {
      if (dirty.current) e.preventDefault();
    };
    window.addEventListener("beforeunload", onLeave);
    return () => window.removeEventListener("beforeunload", onLeave);
  }, []);

  const setAnswer = (key: string, v: string) => {
    dirty.current = true;
    setWritten((w) => ({ ...w, [key]: v }));
  };
  const setDraft = (id: string, v: string) => {
    dirty.current = true;
    setCode((c) => ({ ...c, [id]: v }));
  };

  const submit = () =>
    startSubmit(async () => {
      const res = await submitAttempt(latest.current);
      if (res.ok) {
        dirty.current = false;
        router.push("/exam/result");
        router.refresh();
      } else {
        setStatus({ kind: "error", text: res.error });
        setConfirming(false);
      }
    });

  const sheetRows = useMemo(
    () =>
      exam.sections.map((s, si) => ({
        label: `Section ${si + 1}`,
        marks: s.items.map((_, i) => ((written[itemKey(s.id, i)] ?? "") !== "" ? ("a" as const) : ("" as const))),
        score: null,
        max: s.items.reduce((t, it) => t + itemPoints(it.kind), 0),
      })),
    [exam.sections, written],
  );

  return (
    <>
      <nav className="subnav" aria-label="Exam parts">
        <div className="wrap">
          {exam.sections.map((s, si) => (
            <a key={s.id} href={`#sec-${s.id}`}>Section {si + 1}</a>
          ))}
          <a href="#coding">Coding</a>
        </div>
      </nav>

      <section className="band">
        <div className="wrap split" style={{ alignItems: "start" }}>
          <div>
            <h2>Written exam · 100 points</h2>
            <p className="lead">
              Four sections of 25 points: 10 multiple choice (1 pt each) and 5 output-tracing items (3 pts each).
              For tracing, type exactly what the program prints; spacing and line breaks are ignored when checking.
              Your answers save automatically. Assume <code>#include &lt;stdio.h&gt;</code> and <code>&lt;string.h&gt;</code> where needed.
            </p>
          </div>
          <ScoreSheet rows={sheetRows} coding={exam.problems.map((p) => ({ title: p.title, score: null, max: 40 }))} total={null} caption={`${answered} of ${totalItems} answered`} />
        </div>

        <div className="wrap">
          {exam.sections.map((s, si) => (
            <div key={s.id} id={`sec-${s.id}`}>
              <div className="sec-head">
                <div>
                  <span className="tag">{s.tag}</span>
                  <h3 style={{ fontSize: 24 }}>Section {si + 1} · {s.title}</h3>
                </div>
                <span className="pts">25 points</span>
              </div>
              {s.items.map((it, i) => {
                const key = itemKey(s.id, i);
                return it.kind === "mc" ? (
                  <McQuestion key={key} name={key} number={i + 1} q={it.q} options={it.options} value={written[key]} onChange={(v) => setAnswer(key, v)} />
                ) : (
                  <TraceQuestion key={key} name={key} number={i + 1} code={it.code} value={written[key]} onChange={(v) => setAnswer(key, v)} />
                );
              })}
            </div>
          ))}
        </div>
      </section>

      <section id="coding" className="band" style={{ borderTop: "1px solid var(--rule)" }}>
        <div className="wrap">
          <h2>Coding exam · 200 points</h2>
          <p className="lead">
            Five problems at 40 points each. Write and test each program in your compiler, then paste your final code
            in its box. Your instructor grades it against the rubric shown.
          </p>
          {exam.problems.map((p, n) => (
            <article className="prob" key={p.id} id={`p-${p.id}`}>
              <div>
                <ProblemBrief problem={p} number={n + 1} course={exam.course} />
                <label htmlFor={`code-${p.id}`} className="note">Your code</label>
                <textarea
                  id={`code-${p.id}`}
                  rows={14}
                  spellCheck={false}
                  placeholder="#include <stdio.h>"
                  value={code[p.id] ?? ""}
                  maxLength={20000}
                  onChange={(e) => setDraft(p.id, e.target.value)}
                />
              </div>
              <div>
                <h3>Rubric</h3>
                <div className="rub">
                  {p.rubric.map((r, j) => (
                    <div className="line" key={j}>
                      <span aria-hidden>•</span>
                      <span>{r.label}</span>
                      <span className="num">{r.points}</span>
                    </div>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <div className="exambar" role="region" aria-label="Save and submit">
        <div className="wrap">
          <span aria-live="polite" style={{ color: status.kind === "error" ? "#ffb3ab" : undefined }}>
            {answered}/{totalItems} written · {drafted}/{exam.problems.length} coding · {status.text}
          </span>
          {confirming ? (
            <span className="row">
              <span>Submit now? You can’t change answers after this.</span>
              <button className="btn danger" type="button" onClick={submit} disabled={submitting}>
                {submitting ? "Submitting…" : "Yes, submit"}
              </button>
              <button className="btn ghost" type="button" onClick={() => setConfirming(false)} disabled={submitting}>Keep working</button>
            </span>
          ) : (
            <button className="btn danger" type="button" onClick={() => setConfirming(true)}>Submit exam</button>
          )}
        </div>
      </div>
    </>
  );
}
