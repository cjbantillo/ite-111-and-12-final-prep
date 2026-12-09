import type { ReactNode } from "react";
import { CopyButton } from "@/components/ui/CopyButton";
import { CodePane } from "../engine/CodePane";

/** A titled code sample with optional output and a short explanation. */
export function CodeExample({ title, code, output, children }: { title: string; code: string; output?: string; children?: ReactNode }) {
  return (
    <figure className="rv-ex">
      <figcaption className="rv-ex-head">
        <span>{title}</span>
        <CopyButton text={code} label="Copy" />
      </figcaption>
      <CodePane code={code} label={title} />
      {output !== undefined && (
        <div className="rv-ex-out">
          <span>Output</span>
          <pre>{output}</pre>
        </div>
      )}
      {children && <div className="rv-ex-note">{children}</div>}
    </figure>
  );
}

/** "Think of it like…" analogy callout. */
export function Analogy({ title, children }: { title: string; children: ReactNode }) {
  return (
    <aside className="rv-analogy">
      <span className="rv-analogy-k">Think of it like</span>
      <b>{title}</b>
      <div>{children}</div>
    </aside>
  );
}

/** Numbered key ideas. */
export function KeyPoints({ items }: { items: ReactNode[] }) {
  return (
    <ol className="rv-keys">
      {items.map((it, k) => <li key={k}>{it}</li>)}
    </ol>
  );
}

/** Section wrapper with consistent heading. */
export function Topic({ id, n, title, lede, ite12, children }: { id: string; n: number; title: string; lede: ReactNode; ite12?: boolean; children: ReactNode }) {
  return (
    <section id={id} className="rv-topic" aria-labelledby={`${id}-h`}>
      <div className="wrap">
        <header className="rv-topic-head">
          <span className="rv-topic-n" aria-hidden>{n}</span>
          <div>
            {ite12 && <span className="tag alt">ITE 12 · optional extra practice for ITE 111</span>}
            <h2 id={`${id}-h`}>{title}</h2>
            <p className="rv-lede">{lede}</p>
          </div>
        </header>
        {children}
      </div>
    </section>
  );
}

export function SubHead({ children }: { children: ReactNode }) {
  return <h3 className="rv-h3">{children}</h3>;
}
