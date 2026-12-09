"use client";

import { useState } from "react";
import { CodePane } from "../engine/CodePane";

export type Bug = { title: string; bad: string; good: string; why: string };

function One({ bug }: { bug: Bug }) {
  const [open, setOpen] = useState(false);
  return (
    <article className={`rv-bug${open ? " open" : ""}`}>
      <header>
        <span className="rv-bug-badge">Find the bug</span>
        <h5>{bug.title}</h5>
      </header>
      <CodePane code={bug.bad} label="Buggy code" />
      <button type="button" className="btn ghost small" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        {open ? "Hide the fix" : "Show the fix"}
      </button>
      <div className="rv-reveal" aria-hidden={!open}>
        <div>
          <p className="rv-bug-why">{bug.why}</p>
          <span className="rv-bug-badge ok">Fixed</span>
          <CodePane code={bug.good} label="Fixed code" />
        </div>
      </div>
    </article>
  );
}

/** Common mistakes as small puzzles: read the code, guess the bug, then reveal it. */
export function BugHunt({ bugs }: { bugs: Bug[] }) {
  return (
    <section aria-label="Bug hunt">
      <h4 className="rv-h4">Bug hunt</h4>
      <div className="rv-bugs">
        {bugs.map((b) => <One key={b.title} bug={b} />)}
      </div>
    </section>
  );
}
