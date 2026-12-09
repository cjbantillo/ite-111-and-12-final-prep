import { Analogy, CodeExample, KeyPoints, SubHead, Topic } from "../ui/Blocks";
import { BugHunt } from "../ui/BugHunt";
import { QuickCheck } from "../ui/QuickCheck";
import { PassByValue } from "../viz/PassByValue";
import { StaticCounter } from "../viz/StaticCounter";

export function FunctionsSection() {
  return (
    <Topic
      id="functions"
      n={2}
      title="Functions: name it once, use it everywhere"
      lede="As programs grow, main turns into a wall of code. Modularization splits the work into small functions, each with one job and a clear name. You write and test each piece once, then reuse it wherever you need it."
    >
      <div className="rv-two">
        <div>
          <SubHead>Why modularize?</SubHead>
          <KeyPoints
            items={[
              <><b>Readability:</b> <code>printReport(avg)</code> says what happens; 20 lines of printf don’t.</>,
              <><b>Reuse:</b> write <code>readScore()</code> once, call it for prelim, midterm and final.</>,
              <><b>Testing:</b> check one small function at a time instead of the whole program.</>,
              <><b>Maintenance:</b> fix a bug in one place and every caller gets the fix.</>,
            ]}
          />
        </div>
        <Analogy title="A restaurant kitchen">
          The head chef (<code>main</code>) doesn’t cook everything. She hands ingredients (<b>arguments</b>) to the grill cook (a
          <b> function</b>) and gets a finished dish back (the <b>return value</b>). She doesn’t need to know how the grill works, only
          what to give and what comes back.
        </Analogy>
      </div>

      <SubHead>Anatomy of a function</SubHead>
      <div className="rv-examples">
        <CodeExample
          title="Prototype, call, definition"
          code={`#include <stdio.h>

float area(float length, float width);   /* 1. prototype */

int main(void) {
    float a = area(4.0f, 2.5f);           /* 2. call: 4.0 and 2.5 are arguments */
    printf("Area: %.2f\\n", a);
    return 0;
}

float area(float length, float width) {  /* 3. definition: length, width are parameters */
    return length * width;               /* send the result back */
}`}
          output="Area: 10.00"
        >
          <ul>
            <li>The <b>prototype</b> tells the compiler the name, return type and parameter types before <code>main</code> uses it. It ends with a semicolon.</li>
            <li><b>Arguments</b> are the actual values in the call; <b>parameters</b> are the variables that receive them in the definition. They match by position, not by name.</li>
            <li><code>return</code> sends one value back and ends the function immediately.</li>
          </ul>
        </CodeExample>
      </div>

      <div className="scroll">
        <table className="rv-table stack">
          <thead><tr><th>Kind</th><th>Return type</th><th>How you call it</th><th>Use it for</th></tr></thead>
          <tbody>
            <tr><td data-l="Kind">Void function</td><td data-l="Return type"><code>void</code></td><td data-l="Call"><code>printLine(20);</code> as a statement</td><td data-l="Use it for">doing a task: printing, drawing a menu</td></tr>
            <tr><td data-l="Kind">Value-returning</td><td data-l="Return type"><code>int</code>, <code>float</code>, <code>char</code>…</td><td data-l="Call"><code>x = square(5);</code> or inside an expression</td><td data-l="Use it for">computing an answer: average, max, isValid</td></tr>
          </tbody>
        </table>
      </div>

      <div className="rv-two">
        <div>
          <SubHead>Pass by value: the function gets a copy</SubHead>
          <p>
            When you pass an <code>int</code>, <code>float</code> or <code>char</code>, C copies the value into the parameter. The function can
            change its copy as much as it likes; the caller’s variable never changes. Arrays are the exception you will meet next:
            the function receives the array itself, so its changes stick.
          </p>
        </div>
        <Analogy title="Lending a photocopy vs. your notebook">
          Passing an <code>int</code> is handing over a photocopy: scribbles on it don’t touch your original. Passing an array is
          handing over your actual notebook: whatever they write in it is there when you get it back.
        </Analogy>
      </div>

      <PassByValue />

      <SubHead>Scope and lifetime: who can see a variable, and for how long</SubHead>
      <div className="scroll">
        <table className="rv-table stack">
          <thead><tr><th>Kind</th><th>Declared</th><th>Visible to</th><th>Lives</th><th>Starts as</th></tr></thead>
          <tbody>
            <tr><td data-l="Kind"><b>Local</b></td><td data-l="Declared">inside a function or block</td><td data-l="Visible to">that function or block only</td><td data-l="Lives">during one call</td><td data-l="Starts as">garbage unless you initialize it</td></tr>
            <tr><td data-l="Kind"><b>Global</b></td><td data-l="Declared">outside all functions</td><td data-l="Visible to">every function after it</td><td data-l="Lives">the whole program</td><td data-l="Starts as">0</td></tr>
            <tr><td data-l="Kind"><b>static local</b></td><td data-l="Declared">inside a function, with <code>static</code></td><td data-l="Visible to">that function only</td><td data-l="Lives">the whole program</td><td data-l="Starts as">0, set once</td></tr>
          </tbody>
        </table>
      </div>

      <StaticCounter />

      <div className="rv-examples">
        <CodeExample
          title="Shadowing: same name, different variable"
          code={`int x = 5;                    /* global */

void show(void) {
    printf("show sees %d\\n", x);    /* no local x here: uses the global */
}

int main(void) {
    int x = 9;                 /* local x hides the global inside main */
    show();
    printf("main sees %d\\n", x);
    return 0;
}`}
          output={`show sees 5
main sees 9`}
        >
          Prefer parameters over globals: a function that only uses its parameters is easier to test and can’t be surprised by someone else changing a global.
        </CodeExample>
        <CodeExample
          title="Refactor: repeated code becomes one function"
          code={`/* before: the same validation written three times in main */
/* after: */
float readScore(char label[]) {
    float s;
    do {
        printf("Enter %s score (0-100): ", label);
        scanf("%f", &s);
    } while (s < 0 || s > 100);
    return s;
}

int main(void) {
    float p = readScore("prelim");
    float m = readScore("midterm");
    float f = readScore("final");
    printf("Average: %.2f", (p + m + f) / 3);
    return 0;
}`}
        >
          Good functions do <b>one job</b>, have a <b>verb name</b> (<code>readScore</code>, <code>printReport</code>, <code>isValid</code>) and get everything they need from parameters.
        </CodeExample>
      </div>

      <BugHunt
        bugs={[
          {
            title: "Returns garbage",
            bad: `int square(int x) {
    x * x;
}`,
            good: `int square(int x) {
    return x * x;
}`,
            why: "The product is computed and thrown away. A value-returning function must reach a return statement, or the caller gets an undefined value.",
          },
          {
            title: "Trying to change the caller’s variable",
            bad: `void addBonus(int score) {
    score = score + 5;
}
/* in main: */
addBonus(myScore);   /* myScore unchanged! */`,
            good: `int addBonus(int score) {
    return score + 5;
}
/* in main: */
myScore = addBonus(myScore);`,
            why: "Pass by value means score is a copy. Return the new value and assign it in the caller instead.",
          },
          {
            title: "Using a void function’s result",
            bad: `void greet(void) {
    printf("Hello!\\n");
}
int main(void) {
    int x = greet();
    return 0;
}`,
            good: `void greet(void) {
    printf("Hello!\\n");
}
int main(void) {
    greet();
    return 0;
}`,
            why: "A void function returns nothing, so there is no value to store. Call it as a statement on its own.",
          },
          {
            title: "Called before the compiler knows it",
            bad: `int main(void) {
    printf("%d", cube(3));
    return 0;
}
int cube(int n) { return n * n * n; }`,
            good: `int cube(int n);          /* prototype */
int main(void) {
    printf("%d", cube(3));
    return 0;
}
int cube(int n) { return n * n * n; }`,
            why: "C reads top to bottom. Without a prototype above main, the call to cube is an error (or a warning with wrong assumptions on older compilers).",
          },
        ]}
      />

      <QuickCheck
        items={[
          { q: "What does this print?", code: `void f(int a) { a = 100; }\nint main(void) {\n    int a = 1;\n    f(a);\n    printf("%d", a);\n}`, options: ["1", "100", "101", "garbage"], answer: 0, why: "f changes its own copy; main’s a stays 1." },
          { q: "A static local variable…", options: ["is reset every call", "keeps its value between calls", "is visible to every function", "must be global"], answer: 1, why: "static gives a local variable a lifetime as long as the program." },
          { q: "In `total = add(x, y);`, x and y are…", options: ["parameters", "arguments", "prototypes", "return values"], answer: 1, why: "The values in a call are arguments; the receiving variables are parameters." },
          { q: "Which header fits “take a score, return 1 if 0–100, else 0”?", options: ["void isValid(float s)", "int isValid(float s)", "float isValid(void)", "isValid(int)"], answer: 1, why: "It receives one float and answers yes/no, which C represents as an int." },
        ]}
      />
    </Topic>
  );
}
