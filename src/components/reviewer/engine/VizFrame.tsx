"use client";

import type { KeyboardEvent, ReactNode } from "react";
import { Icon } from "./Icon";
import type { Stepper } from "./useStepper";

function StepControls({ s }: { s: Stepper }) {
  return (
    <div className="rv-controls" role="group" aria-label="Animation controls">
      <button type="button" className="rv-ctl" onClick={s.reset} disabled={s.atStart} aria-label="Restart">
        <Icon name="restart" />
      </button>
      <button type="button" className="rv-ctl" onClick={s.prev} disabled={s.atStart} aria-label="Previous step">
        <Icon name="prev" />
      </button>
      <button type="button" className="rv-ctl play" onClick={s.toggle} aria-label={s.playing ? "Pause" : s.atEnd ? "Replay" : "Play"}>
        <Icon name={s.playing ? "pause" : "play"} />
        <span>{s.playing ? "Pause" : s.atEnd ? "Replay" : "Play"}</span>
      </button>
      <button type="button" className="rv-ctl" onClick={s.next} disabled={s.atEnd} aria-label="Next step">
        <Icon name="next" />
      </button>
      <div className="rv-track" aria-hidden>
        <b style={{ width: `${s.total > 1 ? (s.i / (s.total - 1)) * 100 : 100}%` }} />
      </div>
      <span className="rv-count">Step {s.i + 1} of {s.total}</span>
      <label className="rv-speed">
        Speed
        <select value={s.speed} onChange={(e) => s.setSpeed(Number(e.target.value))}>
          <option value={0.5}>Slow</option>
          <option value={1}>Normal</option>
          <option value={2}>Fast</option>
        </select>
      </label>
    </div>
  );
}

/** Standard layout for every visualizer: header, inputs, code beside stage, narration, controls. */
export function VizFrame({
  title,
  intro,
  s,
  inputs,
  code,
  stage,
  narration,
}: {
  title: string;
  intro?: ReactNode;
  s?: Stepper;
  inputs?: ReactNode;
  code?: ReactNode;
  stage: ReactNode;
  narration?: ReactNode;
}) {
  const onKey = (e: KeyboardEvent) => {
    if (!s) return;
    const tag = (e.target as HTMLElement).tagName;
    if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      s.next();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      s.prev();
    }
  };

  return (
    <figure className="rv-viz" onKeyDown={onKey}>
      <figcaption className="rv-viz-head">
        <span className="rv-viz-kicker">Try it</span>
        <h4>{title}</h4>
        {intro && <p>{intro}</p>}
      </figcaption>
      {inputs && <div className="rv-inputs">{inputs}</div>}
      <div className={`rv-viz-body${code ? "" : " solo"}`}>
        {code && <div className="rv-viz-code">{code}</div>}
        <div className="rv-stage">{stage}</div>
      </div>
      {narration !== undefined && (
        <div className="rv-narr" aria-live="polite">
          <span key={String(s?.i ?? 0)} className="rv-narr-text">{narration}</span>
        </div>
      )}
      {s && <StepControls s={s} />}
      {s && <p className="rv-keyhint">Tip: click a control, then use the ← and → keys to step.</p>}
    </figure>
  );
}

/** Segmented control (radio group) for choosing a scenario. */
export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="rv-seg" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" role="radio" aria-checked={value === o.value} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** A labelled number slider with its value shown. */
export function Slider({
  id,
  label,
  min,
  max,
  value,
  onChange,
}: {
  id: string;
  label: string;
  min: number;
  max: number;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <label className="rv-slider" htmlFor={id}>
      <span>{label} <b>{value}</b></span>
      <input id={id} type="range" min={min} max={max} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}

/** A variable box that flashes when its value changes. */
export function VarBox({ name, value, hint }: { name: string; value: ReactNode; hint?: string }) {
  return (
    <div className="rv-var">
      <span className="rv-var-name">{name}</span>
      <b key={String(value)} className="rv-var-val">{value}</b>
      {hint && <span className="rv-var-hint">{hint}</span>}
    </div>
  );
}

export function Console({ text, label = "Output" }: { text: string; label?: string }) {
  return (
    <div className="rv-console-wrap">
      <span className="rv-console-label">{label}</span>
      <pre className="rv-console">{text}<span className="rv-caret" aria-hidden /></pre>
    </div>
  );
}
