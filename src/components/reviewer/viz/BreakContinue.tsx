"use client";

import { useMemo, useState } from "react";
import { CodePane } from "../engine/CodePane";
import { useStepper } from "../engine/useStepper";
import { Console, Segmented, VizFrame } from "../engine/VizFrame";

type Mode = "continue" | "break";
type State = "idle" | "cur" | "print" | "skip" | "stop" | "never";
type Frame = { line: number; states: State[]; out: string; note: string };

const CODE: Record<Mode, string> = {
  continue: `for (i = 1; i <= 10; i++) {
    if (i % 3 == 0) continue;   /* skip this pass */
    printf("%d ", i);
}
printf("\\nloop finished");`,
  break: `for (i = 1; i <= 10; i++) {
    if (i % 4 == 0) break;      /* leave the loop */
    printf("%d ", i);
}
printf("\\nloop finished");`,
};

function build(mode: Mode): Frame[] {
  const states: State[] = Array(10).fill("idle");
  const frames: Frame[] = [];
  let out = "";
  const push = (line: number, note: string) => frames.push({ line, states: [...states], out, note });
  const d = mode === "continue" ? 3 : 4;
  for (let i = 1; i <= 10; i++) {
    states[i - 1] = "cur";
    const hit = i % d === 0;
    push(2, `i = ${i}: is ${i} % ${d} == 0? ${hit ? "Yes." : "No."}`);
    if (hit && mode === "continue") {
      states[i - 1] = "skip";
      push(2, `continue: skip the rest of this pass (no printf) and go straight to i++.`);
      continue;
    }
    if (hit && mode === "break") {
      states[i - 1] = "stop";
      for (let k = i; k < 10; k++) states[k] = "never";
      push(2, `break: leave the loop right now. ${i + 1} to 10 are never visited.`);
      break;
    }
    out += `${i} `;
    states[i - 1] = "print";
    push(3, `Print ${i}.`);
  }
  out += "\nloop finished";
  push(5, mode === "continue" ? "The loop ran all 10 passes; continue only skipped the printing on 3, 6 and 9." : "The loop stopped early at 4. Code after the loop runs as normal.");
  return frames;
}

export function BreakContinue() {
  const [mode, setMode] = useState<Mode>("continue");
  const frames = useMemo(() => build(mode), [mode]);
  const s = useStepper(frames.length, mode);
  const f = frames[s.i];

  return (
    <VizFrame
      title="break vs continue"
      intro={<><code>continue</code> is “skip this song”; <code>break</code> is “stop the playlist”.</>}
      s={s}
      inputs={
        <Segmented<Mode>
          label="Statement"
          value={mode}
          onChange={setMode}
          options={[
            { value: "continue", label: "continue" },
            { value: "break", label: "break" },
          ]}
        />
      }
      code={<CodePane code={CODE[mode]} active={f.line} />}
      stage={
        <div className="rv-stack-y">
          <ol className="rv-nums" aria-label="Values of i">
            {f.states.map((st, k) => (
              <li key={k} className={`rv-num ${st}`}>
                <b>{k + 1}</b>
                <span>{st === "print" ? "printed" : st === "skip" ? "skipped" : st === "stop" ? "break" : st === "never" ? "never" : st === "cur" ? "now" : ""}</span>
              </li>
            ))}
          </ol>
          <Console text={f.out} />
        </div>
      }
      narration={f.note}
    />
  );
}
