import "server-only";
import type { CodeDiagnostic, CSharpCheckItem, CSharpCheckResponse, CSharpRunResponse } from "@/lib/csharp-types";
import { getRunner, RunnerUnavailableError } from "./runner";
import type { CSharpTaskDefinition, SourceCheck } from "./types";

export const MAX_CODE_LENGTH = 20_000;

function tooLong(code: string): string | null {
  return code.length > MAX_CODE_LENGTH
    ? `Der Code ist zu lang (maximal ${MAX_CODE_LENGTH.toLocaleString("de-DE")} Zeichen).`
    : null;
}

export async function diagnoseCSharp(code: string): Promise<CodeDiagnostic[]> {
  if (tooLong(code)) return [];
  const res = await getRunner().request("diagnose", { code }, 30_000);
  return (res.diagnostics as CodeDiagnostic[]) ?? [];
}

export async function runCSharp(code: string): Promise<CSharpRunResponse> {
  const err = tooLong(code);
  if (err) return { status: "blocked", diagnostics: [], messages: [err] };
  try {
    const res = await getRunner().request("run", { code }, 30_000);
    return res as unknown as CSharpRunResponse;
  } catch (e) {
    if (e instanceof RunnerUnavailableError) return { status: "unavailable", message: e.message, diagnostics: [] };
    throw e;
  }
}

/** Entfernt Kommentare und Inhalte von Zeichenketten (vereinfachter C#-Lexer) für Quelltextregeln. */
export function stripCommentsAndStrings(code: string): string {
  let out = "";
  let i = 0;
  const n = code.length;
  while (i < n) {
    const c = code[i];
    const next = code[i + 1];
    if (c === "/" && next === "/") {
      while (i < n && code[i] !== "\n") i++;
      continue;
    }
    if (c === "/" && next === "*") {
      const end = code.indexOf("*/", i + 2);
      i = end === -1 ? n : end + 2;
      out += " ";
      continue;
    }
    // Zeichenketten: "…", @"…", $"…", $@"…", @$"…" und Zeichenliterale '…'
    const prefix = code.slice(i, i + 3).match(/^(\$@|@\$|\$|@)?"/);
    if (prefix) {
      const verbatim = prefix[0].includes("@");
      i += prefix[0].length;
      while (i < n) {
        if (!verbatim && code[i] === "\\") {
          i += 2;
          continue;
        }
        if (code[i] === '"') {
          if (verbatim && code[i + 1] === '"') {
            i += 2;
            continue;
          }
          i++;
          break;
        }
        i++;
      }
      out += '""';
      continue;
    }
    if (c === "'") {
      i++;
      while (i < n && code[i] !== "'") i += code[i] === "\\" ? 2 : 1;
      i++;
      out += "' '";
      continue;
    }
    out += c;
    i++;
  }
  return out;
}

function sourceCheckItems(code: string, checks: SourceCheck[] | undefined): CSharpCheckItem[] {
  if (!checks?.length) return [];
  const stripped = stripCommentsAndStrings(code);
  return checks.map((c) => {
    const re = new RegExp(c.pattern.source, c.pattern.flags.includes("g") ? c.pattern.flags : c.pattern.flags + "g");
    const count = [...stripped.matchAll(re)].length;
    const ok = count >= (c.min ?? 1);
    return { title: c.title, ok, message: ok ? "" : c.message };
  });
}

function firstErrors(diags: CodeDiagnostic[], max = 3): string {
  return diags
    .filter((d) => d.severity === "error")
    .slice(0, max)
    .map((d) => `Zeile ${d.startLine}: ${d.message}`)
    .join("\n");
}

/** Prüft eine C#-Einreichung mit der verborgenen Prüfung der Aufgabe. */
export async function checkCSharp(task: CSharpTaskDefinition, code: string): Promise<CSharpCheckResponse> {
  const err = tooLong(code);
  if (err) return { status: "error", title: "Code zu lang", message: err, items: [], diagnostics: [] };

  let res: Record<string, unknown>;
  try {
    res = await getRunner().request("check", { code, harness: task.harness }, 30_000);
  } catch (e) {
    if (e instanceof RunnerUnavailableError)
      return { status: "error", title: "C#-Umgebung nicht verfügbar", message: e.message, items: [], diagnostics: [] };
    throw e;
  }

  const diagnostics = (res.diagnostics as CodeDiagnostic[]) ?? [];
  switch (res.status) {
    case "compile_error":
      return {
        status: "error",
        title: "Der Code lässt sich nicht übersetzen",
        message:
          "Beheben Sie zuerst die rot unterstrichenen Fehler im Editor (Maus darüber zeigt die Meldung).\n\n" +
          firstErrors(diagnostics),
        items: [],
        diagnostics,
      };
    case "blocked":
      return {
        status: "error",
        title: diagnostics.some((d) => d.code === "UEBUNG01") ? "Nicht zulässiger Code" : "Der Code enthält einen Fehler",
        message: firstErrors(diagnostics) || ((res.messages as string[]) ?? []).join("\n"),
        items: [],
        diagnostics,
      };
    case "structure_error": {
      const messages = (res.messages as string[]) ?? [];
      return {
        status: "incorrect",
        title: "Der Aufbau passt nicht zur Aufgabe",
        message:
          "Die Prüfung findet in Ihrem Code nicht alles, was die Aufgabe verlangt. Achten Sie auf die genaue Schreibweise von Klassen, Eigenschaften und Methoden sowie auf public:",
        items: messages.slice(0, 6).map((m) => ({ title: "Fehlendes oder unpassendes Element", ok: false, message: m })),
        diagnostics,
      };
    }
    case "timeout":
    case "crash":
      return {
        status: "incorrect",
        title: res.status === "timeout" ? "Zeitlimit überschritten" : "Programm abgestürzt",
        message: String(res.message ?? ""),
        items: [],
        diagnostics,
      };
    case "runtime_error": {
      const e = res.error as { type: string; message: string; line: number | null } | undefined;
      return {
        status: "incorrect",
        title: "Laufzeitfehler",
        message: e ? `${e.type}: ${e.message}${e.line ? ` (Zeile ${e.line})` : ""}` : "Unbekannter Laufzeitfehler.",
        items: [],
        diagnostics,
      };
    }
    case "ok": {
      const items = [...((res.results as CSharpCheckItem[]) ?? []), ...sourceCheckItems(code, task.sourceChecks)];
      const failed = items.filter((i) => !i.ok).length;
      const correct = items.length > 0 && failed === 0;
      return {
        status: correct ? "correct" : "incorrect",
        title: correct ? "Richtig gelöst!" : `${failed} von ${items.length} Prüfungen nicht bestanden`,
        message: correct
          ? "Alle Prüfungen sind bestanden."
          : "Sehen Sie sich die markierten Punkte an. Die Prüfung verwendet eigene Testwerte – Ihr Code muss allgemein funktionieren.",
        items,
        diagnostics,
      };
    }
    default:
      return {
        status: "error",
        title: "Prüfung fehlgeschlagen",
        message: String(res.message ?? "Unbekannter Fehler im C#-Dienst."),
        items: [],
        diagnostics,
      };
  }
}
