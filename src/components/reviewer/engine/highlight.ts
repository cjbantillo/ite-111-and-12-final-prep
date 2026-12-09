// Tiny C syntax highlighter: enough for teaching snippets, no dependencies.

const KEYWORDS = new Set([
  "int", "char", "float", "double", "void", "return", "for", "while", "do", "if", "else", "switch",
  "case", "default", "break", "continue", "static", "const", "sizeof", "long", "unsigned",
]);

export type Token = { text: string; kind?: "kw" | "num" | "str" | "com" | "fn" | "pre" };

const RE =
  /(\/\*.*?\*\/|\/\/.*$)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(#\w+)|(\b\d+(?:\.\d+)?f?\b)|([A-Za-z_]\w*)(?=\s*\()|([A-Za-z_]\w*)|(\s+)|(.)/g;

export function tokenize(line: string): Token[] {
  const out: Token[] = [];
  RE.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = RE.exec(line))) {
    if (m[1]) out.push({ text: m[1], kind: "com" });
    else if (m[2]) out.push({ text: m[2], kind: "str" });
    else if (m[3]) out.push({ text: m[3], kind: "pre" });
    else if (m[4]) out.push({ text: m[4], kind: "num" });
    else if (m[5]) out.push({ text: m[5], kind: KEYWORDS.has(m[5]) ? "kw" : "fn" });
    else if (m[6]) out.push({ text: m[6], kind: KEYWORDS.has(m[6]) ? "kw" : undefined });
    else out.push({ text: m[0] });
  }
  return out;
}
