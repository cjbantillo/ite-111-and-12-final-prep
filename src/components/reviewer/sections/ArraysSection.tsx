import { Analogy, CodeExample, KeyPoints, SubHead, Topic } from "../ui/Blocks";
import { BugHunt } from "../ui/BugHunt";
import { QuickCheck } from "../ui/QuickCheck";
import { ArrayLab } from "../viz/ArrayLab";

export function ArraysSection() {
  return (
    <Topic
      id="arrays"
      n={4}
      title="Arrays: one name, many numbered boxes"
      lede="Fifty quiz scores in fifty separate variables is unmanageable. An array stores them side by side under one name, and a loop index visits each one. Arrays and loops are made for each other."
    >
      <div className="rv-two">
        <div>
          <SubHead>The rules</SubHead>
          <KeyPoints
            items={[
              <><code>int a[5];</code> makes 5 boxes of the same type, numbered <b>0 to 4</b>. The size must be known when you declare it.</>,
              <><code>a[i]</code> reads or writes box i. <code>a[5]</code> does not exist; C won’t stop you, but it reads or writes someone else’s memory.</>,
              <><code>int a[5] = {"{1, 2}"};</code> sets a[0] = 1, a[1] = 2 and the rest to 0. <code>int a[] = {"{4, 8, 15}"};</code> lets C count the size (3).</>,
              <>Use <code>#define MAX 50</code> for the size so one change updates every loop.</>,
            ]}
          />
        </div>
        <Analogy title="A row of school lockers">
          All lockers share one hallway name and hold the same kind of thing. You find one by its number, and the numbering starts at
          0. Locker 5 in a hallway of lockers 0–4 isn’t yours: opening it causes trouble.
        </Analogy>
      </div>

      <ArrayLab />

      <SubHead>Patterns you will write again and again</SubHead>
      <div className="rv-examples">
        <CodeExample
          title="Read, then process"
          code={`#define MAX 50
int scores[MAX], n, i;

do {
    printf("How many (1-%d)? ", MAX);
    scanf("%d", &n);
} while (n < 1 || n > MAX);      /* never trust the size */

for (i = 0; i < n; i++) {
    printf("Score %d: ", i + 1);  /* humans count from 1 */
    scanf("%d", &scores[i]);      /* & is needed for one element */
}`}
        >
          Declare for the maximum, then use <code>n</code> for the part that is actually filled. Show <code>i + 1</code> to the user, but store at <code>i</code>.
        </CodeExample>
        <CodeExample
          title="Arrays in functions: pass the size too"
          code={`float average(int a[], int n) {
    int i, sum = 0;
    for (i = 0; i < n; i++)
        sum += a[i];
    return (float)sum / n;       /* cast first, or 109 / 6 = 18 */
}

void addBonus(int a[], int n, int bonus) {
    int i;
    for (i = 0; i < n; i++)
        a[i] += bonus;           /* changes the caller's array */
}`}
        >
          A function can’t tell how long an array is, so always pass <code>n</code> along with it. Remember: changes made to an array parameter are visible to the caller.
        </CodeExample>
      </div>

      <BugHunt
        bugs={[
          {
            title: "One box too far",
            bad: `int a[5], i;
for (i = 0; i <= 5; i++)
    a[i] = 0;`,
            good: `int a[5], i;
for (i = 0; i < 5; i++)
    a[i] = 0;`,
            why: "Indices are 0–4. With <= the loop also writes a[5], which is outside the array (undefined behavior). Use i < size.",
          },
          {
            title: "Average loses its decimals",
            bad: `int sum = 109, n = 6;
float avg = sum / n;
printf("%.2f", avg);   /* 18.00 */`,
            good: `int sum = 109, n = 6;
float avg = (float)sum / n;
printf("%.2f", avg);   /* 18.17 */`,
            why: "int / int is integer division, which drops the fraction before it is stored in the float. Cast one side to float first.",
          },
          {
            title: "Copying an array with =",
            bad: `int a[3] = {1, 2, 3}, b[3];
b = a;`,
            good: `int a[3] = {1, 2, 3}, b[3], i;
for (i = 0; i < 3; i++)
    b[i] = a[i];`,
            why: "You can’t assign a whole array in C. Copy it one element at a time.",
          },
        ]}
      />

      <QuickCheck
        items={[
          { q: "After `int a[6] = {3, 1, 4};`, what is a[4]?", options: ["4", "garbage", "0", "error"], answer: 2, why: "Elements without an initializer are set to 0." },
          { q: "What does this print?", code: `int a[] = {2, 4, 6, 8};\nint i, s = 0;\nfor (i = 1; i < 4; i += 2) s += a[i];\nprintf("%d", s);`, options: ["6", "12", "10", "20"], answer: 1, why: "i is 1 and 3: a[1] + a[3] = 4 + 8." },
          { q: "To find the max, max should start as…", options: ["0", "a[0]", "-1", "100"], answer: 1, why: "Starting at 0 fails when every value is negative; a[0] is always a real candidate." },
        ]}
      />
    </Topic>
  );
}
