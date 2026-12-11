"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Copy, Delete, GripHorizontal, X } from "lucide-react";
import { type AngleMode, calculate, CalcError, formatResult } from "@/lib/calc";
import { cn } from "@/lib/utils";

const POS_KEY = "sql-trainer:calc-pos";
const MODE_KEY = "sql-trainer:calc-mode";
const WIDTH = 296;

type Key = { label: string; insert?: string; action?: "clear" | "back" | "eval" | "ans"; kind?: "num" | "op" | "fn" | "eq"; title?: string; wide?: boolean };

const KEYS: Key[] = [
  { label: "sin", insert: "sin(", kind: "fn" },
  { label: "cos", insert: "cos(", kind: "fn" },
  { label: "tan", insert: "tan(", kind: "fn" },
  { label: "ln", insert: "ln(", kind: "fn", title: "natürlicher Logarithmus" },
  { label: "lg", insert: "lg(", kind: "fn", title: "Zehnerlogarithmus" },

  { label: "sin⁻¹", insert: "sin⁻¹(", kind: "fn", title: "Arkussinus: Winkel aus dem Sinus" },
  { label: "cos⁻¹", insert: "cos⁻¹(", kind: "fn", title: "Arkuskosinus: φ aus cos φ" },
  { label: "tan⁻¹", insert: "tan⁻¹(", kind: "fn", title: "Arkustangens" },
  { label: "eˣ", insert: "e^(", kind: "fn" },
  { label: "10ˣ", insert: "10^(", kind: "fn" },

  { label: "x²", insert: "²", kind: "fn" },
  { label: "xʸ", insert: "^", kind: "fn", title: "Potenz" },
  { label: "√", insert: "√(", kind: "fn", title: "Wurzel" },
  { label: "π", insert: "π", kind: "fn" },
  { label: "e", insert: "e", kind: "fn", title: "eulersche Zahl" },

  { label: "(", insert: "(", kind: "op" },
  { label: ")", insert: ")", kind: "op" },
  { label: "%", insert: "%", kind: "op", title: "Prozent: 19% = 0,19" },
  { label: "Ans", action: "ans", kind: "op", title: "letztes Ergebnis" },
  { label: "AC", action: "clear", kind: "op", title: "alles löschen" },

  { label: "7", insert: "7", kind: "num" },
  { label: "8", insert: "8", kind: "num" },
  { label: "9", insert: "9", kind: "num" },
  { label: "⌫", action: "back", kind: "op", title: "letztes Zeichen löschen" },
  { label: "÷", insert: "÷", kind: "op" },

  { label: "4", insert: "4", kind: "num" },
  { label: "5", insert: "5", kind: "num" },
  { label: "6", insert: "6", kind: "num" },
  { label: "×", insert: "×", kind: "op" },
  { label: "−", insert: "−", kind: "op" },

  { label: "1", insert: "1", kind: "num" },
  { label: "2", insert: "2", kind: "num" },
  { label: "3", insert: "3", kind: "num" },
  { label: "+", insert: "+", kind: "op" },
  { label: "=", action: "eval", kind: "eq" },

  { label: "0", insert: "0", kind: "num", wide: true },
  { label: ",", insert: ",", kind: "num" },
  { label: "·10ˣ", insert: "×10^", kind: "op", title: "Zehnerpotenz, z. B. 2,5·10^-3" },
];

/** Beim Ziehen darf der Rechner teilweise unten herausragen (Titelleiste bleibt greifbar). */
function clampPos(x: number, y: number, keepVisible = 60) {
  const w = Math.min(WIDTH, window.innerWidth - 8);
  return { x: Math.max(4, Math.min(window.innerWidth - w - 4, x)), y: Math.max(4, Math.min(window.innerHeight - keepVisible, y)) };
}

/** Ungefähre Höhe des Rechners: Beim Öffnen soll er ganz zu sehen sein. */
const HEIGHT = 450;

function readPos() {
  try {
    const p = JSON.parse(localStorage.getItem(POS_KEY) ?? "null") as { x: number; y: number } | null;
    if (p && Number.isFinite(p.x) && Number.isFinite(p.y)) return clampPos(p.x, p.y, HEIGHT);
  } catch {
    // ignorieren: dann Standardposition
  }
  return clampPos(window.innerWidth - WIDTH - 16, 52, HEIGHT);
}

/** Schwebender Taschenrechner, an der Titelleiste frei über den Bildschirm verschiebbar. */
export function Calculator({ onClose }: { onClose: () => void }) {
  const [pos, setPos] = useState(readPos);
  const [mode, setMode] = useState<AngleMode>(() => (localStorage.getItem(MODE_KEY) === "rad" ? "rad" : "deg"));
  const [input, setInput] = useState("");
  const [ans, setAns] = useState<number | undefined>();
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<{ expr: string; result: string; value: number }[]>([]);
  const [copied, setCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const drag = useRef<{ dx: number; dy: number } | null>(null);
  const posRef = useRef(pos);
  useEffect(() => {
    posRef.current = pos;
  }, [pos]);

  useEffect(() => {
    // Auf dem Handy nicht automatisch fokussieren, sonst verdeckt die Bildschirmtastatur alles
    if (window.matchMedia("(pointer: fine)").matches) inputRef.current?.focus();
    const onResize = () => setPos((p) => clampPos(p.x, p.y));
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  /** Live-Vorschau des Ergebnisses beim Tippen. */
  let preview: string | null = null;
  if (input.trim()) {
    try {
      preview = formatResult(calculate(input, { mode, ans }));
    } catch {
      preview = null;
    }
  }

  const insert = useCallback((text: string) => {
    const el = inputRef.current;
    setError(null);
    setInput((cur) => {
      const start = el?.selectionStart ?? cur.length;
      const end = el?.selectionEnd ?? cur.length;
      const next = cur.slice(0, start) + text + cur.slice(end);
      requestAnimationFrame(() => {
        if (window.matchMedia("(pointer: fine)").matches) el?.focus();
        el?.setSelectionRange(start + text.length, start + text.length);
      });
      return next;
    });
  }, []);

  const evaluateInput = () => {
    if (!input.trim()) return;
    try {
      const v = calculate(input, { mode, ans });
      const result = formatResult(v);
      setHistory((h) => [{ expr: input, result, value: v }, ...h].slice(0, 4));
      setAns(v);
      setInput(result.includes("·10^") ? String(v).replace(".", ",") : result);
      setError(null);
    } catch (e) {
      setError(e instanceof CalcError ? e.message : "Eingabe nicht lesbar");
    }
  };

  const press = (k: Key) => {
    if (k.insert) return insert(k.insert);
    if (k.action === "clear") {
      setInput("");
      setError(null);
    } else if (k.action === "back") {
      const el = inputRef.current;
      const start = el?.selectionStart ?? input.length;
      const end = el?.selectionEnd ?? input.length;
      if (start !== end) setInput(input.slice(0, start) + input.slice(end));
      else if (start > 0) {
        // „sin(“ und „cos⁻¹(“ als Ganzes löschen
        const fn = /(sin⁻¹\(|cos⁻¹\(|tan⁻¹\(|sin\(|cos\(|tan\(|ln\(|lg\(|√\(|e\^\(|10\^\(|×10\^)$/.exec(input.slice(0, start));
        const n = fn ? fn[0].length : 1;
        setInput(input.slice(0, start - n) + input.slice(start));
        requestAnimationFrame(() => el?.setSelectionRange(start - n, start - n));
      }
      setError(null);
    } else if (k.action === "ans") insert("Ans");
    else if (k.action === "eval") evaluateInput();
  };

  const copy = async () => {
    const text = history[0]?.result ?? preview;
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text.replace("·10^", "e"));
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {
      // Zwischenablage nicht erlaubt: nichts tun
    }
  };

  return (
    <div
      role="dialog"
      aria-label="Taschenrechner"
      className="fixed z-50 flex flex-col overflow-hidden rounded-lg border bg-background shadow-2xl"
      style={{ left: pos.x, top: pos.y, width: `min(${WIDTH}px, calc(100vw - 8px))` }}
      onKeyDown={(e) => {
        if (e.key === "Escape") onClose();
      }}
    >
      {/* Titelleiste zum Verschieben */}
      <div
        className="flex h-8 shrink-0 cursor-grab touch-none items-center gap-1.5 border-b bg-chrome pr-1 pl-2 select-none active:cursor-grabbing"
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest("button")) return;
          drag.current = { dx: e.clientX - posRef.current.x, dy: e.clientY - posRef.current.y };
          e.currentTarget.setPointerCapture(e.pointerId);
          e.preventDefault();
        }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          setPos(clampPos(e.clientX - drag.current.dx, e.clientY - drag.current.dy));
        }}
        onPointerUp={() => {
          if (!drag.current) return;
          drag.current = null;
          localStorage.setItem(POS_KEY, JSON.stringify(posRef.current));
        }}
        onPointerCancel={() => (drag.current = null)}
      >
        <GripHorizontal className="size-4 text-muted-foreground" aria-hidden />
        <span className="font-mono text-xs font-semibold">Taschenrechner</span>
        <div className="ml-auto flex items-center gap-0.5">
          <button
            type="button"
            onClick={() => {
              const m = mode === "deg" ? "rad" : "deg";
              setMode(m);
              localStorage.setItem(MODE_KEY, m);
            }}
            className="h-6 rounded border px-1.5 font-mono text-[11px] font-semibold hover:bg-muted"
            title={mode === "deg" ? "Winkel in Grad (umschalten auf Bogenmaß)" : "Winkel im Bogenmaß (umschalten auf Grad)"}
            aria-label={mode === "deg" ? "Winkelmodus Grad, umschalten auf Bogenmaß" : "Winkelmodus Bogenmaß, umschalten auf Grad"}
          >
            {mode === "deg" ? "DEG" : "RAD"}
          </button>
          <button type="button" onClick={onClose} className="flex size-6 items-center justify-center rounded hover:bg-muted" aria-label="Taschenrechner schließen" title="Schließen (Esc)">
            <X className="size-4" />
          </button>
        </div>
      </div>

      {/* Anzeige */}
      <div className="border-b bg-muted/40 px-2.5 py-2">
        <ol className="mb-1 flex max-h-16 flex-col-reverse overflow-y-auto" aria-label="Verlauf">
          {history.map((h, i) => (
            <li key={i}>
              <button
                type="button"
                onClick={() => insert(h.result.includes("·10^") ? String(h.value).replace(".", ",") : h.result)}
                className="flex w-full justify-between gap-2 rounded px-1 text-right font-mono text-[11px] text-muted-foreground hover:bg-muted"
                title="Ergebnis einfügen"
              >
                <span className="truncate">{h.expr}</span>
                <span className="shrink-0 text-foreground">= {h.result}</span>
              </button>
            </li>
          ))}
        </ol>
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            setError(null);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === "=") {
              e.preventDefault();
              evaluateInput();
            }
          }}
          inputMode="none"
          spellCheck={false}
          autoComplete="off"
          aria-label="Rechnung"
          placeholder="z. B. 230/0,8"
          className="h-9 w-full rounded-md border bg-background px-2 text-right font-mono text-base outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
        />
        <div className="mt-1 flex min-h-5 items-center gap-2 font-mono text-xs" aria-live="polite">
          {error ? (
            <span className="text-destructive">{error}</span>
          ) : preview && preview !== input ? (
            <span className="text-muted-foreground">= {preview}</span>
          ) : null}
          <button
            type="button"
            onClick={copy}
            className="ml-auto flex items-center gap-1 rounded px-1 text-muted-foreground hover:bg-muted hover:text-foreground"
            title="Ergebnis kopieren"
          >
            <Copy className="size-3" aria-hidden /> {copied ? "kopiert" : "kopieren"}
          </button>
        </div>
      </div>

      {/* Tasten */}
      <div className="grid grid-cols-5 gap-1 p-2">
        {KEYS.map((k) => (
          <button
            key={k.label}
            type="button"
            onClick={() => press(k)}
            title={k.title}
            aria-label={k.label === "⌫" ? "Zeichen löschen" : k.title ?? k.label}
            className={cn(
              "flex h-8 items-center justify-center rounded-md border font-mono text-sm transition-colors active:scale-95",
              k.wide && "col-span-2",
              k.kind === "num" && "bg-background font-semibold hover:bg-muted",
              k.kind === "op" && "bg-muted/60 hover:bg-muted",
              k.kind === "fn" && "bg-muted/30 text-xs hover:bg-muted",
              k.kind === "eq" && "row-span-2 h-auto border-primary bg-primary text-primary-foreground hover:bg-primary/90",
              k.action === "clear" && "text-destructive",
            )}
          >
            {k.label === "⌫" ? <Delete className="size-4" aria-hidden /> : k.label}
          </button>
        ))}
      </div>
    </div>
  );
}
