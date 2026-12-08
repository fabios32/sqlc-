"use client";

import { useEffect, useRef } from "react";
import Editor, { loader, type Monaco, type OnMount } from "@monaco-editor/react";
import type { editor, IDisposable, languages, Position } from "monaco-editor";
import { defineIdeThemes, ideTheme } from "@/components/editor/themes";
import { attachLiveDiagnostics, type LintFn } from "@/components/editor/live-diagnostics";
import { CSHARP_TEMPLATE, CSHARP_TEMPLATE_CURSOR, type CodeDiagnostic } from "@/lib/csharp-types";

loader.config({ paths: { vs: "/monaco/vs" } });

/** Kurzschreibweisen wie in Visual Studio (Tab nach dem Kürzel). */
const SNIPPETS: [string, string, string][] = [
  ["prop", "Eigenschaft mit get und set", "public ${1:int} ${2:Name}\n{\n    get { return ${3:name}; }\n    set { ${3:name} = value; }\n}"],
  ["propg", "Eigenschaft nur lesen", "public ${1:int} ${2:Name}\n{\n    get { return ${3:name}; }\n}"],
  ["ctor", "Konstruktor", "public ${1:Klasse}(${2})\n{\n    $0\n}"],
  ["class", "Klasse", "class ${1:Name}\n{\n    $0\n}"],
  ["cw", "Console.WriteLine", "Console.WriteLine($0);"],
  ["if", "if-Abfrage", "if (${1:bedingung})\n{\n    $0\n}"],
  ["ifelse", "if-else", "if (${1:bedingung})\n{\n    $2\n}\nelse\n{\n    $0\n}"],
  ["for", "for-Schleife", "for (int ${1:i} = 0; ${1:i} < ${2:anzahl}; ${1:i}++)\n{\n    $0\n}"],
  ["foreach", "foreach-Schleife", "foreach (${1:var} ${2:element} in ${3:liste})\n{\n    $0\n}"],
  ["while", "while-Schleife", "while (${1:bedingung})\n{\n    $0\n}"],
  ["try", "try-catch", "try\n{\n    $1\n}\ncatch (${2:Exception} ex)\n{\n    Console.WriteLine(ex.Message);\n}"],
  ["throw", "Ausnahme auslösen", "throw new ${1:ArgumentOutOfRangeException}(${2:nameof(value)}, \"${3:Meldung}\");"],
  ["method", "Methode", "public ${1:void} ${2:Name}(${3})\n{\n    $0\n}"],
];

const KEYWORDS = [
  "public", "private", "protected", "class", "static", "void", "int", "double", "decimal", "string", "bool", "char",
  "return", "new", "this", "get", "set", "value", "if", "else", "for", "foreach", "in", "while", "do", "switch", "case",
  "break", "continue", "true", "false", "null", "throw", "try", "catch", "finally", "var", "const", "readonly", "nameof",
];

const TYPES: [string, string][] = [
  ["Console", "Ein- und Ausgabe in der Konsole"],
  ["Math", "Mathematische Funktionen (Math.Min, Math.Max, Math.Round, Math.PI …)"],
  ["List", "List<T> – Liste mit variabler Länge"],
  ["ArgumentException", "Ausnahme: ungültiges Argument"],
  ["ArgumentOutOfRangeException", "Ausnahme: Wert außerhalb des erlaubten Bereichs"],
  ["ArgumentNullException", "Ausnahme: Argument ist null"],
  ["InvalidOperationException", "Ausnahme: Vorgang im aktuellen Zustand nicht möglich"],
  ["Exception", "Basisklasse aller Ausnahmen"],
  ["String", "Hilfsfunktionen für Zeichenketten (String.IsNullOrWhiteSpace …)"],
];

interface Props {
  path: string;
  defaultValue: string;
  onChange: (value: string) => void;
  onRun: () => void;
  onCheck: () => void;
  dark: boolean;
  lint?: LintFn;
  onDiagnostics?: (diags: CodeDiagnostic[]) => void;
  onMountEditor?: (ed: editor.IStandaloneCodeEditor, monaco: Monaco) => void;
}

/** Klassennamen, die im Code deklariert werden (für die Autovervollständigung). */
function declaredNames(code: string): string[] {
  const names = new Set<string>();
  for (const m of code.matchAll(/\b(?:class|struct|enum)\s+([A-Z]\w*)/g)) names.add(m[1]);
  for (const m of code.matchAll(/\bpublic\s+(?:static\s+)?[\w<>[\],\s]+?\s+([A-Z]\w*)\s*(?:\(|\{|$)/gm)) names.add(m[1]);
  return [...names];
}

let providerRegistered = false;

export function CSharpEditor({ path, defaultValue, onChange, onRun, onCheck, dark, lint, onDiagnostics, onMountEditor }: Props) {
  const runRef = useRef(onRun);
  const checkRef = useRef(onCheck);
  const lintRef = useRef(lint);
  const diagRef = useRef(onDiagnostics);
  const subRef = useRef<IDisposable | null>(null);

  useEffect(() => {
    runRef.current = onRun;
    checkRef.current = onCheck;
    lintRef.current = lint;
    diagRef.current = onDiagnostics;
  });

  useEffect(() => () => subRef.current?.dispose(), []);

  const handleMount: OnMount = (ed, monaco: Monaco) => {
    if (!providerRegistered) {
      providerRegistered = true;
      monaco.languages.registerCompletionItemProvider("csharp", {
        provideCompletionItems(model: editor.ITextModel, position: Position) {
          const word = model.getWordUntilPosition(position);
          const range = {
            startLineNumber: position.lineNumber,
            endLineNumber: position.lineNumber,
            startColumn: word.startColumn,
            endColumn: word.endColumn,
          };
          const linePrefix = model.getLineContent(position.lineNumber).slice(0, word.startColumn - 1);
          const K = monaco.languages.CompletionItemKind;
          // Nach einem Punkt liefert Monaco keine Member-Infos; dann keine Wortliste aufdrängen.
          if (/\.\s*$/.test(linePrefix)) return { suggestions: [] };
          const suggestions: languages.CompletionItem[] = [];
          for (const [label, detail, body] of SNIPPETS)
            suggestions.push({
              label,
              kind: K.Snippet,
              detail,
              insertText: body,
              insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
              range,
              sortText: `0${label}`,
            });
          for (const n of declaredNames(model.getValue()))
            suggestions.push({ label: n, kind: K.Class, detail: "aus Ihrem Code", insertText: n, range, sortText: `1${n}` });
          for (const [t, d] of TYPES) suggestions.push({ label: t, kind: K.Class, detail: d, insertText: t, range, sortText: `2${t}` });
          for (const k of KEYWORDS) suggestions.push({ label: k, kind: K.Keyword, insertText: k, range, sortText: `3${k}` });
          return { suggestions };
        },
      });
    }

    ed.addAction({
      id: "cs-run",
      label: "Programm ausführen",
      keybindings: [monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter],
      run: () => runRef.current(),
    });
    ed.addAction({
      id: "cs-check",
      label: "Lösung prüfen",
      keybindings: [monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.Enter],
      run: () => checkRef.current(),
    });
    subRef.current?.dispose();
    subRef.current = attachLiveDiagnostics(ed, monaco, "csharp-compiler", lintRef, diagRef, 800);
    // Im Grundgerüst gleich im Rumpf von Main weiterschreiben
    if (ed.getValue() === CSHARP_TEMPLATE) ed.setPosition(CSHARP_TEMPLATE_CURSOR);
    onMountEditor?.(ed, monaco);
  };

  return (
    <Editor
      height="100%"
      language="csharp"
      theme={ideTheme(dark)}
      beforeMount={defineIdeThemes}
      path={path}
      defaultValue={defaultValue}
      onChange={(v) => onChange(v ?? "")}
      onMount={handleMount}
      loading={<div className="p-4 text-sm text-muted-foreground">Editor wird geladen …</div>}
      options={{
        minimap: { enabled: false },
        fontSize: 14,
        lineNumbers: "on",
        scrollBeyondLastLine: false,
        automaticLayout: true,
        tabSize: 4,
        insertSpaces: true,
        padding: { top: 8 },
        ariaLabel: "C#-Editor. Strg+Enter führt aus, Strg+Umschalt+Enter prüft die Lösung.",
        quickSuggestions: { other: true, comments: false, strings: false },
        renderLineHighlight: "line",
        fixedOverflowWidgets: true,
        tabCompletion: "on",
        autoClosingBrackets: "always",
        formatOnType: true,
        placeholder: "Schreiben Sie hier Ihren C#-Code …",
      }}
    />
  );
}
