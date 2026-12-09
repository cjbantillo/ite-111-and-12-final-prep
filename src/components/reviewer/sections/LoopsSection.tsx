import { Analogy, CodeExample, KeyPoints, SubHead, Topic } from "../ui/Blocks";
import { BugHunt } from "../ui/BugHunt";
import { QuickCheck } from "../ui/QuickCheck";
import { BreakContinue } from "../viz/BreakContinue";
import { LoopLab } from "../viz/LoopLab";
import { NestedLoopGrid } from "../viz/NestedLoopGrid";

export function LoopsSection() {
  return (
    <Topic
      id="loops"
      n={1}
      title="Looping: repeat without copy-paste"
      lede="Printing the numbers 1 to 100 with 100 printf lines works, but nobody wants to read or fix that program. A loop says it once: “do this while something is true.” Every loop, in every language, is built from the same four parts."
    >
      <div className="rv-two">
        <div>
          <SubHead>The four phases of every loop</SubHead>
          <KeyPoints
            items={[
              <><b>Initialization</b> gives the control variable its first value. It runs <em>once</em>.</>,
              <><b>Condition</b> is a yes/no question asked before each pass (after, for do-while). False means stop.</>,
              <><b>Body</b> is the work you want repeated.</>,
              <><b>Update</b> changes the control variable so the condition eventually becomes false. Forget it and the loop never ends.</>,
            ]}
          />
        </div>
        <Analogy title="Running laps on a track">
          You step onto the start line (<b>initialization</b>). At the line you ask “have I done 4 laps yet?” (<b>condition</b>).
          If not, you run a lap (<b>body</b>) and add one to your lap count (<b>update</b>). The moment the answer is “yes”, you stop.
        </Analogy>
      </div>

      <LoopLab />

      <SubHead>Choosing the right loop</SubHead>
      <div className="scroll">
        <table className="rv-table stack">
          <thead>
            <tr><th>Loop</th><th>Condition checked</th><th>Runs at least once?</th><th>Best when</th><th>Real-life example</th></tr>
          </thead>
          <tbody>
            <tr><td data-l="Loop"><code>for</code></td><td data-l="Checked">before each pass</td><td data-l="At least once?">No</td><td data-l="Best when">you know how many times</td><td data-l="Example">Print 40 seat numbers</td></tr>
            <tr><td data-l="Loop"><code>while</code></td><td data-l="Checked">before each pass</td><td data-l="At least once?">No</td><td data-l="Best when">you stop on an event, not a count</td><td data-l="Example">Read scores until the user types −1</td></tr>
            <tr><td data-l="Loop"><code>do-while</code></td><td data-l="Checked">after each pass</td><td data-l="At least once?"><b>Yes</b></td><td data-l="Best when">you must act before you can check</td><td data-l="Example">Ask for a PIN until it is valid; show a menu</td></tr>
          </tbody>
        </table>
      </div>

      <div className="rv-examples">
        <CodeExample
          title="for: counter-controlled"
          code={`int i;
for (i = 10; i >= 1; i--)
    printf("%d ", i);
printf("Liftoff!");`}
          output="10 9 8 7 6 5 4 3 2 1 Liftoff!"
        >
          Counting down works too: start high, test <code>i &gt;= 1</code>, and update with <code>i--</code>.
        </CodeExample>
        <CodeExample
          title="while: sentinel-controlled"
          code={`int score, total = 0, count = 0;
printf("Score (-1 to stop): ");
scanf("%d", &score);
while (score != -1) {
    total += score;
    count++;
    printf("Score (-1 to stop): ");
    scanf("%d", &score);
}
printf("%d scores, total %d", count, total);`}
          output={`Score (-1 to stop): 18
Score (-1 to stop): 25
Score (-1 to stop): -1
2 scores, total 43`}
        >
          The sentinel −1 is not a real score, so it must not be added. That is why the first <code>scanf</code> happens <em>before</em> the loop and the next one at the <em>end</em> of the body.
        </CodeExample>
        <CodeExample
          title="do-while: input validation"
          code={`int age;
do {
    printf("Age (1-120): ");
    scanf("%d", &age);
} while (age < 1 || age > 120);
printf("OK, age %d", age);`}
          output={`Age (1-120): 150
Age (1-120): 0
Age (1-120): 19
OK, age 19`}
        >
          You can’t check an age you haven’t asked for yet, so the body must run first. That is exactly what do-while guarantees.
        </CodeExample>
      </div>

      <div className="rv-two">
        <div>
          <SubHead>Nested loops</SubHead>
          <p>
            A loop inside a loop runs the <b>whole inner loop for every single pass of the outer loop</b>. If the outer loop runs 3 times
            and the inner loop runs 4 times, the inner body runs 3 × 4 = 12 times. When the inner bound depends on <code>i</code> (like a
            triangle), add the passes row by row instead: 1 + 2 + 3 + 4 = 10.
          </p>
          <p>Use the outer variable for rows and the inner variable for columns, and always reset the inner variable in its own <code>for</code>.</p>
        </div>
        <Analogy title="A clock">
          The minute hand (inner loop) sweeps all 60 minutes before the hour hand (outer loop) moves one step. Twelve hours
          means 12 × 60 = 720 minute ticks.
        </Analogy>
      </div>

      <NestedLoopGrid />

      <SubHead>Jumping out early: break and continue</SubHead>
      <p>
        <code>break</code> leaves the <b>nearest</b> loop immediately; in a nested loop only the inner one ends. <code>continue</code> skips the
        rest of the current pass. In a <code>for</code> loop, the update (<code>i++</code>) still runs after <code>continue</code>; in a
        <code> while</code> loop, a <code>continue</code> placed before the update skips it and can cause an infinite loop.
      </p>

      <BreakContinue />

      <SubHead>Loops with decisions inside</SubHead>
      <div className="rv-examples">
        <CodeExample
          title="Counter + flag pattern"
          code={`int a[6] = {4, 7, 10, -3, 8, -5};
int i, evens = 0, firstNeg = -1;
for (i = 0; i < 6; i++) {
    if (a[i] % 2 == 0)
        evens++;                  /* counter */
    if (a[i] < 0 && firstNeg == -1)
        firstNeg = i;             /* flag: remember the first one */
}
printf("%d even, first negative at %d", evens, firstNeg);`}
          output="3 even, first negative at 3"
        >
          A <b>counter</b> starts at 0 and goes up when a condition holds. A <b>flag</b> remembers that something happened (−1 here means “not yet”).
        </CodeExample>
        <CodeExample
          title="Menu: do-while + switch"
          code={`int choice;
do {
    printf("[1] Add [2] List [0] Exit: ");
    scanf("%d", &choice);
    switch (choice) {
        case 1: printf("Adding...\\n");  break;
        case 2: printf("Listing...\\n"); break;
        case 0: printf("Bye!\\n");       break;
        default: printf("Invalid.\\n");
    }
} while (choice != 0);`}
          output={`[1] Add [2] List [0] Exit: 2
Listing...
[1] Add [2] List [0] Exit: 9
Invalid.
[1] Add [2] List [0] Exit: 0
Bye!`}
        >
          The <code>break</code> inside a <code>switch</code> leaves the switch, not the loop. Forget it and the next case runs too (fall-through).
        </CodeExample>
      </div>

      <div className="rv-tip">
        <b>How to trace a loop on paper.</b> Draw a table with one column per variable plus one for output. Write a new row each time the
        condition is checked. When the condition is false, stop. This is exactly what the trace table in the loop lab does, and it is the
        fastest way to answer “what is the output?” questions.
      </div>

      <BugHunt
        bugs={[
          {
            title: "Prints only once",
            bad: `for (i = 0; i < 5; i++);
    printf("%d ", i);`,
            good: `for (i = 0; i < 5; i++)
    printf("%d ", i);`,
            why: "The semicolon after the for header is an empty body. The loop spins 5 times doing nothing, then printf runs once and prints 5.",
          },
          {
            title: "Never stops",
            bad: `int x = 0;
while (x = 5) {        /* meant: until x reaches 5 */
    printf("%d ", x);
    x++;
}`,
            good: `int x = 0;
while (x != 5) {
    printf("%d ", x);
    x++;
}`,
            why: "= assigns 5 to x on every check, and 5 counts as true, so the loop prints 5 forever. Comparisons use == or !=; here x != 5 (or x < 5) prints 0 1 2 3 4.",
          },
          {
            title: "Infinite while loop",
            bad: `int i = 1;
while (i <= 10) {
    if (i % 2 == 0) continue;
    printf("%d ", i);
    i++;
}`,
            good: `int i;
for (i = 1; i <= 10; i++) {
    if (i % 2 == 0) continue;
    printf("%d ", i);
}`,
            why: "When i becomes 2, continue jumps back to the condition and skips i++, so i stays 2 forever. In a for loop the update still runs after continue.",
          },
          {
            title: "Total is always the last number",
            bad: `for (i = 1; i <= 5; i++) {
    int sum = 0;
    sum += i;
}`,
            good: `int sum = 0;
for (i = 1; i <= 5; i++)
    sum += i;`,
            why: "sum is created and reset to 0 on every pass. An accumulator must be declared and initialized once, before the loop.",
          },
        ]}
      />

      <QuickCheck
        items={[
          { q: "How many times does the body run?", code: "for (i = 2; i <= 20; i += 4)", options: ["4", "5", "6", "18"], answer: 1, why: "i is 2, 6, 10, 14, 18. Next would be 22, which fails i <= 20." },
          { q: "Which loop guarantees the body runs at least once?", options: ["for", "while", "do-while", "none of them"], answer: 2, why: "do-while checks its condition after the body." },
          { q: "In a 3-row, 5-column nested loop, how many times does the inner body run?", options: ["8", "5", "15", "3"], answer: 2, why: "Outer passes × inner passes = 3 × 5." },
          { q: "What does this print?", code: `for (i = 1; i <= 5; i++) {\n    if (i == 3) break;\n    printf("%d", i);\n}`, options: ["12", "123", "1245", "12345"], answer: 0, why: "break ends the loop when i is 3, before it is printed." },
        ]}
      />
    </Topic>
  );
}
