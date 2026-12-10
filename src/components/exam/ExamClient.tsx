"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { checkPreview } from "@/app/actions/admin";
import { saveProgress, submitAttempt } from "@/app/actions/exam";
import { McQuestion } from "@/components/exam/McQuestion";
import { ProblemBrief } from "@/components/exam/ProblemBrief";
import { ScoreSheet } from "@/components/exam/ScoreSheet";
import { TraceQuestion } from "@/components/exam/TraceQuestion";
import { CopyButton } from "@/components/ui/CopyButton";
import { CodeRunner } from "@/components/exam/CodeRunner";
import { ExamTimer } from "@/components/exam/ExamTimer";
import { LockDialog } from "@/components/exam/LockDialog";
import { useLockdown } from "@/components/exam/useLockdown";
import { TIME_UP_MESSAGE } from "@/lib/exam/timing";
import { itemKey, itemPoints, type CodeAnswers, type ExamReview, type PublicExam, type WrittenAnswers } from "@/lib/exam/types";

const AUTOSAVE_MS = 1500;

type Mode = "student" | "preview";

export function ExamClient({
  exam,
  initialWritten = {},
  initialCode = {},
  initialViolations = 0,
  deadlineAt = null,
  serverNow,
  timeLimitMinutes = null,
  mode = "student",
}: {
  exam: PublicExam;
  initialWritten?: WrittenAnswers;
  initialCode?: CodeAnswers;
  /** Times this student has already left the page (exam lock). */
  initialViolations?: number;
  /** Student: deadline in epoch ms on the server's clock (null = no limit). */
  deadlineAt?: number | null;
  /** Server time when the page was rendered, to correct for a wrong device clock. */
  serverNow?: number;
  /** Preview: the course's limit; the countdown starts when the page loads. */
  timeLimitMinutes?: number | null;
  /** "preview": admin trial run. Nothing is saved to the database; answers stay in this browser. */
  mode?: Mode;
}) {
  const preview = mode === "preview";
  const draftKey = `ite-preview-${exam.course}`;
  const router = useRouter();
  const [written, setWritten] = useState<WrittenAnswers>(initialWritten);
  const [code, setCode] = useState<CodeAnswers>(initialCode);
  const [status, setStatus] = useState<{ kind: "idle" | "saving" | "saved" | "error"; text: string }>({
    kind: "idle",
    text: preview ? "Preview: not saved to results" : "All answers saved",
  });
  const [confirming, setConfirming] = useState(false);
  const [review, setReview] = useState<ExamReview | null>(null);
  const [busy, startBusy] = useTransition();
  const [timeUp, setTimeUp] = useState(false);
  // Deadline on this device's clock. Computed once, in the browser.
  const [deadline, setDeadline] = useState<number | null>(null);
  useEffect(() => {
    if (preview) setDeadline(timeLimitMinutes ? Date.now() + timeLimitMinutes * 60_000 : null);
    else if (deadlineAt) setDeadline(deadlineAt - ((serverNow ?? Date.now()) - Date.now()));
  }, [preview, timeLimitMinutes, deadlineAt, serverNow]);
  const dirty = useRef(false);
  const latest = useRef({ written, code });
  latest.current = { written, code };

  const lock = useLockdown({
    enabled: preview ? !review : true,
    preview,
    initialCount: initialViolations,
    getAnswers: () => latest.current,
  });

  const totalItems = exam.sections.reduce((t, s) => t + s.items.length, 0);
  const answered = Object.values(written).filter((v) => v !== "").length;
  const drafted = exam.problems.filter((p) => (code[p.id] ?? "").trim() !== "").length;

  // Preview: restore this browser's draft.
  useEffect(() => {
    if (!preview) return;
    try {
      const saved = JSON.parse(localStorage.getItem(draftKey) ?? "null");
      if (saved?.written) setWritten(saved.written);
      if (saved?.code) setCode(saved.code);
    } catch {}
  }, [preview, draftKey]);

  const save = useCallback(async () => {
    if (!dirty.current) return;
    dirty.current = false;
    if (preview) {
      try {
        localStorage.setItem(draftKey, JSON.stringify(latest.current));
      } catch {}
      return;
    }
    setStatus({ kind: "saving", text: "Saving…" });
    const res = await saveProgress(latest.current);
    if (res.ok) {
      setStatus({ kind: "saved", text: `Saved ${new Date(res.savedAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}` });
    } else if (res.error === TIME_UP_MESSAGE) {
      setTimeUp(true);
    } else {
      dirty.current = true;
      setStatus({ kind: "error", text: res.error });
    }
  }, [preview, draftKey]);

  // Debounced autosave after each change.
  useEffect(() => {
    if (!dirty.current) return;
    const t = setTimeout(save, preview ? 400 : AUTOSAVE_MS);
    return () => clearTimeout(t);
  }, [written, code, save, preview]);

  const setAnswer = (key: string, v: string) => {
    dirty.current = true;
    setWritten((w) => ({ ...w, [key]: v }));
  };
  const setDraft = (id: string, v: string) => {
    dirty.current = true;
    setCode((c) => ({ ...c, [id]: v }));
  };

  const submit = () =>
    startBusy(async () => {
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

  const check = () =>
    startBusy(async () => {
      try {
        setReview(await checkPreview(exam.course, latest.current));
        window.scrollTo({ top: 0, behavior: "smooth" });
      } catch {
        setStatus({ kind: "error", text: "Could not check answers. Try again." });
      }
    });

  const restart = () => {
    setReview(null);
    setTimeUp(false);
    if (timeLimitMinutes) setDeadline(Date.now() + timeLimitMinutes * 60_000);
    setWritten({});
    setCode({});
    try {
      localStorage.removeItem(draftKey);
    } catch {}
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const sheetRows = useMemo(
    () =>
      exam.sections.map((s, si) => ({
        label: `Section ${si + 1}`,
        marks: s.items.map((_, i) => {
          const key = itemKey(s.id, i);
          if (review) return review.breakdown[key] ? ("y" as const) : ("n" as const);
          return (written[key] ?? "") !== "" ? ("a" as const) : ("" as const);
        }),
        score: review ? review.bySection[s.id] : null,
        max: s.items.reduce((t, it) => t + itemPoints(it.kind), 0),
      })),
    [exam.sections, written, review],
  );

  const editable = !review && !lock.submitted && !timeUp;

  const goToResults = () => {
    dirty.current = false;
    router.push("/exam/result");
    router.refresh();
  };

  // Countdown reached zero: submit what the student has.
  const onTimeUp = () => {
    setTimeUp(true);
    setConfirming(false);
    if (preview) {
      check();
      return;
    }
    startBusy(async () => {
      try {
        await submitAttempt(latest.current, true);
      } catch {}
      goToResults();
    });
  };

  return (
    <>
      <nav className="subnav" aria-label="Exam parts">
        <div className="wrap">
          {exam.sections.map((s, si) => (
            <a key={s.id} href={`#sec-${s.id}`}>Section {si + 1}</a>
          ))}
          <a href="#coding">Coding</a>
          <span className="spacer" />
          {deadline !== null && !review && <ExamTimer deadline={deadline} onExpire={onTimeUp} />}
          {!review && (
            <span className={`lockchip${lock.warningsLeft === 0 ? " last" : ""}`} title="Leaving this page is recorded">
              Exam lock on · {lock.warningsLeft === 0 ? "next leave submits" : `${lock.warningsLeft} warning left`}
            </span>
          )}
        </div>
      </nav>

      <section className="band">
        <div className="wrap split" style={{ alignItems: "start" }}>
          <div>
            <h2>{review ? `Written score: ${review.score} / 100` : "Written exam · 100 points"}</h2>
            <p className="lead">
              {review
                ? "Each item now shows the correct answer and why. Model solutions are open under each coding problem."
                : "Four sections of 25 points: 10 multiple choice (1 pt each) and 5 output-tracing items (3 pts each). For tracing, type exactly what the program prints; spacing and line breaks are ignored when checking."}
              {!review && !preview && " Your answers save automatically."}
              {!review && " Assume #include <stdio.h> and <string.h> where needed."}
            </p>
          </div>
          <ScoreSheet
            rows={sheetRows}
            coding={exam.problems.map((p) => ({ title: p.title, score: null, max: 40 }))}
            total={null}
            caption={review ? "Coding is graded by rubric" : `${answered} of ${totalItems} answered`}
          />
        </div>

        <div className="wrap">
          {exam.sections.map((s, si) => (
            <div key={s.id} id={`sec-${s.id}`}>
              <div className="sec-head">
                <div>
                  <span className="tag">{s.tag}</span>
                  <h3 style={{ fontSize: 24 }}>Section {si + 1} · {s.title}</h3>
                </div>
                <span className="pts">{review ? `${review.bySection[s.id]} / 25` : "25 points"}</span>
              </div>
              {s.items.map((it, i) => {
                const key = itemKey(s.id, i);
                const k = review?.keys[key];
                return it.kind === "mc" ? (
                  <McQuestion
                    key={key}
                    name={key}
                    number={i + 1}
                    q={it.q}
                    options={it.options}
                    value={written[key]}
                    onChange={editable ? (v) => setAnswer(key, v) : undefined}
                    review={k && { answer: Number(k.answer), why: k.why, correct: review!.breakdown[key] }}
                  />
                ) : (
                  <TraceQuestion
                    key={key}
                    name={key}
                    number={i + 1}
                    code={it.code}
                    value={written[key]}
                    onChange={editable ? (v) => setAnswer(key, v) : undefined}
                    review={k && { answer: k.answer, why: k.why, correct: review!.breakdown[key] }}
                  />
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
            Five problems at 40 points each. Type each program in its box, then press <b>Run</b> to compile it with GCC
            and test it with your own input, without leaving this page. Pasting is turned off. Code that doesn’t compile can
            still earn rubric points.{" "}
            {preview ? "Compare it with the model solution after checking." : "Your instructor grades it against the rubric shown."}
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
                  autoCapitalize="off"
                  autoCorrect="off"
                  autoComplete="off"
                  placeholder="#include <stdio.h>"
                  value={code[p.id] ?? ""}
                  maxLength={20000}
                  readOnly={!editable}
                  onChange={(e) => setDraft(p.id, e.target.value)}
                />
                <CodeRunner code={code[p.id] ?? ""} textareaId={`code-${p.id}`} label={p.title} />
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
                {review && (
                  <details open>
                    <summary>Model solution</summary>
                    <CopyButton text={review.solutions[p.id]} />
                    <pre>{review.solutions[p.id]}</pre>
                  </details>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      <div className="exambar" role="region" aria-label={preview ? "Check answers" : "Save and submit"}>
        <div className="wrap">
          <span aria-live="polite" style={{ color: status.kind === "error" ? "#ffb3ab" : undefined }}>
            {review
              ? `Written ${review.score}/100 · ${Object.values(review.breakdown).filter(Boolean).length} of ${totalItems} correct`
              : `${answered}/${totalItems} written · ${drafted}/${exam.problems.length} coding · ${status.text}`}
          </span>

          {preview ? (
            review ? (
              <span className="row">
                <button className="btn ghost" type="button" onClick={() => setReview(null)}>Hide answers and keep editing</button>
                <button className="btn danger" type="button" onClick={restart}>Clear and try again</button>
              </span>
            ) : (
              <button className="btn danger" type="button" onClick={check} disabled={busy}>
                {busy ? "Checking…" : "Check answers and show key"}
              </button>
            )
          ) : confirming ? (
            <span className="row">
              <span>Submit now? You can’t change answers after this.</span>
              <button className="btn danger" type="button" onClick={submit} disabled={busy}>
                {busy ? "Submitting…" : "Yes, submit"}
              </button>
              <button className="btn ghost" type="button" onClick={() => setConfirming(false)} disabled={busy}>Keep working</button>
            </span>
          ) : (
            <button className="btn danger" type="button" onClick={() => setConfirming(true)}>Submit exam</button>
          )}
        </div>
      </div>

      {timeUp && !preview && (
        <div className="lockwrap" role="presentation">
          <div className="lockdlg done" role="alertdialog" aria-modal="true" aria-labelledby="time-h">
            <span className="lockicon" aria-hidden>⏱</span>
            <h2 id="time-h">Time is up</h2>
            <p>Your answers are being submitted. Taking you to your results…</p>
          </div>
        </div>
      )}

      {lock.notice && !timeUp && (
        <LockDialog
          notice={lock.notice}
          warningsLeft={lock.warningsLeft}
          onContinue={lock.notice.kind === "submitted" && !lock.notice.simulated ? goToResults : lock.dismiss}
          onResetPreview={lock.notice.simulated ? lock.resetPreview : undefined}
        />
      )}
    </>
  );
}
