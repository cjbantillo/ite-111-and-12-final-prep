// Compiles and runs C with Compiler Explorer (godbolt.org), straight from the student's browser.
// Only the code and the typed input are sent: no ID, name or section.

const ENDPOINT = "https://godbolt.org/api/compiler";
/** GCC 13.2 for C. If Compiler Explorer retires it, the next one is tried. */
const COMPILERS = ["cg132", "cg141", "cg122"];
const FLAGS = "-std=gnu11 -O0 -Wall -lm";
const TIMEOUT_MS = 35_000; // Compiler Explorer kills programs after about 20 s

export type CompilerMessage = { line: number | null; column: number | null; severity: "error" | "warning" | "note"; text: string };

export type RunResult =
  | { kind: "ran"; stdout: string; stderr: string; exitCode: number; timedOut: boolean; warnings: CompilerMessage[]; ms: number }
  | { kind: "compile_error"; messages: CompilerMessage[]; raw: string }
  | { kind: "busy" | "offline" | "unavailable"; message: string };

const ANSI = /\u001b\[[0-9;]*[A-Za-z]/g;
type Line = { text: string; tag?: { line?: number; column?: number; severity?: number; text?: string } };
const joinLines = (ls: Line[] | undefined) => (ls ?? []).map((l) => l.text.replace(ANSI, "")).join("\n");

function messages(ls: Line[] | undefined): CompilerMessage[] {
  const out: CompilerMessage[] = [];
  for (const l of ls ?? []) {
    if (!l.tag?.text) continue;
    const sev = l.tag.severity ?? 3;
    out.push({
      line: l.tag.line ?? null,
      column: l.tag.column ?? null,
      severity: sev >= 3 ? "error" : sev === 2 ? "warning" : "note",
      text: l.tag.text.replace(ANSI, "").replace(/^(error|warning|note):\s*/, ""),
    });
  }
  return out;
}

async function call(compiler: string, source: string, stdin: string, signal: AbortSignal) {
  return fetch(`${ENDPOINT}/${compiler}/compile`, {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({
      source,
      lang: "c",
      allowStoreCodeDebug: false,
      options: {
        userArguments: FLAGS,
        executeParameters: { args: [], stdin },
        compilerOptions: { executorRequest: true, skipAsm: true },
        filters: { execute: true },
        tools: [],
        libraries: [],
      },
    }),
    signal,
    credentials: "omit",
    referrerPolicy: "no-referrer",
  });
}

export async function runC(source: string, stdin: string): Promise<RunResult> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), TIMEOUT_MS);
  const started = performance.now();
  try {
    let res: Response | null = null;
    for (const c of COMPILERS) {
      res = await call(c, source, stdin, ctl.signal);
      if (res.status !== 404) break; // unknown compiler id: try the next one
    }
    if (!res) return { kind: "unavailable", message: "The online compiler is not available right now." };
    if (res.status === 429) {
      return { kind: "busy", message: "The online compiler is busy. Wait a few seconds, then run again." };
    }
    if (!res.ok) return { kind: "unavailable", message: `The online compiler had a problem (error ${res.status}). Try again in a moment.` };

    type Exec = { code?: number; didExecute?: boolean; timedOut?: boolean; stdout?: Line[]; stderr?: Line[] };
    const j = (await res.json()) as Exec & { buildResult?: Exec; execResult?: Exec & { buildResult?: Exec } };
    const exec: Exec = j.execResult ?? j;
    const build: Exec = j.buildResult ?? j.execResult?.buildResult ?? {};
    const buildMsgs = messages(build.stderr);

    if (!exec.didExecute) {
      return { kind: "compile_error", messages: buildMsgs, raw: joinLines(build.stderr) || joinLines(exec.stderr) };
    }
    return {
      kind: "ran",
      stdout: joinLines(exec.stdout),
      stderr: joinLines(exec.stderr),
      exitCode: exec.code ?? 0,
      timedOut: !!exec.timedOut,
      warnings: buildMsgs.filter((m) => m.severity === "warning"),
      ms: Math.round(performance.now() - started),
    };
  } catch (e) {
    if ((e as Error).name === "AbortError") {
      return { kind: "unavailable", message: "The online compiler took too long to answer. Try again." };
    }
    return { kind: "offline", message: "Couldn’t reach the online compiler. Check your internet connection. Your code is still saved." };
  } finally {
    clearTimeout(timer);
  }
}
