import type { Monaco } from "@monaco-editor/react";
import type { editor, IDisposable } from "monaco-editor";
import type { CodeDiagnostic } from "@/lib/csharp-types";

export type LintFn = (code: string, signal: AbortSignal) => Promise<CodeDiagnostic[]>;

export function toMarkers(monaco: Monaco, diags: CodeDiagnostic[]): editor.IMarkerData[] {
  const S = monaco.MarkerSeverity;
  return diags.map((d) => ({
    severity: d.severity === "error" ? S.Error : d.severity === "warning" ? S.Warning : S.Info,
    message: d.message,
    code: d.code,
    startLineNumber: d.startLine,
    startColumn: d.startColumn,
    endLineNumber: d.endLine,
    endColumn: d.endColumn,
  }));
}

/**
 * Prüft den Editorinhalt nach jeder Pause beim Tippen (Server-Diagnosen) und setzt die
 * Unterstreichungen: rot = Fehler, gelb = Warnung, blau gepunktet = Hinweis.
 * Veraltete Antworten (Text hat sich inzwischen geändert) werden verworfen.
 */
export function attachLiveDiagnostics(
  ed: editor.IStandaloneCodeEditor,
  monaco: Monaco,
  owner: string,
  lint: { current: LintFn | undefined },
  onResult?: { current: ((diags: CodeDiagnostic[]) => void) | undefined },
  delayMs = 700,
): IDisposable {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let controller: AbortController | undefined;

  const schedule = (delay: number) => {
    clearTimeout(timer);
    controller?.abort();
    timer = setTimeout(async () => {
      const model = ed.getModel();
      const fn = lint.current;
      if (!model || !fn) return;
      const version = model.getVersionId();
      controller = new AbortController();
      try {
        const diags = await fn(model.getValue(), controller.signal);
        if (model.isDisposed() || model.getVersionId() !== version || ed.getModel() !== model) return;
        monaco.editor.setModelMarkers(model, owner, toMarkers(monaco, diags));
        onResult?.current?.(diags);
      } catch {
        // Netzwerkfehler/Abbruch: vorhandene Markierungen bleiben bis zur nächsten Prüfung.
      }
    }, delay);
  };

  const subs = [
    ed.onDidChangeModelContent(() => schedule(delayMs)),
    ed.onDidChangeModel(() => schedule(50)),
  ];
  schedule(50);

  return {
    dispose() {
      clearTimeout(timer);
      controller?.abort();
      subs.forEach((s) => s.dispose());
    },
  };
}
