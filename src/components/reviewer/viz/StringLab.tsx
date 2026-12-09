"use client";

import { useMemo, useState } from "react";
import { CodePane } from "../engine/CodePane";
import { useStepper } from "../engine/useStepper";
import { Console, Segmented, VarBox, VizFrame } from "../engine/VizFrame";

type Op = "strlen" | "reverse" | "vowels" | "upper" | "strcmp";
type Mark = "ok" | "hit" | "diff" | "end";
type Frame = {
  line: number;
  a: string[];
  b?: string[];
  ptr: number | null;
  marks: Record<number, Mark>;
  vars: [string, string | number][];
  note: string;
  out: string;
};

const CODE: Record<Op, string> = {
  strlen: `int len = 0;
while (s[len] != '\\0')
    len++;
printf("%d", len);`,
  reverse: `int i;
for (i = strlen(s) - 1; i >= 0; i--)
    printf("%c", s[i]);`,
  vowels: `int i, v = 0;
for (i = 0; s[i] != '\\0'; i++) {
    char c = tolower(s[i]);
    if (c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u')
        v++;
}
printf("%d vowels", v);`,
  upper: `int i;
for (i = 0; s[i] != '\\0'; i++)
    s[i] = toupper(s[i]);
printf("%s", s);`,
  strcmp: `/* what strcmp(a, b) does inside */
int i = 0;
while (a[i] != '\\0' && a[i] == b[i])
    i++;
return a[i] - b[i];   /* 0, negative or positive */`,
};

const show = (c: string) => (c === "\0" ? "\\0" : c === " " ? "␣" : c);
const code = (c: string) => (c === "\0" ? 0 : c.charCodeAt(0));

function build(op: Op, text: string, other: string): Frame[] {
  const a = [...text, "\0"];
  const frames: Frame[] = [];
  let out = "";
  const push = (line: number, note: string, ptr: number | null, marks: Record<number, Mark>, vars: [string, string | number][], arr = a, b?: string[]) =>
    frames.push({ line, a: [...arr], b: b ? [...b] : undefined, ptr, marks: { ...marks }, vars, note, out });
  const marks: Record<number, Mark> = {};

  if (op === "strlen") {
    push(1, "len starts at 0. strlen counts characters until it meets the terminator '\\0'.", null, marks, [["len", 0]]);
    let len = 0;
    while (a[len] !== "\0") {
      push(2, `s[${len}] is '${show(a[len])}', not '\\0', so count it.`, len, marks, [["len", len]]);
      marks[len] = "ok";
      len++;
      push(3, `len++ → ${len}.`, len - 1, marks, [["len", len]]);
    }
    marks[len] = "end";
    push(2, `s[${len}] is '\\0': stop. The terminator is not counted.`, len, marks, [["len", len]]);
    out = String(len);
    push(4, `strlen = ${len}, but the array needs ${len + 1} slots to hold the '\\0' too.`, null, marks, [["len", len]]);
  } else if (op === "reverse") {
    const L = a.length - 1;
    push(2, `Start at the last real character: strlen(s) - 1 = ${L - 1}.`, L - 1, marks, [["i", L - 1]]);
    for (let i = L - 1; i >= 0; i--) {
      out += a[i];
      marks[i] = "ok";
      push(3, `Print s[${i}] = '${show(a[i])}', then i-- moves left.`, i, marks, [["i", i]]);
    }
    push(2, "i is now -1, so i >= 0 is false and the loop ends. The string itself was never changed.", null, marks, [["i", -1]]);
  } else if (op === "vowels") {
    let v = 0;
    push(1, "v counts vowels. tolower lets one test cover both 'A' and 'a'.", null, marks, [["i", "–"], ["v", 0]]);
    for (let i = 0; a[i] !== "\0"; i++) {
      const c = a[i].toLowerCase();
      const isV = "aeiou".includes(c) && c !== "";
      push(3, `s[${i}] = '${show(a[i])}' → tolower gives '${show(c)}'.`, i, marks, [["i", i], ["v", v]]);
      if (isV) {
        v++;
        marks[i] = "hit";
        push(5, `'${c}' is a vowel: v = ${v}.`, i, marks, [["i", i], ["v", v]]);
      }
    }
    out = `${v} vowels`;
    push(7, `Reached '\\0'. Total vowels: ${v}.`, null, marks, [["i", a.length - 1], ["v", v]]);
  } else if (op === "upper") {
    const arr = [...a];
    push(1, "toupper changes one character at a time and leaves non-letters alone.", null, marks, [["i", "–"]], arr);
    for (let i = 0; arr[i] !== "\0"; i++) {
      const before = arr[i];
      arr[i] = arr[i].toUpperCase();
      marks[i] = before !== arr[i] ? "hit" : "ok";
      push(3, before !== arr[i] ? `s[${i}]: '${before}' becomes '${arr[i]}' (${code(before)} → ${code(arr[i])}).` : `s[${i}] = '${show(before)}' is not a lowercase letter, so it stays.`, i, marks, [["i", i]], arr);
    }
    out = arr.slice(0, -1).join("");
    push(4, "The array itself now holds the uppercase text.", null, marks, [["i", arr.length - 1]], arr);
  } else {
    const b = [...other, "\0"];
    const bm: Record<number, Mark> = {};
    let i = 0;
    push(2, `Compare "${text}" with "${other}" one character at a time.`, 0, marks, [["i", 0]], a, b);
    while (a[i] !== "\0" && a[i] === b[i]) {
      marks[i] = "ok";
      bm[i] = "ok";
      push(3, `a[${i}] and b[${i}] are both '${show(a[i])}': equal, move on.`, i, marks, [["i", i]], a, b);
      i++;
    }
    const diff = code(a[i] ?? "\0") - code(b[i] ?? "\0");
    marks[i] = diff === 0 ? "ok" : "diff";
    out = `strcmp = ${diff}  (${diff === 0 ? "equal" : diff < 0 ? "a comes first" : "a comes after b"})`;
    push(
      5,
      diff === 0
        ? `Both reached '\\0' together: the strings are equal, so strcmp returns 0.`
        : `Stop at i = ${i}: '${show(a[i])}' (${code(a[i])}) vs '${show(b[i] ?? "\0")}' (${code(b[i] ?? "\0")}). ${code(a[i])} − ${code(b[i] ?? "\0")} = ${diff}, which is ${diff < 0 ? "negative" : "positive"}.`,
      i,
      marks,
      [["i", i], ["result", diff]],
      a,
      b,
    );
  }
  return frames;
}

function Cells({ chars, ptr, marks, label }: { chars: string[]; ptr: number | null; marks: Record<number, Mark>; label: string }) {
  return (
    <div className="rv-str" role="img" aria-label={`${label}: ${chars.slice(0, -1).join("")} followed by the null terminator`}>
      <span className="rv-str-label">{label}</span>
      {chars.map((c, k) => (
        <span key={k} className={`rv-ch${c === "\0" ? " term" : ""}${marks[k] ? ` ${marks[k]}` : ""}${ptr === k ? " cur" : ""}`}>
          <b key={c}>{show(c)}</b>
          <small>{k}</small>
          <small className="ascii">{code(c)}</small>
        </span>
      ))}
    </div>
  );
}

export function StringLab() {
  const [op, setOp] = useState<Op>("strlen");
  const [text, setText] = useState("Hi, C!");
  const [cmpA, setCmpA] = useState("cat");
  const [cmpB, setCmpB] = useState("car");
  const a = op === "strcmp" ? cmpA : text;
  const b = op === "strcmp" ? cmpB : "";
  const frames = useMemo(() => build(op, a, b), [op, a, b]);
  const s = useStepper(frames.length, `${op}-${a}-${b}`);
  const f = frames[s.i];

  return (
    <VizFrame
      title="String lab: characters, indexes and the hidden '\0'"
      intro="Each box shows a character, its index and its ASCII code. The red box is the terminator every C string ends with."
      s={s}
      inputs={
        <>
          <Segmented<Op>
            label="Operation"
            value={op}
            onChange={setOp}
            options={[
              { value: "strlen", label: "strlen" },
              { value: "reverse", label: "print reversed" },
              { value: "vowels", label: "count vowels" },
              { value: "upper", label: "toupper" },
              { value: "strcmp", label: "strcmp" },
            ]}
          />
          {op === "strcmp" ? (
            <>
              <label className="rv-slider" htmlFor="str-a"><span>a</span><input id="str-a" type="text" maxLength={10} value={cmpA} onChange={(e) => setCmpA(e.target.value)} className="rv-small-input" /></label>
              <label className="rv-slider" htmlFor="str-b"><span>b</span><input id="str-b" type="text" maxLength={10} value={cmpB} onChange={(e) => setCmpB(e.target.value)} className="rv-small-input" /></label>
            </>
          ) : (
            <label className="rv-slider grow" htmlFor="str-s">
              <span>s (up to 12)</span>
              <input id="str-s" type="text" maxLength={12} value={text} onChange={(e) => setText(e.target.value)} className="rv-small-input wide" />
            </label>
          )}
        </>
      }
      code={<CodePane code={CODE[op]} active={f.line} />}
      stage={
        <div className="rv-stack-y">
          <div className="scroll">
            <Cells chars={f.a} ptr={f.ptr} marks={f.marks} label={op === "strcmp" ? "a" : "s"} />
            {f.b && <Cells chars={f.b} ptr={f.ptr} marks={f.marks} label="b" />}
          </div>
          <div className="rv-vars">
            {f.vars.map(([k, v]) => <VarBox key={k} name={k} value={v} />)}
          </div>
          <Console text={f.out} />
        </div>
      }
      narration={f.note}
    />
  );
}
