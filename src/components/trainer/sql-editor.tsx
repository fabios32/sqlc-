"use client";

import { useEffect, useRef } from "react";
import Editor, { loader, type Monaco, type OnMount } from "@monaco-editor/react";
import type { editor, IDisposable, languages, Position } from "monaco-editor";
import type { CodeDiagnostic } from "@/lib/csharp-types";
import type { SchemaTable } from "@/lib/types";
import { defineIdeThemes, ideTheme } from "@/components/editor/themes";
import { attachLiveDiagnostics, type LintFn } from "@/components/editor/live-diagnostics";

// Monaco wird lokal aus /public/monaco geladen (kein CDN nötig, siehe scripts/copy-monaco.mjs).
loader.config({ paths: { vs: "/monaco/vs" } });

const KEYWORDS = [
  "SELECT", "DISTINCT", "FROM", "WHERE", "AND", "OR", "NOT", "IN", "BETWEEN", "LIKE", "IS NULL", "IS NOT NULL",
  "ORDER BY", "ASC", "DESC", "GROUP BY", "HAVING", "AS", "JOIN", "INNER JOIN", "LEFT JOIN", "RIGHT JOIN",
  "LEFT OUTER JOIN", "RIGHT OUTER JOIN", "ON", "UNION", "UNION ALL",
  "LIMIT", "NULL", "CASE", "WHEN", "THEN", "ELSE", "END", "INTERVAL", "DAY", "MONTH", "YEAR",
];

const FUNCTIONS: [string, string][] = [
  ["COUNT", "COUNT(*) bzw. COUNT(spalte) – Anzahl"],
  ["SUM", "SUM(spalte) – Summe"],
  ["AVG", "AVG(spalte) – Durchschnitt"],
  ["MIN", "MIN(spalte) – kleinster Wert"],
  ["MAX", "MAX(spalte) – größter Wert"],
  ["CONCAT", "CONCAT(a, b, …) – Texte verbinden"],
  ["UPPER", "UPPER(text) – Großbuchstaben"],
  ["LOWER", "LOWER(text) – Kleinbuchstaben"],
  ["SUBSTRING", "SUBSTRING(text, start, länge)"],
  ["SUBSTR", "SUBSTR(text, start, länge)"],
  ["LEFT", "LEFT(text, anzahl)"],
  ["RIGHT", "RIGHT(text, anzahl)"],
  ["LENGTH", "LENGTH(text) – Länge in Bytes"],
  ["CHAR_LENGTH", "CHAR_LENGTH(text) – Länge in Zeichen"],
  ["TRIM", "TRIM(text)"],
  ["REPLACE", "REPLACE(text, alt, neu)"],
  ["ROUND", "ROUND(zahl, stellen) – runden"],
  ["TRUNCATE", "TRUNCATE(zahl, stellen) – abschneiden"],
  ["FLOOR", "FLOOR(zahl) – abrunden"],
  ["CEIL", "CEIL(zahl) – aufrunden"],
  ["ABS", "ABS(zahl) – Betrag"],
  ["IFNULL", "IFNULL(wert, ersatz)"],
  ["COALESCE", "COALESCE(a, b, …)"],
  ["NOW", "NOW() – aktuelles Datum mit Uhrzeit"],
  ["CURDATE", "CURDATE() – aktuelles Datum"],
  ["YEAR", "YEAR(datum)"],
  ["MONTH", "MONTH(datum)"],
  ["DAY", "DAY(datum)"],
  ["DAYNAME", "DAYNAME(datum) – Wochentag (englisch)"],
  ["DAYOFWEEK", "DAYOFWEEK(datum) – 1 = Sonntag"],
  ["DATEDIFF", "DATEDIFF(datum1, datum2) – Differenz in Tagen"],
  ["DATE_ADD", "DATE_ADD(datum, INTERVAL n DAY|MONTH|YEAR)"],
  ["DATE_SUB", "DATE_SUB(datum, INTERVAL n DAY|MONTH|YEAR)"],
  ["ADDDATE", "ADDDATE(datum, INTERVAL n …)"],
  ["DATE_FORMAT", "DATE_FORMAT(datum, '%d.%m.%Y')"],
  ["TIMESTAMPDIFF", "TIMESTAMPDIFF(YEAR, von, bis)"],
];

interface Props {
  /** Eigenes Monaco-Modell je Aufgabe (unkontrolliert: kein Zurücksetzen beim schnellen Tippen). */
  path: string;
  /** Startinhalt, wenn das Modell für `path` neu angelegt wird. */
  defaultValue: string;
  onChange: (value: string) => void;
  onRun: () => void;
  onCheck: () => void;
  schema: SchemaTable[];
  dark: boolean;
  onMountEditor?: (ed: editor.IStandaloneCodeEditor) => void;
  /** Live-Prüfung für rote/gelbe Unterstreichungen. */
  lint?: LintFn;
  onDiagnostics?: (diags: CodeDiagnostic[]) => void;
}

/** Ermittelt Tabellen-Aliase aus FROM/JOIN, z. B. "FROM Angestellte an" → an → Angestellte. */
export function resolveAliases(sql: string, tables: SchemaTable[]): Map<string, SchemaTable> {
  const map = new Map<string, SchemaTable>();
  const byName = new Map(tables.map((t) => [t.name.toLowerCase(), t]));
  const reserved = new Set(["where", "join", "inner", "left", "right", "outer", "cross", "on", "group", "order", "having", "limit", "union"]);
  const re = /\b(?:FROM|JOIN)\s+`?([A-Za-z_][\w]*)`?(?:\s+(?:AS\s+)?([A-Za-z_]\w*))?/gi;
  for (const m of sql.matchAll(re)) {
    const t = byName.get(m[1].toLowerCase());
    if (!t) continue;
    map.set(t.name.toLowerCase(), t);
    if (m[2] && !reserved.has(m[2].toLowerCase())) map.set(m[2].toLowerCase(), t);
  }
  return map;
}

export function SqlEditor({ path, defaultValue, onChange, onRun, onCheck, schema, dark, onMountEditor, lint, onDiagnostics }: Props) {
  const schemaRef = useRef(schema);
  const runRef = useRef(onRun);
  const checkRef = useRef(onCheck);
  const lintRef = useRef(lint);
  const diagRef = useRef(onDiagnostics);
  const providerRef = useRef<IDisposable | null>(null);
  const lintSubRef = useRef<IDisposable | null>(null);

  useEffect(() => {
    schemaRef.current = schema;
    runRef.current = onRun;
    checkRef.current = onCheck;
    lintRef.current = lint;
    diagRef.current = onDiagnostics;
  });

  useEffect(
    () => () => {
      providerRef.current?.dispose();
      lintSubRef.current?.dispose();
    },
    [],
  );

  const handleMount: OnMount = (ed, monaco: Monaco) => {
    providerRef.current?.dispose();
    providerRef.current = monaco.languages.registerCompletionItemProvider("sql", {
      triggerCharacters: ["."],
      provideCompletionItems(model: editor.ITextModel, position: Position) {
        const word = model.getWordUntilPosition(position);
        const range = {
          startLineNumber: position.lineNumber,
          endLineNumber: position.lineNumber,
          startColumn: word.startColumn,
          endColumn: word.endColumn,
        };
        const K = monaco.languages.CompletionItemKind;
        const tables = schemaRef.current;
        const linePrefix = model.getLineContent(position.lineNumber).slice(0, word.startColumn - 1);
        const dotted = linePrefix.match(/([A-Za-z_]\w*)\.$/);

        if (dotted) {
          const t = resolveAliases(model.getValue(), tables).get(dotted[1].toLowerCase());
          if (!t) return { suggestions: [] };
          return {
            suggestions: t.columns.map((c) => ({
              label: c.name,
              kind: K.Field,
              detail: `${c.type}${c.primaryKey ? " · PK" : ""}${c.foreignKey ? ` · FK → ${c.foreignKey.table}` : ""}`,
              insertText: c.name,
              range,
            })),
          };
        }

        const suggestions: languages.CompletionItem[] = [];
        for (const t of tables) {
          suggestions.push({ label: t.name, kind: K.Class, detail: `Tabelle (${t.rowCount} Zeilen)`, insertText: t.name, range, sortText: `1${t.name}` });
        }
        const seen = new Set<string>();
        for (const t of tables)
          for (const c of t.columns) {
            const key = c.name.toLowerCase();
            const owners = tables.filter((x) => x.columns.some((y) => y.name.toLowerCase() === key)).map((x) => x.name);
            if (seen.has(key)) continue;
            seen.add(key);
            suggestions.push({
              label: c.name,
              kind: K.Field,
              detail: `Spalte in ${owners.join(", ")}`,
              insertText: c.name,
              range,
              sortText: `2${c.name}`,
            });
          }
        for (const [f, doc] of FUNCTIONS) {
          suggestions.push({
            label: f,
            kind: K.Function,
            detail: doc,
            insertText: `${f}($0)`,
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            range,
            sortText: `3${f}`,
          });
        }
        for (const k of KEYWORDS) suggestions.push({ label: k, kind: K.Keyword, insertText: k, range, sortText: `4${k}` });
        return { suggestions };
      },
    });

    ed.addAction({
      id: "sql-run",
      label: "Abfrage ausführen",
      keybindings: [monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter],
      run: () => runRef.current(),
    });
    ed.addAction({
      id: "sql-check",
      label: "Lösung prüfen",
      keybindings: [monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.Enter],
      run: () => checkRef.current(),
    });
    lintSubRef.current?.dispose();
    lintSubRef.current = attachLiveDiagnostics(ed, monaco, "sql-lint", lintRef, diagRef);
    onMountEditor?.(ed);
  };

  return (
    <Editor
      height="100%"
      language="sql"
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
        wordWrap: "on",
        automaticLayout: true,
        tabSize: 2,
        padding: { top: 8 },
        ariaLabel: "SQL-Editor. Strg+Enter führt aus, Strg+Umschalt+Enter prüft die Lösung.",
        quickSuggestions: { other: true, comments: false, strings: false },
        suggestOnTriggerCharacters: true,
        renderLineHighlight: "line",
        fixedOverflowWidgets: true,
      }}
    />
  );
}
