import { TRACE_POINTS } from "@/lib/exam/types";

export function TraceQuestion({
  name,
  number,
  code,
  value,
  onChange,
  review,
}: {
  name: string;
  number: number;
  code: string;
  value: string | undefined;
  onChange?: (v: string) => void;
  review?: { answer: string; why: string; correct: boolean };
}) {
  return (
    <div className="q" id={`q-${name}`}>
      <b>{number}</b>
      <div>
        <p>What is the exact output? <span className="pts">· {TRACE_POINTS} pts</span></p>
        <pre>{code}</pre>
        <textarea
          id={`ans-${name}`}
          rows={2}
          spellCheck={false}
          aria-label={`Output for item ${number}`}
          value={value ?? ""}
          readOnly={!onChange}
          maxLength={500}
          onChange={(e) => onChange?.(e.target.value)}
        />
        {review && (
          <div className={`fb ${review.correct ? "y" : "n"}`}>
            <b className={review.correct ? "y" : "n"}>{review.correct ? "Correct" : "Not quite"}</b> · Answer: <code>{review.answer}</code>. {review.why}
          </div>
        )}
      </div>
    </div>
  );
}
