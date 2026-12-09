"use client";

import { useMemo, useState } from "react";
import { CodePane } from "../engine/CodePane";
import { useStepper } from "../engine/useStepper";
import { Console, Segmented, VizFrame } from "../engine/VizFrame";

type Mode = "value" | "array";
type Var = { name: string; value: string | number[]; changed?: boolean; link?: boolean };
type StackFrame = { fn: string; vars: Var[]; fresh?: boolean };
type Frame = { line: number; stack: StackFrame[]; out: string; note: string; copy?: string };

const CODE: Record<Mode, string> = {
  value: `void doubleIt(int a) {
    a = a * 2;
    printf("inside: %d\\n", a);
}

int main(void) {
    int a = 7;
    doubleIt(a);
    printf("main:   %d\\n", a);
    return 0;
}`,
  array: `void doubleAll(int arr[], int n) {
    int k;
    for (k = 0; k < n; k++) arr[k] *= 2;
}

int main(void) {
    int nums[3] = {1, 2, 3};
    doubleAll(nums, 3);
    printf("%d %d %d", nums[0], nums[1], nums[2]);
    return 0;
}`,
};

function buildValue(): Frame[] {
  const main = (a: number, changed = false): StackFrame => ({ fn: "main", vars: [{ name: "a", value: String(a), changed }] });
  return [
    { line: 7, stack: [main(7, true)], out: "", note: "main creates its variable a and stores 7 in it." },
    { line: 8, stack: [main(7), { fn: "doubleIt", fresh: true, vars: [{ name: "a", value: "7", changed: true }] }], out: "", copy: "7", note: "Calling doubleIt(a) copies the value 7 into a brand-new variable, also named a, in a new stack frame." },
    { line: 2, stack: [main(7), { fn: "doubleIt", vars: [{ name: "a", value: "14", changed: true }] }], out: "", note: "a = a * 2 changes only the copy. main’s a still holds 7." },
    { line: 3, stack: [main(7), { fn: "doubleIt", vars: [{ name: "a", value: "14" }] }], out: "inside: 14\n", note: "Print the copy: 14." },
    { line: 4, stack: [main(7)], out: "inside: 14\n", note: "The function ends. Its frame, and the copy inside it, disappear." },
    { line: 9, stack: [main(7)], out: "inside: 14\nmain:   7\n", note: "Back in main, a is still 7. Pass by value protects the caller’s variable." },
  ];
}

function buildArray(): Frame[] {
  const frames: Frame[] = [];
  const nums = [1, 2, 3];
  const main = (changed?: boolean): StackFrame => ({ fn: "main", vars: [{ name: "nums", value: [...nums], changed }] });
  frames.push({ line: 7, stack: [main(true)], out: "", note: "main creates the array nums = {1, 2, 3}." });
  frames.push({
    line: 8,
    stack: [main(), { fn: "doubleAll", fresh: true, vars: [{ name: "arr", value: "→ nums", link: true }, { name: "n", value: "3", changed: true }] }],
    out: "",
    note: "Arrays are not copied. arr refers to main’s own nums; only n gets a copy (3).",
  });
  for (let k = 0; k < 3; k++) {
    nums[k] *= 2;
    frames.push({
      line: 3,
      stack: [main(true), { fn: "doubleAll", vars: [{ name: "arr", value: "→ nums", link: true }, { name: "n", value: "3" }, { name: "k", value: String(k), changed: true }] }],
      out: "",
      note: `k = ${k}: arr[${k}] *= 2 writes straight into nums[${k}], which becomes ${nums[k]}.`,
    });
  }
  frames.push({ line: 4, stack: [main()], out: "", note: "doubleAll returns. Its frame is gone, but the changes it made to nums stay." });
  frames.push({ line: 9, stack: [main()], out: "2 4 6", note: "main prints 2 4 6. Passing an array lets a function change the caller’s data." });
  return frames;
}

export function PassByValue() {
  const [mode, setMode] = useState<Mode>("value");
  const frames = useMemo(() => (mode === "value" ? buildValue() : buildArray()), [mode]);
  const s = useStepper(frames.length, mode);
  const f = frames[s.i];

  return (
    <VizFrame
      title="The call stack: what a function really receives"
      intro="Every call gets its own frame on the stack. Watch what is copied and what is shared."
      s={s}
      inputs={
        <Segmented<Mode>
          label="Parameter type"
          value={mode}
          onChange={setMode}
          options={[
            { value: "value", label: "int (copied)" },
            { value: "array", label: "array (shared)" },
          ]}
        />
      }
      code={<CodePane code={CODE[mode]} active={f.line} />}
      stage={
        <div className="rv-stack-y">
          <div className="rv-callstack" aria-label="Call stack, newest frame on top">
            {f.stack.map((fr, k) => (
              <div key={`${fr.fn}-${k}`} className={`rv-frame${fr.fn === "main" ? " main" : ""}${fr.fresh ? " fresh" : ""}`}>
                <span className="rv-frame-fn">{fr.fn}()</span>
                <div className="rv-frame-vars">
                  {fr.vars.map((v) => (
                    <span key={v.name} className={`rv-slot${v.link ? " link" : ""}`}>
                      <span className="rv-slot-name">{v.name}</span>
                      {Array.isArray(v.value) ? (
                        <span className="rv-mini-arr">
                          {v.value.map((x, j) => <b key={`${j}-${x}`} className={v.changed ? "flash" : ""}>{x}</b>)}
                        </span>
                      ) : (
                        <b key={v.value} className={v.changed ? "flash" : ""}>{v.value}</b>
                      )}
                    </span>
                  ))}
                </div>
                {fr.fresh && f.copy && <span className="rv-copy-tag">copy of {f.copy}</span>}
              </div>
            ))}
          </div>
          <Console text={f.out} />
        </div>
      }
      narration={f.note}
    />
  );
}
