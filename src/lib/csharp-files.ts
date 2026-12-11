/**
 * Mehrere C#-Dateien in einer Aufgabe (z. B. Program.cs und Konto.cs).
 *
 * Gespeichert und übertragen wird weiterhin ein einziger Text („Bündel“): Jede Datei beginnt mit
 * einer Kopfzeile `// ===== Datei: Name.cs =====`. Ein Text ohne Kopfzeile ist genau eine Datei
 * Program.cs – so bleiben alte Entwürfe und Musterlösungen gültig.
 *
 * Zum Übersetzen werden die Dateien zu einem Quelltext zusammengefügt (using-Zeilen nach oben);
 * `locate` rechnet Zeilen des Gesamttextes in Datei und Zeile zurück.
 */

export interface CsFile {
  name: string;
  code: string;
}

export const MAIN_FILE = "Program.cs";
export const MAX_FILES = 8;

const HEADER = /^\/\/ ===== Datei: (.+?) =====\s*$/;
const header = (name: string) => `// ===== Datei: ${name} =====`;

export function parseFiles(text: string): CsFile[] {
  const lines = text.split("\n");
  if (!lines.some((l) => HEADER.test(l))) return [{ name: MAIN_FILE, code: text }];
  const files: CsFile[] = [];
  let current: { name: string; lines: string[] } | null = null;
  const before: string[] = [];
  for (const line of lines) {
    const m = HEADER.exec(line);
    if (m) {
      if (current) files.push({ name: current.name, code: current.lines.join("\n") });
      current = { name: m[1].trim(), lines: [] };
    } else if (current) current.lines.push(line);
    else before.push(line);
  }
  if (current) files.push({ name: current.name, code: current.lines.join("\n") });
  // Text vor der ersten Kopfzeile gehört zu Program.cs (bzw. wird verworfen, wenn leer)
  if (before.join("").trim()) {
    const main = files.find((f) => f.name === MAIN_FILE);
    if (main) main.code = before.join("\n") + "\n" + main.code;
    else files.unshift({ name: MAIN_FILE, code: before.join("\n") });
  }
  // Doppelte Namen zusammenlegen
  const seen = new Map<string, CsFile>();
  for (const f of files) {
    const prev = seen.get(f.name);
    if (prev) prev.code += "\n" + f.code;
    else seen.set(f.name, f);
  }
  return [...seen.values()];
}

export function serializeFiles(files: CsFile[]): string {
  if (files.length === 1 && files[0].name === MAIN_FILE) return files[0].code;
  return files.map((f) => `${header(f.name)}\n${f.code}`).join("\n");
}

/** Ist der Dateiname erlaubt? Liefert sonst eine Meldung. */
export function fileNameError(name: string, existing: string[]): string | null {
  if (!/\.cs$/.test(name)) return "Der Dateiname muss auf .cs enden.";
  if (!/^[A-Za-z_ÄÖÜäöüß][A-Za-z0-9_ÄÖÜäöüß]*\.cs$/.test(name)) return "Nur Buchstaben, Ziffern und _ – z. B. Konto.cs";
  if (existing.some((e) => e.toLowerCase() === name.toLowerCase())) return "Diese Datei gibt es schon.";
  return null;
}

/** Startinhalt einer neuen Datei: leere Klasse mit dem Dateinamen. */
export function newFileTemplate(name: string): string {
  const cls = name.replace(/\.cs$/, "");
  return `using System;

public class ${cls}
{

}
`;
}

/** Unveränderte Vorlage (leere Klasse)? Dann darf sie ohne Rückfrage gelöscht bzw. mit umbenannt werden. */
export function isUntouchedTemplate(code: string): boolean {
  return !code.trim() || /^\s*using System;\s*public class \w+\s*\{\s*\}\s*$/.test(code);
}

/** using-Anweisung am Dateianfang (nicht `using (…)` oder `using var` in Methoden). */
const USING_DIRECTIVE = /^\s*(?:global\s+)?using\s+(?:static\s+)?[A-Za-z_][\w.]*(?:\s*=\s*[\w.<>,\s]+)?\s*;\s*(?:\/\/.*)?$/;
const SKIPPABLE = /^\s*(?:\/\/.*)?$/;

export interface Origin {
  file: string;
  line: number;
}

export interface MergedSource {
  code: string;
  files: CsFile[];
  /** Datei und Zeile zu einer 1-basierten Zeile des Gesamttextes (null für eingefügte Zeilen). */
  locate(line: number): Origin | null;
}

export function mergeFiles(files: CsFile[]): MergedSource {
  // Eine Datei: unverändert übersetzen, Zeilen bleiben gleich
  if (files.length === 1) {
    const [only] = files;
    const count = only.code.split("\n").length;
    return { code: only.code, files, locate: (line) => (line >= 1 && line <= count ? { file: only.name, line } : null) };
  }
  const usingLines: string[] = [];
  const usingOrigin: Origin[] = [];
  const seen = new Set<string>();
  const bodyLines: string[] = [];
  const bodyOrigin: (Origin | null)[] = [];

  for (const f of files) {
    const lines = f.code.split("\n");
    let head = true;
    lines.forEach((line, i) => {
      if (head && USING_DIRECTIVE.test(line)) {
        const key = line.replace(/\/\/.*$/, "").replace(/\s+/g, " ").trim();
        if (!seen.has(key)) {
          seen.add(key);
          usingLines.push(line);
          usingOrigin.push({ file: f.name, line: i + 1 });
        }
        bodyLines.push(""); // Zeile bleibt (leer) erhalten, damit die Zählung stimmt
      } else {
        if (head && !SKIPPABLE.test(line)) head = false;
        bodyLines.push(line);
      }
      bodyOrigin.push({ file: f.name, line: i + 1 });
    });
  }

  const code = [...usingLines, ...bodyLines].join("\n");
  const origins: (Origin | null)[] = [...usingOrigin, ...bodyOrigin];
  return {
    code,
    files,
    locate: (line) => origins[line - 1] ?? null,
  };
}

/** Zeile/Spalte einer Meldung des Gesamttextes in die Datei zurückrechnen. */
export function remapRange<T extends { startLine: number; endLine: number; endColumn: number }>(
  d: T,
  merged: MergedSource,
): T & { file?: string } {
  const start = merged.locate(d.startLine);
  if (!start) return { ...d, file: undefined };
  const end = merged.locate(d.endLine);
  const sameFile = end && end.file === start.file;
  return {
    ...d,
    file: start.file,
    startLine: start.line,
    endLine: sameFile ? end.line : start.line,
    endColumn: sameFile ? d.endColumn : 1000,
  };
}
