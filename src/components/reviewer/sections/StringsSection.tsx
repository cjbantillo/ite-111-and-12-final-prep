import { Analogy, CodeExample, KeyPoints, SubHead, Topic } from "../ui/Blocks";
import { BugHunt } from "../ui/BugHunt";
import { QuickCheck } from "../ui/QuickCheck";
import { StringLab } from "../viz/StringLab";

const FUNCS: [string, string, string, string][] = [
  ["strlen(s)", "string.h", "Number of characters before '\\0'", 'strlen("Hello") → 5'],
  ["strcpy(d, s)", "string.h", "Copies s into d. d must be big enough", 'strcpy(name, "Ana") → name is "Ana"'],
  ["strncpy(d, s, n)", "string.h", "Copies at most n chars; may leave d without '\\0'", 'strncpy(d, "Hello", 3); d[3] = \'\\0\'; → "Hel"'],
  ["strcat(d, s)", "string.h", "Appends s to the end of d", '"Loop" + "Hole" → "LoopHole"'],
  ["strcmp(a, b)", "string.h", "0 if equal; negative if a comes first; positive if after", 'strcmp("cat", "car") → positive'],
  ["toupper(c) / tolower(c)", "ctype.h", "Converts one character", "toupper('a') → 'A'"],
  ["isalpha / isdigit / isspace", "ctype.h", "Tests one character; non-zero means yes", "isdigit('7') → non-zero"],
];

export function StringsSection() {
  return (
    <Topic
      id="strings"
      n={5}
      title="Strings: character arrays with an end marker"
      lede="C has no separate string type. A string is a char array whose last used box holds '\0', the null character. Every string function works by walking the array until it meets that marker."
    >
      <div className="rv-two">
        <div>
          <SubHead>What you must remember</SubHead>
          <KeyPoints
            items={[
              <><code>char name[10];</code> holds at most <b>9</b> visible characters, because one box is reserved for <code>'\0'</code>.</>,
              <><code>char s[] = "Hello";</code> makes an array of <b>6</b> chars: H e l l o \0.</>,
              <><code>'A'</code> (single quotes) is one character; <code>"A"</code> (double quotes) is a string of two chars: A and \0.</>,
              <>Strings can’t be compared with <code>==</code> or copied with <code>=</code>. Use <code>strcmp</code> and <code>strcpy</code>.</>,
            ]}
          />
        </div>
        <Analogy title="A sentence with a period">
          A string function reads characters until it reaches the period that says “the sentence ends here”. Forget the period
          and it keeps reading into whatever happens to be next in memory.
        </Analogy>
      </div>

      <StringLab />

      <SubHead>Reading strings safely</SubHead>
      <div className="rv-examples">
        <CodeExample
          title="scanf stops at the first space"
          code={`char name[30];
printf("Full name: ");
scanf("%s", name);         /* no & for arrays */
printf("Hi, %s!", name);`}
          output={`Full name: Ana Cruz
Hi, Ana!`}
        >
          <code>%s</code> reads one word. It also has no idea how big <code>name</code> is.
        </CodeExample>
        <CodeExample
          title="fgets reads the whole line"
          code={`char name[30];
int len;
printf("Full name: ");
fgets(name, sizeof name, stdin);
len = strlen(name);
if (len > 0 && name[len - 1] == '\\n')
    name[len - 1] = '\\0';  /* remove the Enter key */
printf("Hi, %s!", name);`}
          output={`Full name: Ana Cruz
Hi, Ana Cruz!`}
        >
          <code>fgets</code> keeps spaces and never writes past <code>sizeof name</code>, but it also stores the newline. Strip it, or <code>strcmp(name, "Ana Cruz")</code> will fail.
        </CodeExample>
      </div>

      <SubHead>string.h and ctype.h at a glance</SubHead>
      <div className="scroll">
        <table className="rv-table stack">
          <thead><tr><th>Function</th><th>Header</th><th>What it does</th><th>Example</th></tr></thead>
          <tbody>
            {FUNCS.map(([f, h, d, e]) => (
              <tr key={f}>
                <td data-l="Function"><code>{f}</code></td>
                <td data-l="Header"><code>{h}</code></td>
                <td data-l="What it does">{d}</td>
                <td data-l="Example"><code>{e}</code></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="rv-examples">
        <CodeExample
          title="Putting it together: build a username"
          code={`#include <stdio.h>
#include <string.h>
#include <ctype.h>

int main(void) {
    char first[20] = "maria", last[20] = "santos", user[45];
    int i;
    strcpy(user, last);          /* user = "santos"        */
    strcat(user, "_");           /* user = "santos_"       */
    strncat(user, first, 1);     /* user = "santos_m"      */
    for (i = 0; user[i] != '\\0'; i++)
        user[i] = toupper(user[i]);
    printf("%s (%d chars)\\n", user, (int)strlen(user));
    return 0;
}`}
          output="SANTOS_M (8 chars)"
        >
          Size the destination for the worst case: 19 + 1 + 1 characters plus <code>'\0'</code> fits easily in 45.
        </CodeExample>
      </div>

      <BugHunt
        bugs={[
          {
            title: "Comparing addresses, not text",
            bad: `char pin[10];
scanf("%s", pin);
if (pin == "1234")
    printf("Welcome");`,
            good: `char pin[10];
scanf("%s", pin);
if (strcmp(pin, "1234") == 0)
    printf("Welcome");`,
            why: "== compares where the two arrays live in memory, which are never the same. strcmp compares the characters and returns 0 when they match.",
          },
          {
            title: "Destination too small",
            bad: `char greet[8] = "Hello, ";
strcat(greet, "World");`,
            good: `char greet[20] = "Hello, ";
strcat(greet, "World");`,
            why: "\"Hello, World\" needs 12 characters + '\\0' = 13 boxes. strcat doesn’t check, so it writes past the end of the 8-box array.",
          },
          {
            title: "Missing terminator after strncpy",
            bad: `char code[4];
strncpy(code, "CSU-2026", 3);
printf("%s", code);`,
            good: `char code[4];
strncpy(code, "CSU-2026", 3);
code[3] = '\\0';
printf("%s", code);`,
            why: "strncpy copied exactly 3 characters and no '\\0', so printf keeps reading garbage. Add the terminator yourself.",
          },
        ]}
      />

      <QuickCheck
        items={[
          { q: "How many chars does `char s[] = \"C-Lang\";` occupy?", options: ["6", "7", "5", "8"], answer: 1, why: "Six visible characters plus the '\\0' terminator." },
          { q: "strcmp(\"apple\", \"apricot\") is…", options: ["0", "negative", "positive", "an error"], answer: 1, why: "They match up to \"ap\"; then 'p' (112) < 'r' (114), so the result is negative." },
          { q: "What does this print?", code: `char s[10] = "ab";\nstrcat(s, "cd");\nprintf("%d", (int)strlen(s));`, options: ["2", "4", "5", "10"], answer: 1, why: "s becomes \"abcd\": 4 characters. strlen ignores the array size and the terminator." },
        ]}
      />
    </Topic>
  );
}
