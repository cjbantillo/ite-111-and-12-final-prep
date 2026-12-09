import "server-only";
import type { Problem } from "./types";

const R = String.raw;

// Each problem is worth 40 points; rubric lines must add up to 40.

export const PROBLEMS: Record<string, Problem> = {
  digits: {
    id: "digits",
    tag: "Looping",
    title: "Digit analyzer",
    task: `<p>Write a program that repeatedly asks for a positive integer until the user enters <b>0</b> (sentinel). For each valid number, print its number of digits, the sum of its digits, its reverse, and whether it is a palindrome. Reject negative numbers with a message and ask again. At the end, print how many numbers were analyzed.</p>
<ul><li>Use a sentinel-controlled outer loop and a <code>while</code> loop that extracts digits with <code>%</code> and <code>/</code>.</li><li>Do not use arrays or strings for the digits.</li></ul>`,
    sample: `Enter a positive integer (0 to stop): 1221
Digits: 4 | Sum: 6 | Reverse: 1221 | Palindrome: YES
Enter a positive integer (0 to stop): 507
Digits: 3 | Sum: 12 | Reverse: 705 | Palindrome: NO
Enter a positive integer (0 to stop): -8
Invalid input. Try again.
Enter a positive integer (0 to stop): 0
Numbers analyzed: 2`,
    rubric: [
      { label: "Sentinel loop stops on 0 and repeats otherwise", points: 8 },
      { label: "Digit extraction loop gives correct digit count and sum", points: 10 },
      { label: "Correct reverse and palindrome result", points: 8 },
      { label: "Negative input rejected without being counted", points: 5 },
      { label: "Counter and final summary line", points: 4 },
      { label: "Readable names, indentation, comments", points: 5 },
    ],
    solution: R`#include <stdio.h>

int main(void) {
    int n, temp, d, digits, sum, rev, analyzed = 0;

    while (1) {
        printf("Enter a positive integer (0 to stop): ");
        scanf("%d", &n);
        if (n == 0) break;                    /* sentinel */
        if (n < 0) {                          /* validation */
            printf("Invalid input. Try again.\n");
            continue;
        }
        temp = n; digits = 0; sum = 0; rev = 0;
        while (temp > 0) {                    /* peel off the last digit */
            d = temp % 10;
            digits++;
            sum += d;
            rev = rev * 10 + d;
            temp /= 10;
        }
        printf("Digits: %d | Sum: %d | Reverse: %d | Palindrome: %s\n",
               digits, sum, rev, (rev == n) ? "YES" : "NO");
        analyzed++;
    }
    printf("Numbers analyzed: %d\n", analyzed);
    return 0;
}`,
  },

  grades: {
    id: "grades",
    tag: "Functions",
    title: "Grade equivalent calculator",
    task: `<p>Read three scores (prelim, midterm, final), each 0–100. Compute the weighted average (30% prelim, 30% midterm, 40% final), convert it to the numerical grade from the syllabus table (≥97 → 1.0 … ≥60 → 3.0, below 60 → 5.0), and print a report with PASSED or FAILED.</p>
<p>Required functions, all declared with prototypes and using pass by value:</p>
<ul><li><code>int isValid(float score)</code> returns 1 if 0–100.</li><li><code>float readScore(char label[])</code> keeps asking until the score is valid.</li><li><code>float getAverage(float p, float m, float f)</code></li><li><code>float toNumerical(float pct)</code> uses an if–else-if ladder.</li><li><code>void printReport(float avg, float grade)</code></li></ul>`,
    sample: `Enter prelim score: 85
Enter midterm score: 90
Enter final score: 105
Score must be 0-100. Enter final score: 78
Weighted average: 83.70
Numerical grade : 2.00
Remarks         : PASSED`,
    rubric: [
      { label: "getAverage applies 30/30/40 correctly", points: 8 },
      { label: "toNumerical returns every value of the table correctly", points: 10 },
      { label: "isValid and the re-ask loop in readScore", points: 7 },
      { label: "printReport is void and prints PASSED/FAILED correctly", points: 5 },
      { label: "Prototypes present; main only calls functions and passes values", points: 5 },
      { label: "Readable names, indentation, comments", points: 5 },
    ],
    solution: R`#include <stdio.h>

/* Function prototypes */
int   isValid(float score);
float readScore(char label[]);
float getAverage(float p, float m, float f);
float toNumerical(float pct);
void  printReport(float avg, float grade);

int main(void) {
    float p = readScore("prelim");
    float m = readScore("midterm");
    float f = readScore("final");
    float avg = getAverage(p, m, f);
    printReport(avg, toNumerical(avg));
    return 0;
}

int isValid(float score) {
    return score >= 0 && score <= 100;
}

float readScore(char label[]) {
    float s;
    printf("Enter %s score: ", label);
    scanf("%f", &s);
    while (!isValid(s)) {
        printf("Score must be 0-100. Enter %s score: ", label);
        scanf("%f", &s);
    }
    return s;
}

float getAverage(float p, float m, float f) {
    return p * 0.30f + m * 0.30f + f * 0.40f;
}

float toNumerical(float pct) {
    if (pct >= 97)      return 1.00f;
    else if (pct >= 93) return 1.25f;
    else if (pct >= 89) return 1.50f;
    else if (pct >= 85) return 1.75f;
    else if (pct >= 80) return 2.00f;
    else if (pct >= 75) return 2.25f;
    else if (pct >= 70) return 2.50f;
    else if (pct >= 65) return 2.75f;
    else if (pct >= 60) return 3.00f;
    else                return 5.00f;
}

void printReport(float avg, float grade) {
    printf("Weighted average: %.2f\n", avg);
    printf("Numerical grade : %.2f\n", grade);
    printf("Remarks         : %s\n", (grade <= 3.0f) ? "PASSED" : "FAILED");
}`,
  },

  scores: {
    id: "scores",
    tag: "One-dimensional arrays",
    title: "Quiz score board",
    task: `<p>Ask how many scores to enter (1–50, re-ask if out of range) and store them in an array. Then print the highest, lowest and average, how many scores are above the average, and the scores in reverse order. Finally, ask for a score to search for and print every position (1-based) where it appears, or <code>Not found</code>.</p>
<ul><li>Write at least <code>findMax</code>, <code>findMin</code> and <code>average</code> as functions that take <code>(int a[], int n)</code>.</li></ul>`,
    sample: `How many scores (1-50)? 6
Score 1: 18
Score 2: 25
Score 3: 12
Score 4: 25
Score 5: 20
Score 6: 9
Highest: 25  Lowest: 9  Average: 18.17
Above average: 3
Reversed: 9 20 25 12 25 18
Search for: 25
Found at position(s): 2 4`,
    rubric: [
      { label: "Size validated (1–50) and scores read into the array", points: 6 },
      { label: "Correct highest and lowest", points: 8 },
      { label: "Correct average (float division) and above-average count", points: 8 },
      { label: "Reverse order display", points: 5 },
      { label: "Search prints every position, or Not found", points: 7 },
      { label: "Functions take the array and its size as parameters", points: 3 },
      { label: "Readable names, indentation, comments", points: 3 },
    ],
    solution: R`#include <stdio.h>
#define MAX 50

float average(int a[], int n);
int   findMax(int a[], int n);
int   findMin(int a[], int n);

int main(void) {
    int scores[MAX], n, i, target, found = 0, above = 0;
    float avg;

    do {
        printf("How many scores (1-%d)? ", MAX);
        scanf("%d", &n);
    } while (n < 1 || n > MAX);

    for (i = 0; i < n; i++) {
        printf("Score %d: ", i + 1);
        scanf("%d", &scores[i]);
    }

    avg = average(scores, n);
    for (i = 0; i < n; i++)
        if (scores[i] > avg) above++;

    printf("Highest: %d  Lowest: %d  Average: %.2f\n",
           findMax(scores, n), findMin(scores, n), avg);
    printf("Above average: %d\n", above);

    printf("Reversed:");
    for (i = n - 1; i >= 0; i--) printf(" %d", scores[i]);
    printf("\n");

    printf("Search for: ");
    scanf("%d", &target);
    for (i = 0; i < n; i++) {
        if (scores[i] == target) {
            if (!found) printf("Found at position(s):");
            printf(" %d", i + 1);
            found = 1;
        }
    }
    printf(found ? "\n" : "Not found\n");
    return 0;
}

float average(int a[], int n) {
    int i, sum = 0;
    for (i = 0; i < n; i++) sum += a[i];
    return (float)sum / n;            /* cast avoids integer division */
}

int findMax(int a[], int n) {
    int i, m = a[0];
    for (i = 1; i < n; i++) if (a[i] > m) m = a[i];
    return m;
}

int findMin(int a[], int n) {
    int i, m = a[0];
    for (i = 1; i < n; i++) if (a[i] < m) m = a[i];
    return m;
}`,
  },

  text: {
    id: "text",
    tag: "Strings",
    title: "Text inspector",
    task: `<p>Read one line of text (it may contain spaces) and print: the number of vowels, consonants, digits and spaces; the number of words; the line in uppercase; and whether the letters alone form a palindrome, ignoring case, spaces, digits and punctuation.</p>
<ul><li>Use <code>fgets</code> and remove the trailing newline.</li><li>Use <code>string.h</code> and <code>ctype.h</code> functions; write the word count and palindrome check as functions.</li></ul>`,
    sample: `Enter a line of text: Never odd or even 2025
Vowels: 6  Consonants: 8  Digits: 4  Spaces: 4
Words: 5
Uppercase: NEVER ODD OR EVEN 2025
Letter palindrome: YES`,
    rubric: [
      { label: "fgets used and trailing newline removed", points: 5 },
      { label: "Correct vowel, consonant, digit and space counts", points: 10 },
      { label: "Correct word count, including repeated spaces", points: 6 },
      { label: "Uppercase copy ends with \\0 and prints correctly", points: 6 },
      { label: "Palindrome check with two indices, skipping non-letters", points: 8 },
      { label: "Functions, string.h/ctype.h use, readable style", points: 5 },
    ],
    solution: R`#include <stdio.h>
#include <string.h>
#include <ctype.h>

int countWords(char s[]);
int isLetterPalindrome(char s[]);

int main(void) {
    char text[200], upper[200];
    int i, len, vowels = 0, consonants = 0, digits = 0, spaces = 0;

    printf("Enter a line of text: ");
    fgets(text, sizeof text, stdin);
    len = strlen(text);
    if (len > 0 && text[len - 1] == '\n') text[len - 1] = '\0';

    for (i = 0; text[i] != '\0'; i++) {
        char c = tolower(text[i]);
        if (isalpha(c)) {
            if (c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u')
                vowels++;
            else
                consonants++;
        } else if (isdigit(c)) {
            digits++;
        } else if (c == ' ') {
            spaces++;
        }
        upper[i] = toupper(text[i]);
    }
    upper[i] = '\0';

    printf("Vowels: %d  Consonants: %d  Digits: %d  Spaces: %d\n",
           vowels, consonants, digits, spaces);
    printf("Words: %d\n", countWords(text));
    printf("Uppercase: %s\n", upper);
    printf("Letter palindrome: %s\n", isLetterPalindrome(text) ? "YES" : "NO");
    return 0;
}

int countWords(char s[]) {
    int i, words = 0, inWord = 0;
    for (i = 0; s[i] != '\0'; i++) {
        if (isspace(s[i])) inWord = 0;
        else if (!inWord) { inWord = 1; words++; }
    }
    return words;
}

int isLetterPalindrome(char s[]) {
    int i = 0, j = strlen(s) - 1;
    while (i < j) {
        if (!isalpha(s[i]))      i++;
        else if (!isalpha(s[j])) j--;
        else if (tolower(s[i]) != tolower(s[j])) return 0;
        else { i++; j--; }
    }
    return 1;
}`,
  },

  inventory: {
    id: "inventory",
    tag: "Loops + selection + functions + arrays",
    title: "Stock room menu",
    task: `<p>A stock room tracks 5 items in <code>int stock[5] = {12, 3, 8, 0, 20};</code>. Write a menu program that repeats until the user chooses 0:</p>
<ol><li><b>View</b> every item's stock.</li><li><b>Restock</b>: ask for an item number (1–5, re-ask if invalid) and a positive quantity to add.</li><li><b>Sell</b>: ask for an item number and quantity; refuse if the quantity is not positive or is more than the stock.</li><li><b>Low stock</b>: list items with fewer than 5 units, or say there are none.</li></ol>
<ul><li>Use a <code>do-while</code> loop with a <code>switch</code> (including <code>default</code> for invalid choices).</li><li>Write each menu action as a function that takes <code>(int stock[], int n)</code>, plus a <code>readItem</code> function for the item-number validation.</li></ul>`,
    sample: `[1] View  [2] Restock  [3] Sell  [4] Low stock  [0] Exit
Choice: 3
Item number (1-5): 2
Quantity to sell: 5
Cannot sell 5. Only 3 in stock.

[1] View  [2] Restock  [3] Sell  [4] Low stock  [0] Exit
Choice: 2
Item number (1-5): 2
Quantity to add: 10
Item 2 now has 13.

[1] View  [2] Restock  [3] Sell  [4] Low stock  [0] Exit
Choice: 4
Item 4 is low: 0

[1] View  [2] Restock  [3] Sell  [4] Low stock  [0] Exit
Choice: 0
Goodbye!`,
    rubric: [
      { label: "do-while menu with switch, default case and exit on 0", points: 8 },
      { label: "Restock validates item number and positive quantity", points: 7 },
      { label: "Sell refuses non-positive quantities and overselling", points: 8 },
      { label: "Low-stock report, including the no-items case", points: 6 },
      { label: "Each action is a function taking the array and size; changes persist", points: 6 },
      { label: "Readable names, indentation, comments", points: 5 },
    ],
    solution: R`#include <stdio.h>
#define N 5

int  readItem(int n);
void display(int stock[], int n);
void restock(int stock[], int n);
void sell(int stock[], int n);
void lowStock(int stock[], int n);

int main(void) {
    int stock[N] = {12, 3, 8, 0, 20};
    int choice;

    do {
        printf("\n[1] View  [2] Restock  [3] Sell  [4] Low stock  [0] Exit\n");
        printf("Choice: ");
        scanf("%d", &choice);
        switch (choice) {
            case 1: display(stock, N);  break;
            case 2: restock(stock, N);  break;
            case 3: sell(stock, N);     break;
            case 4: lowStock(stock, N); break;
            case 0: printf("Goodbye!\n"); break;
            default: printf("Invalid choice.\n");
        }
    } while (choice != 0);
    return 0;
}

/* Returns a valid 0-based index. */
int readItem(int n) {
    int item;
    do {
        printf("Item number (1-%d): ", n);
        scanf("%d", &item);
    } while (item < 1 || item > n);
    return item - 1;
}

void display(int stock[], int n) {
    int i;
    for (i = 0; i < n; i++) printf("Item %d: %d\n", i + 1, stock[i]);
}

/* Arrays are not copied, so changes here update main's stock. */
void restock(int stock[], int n) {
    int i = readItem(n), qty;
    printf("Quantity to add: ");
    scanf("%d", &qty);
    if (qty <= 0) {
        printf("Quantity must be positive.\n");
        return;
    }
    stock[i] += qty;
    printf("Item %d now has %d.\n", i + 1, stock[i]);
}

void sell(int stock[], int n) {
    int i = readItem(n), qty;
    printf("Quantity to sell: ");
    scanf("%d", &qty);
    if (qty <= 0 || qty > stock[i]) {
        printf("Cannot sell %d. Only %d in stock.\n", qty, stock[i]);
        return;
    }
    stock[i] -= qty;
    printf("Sold. Item %d now has %d.\n", i + 1, stock[i]);
}

void lowStock(int stock[], int n) {
    int i, found = 0;
    for (i = 0; i < n; i++) {
        if (stock[i] < 5) {
            printf("Item %d is low: %d\n", i + 1, stock[i]);
            found = 1;
        }
    }
    if (!found) printf("No low-stock items.\n");
}`,
  },

  sales: {
    id: "sales",
    tag: "2D arrays + recursion",
    title: "Branch sales matrix",
    task: `<p>A store has 3 branches with sales for 4 quarters. Read the sales into <code>int sales[3][4]</code>, then print a table with each branch's total and each quarter's total, the grand total, the best branch and the best quarter. Finally, verify the best branch's total with a <b>recursive</b> function.</p>
<ul><li>Functions: <code>readSales(int s[][4])</code>, <code>printTable(int s[][4])</code>, <code>rowTotal(int s[][4], int r)</code> (iterative), and <code>sumRec(int a[], int n)</code> (recursive, with a base case).</li><li>Above <code>sumRec</code>, write a 2–3 line comment on when you would choose iteration over recursion, and why.</li></ul>`,
    sample: `Enter sales for Branch 1 (Q1-Q4): 120 95 130 110
Enter sales for Branch 2 (Q1-Q4): 90 105 98 120
Enter sales for Branch 3 (Q1-Q4): 150 140 125 160

Branch    Q1    Q2    Q3    Q4   Total
B1       120    95   130   110     455
B2        90   105    98   120     413
B3       150   140   125   160     575
Total    360   340   353   390    1443

Best branch : B3 (575)
Best quarter: Q4 (390)
Recursive check of B3 total: 575`,
    rubric: [
      { label: "2D input with nested loops", points: 6 },
      { label: "Table with correct row, column and grand totals, aligned", points: 10 },
      { label: "Correct best branch and best quarter", points: 6 },
      { label: "Recursive sumRec with a correct base case and recursive step", points: 10 },
      { label: "2D parameters declared with the column size", points: 4 },
      { label: "Comment justifying iteration vs recursion", points: 4 },
    ],
    solution: R`#include <stdio.h>
#define B 3
#define Q 4

void readSales(int s[][Q]);
void printTable(int s[][Q]);
int  rowTotal(int s[][Q], int r);
int  sumRec(int a[], int n);

int main(void) {
    int sales[B][Q], r, q, best = 0, bestQ = 0, colSum, bestCol = -1;

    readSales(sales);
    printTable(sales);

    for (r = 1; r < B; r++)
        if (rowTotal(sales, r) > rowTotal(sales, best)) best = r;

    for (q = 0; q < Q; q++) {
        colSum = 0;
        for (r = 0; r < B; r++) colSum += sales[r][q];
        if (colSum > bestCol) { bestCol = colSum; bestQ = q; }
    }

    printf("\nBest branch : B%d (%d)\n", best + 1, rowTotal(sales, best));
    printf("Best quarter: Q%d (%d)\n", bestQ + 1, bestCol);
    printf("Recursive check of B%d total: %d\n", best + 1, sumRec(sales[best], Q));
    return 0;
}

void readSales(int s[][Q]) {
    int r, q;
    for (r = 0; r < B; r++) {
        printf("Enter sales for Branch %d (Q1-Q4): ", r + 1);
        for (q = 0; q < Q; q++) scanf("%d", &s[r][q]);
    }
}

int rowTotal(int s[][Q], int r) {          /* iterative */
    int q, t = 0;
    for (q = 0; q < Q; q++) t += s[r][q];
    return t;
}

void printTable(int s[][Q]) {
    int r, q, col[Q] = {0}, grand = 0;
    printf("\n%-6s", "Branch");
    for (q = 0; q < Q; q++) printf("    Q%d", q + 1);
    printf("%8s\n", "Total");
    for (r = 0; r < B; r++) {
        printf("B%-5d", r + 1);
        for (q = 0; q < Q; q++) {
            printf("%6d", s[r][q]);
            col[q] += s[r][q];
        }
        printf("%8d\n", rowTotal(s, r));
        grand += rowTotal(s, r);
    }
    printf("%-6s", "Total");
    for (q = 0; q < Q; q++) printf("%6d", col[q]);
    printf("%8d\n", grand);
}

/* Iteration (rowTotal) is the better everyday choice: no call overhead
   and no risk of stack overflow for large n. Recursion is used here
   because the sum is naturally "last element + sum of the rest". */
int sumRec(int a[], int n) {
    if (n == 0) return 0;                  /* base case */
    return a[n - 1] + sumRec(a, n - 1);    /* move toward the base case */
}`,
  },
};
