"use client";

import { useRef, useState } from "react";
import { runC, type CompilerMessage, type RunResult } from "@/lib/compiler";

/** Minimum gap between runs, shared by every Run button on the page (keeps us polite to the free service). */
const COOLDOWN_MS = 4000;
let lastRun = 0;

/** Moves the caret in the code box to a line, so a compile error is one tap away. */
function jumpTo(textareaId: string, line: number | null) {
  const ta = document.getElementById(textareaId) as HTMLTextAreaElement | null;
  if (!ta || !line) return;
  const lines = ta.value.split("\n");
  const start = lines.slice(0, line - 1).reduce((n, l) => n + l.length + 1, 0);
  ta.focus();
  ta.setSelectionRange(start, start + (lines[line - 1]?.length ?? 0));
  const lh = parseFloat(getComputedStyle(ta).lineHeight) || 20;
  ta.scrollTop = Math.max(0, (line - 3) * lh);
}

function Messages({ items, textareaId }: { items: CompilerMessage[]; textareaId: string }) {
  return (
    <ul className="run-msgs">
      {items.map((m, i) => (
        <li key={i} className={m.severity}>
          {m.line ? (
            <button type="button" className="run-line" onClick={() => jumpTo(textareaId, m.line)} title="Go to this line">
              Line {m.line}
            </button>
          ) : null}
          <span className="run-sev">{m.severity}</span> {m.text}
        </li>
      ))}
    </ul>
  );
}

/** Run button, input box and output panel under a code box. Uses real GCC via Compiler Explorer. */
export function CodeRunner({ code, textareaId, label }: { code: string; textareaId: string; label: string }) {
  const [stdin, setStdin] = useState("");
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(0);
  const [result, setResult] = useState<RunResult | null>(null);
  const [ranCode, setRanCode] = useState<string | null>(null);
  const out = useRef<HTMLDivElement>(null);

  const run = async () => {
    const gap = lastRun + COOLDOWN_MS - Date.now();
    if (gap > 0) {
      setWait(Math.ceil(gap / 1000));
      setTimeout(() => setWait(0), gap);
      return;
    }
    if (!code.trim()) {
      setResult({ kind: "unavailable", message: "Write some code first." });
      return;
    }
    lastRun = Date.now();
    setBusy(true);
    const r = await runC(code, stdin.endsWith("\n") || !stdin ? stdin : stdin + "\n");
    setBusy(false);
    setResult(r);
    setRanCode(code);
    requestAnimationFrame(() => out.current?.focus());
  };

  const stale = ranCode !== null && ranCode !== code;
  const inputId = `${textareaId}-stdin`;

  return (
    <div className="runner">
      <div className="runner-bar">
        <button type="button" className="btn small" onClick={run} disabled={busy} aria-describedby={`${textareaId}-runnote`}>
          {busy ? <><span className="spin" aria-hidden /> Compiling…</> : "▶ Run"}
        </button>
        <span id={`${textareaId}-runnote`} className="note" style={{ margin: 0 }}>
          {wait ? `Wait ${wait} s between runs.` : "Compiles with GCC and runs with the input below."}
        </span>
      </div>
      <label htmlFor={inputId} className="note">Input for your program (what you would type when it asks)</label>
      <textarea
        id={inputId}
        className="runner-in"
        rows={3}
        value={stdin}
        onChange={(e) => setStdin(e.target.value)}
        placeholder={"e.g.\n1221\n0"}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        autoComplete="off"
        maxLength={2000}
      />

      {result && (
        <div ref={out} tabIndex={-1} className={`runner-out ${result.kind}`} role="status" aria-label={`Run result for ${label}`}>
          {stale && <p className="runner-stale">You changed the code since this run. Run again to update.</p>}

          {result.kind === "ran" && (
            <>
              <div className="runner-head">
                <b>{result.timedOut ? "Stopped: took too long (infinite loop?)" : result.exitCode === 0 ? "Ran successfully" : `Program ended with code ${result.exitCode}`}</b>
                <span>{(result.ms / 1000).toFixed(1)} s</span>
              </div>
              <pre className="runner-console">{result.stdout || "(no output)"}</pre>
              {result.stderr && <pre className="runner-console err">{result.stderr}</pre>}
              {result.warnings.length > 0 && (
                <details>
                  <summary>{result.warnings.length} warning{result.warnings.length > 1 ? "s" : ""}</summary>
                  <Messages items={result.warnings} textareaId={textareaId} />
                </details>
              )}
              <p className="note" style={{ margin: "6px 0 0" }}>The input you typed isn’t shown in the output, only what the program prints.</p>
            </>
          )}

          {result.kind === "compile_error" && (
            <>
              <div className="runner-head"><b>Didn’t compile</b><span>Tap a line number to jump there</span></div>
              {result.messages.length ? <Messages items={result.messages} textareaId={textareaId} /> : <pre className="runner-console err">{result.raw}</pre>}
            </>
          )}

          {(result.kind === "busy" || result.kind === "offline" || result.kind === "unavailable") && <p style={{ margin: 0 }}>{result.message}</p>}
        </div>
      )}
    </div>
  );
}
