import { Html } from "@/components/ui/Html";
import { MC_POINTS, OPTION_LETTER } from "@/lib/exam/types";

export function McQuestion({
  name,
  number,
  q,
  options,
  value,
  onChange,
  review,
}: {
  name: string;
  number: number;
  q: string;
  options: string[];
  value: string | undefined;
  onChange?: (v: string) => void;
  review?: { answer: number; why: string; correct: boolean };
}) {
  return (
    <div className="q" id={`q-${name}`}>
      <b>{number}</b>
      <div>
        <p>
          <Html html={q} /> <span className="pts">· {MC_POINTS} pt</span>
        </p>
        <div className="opts" role="radiogroup">
          {options.map((o, j) => {
            const cls = review ? (j === review.answer ? "right" : String(j) === value ? "wrong" : "") : "";
            return (
              <label key={j} className={cls}>
                <input
                  type="radio"
                  name={name}
                  value={j}
                  checked={value === String(j)}
                  disabled={!onChange}
                  readOnly={!onChange}
                  onChange={() => onChange?.(String(j))}
                />
                <span>{OPTION_LETTER(j)}. <Html html={o} /></span>
              </label>
            );
          })}
        </div>
        {review && (
          <div className={`fb ${review.correct ? "y" : "n"}`}>
            <b className={review.correct ? "y" : "n"}>{review.correct ? "Correct" : "Not quite"}</b> · Answer: {OPTION_LETTER(review.answer)}. {review.why}
          </div>
        )}
      </div>
    </div>
  );
}
