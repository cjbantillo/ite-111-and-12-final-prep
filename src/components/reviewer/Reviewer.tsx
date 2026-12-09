const STRING_FUNCS: [string, string, string][] = [
  ["strlen(s)", "Characters before '\\0'", 'strlen("Hello") → 5'],
  ["strcpy(d, s)", "Copies s into d (d must be big enough)", 'd becomes "Hello"'],
  ["strncpy(d, s, n)", "Copies at most n characters; may leave no '\\0'", 'strncpy(d, "Hello", 3) → "Hel", then add \'\\0\''],
  ["strcat(d, s)", "Appends s to the end of d", '"Loop" + "Hole" → "LoopHole"'],
  ["strcmp(a, b)", "0 if equal, negative if a comes first, positive if after", 'strcmp("cat", "car") → positive'],
  ["toupper / tolower", "Converts one character (ctype.h)", "toupper('a') → 'A'"],
  ["isalpha / isdigit / isspace", "Tests one character (ctype.h)", "isdigit('7') → non-zero"],
];

export function Reviewer() {
  return (
    <>
      <div className="cards">
        <div className="card">
          <span className="tag">Topic 6 · Looping</span>
          <h3>Phases of a loop</h3>
          <ul>
            <li><b>Initialization</b> sets the control variable once.</li>
            <li><b>Condition</b> is tested before each pass (<code>while</code>, <code>for</code>) or after (<code>do-while</code>).</li>
            <li><b>Body</b> is the repeated work.</li>
            <li><b>Update</b> moves the variable toward ending. Forget it and the loop is infinite.</li>
          </ul>
          <pre>{`for (i = 1; i <= 5; i++)      /* counter-controlled */
while (x != -1) { ... }       /* sentinel-controlled */
do { ... } while (ch == 'y'); /* runs at least once */`}</pre>
          <ul>
            <li><code>break</code> leaves the nearest loop only; <code>continue</code> jumps to the update and condition.</li>
            <li>Nested loop work = outer passes × inner passes.</li>
            <li>A <code>do-while</code> around a <code>switch</code> makes a menu; forgetting <code>break</code> in a case falls through.</li>
            <li>Traps: a stray <code>for(...);</code> semicolon, <code>while (x = 5)</code>, off-by-one <code>&lt;=</code>.</li>
          </ul>
        </div>

        <div className="card">
          <span className="tag">Topic 7 · Functions</span>
          <h3>Modular programs</h3>
          <ul>
            <li>Modularization splits a problem into small, testable, reusable functions.</li>
            <li><b>Prototype</b> before <code>main</code>: <code>int add(int a, int b);</code></li>
            <li><code>void</code> functions perform a task; value-returning functions use <code>return</code>.</li>
            <li><b>Pass by value</b>: the function gets a copy; the caller’s variable never changes.</li>
            <li><b>Local</b>: lives during the call. <b>Global</b>: declared outside all functions. <b>static local</b>: keeps its value between calls.</li>
            <li>A local variable with the same name hides (shadows) the global one.</li>
          </ul>
          <pre>{`int square(int x) { return x * x; }  /* definition */
y = square(n);  /* n = argument, x = parameter */`}</pre>
          <span className="tag alt">ITE 12</span>
          <ul>
            <li><b>Recursion</b>: a function that calls itself. It needs a <b>base case</b> and a step that moves toward it.</li>
            <li>No base case → endless calls → stack overflow.</li>
            <li>Iteration is usually faster and lighter; recursion fits self-similar problems (factorial, digits, sums).</li>
          </ul>
        </div>

        <div className="card">
          <span className="tag">Topic 8 · Arrays & strings</span>
          <h3>Indexed data</h3>
          <ul>
            <li><code>int a[5];</code> valid indices are 0 to 4. <code>a[5]</code> is out of bounds and not caught by the compiler.</li>
            <li>A partial initializer <code>{"{1, 2}"}</code> fills the rest with 0.</li>
            <li>Pass arrays with their size: <code>int sum(int a[], int n)</code>. The function changes the caller’s elements.</li>
            <li>A string is a <code>char</code> array ending in <code>{"'\\0'"}</code>; <code>char s[10]</code> holds at most 9 characters.</li>
            <li><code>scanf(&quot;%s&quot;)</code> stops at a space; use <code>fgets(s, sizeof s, stdin)</code> for a whole line.</li>
            <li>Never <code>s1 = s2</code> or <code>s1 == s2</code> for strings: use <code>strcpy</code> and <code>strcmp</code>.</li>
          </ul>
          <span className="tag alt">ITE 12</span>
          <ul>
            <li><code>int m[3][4];</code> is 3 rows × 4 columns = 12 elements, visited with nested loops.</li>
            <li>2D parameters must give the column size: <code>void f(int m[][4], int rows)</code>.</li>
            <li>Optimize loops: compute <code>strlen</code> once, <code>break</code> early, test divisors only up to √n.</li>
          </ul>
        </div>
      </div>

      <h3 style={{ marginTop: 28 }}>string.h and ctype.h at a glance</h3>
      <div className="scroll">
        <table className="stack">
          <thead>
            <tr><th>Function</th><th>What it does</th><th>Example → result</th></tr>
          </thead>
          <tbody>
            {STRING_FUNCS.map(([f, d, e]) => (
              <tr key={f}>
                <td data-l="Function"><code>{f}</code></td>
                <td data-l="What it does">{d}</td>
                <td data-l="Example"><code>{e}</code></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
