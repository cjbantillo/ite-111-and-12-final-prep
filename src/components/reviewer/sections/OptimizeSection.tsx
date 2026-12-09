import { CodeExample, KeyPoints, SubHead, Topic } from "../ui/Blocks";
import { QuickCheck } from "../ui/QuickCheck";
import { OptimizationRace } from "../viz/OptimizationRace";

export function OptimizeSection() {
  return (
    <Topic
      id="optimize"
      n={7}
      ite12
      title="Loop optimization: same answer, less work"
      lede="A correct loop can still waste time. Optimizing means removing passes that can’t change the answer and work that doesn’t need repeating, then being able to explain why the result is still correct."
    >
      <SubHead>Four questions to ask about any loop</SubHead>
      <KeyPoints
        items={[
          <><b>Can I stop early?</b> Once the answer is known (a divisor found, a match found), <code>break</code>.</>,
          <><b>Is the bound too big?</b> Divisors only need checking up to √n; pairs only need i &lt; j.</>,
          <><b>Am I recomputing the same thing?</b> Move work that never changes, like <code>strlen(s)</code>, out of the loop.</>,
          <><b>Can I step smarter?</b> Multiples of 7 need <code>i += 7</code>, not an <code>if</code> on every number.</>,
        ]}
      />

      <OptimizationRace />

      <div className="rv-examples">
        <CodeExample
          title="Before: strlen on every pass"
          code={`/* s has L characters */
for (i = 0; i < strlen(s); i++)
    if (s[i] == ' ') spaces++;`}
        >
          strlen walks all L characters <em>each time the condition is checked</em>, so the loop reads about L × L characters. For a 1,000-character line that is about a million reads.
        </CodeExample>
        <CodeExample
          title="After: compute the length once"
          code={`int len = strlen(s);       /* once */
for (i = 0; i < len; i++)
    if (s[i] == ' ') spaces++;`}
        >
          About 2 × L reads in total. The output is identical because the string doesn’t change inside the loop.
        </CodeExample>
      </div>

      <div className="rv-tip">
        <b>Sample reflection.</b> “I changed the prime check to stop at the first divisor and to test only up to √n. Any divisor
        larger than √n pairs with one smaller than √n, which the loop would already have found, so the answer is unchanged. For
        n = 999,983 this cut the passes from 999,981 to 999.”
      </div>

      <QuickCheck
        items={[
          { q: "Why is `i * i <= n` a safe bound for a prime check?", options: ["It is faster to multiply", "Every divisor above √n pairs with one below √n", "Primes are always small", "It skips even numbers"], answer: 1, why: "If n = a × b and a > √n, then b < √n, so b would have been found first." },
          { q: "Which change does NOT alter the output of a loop that counts every match?", options: ["Adding break after the first match", "Moving strlen(s) out of the condition", "Changing i <= n to i < n", "Starting i at 1 instead of 0"], answer: 1, why: "Hoisting strlen saves work only. A break would stop counting after the first match." },
        ]}
      />
    </Topic>
  );
}
