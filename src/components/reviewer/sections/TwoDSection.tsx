import { Analogy, CodeExample, KeyPoints, SubHead, Topic } from "../ui/Blocks";
import { QuickCheck } from "../ui/QuickCheck";
import { Grid2D } from "../viz/Grid2D";

export function TwoDSection() {
  return (
    <Topic
      id="arrays2d"
      n={6}
      ite12
      title="Two-dimensional arrays: tables in memory"
      lede="Grades per student per quiz, sales per branch per quarter, seats per row per column: whenever data has rows and columns, a 2D array keeps it in one variable, and a nested loop walks it."
    >
      <div className="rv-two">
        <div>
          <SubHead>How to read m[r][c]</SubHead>
          <KeyPoints
            items={[
              <><code>int m[3][4];</code> is 3 rows × 4 columns = <b>12</b> ints. First index = row, second = column.</>,
              <>Both indexes start at 0, so the last element is <code>m[2][3]</code>.</>,
              <>Initialize row by row: <code>int m[2][3] = {"{{1, 2, 3}, {4, 5, 6}}"};</code></>,
              <>In memory the rows sit one after another (row-major), so the row-outer, column-inner loop reads memory in order.</>,
              <>A function parameter must state the column count: <code>void show(int m[][4], int rows)</code>.</>,
            ]}
          />
        </div>
        <Analogy title="A cinema seat map">
          “Row C, seat 7” finds one seat among hundreds. The row comes first, then the seat within that row. A 2D array works the
          same way: first pick the row, then the column.
        </Analogy>
      </div>

      <Grid2D />

      <div className="rv-examples">
        <CodeExample
          title="Passing a 2D array to a function"
          code={`#define COLS 4

void printTable(int m[][COLS], int rows) {
    int r, c;
    for (r = 0; r < rows; r++) {
        for (c = 0; c < COLS; c++)
            printf("%5d", m[r][c]);
        printf("\\n");
    }
}

int main(void) {
    int sales[3][COLS] = {{120, 95, 130, 110},
                          {90, 105, 98, 120},
                          {150, 140, 125, 160}};
    printTable(sales, 3);
    return 0;
}`}
          output={`  120   95  130  110
   90  105   98  120
  150  140  125  160`}
        >
          The compiler needs the column count to work out where each row starts. The row count can be passed as a normal parameter.
        </CodeExample>
      </div>

      <QuickCheck
        items={[
          { q: "For `int g[4][5];`, which is the last element?", options: ["g[4][5]", "g[3][4]", "g[5][4]", "g[4][4]"], answer: 1, why: "Rows go 0–3 and columns 0–4." },
          { q: "What does this print?", code: `int m[2][2] = {{1, 2}, {3, 4}};\nprintf("%d", m[1][0] + m[0][1]);`, options: ["3", "5", "7", "4"], answer: 1, why: "m[1][0] is 3 (row 1, column 0) and m[0][1] is 2." },
        ]}
      />
    </Topic>
  );
}
