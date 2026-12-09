import { tokenize } from "./highlight";

/** Syntax-highlighted C with line numbers. `active` (1-based) marks the line being executed. */
export function CodePane({ code, active, label = "C code" }: { code: string; active?: number; label?: string }) {
  const lines = code.split("\n");
  return (
    <pre className="rv-code" aria-label={label}>
      {lines.map((ln, i) => {
        const on = active === i + 1;
        return (
          <span key={i} className={`rv-line${on ? " on" : ""}`} aria-current={on ? "step" : undefined}>
            <span className="rv-ln" aria-hidden>{i + 1}</span>
            <span className="rv-src">
              {tokenize(ln).map((t, k) => (t.kind ? <span key={k} className={`tk-${t.kind}`}>{t.text}</span> : t.text))}
            </span>
          </span>
        );
      })}
    </pre>
  );
}
