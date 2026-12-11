import { Fragment, type ReactNode } from "react";
import katex from "katex";
import "katex/dist/katex.min.css";
import { cn } from "@/lib/utils";

/**
 * Markdown-Light mit Formeln: Absätze, „- “-Listen, Tabellen („| a | b |“, erste Zeile = Kopf), **fett**, $inline$ und $$abgesetzt$$.
 * Formeln werden mit KaTeX gerendert (der Inhalt stammt aus den eigenen Lektionen, nicht von Nutzern).
 */

export function Tex({ tex, display = false, className }: { tex: string; display?: boolean; className?: string }) {
  const html = katex.renderToString(tex, { displayMode: display, throwOnError: false, strict: false, output: "htmlAndMathml" });
  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}

function inline(text: string): ReactNode[] {
  return text.split(/(\$[^$]+\$|\*\*[^*]+\*\*)/g).map((part, i) => {
    if (part.length > 2 && part.startsWith("$") && part.endsWith("$")) return <Tex key={i} tex={part.slice(1, -1)} />;
    if (part.length > 4 && part.startsWith("**") && part.endsWith("**")) return <strong key={i}>{inline(part.slice(2, -2))}</strong>;
    return <Fragment key={i}>{part}</Fragment>;
  });
}

type Block =
  | { kind: "p"; text: string }
  | { kind: "ul"; items: string[] }
  | { kind: "ol"; items: string[] }
  | { kind: "math"; tex: string }
  | { kind: "table"; rows: string[][] };

const cells = (line: string) =>
  line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((c) => c.trim());

function parseBlocks(md: string): Block[] {
  const blocks: Block[] = [];
  const chunks = md.replace(/\r\n/g, "\n").split(/(\$\$[\s\S]+?\$\$)/g);
  for (const chunk of chunks) {
    if (chunk.startsWith("$$")) {
      blocks.push({ kind: "math", tex: chunk.slice(2, -2).trim() });
      continue;
    }
    for (const para of chunk.split(/\n\s*\n/)) {
      const lines = para.split("\n").filter((l) => l.trim());
      let list = null as Block | null;
      let text: string[] = [];
      const flush = () => {
        if (text.length) blocks.push({ kind: "p", text: text.join(" ") });
        text = [];
      };
      for (const line of lines) {
        if (/^\s*\|/.test(line)) {
          flush();
          if (/^\s*\|[\s:|-]+\|?\s*$/.test(line)) continue; // Trennzeile |---|---|
          if (list?.kind !== "table") blocks.push((list = { kind: "table", rows: [] }));
          (list as { rows: string[][] }).rows.push(cells(line));
          continue;
        }
        const ul = line.match(/^\s*[-•]\s+(.*)$/);
        const ol = line.match(/^\s*\d+[.)]\s+(.*)$/);
        if (ul || ol) {
          flush();
          const kind = ul ? "ul" : "ol";
          if (list?.kind !== kind) blocks.push((list = { kind, items: [] }));
          (list as { items: string[] }).items.push((ul ?? ol)![1]);
        } else if (list && /^\s{2,}\S/.test(line)) {
          const items = (list as { items: string[] }).items;
          items[items.length - 1] += " " + line.trim();
        } else {
          list = null;
          text.push(line.trim());
        }
      }
      flush();
    }
  }
  return blocks;
}

export function MathText({ md, className }: { md: string; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-2 text-sm leading-relaxed", className)}>
      {parseBlocks(md).map((b, i) => {
        switch (b.kind) {
          case "p":
            return <p key={i}>{inline(b.text)}</p>;
          case "ul":
            return (
              <ul key={i} className="ml-5 list-disc space-y-1">
                {b.items.map((it, j) => (
                  <li key={j}>{inline(it)}</li>
                ))}
              </ul>
            );
          case "ol":
            return (
              <ol key={i} className="ml-5 list-decimal space-y-1">
                {b.items.map((it, j) => (
                  <li key={j}>{inline(it)}</li>
                ))}
              </ol>
            );
          case "table":
            return (
              <div key={i} className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b">
                      {b.rows[0].map((c, j) => (
                        <th key={j} className="px-2 py-1 font-semibold whitespace-nowrap">
                          {inline(c)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {b.rows.slice(1).map((r, j) => (
                      <tr key={j} className="border-b border-border/60 last:border-0">
                        {r.map((c, k) => (
                          <td key={k} className="px-2 py-1 align-top">
                            {inline(c)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case "math":
            return (
              <div key={i} className="overflow-x-auto py-1">
                <Tex tex={b.tex} display />
              </div>
            );
        }
      })}
    </div>
  );
}
