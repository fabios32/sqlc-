"use client";

import { ClipboardCopy, FileCode2 } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Vorgegebener Code aus dem Unterricht – wird nur auf Wunsch in den Editor übernommen (ersetzt das Grundgerüst). */
export function GivenCode({ code, onInsert }: { code: string; onInsert: (code: string) => void }) {
  return (
    <div className="rounded-lg border bg-muted/30 p-3 text-sm">
      <p className="flex items-center gap-1.5 font-medium">
        <FileCode2 className="size-4" aria-hidden /> Vorgegebener Code
      </p>
      <pre className="mt-2 max-h-80 overflow-auto rounded bg-background p-2 font-mono text-xs leading-relaxed">{code}</pre>
      <Button className="mt-2" size="sm" variant="outline" onClick={() => onInsert(code)}>
        <ClipboardCopy aria-hidden /> In den Editor übernehmen
      </Button>
    </div>
  );
}
