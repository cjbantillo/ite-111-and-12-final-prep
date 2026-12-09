import "server-only";
import type { Section } from "./types";

const R = String.raw;

// Each section: 10 multiple choice (1 pt) + 5 output tracing (3 pts) = 25 pts.
// Question text may contain trusted inline HTML (<code>, entities).

export const SECTIONS: Record<string, Section> = {
  loops: {
    id: "loops",
    title: "Looping",
    tag: "Topic 6",
    items: [
      { kind: "mc", q: "Which loop always runs its body at least once?", options: ["for", "while", "do-while", "A nested for loop"], answer: 2, why: "do-while tests its condition after the body." },
      { kind: "mc", q: "The four parts of a loop are initialization, condition, body, and…", options: ["declaration", "update", "termination", "prototype"], answer: 1, why: "The update (increment or decrement) moves the loop toward ending." },
      { kind: "mc", q: "How many times does the body of <code>for (i = 0; i &lt; 10; i += 3)</code> run?", options: ["3", "4", "9", "10"], answer: 1, why: "i takes 0, 3, 6, 9: four passes." },
      { kind: "mc", q: "What does <code>while (x = 5) { ... }</code> do, if the body never breaks?", options: ["Compares x with 5", "Causes a syntax error", "Loops forever, because the assignment gives 5 (true)", "Runs exactly once"], answer: 2, why: "= assigns; the expression value 5 is non-zero, so the condition is always true." },
      { kind: "mc", q: "A <code>break</code> inside the inner loop of a nested loop…", options: ["ends the whole program", "exits only the inner loop", "exits both loops", "skips one inner pass"], answer: 1, why: "break leaves only the nearest enclosing loop." },
      { kind: "mc", q: "In a <code>for</code> loop, <code>continue</code> jumps to…", options: ["the initialization", "the update expression, then the condition", "the statement after the loop", "the start of main"], answer: 1, why: "continue skips the rest of the body; the update still runs." },
      { kind: "mc", q: "Which loop fits best when the number of repetitions is known in advance?", options: ["for", "do-while", "while with a sentinel", "goto"], answer: 0, why: "Counter-controlled repetition is what for is designed for." },
      { kind: "mc", q: "A loop that keeps reading values until the user enters −1 is called…", options: ["counter-controlled", "sentinel-controlled", "nested", "recursive"], answer: 1, why: "−1 is a sentinel: a special value that signals the end of input." },
      { kind: "mc", q: "What is <code>for (;;)</code>?", options: ["A syntax error", "A loop that never runs", "An infinite loop", "A loop that runs once"], answer: 2, why: "An empty condition counts as true." },
      { kind: "mc", q: "What is the effect of <code>for (i = 0; i &lt; 5; i++);</code> followed by <code>printf(\"%d\", i);</code>?", options: ["Prints 01234", "Prints 5 once", "Prints 5 five times", "Compile error"], answer: 1, why: "The stray semicolon is an empty body; the loop ends with i = 5, then printf runs once." },
      { kind: "trace", code: R`int i, sum = 0;
for (i = 1; i <= 10; i++) {
    if (i % 3 == 0) continue;
    sum += i;
}
printf("%d", sum);`, answers: ["37"], why: "1 to 10 sums to 55; skipping 3, 6 and 9 removes 18." },
      { kind: "trace", code: R`int n = 5;
while (n > 0) {
    printf("%d ", n);
    n -= 2;
}`, answers: ["5 3 1"], why: "n goes 5, 3, 1, then −1 stops the loop." },
      { kind: "trace", code: R`int x = 10;
do {
    printf("%d", x);
    x++;
} while (x < 5);`, answers: ["10"], why: "The body runs once before 11 < 5 is tested." },
      { kind: "trace", code: R`int i, j;
for (i = 1; i <= 3; i++) {
    for (j = 1; j <= i; j++)
        printf("%d", j);
    printf("\n");
}`, answers: ["1 12 123"], why: "Row i prints 1 up to i: 1, 12, 123 on separate lines." },
      { kind: "trace", code: R`int i, j, count = 0;
for (i = 0; i < 4; i++)
    for (j = i; j < 4; j++)
        count++;
printf("%d", count);`, answers: ["10"], why: "Inner passes are 4 + 3 + 2 + 1." },
    ],
  },

  functions: {
    id: "functions",
    title: "Functions",
    tag: "Topic 7",
    items: [
      { kind: "mc", q: "The main benefit of modularization is that it…", options: ["makes the program run faster", "breaks a program into smaller, reusable, testable parts", "removes the need for variables", "avoids using main"], answer: 1, why: "Modules are easier to write, test, reuse and maintain." },
      { kind: "mc", q: "A function that returns no value is declared with the return type…", options: ["int", "null", "void", "empty"], answer: 2, why: "void means no value is returned." },
      { kind: "mc", q: "What does the prototype <code>int add(int, int);</code> tell the compiler?", options: ["The function body", "The name, return type and parameter types before use", "That add is a global variable", "The values of the parameters"], answer: 1, why: "A prototype declares the interface so calls can be checked." },
      { kind: "mc", q: "In pass by value, changing a parameter inside the function…", options: ["changes the caller’s variable too", "does not affect the caller’s variable", "causes an error", "changes all global variables"], answer: 1, why: "The function works on a copy." },
      { kind: "mc", q: "A variable declared inside a function (not static) is…", options: ["global", "local, existing only during the call", "shared by every function", "kept between calls"], answer: 1, why: "Ordinary locals are created at each call and destroyed on return." },
      { kind: "mc", q: "A <code>static</code> local variable…", options: ["is reset at every call", "keeps its value between calls", "can be used by any function", "cannot be changed"], answer: 1, why: "static gives the local a lifetime of the whole program." },
      { kind: "mc", q: "A global variable is…", options: ["declared inside main", "declared outside all functions and visible to the functions after it", "only visible in one function", "always constant"], answer: 1, why: "File-scope variables are visible from their declaration on." },
      { kind: "mc", q: "In <code>area = compute(l, w);</code>, l and w are…", options: ["formal parameters", "actual arguments", "prototypes", "return values"], answer: 1, why: "Values in the call are arguments; names in the definition are parameters." },
      { kind: "mc", q: "Which is a valid call to <code>void greet(void);</code>?", options: ["x = greet();", "greet;", "greet();", "void greet();"], answer: 2, why: "A void function is called as a statement with ()." },
      { kind: "mc", q: "What is wrong with <code>int square(int x) { x * x; }</code>?", options: ["Nothing", "It needs a void return type", "It has no return statement, so the result is undefined", "Parameters cannot be multiplied"], answer: 2, why: "The product is computed and discarded; nothing is returned." },
      { kind: "trace", code: R`void change(int a) {
    a = a * 2;
    printf("%d ", a);
}
int main(void) {
    int a = 7;
    change(a);
    printf("%d", a);
    return 0;
}`, answers: ["14 7"], why: "Pass by value: main’s a stays 7." },
      { kind: "trace", code: R`void counter(void) {
    static int c = 0;
    int d = 0;
    c++; d++;
    printf("%d%d ", c, d);
}
int main(void) {
    counter(); counter(); counter();
    return 0;
}`, answers: ["11 21 31"], why: "c keeps counting (static); d restarts at 0 each call." },
      { kind: "trace", code: R`int x = 5;
void show(void) { printf("%d ", x); }
int main(void) {
    int x = 9;
    show();
    printf("%d", x);
    return 0;
}`, answers: ["5 9"], why: "show sees the global x; main’s local x hides the global inside main." },
      { kind: "trace", code: R`int f(int n) { return n * n - 1; }
int main(void) {
    printf("%d", f(f(2)));
    return 0;
}`, answers: ["8"], why: "f(2) = 3, then f(3) = 8." },
      { kind: "trace", code: R`int addUp(int n) {
    int i, s = 0;
    for (i = 1; i <= n; i++) s += i;
    return s;
}
int main(void) {
    printf("%d %d", addUp(4), addUp(addUp(2)));
    return 0;
}`, answers: ["10 6"], why: "addUp(4) = 10; addUp(2) = 3 and addUp(3) = 6." },
    ],
  },

  arrays: {
    id: "arrays",
    title: "Arrays and strings",
    tag: "Topic 8",
    items: [
      { kind: "mc", q: "For <code>int a[5];</code> the valid indices are…", options: ["1 to 5", "0 to 5", "0 to 4", "1 to 4"], answer: 2, why: "C arrays start at index 0." },
      { kind: "mc", q: "<code>char name[10];</code> can safely hold a string of at most…", options: ["10 characters", "9 characters", "11 characters", "unlimited characters"], answer: 1, why: "One element is needed for the terminating '\\0'." },
      { kind: "mc", q: "Every C string ends with…", options: ["'\\n'", "a space", "'\\0' (the null character)", "EOF"], answer: 2, why: "String functions stop at '\\0'." },
      { kind: "mc", q: "Which header declares <code>strlen</code>, <code>strcpy</code> and <code>strcmp</code>?", options: ["&lt;stdio.h&gt;", "&lt;string.h&gt;", "&lt;ctype.h&gt;", "&lt;math.h&gt;"], answer: 1, why: "The string functions are in string.h." },
      { kind: "mc", q: "<code>strcmp(\"apple\", \"banana\")</code> returns…", options: ["0", "a negative value", "a positive value", "the length difference"], answer: 1, why: "\"apple\" comes before \"banana\", so the result is negative." },
      { kind: "mc", q: "Which correctly copies s2 into s1?", options: ["s1 = s2;", "strcpy(s1, s2);", "strcpy(s2, s1);", "s1 == s2;"], answer: 1, why: "Arrays cannot be assigned; strcpy(destination, source)." },
      { kind: "mc", q: "After <code>int a[5] = {1, 2};</code> the value of <code>a[3]</code> is…", options: ["2", "garbage", "0", "1"], answer: 2, why: "Missing initializers are set to 0." },
      { kind: "mc", q: "Which reads a full line, spaces included, without overflowing s?", options: ["scanf(\"%s\", s);", "fgets(s, sizeof s, stdin);", "getchar(s);", "gets(s);"], answer: 1, why: "fgets respects the buffer size; %s stops at whitespace and gets is unsafe." },
      { kind: "mc", q: "<code>strcat(s1, s2)</code>…", options: ["compares s1 and s2", "appends s2 to the end of s1", "copies s1 into s2", "returns the total length"], answer: 1, why: "strcat concatenates onto the destination." },
      { kind: "mc", q: "Reading <code>a[5]</code> when <code>int a[5];</code>…", options: ["returns 0", "is a compile error", "is out of bounds: undefined behavior", "reads a[4]"], answer: 2, why: "C does not check bounds; the behavior is undefined." },
      { kind: "trace", code: R`int a[] = {4, 8, 15, 16, 23, 42};
int i, s = 0;
for (i = 0; i < 6; i += 2) s += a[i];
printf("%d", s);`, answers: ["42"], why: "Indices 0, 2, 4: 4 + 15 + 23." },
      { kind: "trace", code: R`char s[20] = "Loop";
strcat(s, "Hole");
printf("%s %d", s, (int)strlen(s));`, answers: ["LoopHole 8"], why: "strcat appends; the new length is 8." },
      { kind: "trace", code: R`int a[5] = {1, 2, 3, 4, 5};
int i, t;
for (i = 0; i < 5 / 2; i++) {
    t = a[i]; a[i] = a[4 - i]; a[4 - i] = t;
}
for (i = 0; i < 5; i++) printf("%d", a[i]);`, answers: ["54321"], why: "Swapping the ends inward reverses the array; 5 / 2 is 2 swaps." },
      { kind: "trace", code: R`char w[] = "banana";
int i, c = 0;
for (i = 0; w[i] != '\0'; i++)
    if (w[i] == 'a') c++;
printf("%d", c);`, answers: ["3"], why: "b-a-n-a-n-a has three a’s." },
      { kind: "trace", code: R`char s[] = "C-Lang";
int i;
for (i = strlen(s) - 1; i >= 0; i--)
    printf("%c", s[i]);`, answers: ["gnaL-C"], why: "The loop prints the characters last to first." },
    ],
  },

  design111: {
    id: "design111",
    title: "Loops with selection and program design",
    tag: "Topics 6–8",
    items: [
      { kind: "mc", q: "Which structure best fits a menu that repeats until the user chooses Exit?", options: ["A single if statement", "A do-while loop around a switch", "A for loop from 1 to 10", "A recursive main"], answer: 1, why: "The menu must show at least once and repeat until the exit choice: do-while + switch." },
      { kind: "mc", q: "Leaving out <code>break</code> at the end of a <code>case</code> causes…", options: ["a compile error", "the program to stop", "fall-through into the next case", "the default case to be skipped"], answer: 2, why: "Execution continues into the following case labels until a break." },
      { kind: "mc", q: "To count how many of n inputs are even, the loop body needs…", options: ["an if that increments a counter when n % 2 == 0", "a break after the first even number", "a nested loop", "a static global array"], answer: 0, why: "Test each value and count it when the condition holds." },
      { kind: "mc", q: "An accumulator such as <code>sum</code> should be set to 0…", options: ["inside the loop body", "before the loop starts", "after the loop ends", "never; C sets it automatically"], answer: 1, why: "Resetting it inside the loop would lose the running total; locals start with garbage." },
      { kind: "mc", q: "The cleanest loop to print every multiple of 7 from 7 to 100 is…", options: ["for (i = 1; i &lt;= 100; i++) if (i % 7 == 0) …", "for (i = 7; i &lt;= 100; i += 7) …", "while (1) …", "do { … } while (i != 100);"], answer: 1, why: "Stepping by 7 skips the 86 useless passes and needs no if." },
      { kind: "mc", q: "A flag variable inside a search loop is used to…", options: ["store the array size", "remember whether the item was found", "count the loop passes", "end the program"], answer: 1, why: "After the loop, the flag tells you if the condition ever happened." },
      { kind: "mc", q: "Which header fits a function that takes an array of scores with its size and returns the average?", options: ["void average(int a, int n)", "float average(int a[], int n)", "int average[](int n)", "average(float a[])"], answer: 1, why: "Pass the array and its size; return a float so the average keeps decimals." },
      { kind: "mc", q: "When an array is passed to a function and the function changes an element…", options: ["the caller’s array changes too", "only the copy changes", "the compiler refuses it", "the array is cleared"], answer: 0, why: "Arrays are not copied: the function works on the caller’s elements." },
      { kind: "mc", q: "A trace table (desk check) is used to…", options: ["compile faster", "follow variable values step by step to find logic errors", "format output", "declare functions"], answer: 1, why: "Writing each variable’s value per step exposes off-by-one and logic errors." },
      { kind: "mc", q: "Which is the best reason to move repeated input-validation code into a function?", options: ["Functions run faster than loops", "It is written once and reused, so fixes happen in one place", "main cannot contain loops", "It removes the need for prototypes"], answer: 1, why: "Modularization avoids duplicated code and makes testing easier." },
      { kind: "trace", code: R`int i;
for (i = 1; i <= 15; i++) {
    if (i % 15 == 0)     printf("FB ");
    else if (i % 5 == 0) printf("B ");
    else if (i % 3 == 0) printf("F ");
}`, answers: ["F B F F B F FB"], why: "3 F, 5 B, 6 F, 9 F, 10 B, 12 F, 15 FB; other numbers print nothing." },
      { kind: "trace", code: R`int i;
for (i = 1; i <= 3; i++) {
    switch (i) {
        case 1: printf("A");
        case 2: printf("B"); break;
        default: printf("C");
    }
}`, answers: ["ABBC"], why: "i = 1 falls through to case 2 (AB), i = 2 prints B, i = 3 prints C." },
      { kind: "trace", code: R`int n = 12, i, count = 0;
for (i = 1; i <= n; i++)
    if (n % i == 0) count++;
printf("%d", count);`, answers: ["6"], why: "12 has the divisors 1, 2, 3, 4, 6, 12." },
      { kind: "trace", code: R`int a[] = {3, -1, 4, -1, 5, -9};
int i, pos = 0, neg = 0;
for (i = 0; i < 6; i++) {
    if (a[i] > 0) pos += a[i];
    else neg++;
}
printf("%d %d", pos, neg);`, answers: ["12 3"], why: "Positives sum to 3 + 4 + 5; there are three negatives." },
      { kind: "trace", code: R`int isEven(int n) { return n % 2 == 0; }
int main(void) {
    int i, s = 0;
    for (i = 1; i <= 6; i++)
        s += isEven(i) ? i : -i;
    printf("%d", s);
    return 0;
}`, answers: ["3"], why: "−1 + 2 − 3 + 4 − 5 + 6 = 3." },
    ],
  },

  ite12: {
    id: "ite12",
    title: "Recursion, 2D arrays and string.h",
    tag: "ITE 12",
    items: [
      { kind: "mc", q: "Every recursive function must have…", options: ["a global variable", "a base case that stops the calls", "a loop inside it", "a void return type"], answer: 1, why: "Without a base case the calls never end." },
      { kind: "mc", q: "A recursive function with no reachable base case will…", options: ["return 0", "run once", "keep calling itself until the stack overflows", "be rejected by the compiler"], answer: 2, why: "Each call uses stack memory until it runs out." },
      { kind: "mc", q: "How many elements does <code>int m[3][4];</code> hold?", options: ["7", "12", "20", "34"], answer: 1, why: "3 rows × 4 columns." },
      { kind: "mc", q: "The element in the 2nd row, 3rd column of m is…", options: ["m[2][3]", "m[1][2]", "m[3][2]", "m[2][1]"], answer: 1, why: "Indices are zero-based: row 1, column 2." },
      { kind: "mc", q: "When passing a 2D array to a function, you must give…", options: ["both sizes", "the number of rows", "the number of columns", "no sizes"], answer: 2, why: "e.g. void f(int m[][4], int rows): the column size locates each row." },
      { kind: "mc", q: "For very large n, which is usually lighter on memory?", options: ["Recursion", "Iteration", "Both are always equal", "Neither works"], answer: 1, why: "A loop uses one frame; recursion adds a stack frame per call." },
      { kind: "mc", q: "<code>strncpy(d, s, n)</code>…", options: ["copies at most n characters and may not add '\\0'", "always adds '\\0'", "compares n characters", "appends n characters"], answer: 0, why: "If s is n characters or longer, you must terminate d yourself." },
      { kind: "mc", q: "<code>toupper()</code> and <code>isdigit()</code> are declared in…", options: ["&lt;string.h&gt;", "&lt;stdlib.h&gt;", "&lt;ctype.h&gt;", "&lt;stdio.h&gt;"], answer: 2, why: "Character tests and conversions live in ctype.h." },
      { kind: "mc", q: "Why move <code>strlen(s)</code> out of <code>for (i = 0; i &lt; strlen(s); i++)</code>?", options: ["strlen changes the string", "The length is recomputed every pass, wasting time", "strlen cannot be used in a condition", "It makes the loop skip the last character"], answer: 1, why: "Store it once: int len = strlen(s); then loop to len." },
      { kind: "mc", q: "The best optimization for a prime check of n is to…", options: ["test every number from 2 to n", "test divisors only up to √n and stop at the first divisor", "use recursion", "use a 2D array"], answer: 1, why: "Any factor larger than √n pairs with one smaller than √n; break ends early." },
      { kind: "trace", code: R`int fact(int n) {
    if (n <= 1) return 1;
    return n * fact(n - 1);
}
int main(void) {
    printf("%d", fact(5));
    return 0;
}`, answers: ["120"], why: "5 × 4 × 3 × 2 × 1." },
      { kind: "trace", code: R`void countdown(int n) {
    if (n == 0) return;
    printf("%d ", n);
    countdown(n - 1);
    printf("%d ", n);
}
int main(void) {
    countdown(3);
    return 0;
}`, answers: ["3 2 1 1 2 3"], why: "The first printf runs on the way down, the second on the way back up." },
      { kind: "trace", code: R`int m[2][3] = {{1, 2, 3}, {4, 5, 6}};
int i, j, s = 0;
for (i = 0; i < 2; i++)
    for (j = 0; j < 3; j++)
        if (i != j) s += m[i][j];
printf("%d", s);`, answers: ["15"], why: "Total 21 minus m[0][0] = 1 and m[1][1] = 5." },
      { kind: "trace", code: R`int sumDigits(int n) {
    if (n < 10) return n;
    return n % 10 + sumDigits(n / 10);
}
int main(void) {
    printf("%d", sumDigits(4096));
    return 0;
}`, answers: ["19"], why: "6 + 9 + 0 + 4." },
      { kind: "trace", code: R`char a[20] = "cat", b[20] = "car";
if (strcmp(a, b) > 0) strcpy(b, a);
else strcpy(a, b);
printf("%s %s", a, b);`, answers: ["cat cat"], why: "'t' > 'r', so strcmp is positive and a is copied into b." },
    ],
  },
};
