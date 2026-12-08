import { Fragment, type ReactNode } from "react";

/**
 * Stellt Aufgabentexte dar: Absätze (Leerzeile), Listen („- “), `Code` und ```Codeblöcke```.
 * Bewusst ohne HTML-Interpretation – Texte werden nur als React-Text ausgegeben.
 */

function inline(text: string): ReactNode[] {
  return text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).map((part, i) => {
    if (part.startsWith("`") && part.endsWith("`") && part.length > 1)
      return (
        <code key={i} className="rounded bg-muted px-1 py-0.5 font-mono text-[0.85em]">
          {part.slice(1, -1)}
        </code>
      );
    if (part.startsWith("**") && part.endsWith("**") && part.length > 3) return <strong key={i}>{part.slice(2, -2)}</strong>;
    return <Fragment key={i}>{part}</Fragment>;
  });
}

type Block = { kind: "p"; lines: string[] } | { kind: "ul"; items: string[] } | { kind: "code"; text: string };

export function parseBlocks(text: string): Block[] {
  const blocks: Block[] = [];
  const parts = text.replace(/\r\n/g, "\n").split(/(```[a-z]*\n?[\s\S]*?```)/g);
  for (const part of parts) {
    if (part.startsWith("```")) {
      blocks.push({ kind: "code", text: part.replace(/^```[a-z]*\n?/, "").replace(/\n?```$/, "") });
      continue;
    }
    for (const para of part.split(/\n\s*\n/)) {
      const lines = para.split("\n").filter((l) => l.trim() !== "");
      if (!lines.length) continue;
      let current: Block | null = null;
      for (const line of lines) {
        const item = line.match(/^\s*[-•]\s+(.*)$/);
        if (item) {
          if (current?.kind !== "ul") blocks.push((current = { kind: "ul", items: [] }));
          (current as { items: string[] }).items.push(item[1]);
        } else if (current?.kind === "ul" && /^\s{2,}\S/.test(line)) {
          const items = (current as { items: string[] }).items;
          items[items.length - 1] += " " + line.trim();
        } else {
          if (current?.kind !== "p") blocks.push((current = { kind: "p", lines: [] }));
          (current as { lines: string[] }).lines.push(line);
        }
      }
    }
  }
  return blocks;
}

export function RichText({ text }: { text: string }) {
  return (
    <div className="flex flex-col gap-3 leading-relaxed">
      {parseBlocks(text).map((b, i) => {
        if (b.kind === "code")
          return (
            <pre key={i} className="overflow-x-auto rounded-lg border bg-muted/40 p-3 font-mono text-xs leading-relaxed">
              {b.text}
            </pre>
          );
        if (b.kind === "ul")
          return (
            <ul key={i} className="ml-5 list-disc space-y-1">
              {b.items.map((it, j) => (
                <li key={j}>{inline(it)}</li>
              ))}
            </ul>
          );
        return (
          <p key={i}>
            {b.lines.map((l, j) => (
              <Fragment key={j}>
                {j > 0 && <br />}
                {inline(l)}
              </Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}
