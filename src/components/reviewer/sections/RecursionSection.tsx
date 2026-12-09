import { Analogy, CodeExample, KeyPoints, SubHead, Topic } from "../ui/Blocks";
import { BugHunt } from "../ui/BugHunt";
import { QuickCheck } from "../ui/QuickCheck";
import { RecursionStack } from "../viz/RecursionStack";

export function RecursionSection() {
  return (
    <Topic
      id="recursion"
      n={3}
      ite12
      title="Recursion: a function that calls itself"
      lede="Some problems contain a smaller copy of themselves. 5! is 5 × 4!, and 4! is 4 × 3!. A recursive function solves the small case directly and hands every bigger case to a slightly smaller call of itself."
    >
      <div className="rv-two">
        <div>
          <SubHead>The two rules you can’t skip</SubHead>
          <KeyPoints
            items={[
              <><b>Base case:</b> a case simple enough to answer without recursing (<code>n &lt;= 1</code> returns 1). It is what makes the calls stop.</>,
              <><b>Recursive step:</b> call yourself on a <em>smaller</em> problem that moves toward the base case (<code>n - 1</code>, <code>n / 10</code>).</>,
              <>Each call gets its <b>own frame</b> with its own <code>n</code>. Calls pile up on the stack, then finish in reverse order.</>,
            ]}
          />
        </div>
        <Analogy title="Asking “how many people are ahead of me?” in a queue">
          You can’t see the front, so you ask the person ahead of you. They ask the person ahead of them, and so on. The person at
          the front answers “zero” (<b>base case</b>). Each person then adds one and passes the answer back (<b>unwinding</b>).
        </Analogy>
      </div>

      <RecursionStack />

      <SubHead>Iteration or recursion?</SubHead>
      <div className="rv-examples">
        <CodeExample
          title="Factorial with a loop"
          code={`int factLoop(int n) {
    int i, result = 1;
    for (i = 2; i <= n; i++)
        result *= i;
    return result;
}`}
        >
          One stack frame, no call overhead. Can’t overflow the stack.
        </CodeExample>
        <CodeExample
          title="Factorial with recursion"
          code={`int factRec(int n) {
    if (n <= 1) return 1;
    return n * factRec(n - 1);
}`}
        >
          Reads exactly like the math definition, but uses one frame per call: n calls for n!.
        </CodeExample>
      </div>
      <div className="scroll">
        <table className="rv-table stack">
          <thead><tr><th></th><th>Iteration (loop)</th><th>Recursion</th></tr></thead>
          <tbody>
            <tr><td data-l="">Memory</td><td data-l="Iteration">one frame</td><td data-l="Recursion">one frame per call; very deep recursion can overflow the stack</td></tr>
            <tr><td data-l="">Speed</td><td data-l="Iteration">usually faster</td><td data-l="Recursion">extra cost for every call</td></tr>
            <tr><td data-l="">Fits best</td><td data-l="Iteration">counting, sums, scanning arrays</td><td data-l="Recursion">self-similar problems: digits, factorial, divide-and-conquer</td></tr>
            <tr><td data-l="">Danger</td><td data-l="Iteration">forgetting the update → infinite loop</td><td data-l="Recursion">missing or unreachable base case → stack overflow</td></tr>
          </tbody>
        </table>
      </div>
      <div className="rv-tip">
        <b>Writing the short reflection.</b> When asked to justify a choice, name the problem’s shape and the cost: “I used a loop
        because the sum visits each element once and needs no extra stack frames; recursion would work but uses n frames for n
        elements.”
      </div>

      <BugHunt
        bugs={[
          {
            title: "Never stops",
            bad: `int sum(int n) {
    return n + sum(n - 1);
}`,
            good: `int sum(int n) {
    if (n == 0) return 0;      /* base case */
    return n + sum(n - 1);
}`,
            why: "No base case: sum(3) calls sum(2), sum(1), sum(0), sum(-1)… until the stack runs out.",
          },
          {
            title: "Base case that can be skipped",
            bad: `int f(int n) {
    if (n == 0) return 1;
    return n * f(n - 2);
}
/* f(5) → f(3) → f(1) → f(-1) → ... */`,
            good: `int f(int n) {
    if (n <= 0) return 1;
    return n * f(n - 2);
}`,
            why: "Stepping by 2 from an odd number jumps over 0. Make the base case a range (n <= 0) so every path reaches it.",
          },
        ]}
      />

      <QuickCheck
        items={[
          { q: "What does this print?", code: `int p(int n) {\n    if (n == 0) return 0;\n    return 2 + p(n - 1);\n}\n/* main: */ printf("%d", p(4));`, options: ["4", "6", "8", "16"], answer: 2, why: "Four calls each add 2 before reaching the base case: 2 + 2 + 2 + 2 + 0." },
          { q: "How many frames of fact are on the stack at the deepest point of fact(5)?", options: ["1", "4", "5", "6"], answer: 2, why: "fact(5), fact(4), fact(3), fact(2), fact(1) are all open at once." },
          { q: "What prints first?", code: `void r(int n) {\n    if (n == 0) return;\n    r(n - 1);\n    printf("%d ", n);\n}\n/* main: */ r(3);`, options: ["3 2 1", "1 2 3", "3", "nothing"], answer: 1, why: "printf runs after the recursive call returns, so the deepest call (n = 1) prints first." },
        ]}
      />
    </Topic>
  );
}
