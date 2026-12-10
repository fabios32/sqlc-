"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { Eye, EyeOff, Home, Minus, Plus, Trash2 } from "lucide-react";
import { collectVars, evaluate, formatNumber, type Node, parse, ParseError, toTex } from "@/lib/math/expr";
import { cn } from "@/lib/utils";
import { Tex } from "./math-text";

/**
 * Zeichenbrett im Stil von GeoGebra:
 * - Funktionen eintippen (f(x) = 2^x), ein-/ausblenden, löschen
 * - unbekannte Buchstaben (a, q, c, d …) werden automatisch zu Schiebereglern
 * - Ansicht verschieben (ziehen), zoomen (Knöpfe oder Strg + Mausrad)
 * - Spur: Funktionswert an der Mausposition
 * - optional: Punkte setzen (für Zeichenaufgaben)
 */

export const BOARD_COLORS = ["#2563eb", "#ea580c", "#16a34a", "#c026d3", "#dc2626", "#0891b2"];
const NAMES = "fghijkpuvw";

export interface BoardFn {
  expr: string;
  color?: number;
  /** Feste Funktion (nicht bearbeitbar/löschbar), z. B. Zielgraph. */
  locked?: boolean;
  dashed?: boolean;
  label?: string;
}

export interface ParamSpec {
  min: number;
  max: number;
  step: number;
  value: number;
}

export interface BoardView {
  x: [number, number];
  y: [number, number];
}

export interface PointsMode {
  /** x-Stellen, an denen Punkte gesetzt werden sollen. */
  xs: number[];
  /** Raster für x und y beim Setzen. */
  snap: [number, number];
  points: [number, number][];
  onChange: (points: [number, number][]) => void;
  /** Gesetzte Punkte zu einer Kurve verbinden. */
  connect?: boolean;
  disabled?: boolean;
}

interface Props {
  initialFns?: BoardFn[];
  initialView?: BoardView;
  /** Eingabezeile und Liste anzeigen (sonst nur die Grafik). */
  editable?: boolean;
  /** Vorgaben für Schieberegler (Bereich, Startwert). */
  params?: Record<string, Partial<ParamSpec>>;
  /** Nur diese Regler anzeigen und nur sie verändern lassen. */
  onParamsChange?: (values: Record<string, number>) => void;
  pointsMode?: PointsMode;
  height?: number;
  className?: string;
  ariaLabel?: string;
}

interface FnState {
  id: number;
  name: string;
  expr: string;
  color: number;
  visible: boolean;
  locked?: boolean;
  dashed?: boolean;
  label?: string;
}

function parseFn(expr: string): { node: Node | null; error: string | null } {
  try {
    return { node: parse(expr, { params: true }), error: null };
  } catch (e) {
    return { node: null, error: e instanceof ParseError ? e.message : "Eingabe nicht lesbar" };
  }
}

/** „Schöne“ Gitterabstände: 1, 2, 5 · 10^n. */
function niceStep(range: number, target = 10): number {
  const raw = range / target;
  const p = 10 ** Math.floor(Math.log10(raw));
  const m = raw / p;
  return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
}

const DEFAULT_PARAM: ParamSpec = { min: -5, max: 5, step: 0.1, value: 1 };

let nextId = 1;

export function GraphBoard({
  initialFns = [],
  initialView = { x: [-5, 5], y: [-2, 6] },
  editable = true,
  params: paramSpecs = {},
  onParamsChange,
  pointsMode,
  height = 340,
  className,
  ariaLabel = "Koordinatensystem",
}: Props) {
  const [fns, setFns] = useState<FnState[]>(() =>
    initialFns.map((f, i) => ({
      id: nextId++,
      name: NAMES[i] ?? `f${i}`,
      expr: f.expr,
      color: f.color ?? i % BOARD_COLORS.length,
      visible: true,
      locked: f.locked,
      dashed: f.dashed,
      label: f.label,
    })),
  );
  const [view, setView] = useState<BoardView>(initialView);
  const [paramValues, setParamValues] = useState<Record<string, number>>(() =>
    Object.fromEntries(Object.entries(paramSpecs).map(([k, v]) => [k, v.value ?? DEFAULT_PARAM.value])),
  );
  const [input, setInput] = useState("");
  const [inputError, setInputError] = useState<string | null>(null);
  const [hover, setHover] = useState<{ x: number; y: number } | null>(null);
  const [width, setWidth] = useState(600);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const drag = useRef<{ startX: number; startY: number; view: BoardView; moved: boolean; pointIndex: number | null } | null>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.max(240, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const parsed = useMemo(() => fns.map((f) => ({ ...f, ...parseFn(f.expr) })), [fns]);

  // Schieberegler für alle Buchstaben außer x/t, die in Funktionen vorkommen
  const paramNames = useMemo(() => {
    const names = new Set<string>(Object.keys(paramSpecs));
    for (const f of parsed) if (f.node) for (const v of collectVars(f.node)) if (v !== "x" && v !== "t") names.add(v);
    return [...names].sort();
  }, [parsed, paramSpecs]);

  const specOf = useCallback((name: string): ParamSpec => ({ ...DEFAULT_PARAM, ...paramSpecs[name], value: paramValues[name] ?? paramSpecs[name]?.value ?? DEFAULT_PARAM.value }), [paramSpecs, paramValues]);
  const values = useMemo(() => Object.fromEntries(paramNames.map((n) => [n, specOf(n).value])), [paramNames, specOf]);

  const setParam = (name: string, v: number) => {
    const next = { ...paramValues, [name]: v };
    setParamValues(next);
    onParamsChange?.(Object.fromEntries(paramNames.map((n) => [n, next[n] ?? specOf(n).value])));
  };
  const inputId = useId();

  // Koordinatenumrechnung
  const W = width;
  const H = height;
  const sx = W / (view.x[1] - view.x[0]);
  const sy = H / (view.y[1] - view.y[0]);
  const px = (x: number) => (x - view.x[0]) * sx;
  const py = (y: number) => H - (y - view.y[0]) * sy;
  const toWorld = (clientX: number, clientY: number) => {
    const r = svgRef.current!.getBoundingClientRect();
    return { x: view.x[0] + ((clientX - r.left) / r.width) * (view.x[1] - view.x[0]), y: view.y[1] - ((clientY - r.top) / r.height) * (view.y[1] - view.y[0]) };
  };

  const curves = useMemo(
    () =>
      parsed.map((f) => {
        if (!f.node || !f.visible) return "";
        let d = "";
        let pen = false;
        let lastY = 0;
        const n = Math.round(W);
        for (let i = 0; i <= n; i++) {
          const x = view.x[0] + ((view.x[1] - view.x[0]) * i) / n;
          let y: number;
          try {
            y = evaluate(f.node, { ...values, x, t: x });
          } catch {
            y = NaN;
          }
          const Y = py(y);
          if (!Number.isFinite(Y) || Math.abs(Y) > 20 * H) {
            pen = false;
            continue;
          }
          // Sprungstellen nicht verbinden
          if (pen && Math.abs(Y - lastY) > 4 * H) pen = false;
          d += `${pen ? "L" : "M"}${i.toFixed(1)},${Y.toFixed(1)}`;
          pen = true;
          lastY = Y;
        }
        return d;
      }),
    [parsed, values, view, W, H], // eslint-disable-line react-hooks/exhaustive-deps
  );

  const stepX = niceStep(view.x[1] - view.x[0], Math.max(4, W / 60));
  const stepY = niceStep(view.y[1] - view.y[0], Math.max(4, H / 45));
  const gx: number[] = [];
  for (let x = Math.ceil(view.x[0] / stepX) * stepX; x <= view.x[1]; x += stepX) gx.push(+x.toFixed(10));
  const gy: number[] = [];
  for (let y = Math.ceil(view.y[0] / stepY) * stepY; y <= view.y[1]; y += stepY) gy.push(+y.toFixed(10));
  const ax = Math.min(Math.max(py(0), 0), H);
  const ay = Math.min(Math.max(px(0), 0), W);

  const zoom = (factor: number, cx?: number, cy?: number) => {
    setView((v) => {
      const mx = cx ?? (v.x[0] + v.x[1]) / 2;
      const my = cy ?? (v.y[0] + v.y[1]) / 2;
      return {
        x: [mx + (v.x[0] - mx) * factor, mx + (v.x[1] - mx) * factor],
        y: [my + (v.y[0] - my) * factor, my + (v.y[1] - my) * factor],
      };
    });
  };

  // Strg + Mausrad zoomt (ohne Strg scrollt die Seite normal weiter)
  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const r = el.getBoundingClientRect();
      setView((v) => {
        const mx = v.x[0] + ((e.clientX - r.left) / r.width) * (v.x[1] - v.x[0]);
        const my = v.y[1] - ((e.clientY - r.top) / r.height) * (v.y[1] - v.y[0]);
        const f = e.deltaY > 0 ? 1.15 : 1 / 1.15;
        return { x: [mx + (v.x[0] - mx) * f, mx + (v.x[1] - mx) * f], y: [my + (v.y[0] - my) * f, my + (v.y[1] - my) * f] };
      });
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  const snapPoint = (wx: number, wy: number): [number, number] | null => {
    if (!pointsMode) return null;
    const [snx, sny] = pointsMode.snap;
    const x = Math.round(wx / snx) * snx;
    const target = pointsMode.xs.reduce((best, c) => (Math.abs(c - x) < Math.abs(best - x) ? c : best), pointsMode.xs[0]);
    if (Math.abs(target - wx) > Math.max(snx, (view.x[1] - view.x[0]) / 30)) return null;
    return [target, +(Math.round(wy / sny) * sny).toFixed(6)];
  };

  const setPoint = (p: [number, number]) => {
    if (!pointsMode) return;
    const rest = pointsMode.points.filter((q) => q[0] !== p[0]);
    pointsMode.onChange([...rest, p].sort((a, b) => a[0] - b[0]));
  };

  const onPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    (e.target as Element).setPointerCapture?.(e.pointerId);
    const w = toWorld(e.clientX, e.clientY);
    let pointIndex: number | null = null;
    if (pointsMode && !pointsMode.disabled) {
      pointIndex = pointsMode.points.findIndex((p) => Math.hypot(px(p[0]) - px(w.x), py(p[1]) - py(w.y)) < 12);
      if (pointIndex < 0) pointIndex = null;
    }
    drag.current = { startX: e.clientX, startY: e.clientY, view, moved: false, pointIndex };
  };

  const onPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const w = toWorld(e.clientX, e.clientY);
    setHover(w);
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (!d.moved && Math.hypot(dx, dy) < 4) return;
    d.moved = true;
    if (d.pointIndex !== null && pointsMode) {
      const p = snapPoint(pointsMode.points[d.pointIndex][0], w.y);
      if (p) setPoint(p);
      return;
    }
    const r = svgRef.current!.getBoundingClientRect();
    const wx = (dx / r.width) * (d.view.x[1] - d.view.x[0]);
    const wy = (dy / r.height) * (d.view.y[1] - d.view.y[0]);
    setView({ x: [d.view.x[0] - wx, d.view.x[1] - wx], y: [d.view.y[0] + wy, d.view.y[1] + wy] });
  };

  const onPointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    const d = drag.current;
    drag.current = null;
    if (!d || d.moved || !pointsMode || pointsMode.disabled) return;
    const w = toWorld(e.clientX, e.clientY);
    if (d.pointIndex !== null) {
      // Klick auf einen Punkt entfernt ihn
      pointsMode.onChange(pointsMode.points.filter((_, i) => i !== d.pointIndex));
      return;
    }
    const p = snapPoint(w.x, w.y);
    if (p) setPoint(p);
  };

  const addFn = () => {
    const raw = input.trim();
    if (!raw) return;
    const { error } = parseFn(raw);
    if (error) {
      setInputError(error);
      return;
    }
    const named = raw.match(/^([a-zA-Z][a-zA-Z0-9]*)\s*\(\s*[xt]\s*\)\s*=/);
    const used = new Set(fns.map((f) => f.name));
    const name = named?.[1] ?? [...NAMES].find((n) => !used.has(n)) ?? `f${fns.length}`;
    setFns((list) => [
      ...list,
      { id: nextId++, name, expr: raw.replace(/^[a-zA-Z][a-zA-Z0-9]*\s*\(\s*[xt]\s*\)\s*=\s*/, ""), color: (list.length) % BOARD_COLORS.length, visible: true },
    ]);
    setInput("");
    setInputError(null);
  };

  // Spur: Wert der ersten sichtbaren, bearbeitbaren Funktion an der Mausposition
  const traced = hover ? parsed.find((f) => f.node && f.visible && !f.dashed) : undefined;
  let traceY: number | null = null;
  if (hover && traced?.node) {
    try {
      const y = evaluate(traced.node, { ...values, x: hover.x, t: hover.x });
      traceY = Number.isFinite(y) ? y : null;
    } catch {
      traceY = null;
    }
  }

  const userPts = pointsMode ? [...pointsMode.points].sort((a, b) => a[0] - b[0]) : [];
  const userPath = pointsMode?.connect !== false && userPts.length > 1 ? smoothPath(userPts.map(([x, y]) => [px(x), py(y)])) : "";

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {editable && (
        <div className="flex flex-col gap-1.5">
          <ul className="flex flex-col gap-1" aria-label="Funktionen">
            {parsed.map((f) => (
              <li key={f.id} className="flex items-center gap-2 rounded border bg-background px-2 py-1">
                <button
                  type="button"
                  onClick={() => setFns((l) => l.map((g) => (g.id === f.id ? { ...g, visible: !g.visible } : g)))}
                  className="shrink-0 rounded p-0.5 hover:bg-muted"
                  aria-label={f.visible ? `${f.name} ausblenden` : `${f.name} einblenden`}
                  title={f.visible ? "Ausblenden" : "Einblenden"}
                >
                  {f.visible ? <Eye className="size-4" style={{ color: BOARD_COLORS[f.color] }} /> : <EyeOff className="size-4 text-muted-foreground" />}
                </button>
                <span className="shrink-0 font-mono text-sm" style={{ color: BOARD_COLORS[f.color] }}>
                  {f.label ?? `${f.name}(x) =`}
                </span>
                {f.locked ? (
                  <span className="min-w-0 flex-1 truncate">{f.node ? <Tex tex={toTex(f.node)} /> : f.expr}</span>
                ) : (
                  <input
                    value={f.expr}
                    onChange={(e) => {
                      const expr = e.target.value;
                      setFns((l) => l.map((g) => (g.id === f.id ? { ...g, expr } : g)));
                    }}
                    aria-label={`Funktionsterm ${f.name}`}
                    spellCheck={false}
                    className={cn("h-7 min-w-0 flex-1 rounded border border-transparent bg-transparent px-1 font-mono text-sm outline-none hover:border-border focus:border-ring", f.error && "text-destructive")}
                  />
                )}
                {f.error && <span className="hidden text-xs text-destructive sm:inline" title={f.error}>Fehler</span>}
                {!f.locked && (
                  <button type="button" onClick={() => setFns((l) => l.filter((g) => g.id !== f.id))} className="shrink-0 rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground" aria-label={`${f.name} löschen`} title="Löschen">
                    <Trash2 className="size-3.5" />
                  </button>
                )}
              </li>
            ))}
          </ul>
          <form
            className="flex items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              addFn();
            }}
          >
            <label htmlFor={inputId} className="shrink-0 font-mono text-xs text-muted-foreground">
              Eingabe:
            </label>
            <input
              id={inputId}
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                setInputError(null);
              }}
              placeholder="z. B. g(x) = 0,5*2^x  oder  a*e^(x-c)+d"
              spellCheck={false}
              autoComplete="off"
              className="h-8 min-w-0 flex-1 rounded-md border bg-background px-2 font-mono text-sm outline-none placeholder:font-sans placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40"
            />
            <button type="submit" className="h-8 shrink-0 rounded-md border bg-background px-2.5 text-sm hover:bg-muted">
              Zeichnen
            </button>
          </form>
          {inputError && <p className="text-xs text-destructive">{inputError}</p>}
        </div>
      )}

      {paramNames.length > 0 && (
        <div className="grid gap-x-4 gap-y-1 sm:grid-cols-2" aria-label="Schieberegler">
          {paramNames.map((n) => {
            const s = specOf(n);
            return (
              <label key={n} className="flex items-center gap-2 text-sm">
                <span className="w-5 shrink-0 font-mono font-semibold italic">{n}</span>
                <input
                  type="range"
                  min={s.min}
                  max={s.max}
                  step={s.step}
                  value={s.value}
                  onChange={(e) => setParam(n, Number(e.target.value))}
                  className="min-w-0 flex-1 accent-[var(--primary)]"
                  aria-label={`Schieberegler ${n}`}
                />
                <span className="w-12 shrink-0 text-right font-mono text-xs tabular-nums">{formatNumber(s.value, 2)}</span>
              </label>
            );
          })}
        </div>
      )}

      <div ref={wrapRef} className="relative w-full">
        <svg
          ref={svgRef}
          width={W}
          height={H}
          viewBox={`0 0 ${W} ${H}`}
          className={cn("block touch-none rounded-md border bg-white text-slate-700 select-none dark:bg-[#1e1f22] dark:text-slate-300", pointsMode && !pointsMode.disabled ? "cursor-crosshair" : "cursor-grab active:cursor-grabbing")}
          role="img"
          aria-label={ariaLabel}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerLeave={() => setHover(null)}
        >
          {gx.map((x) => (
            <line key={`gx${x}`} x1={px(x)} x2={px(x)} y1={0} y2={H} stroke="currentColor" strokeOpacity={x === 0 ? 0 : 0.12} />
          ))}
          {gy.map((y) => (
            <line key={`gy${y}`} x1={0} x2={W} y1={py(y)} y2={py(y)} stroke="currentColor" strokeOpacity={y === 0 ? 0 : 0.12} />
          ))}
          {pointsMode?.xs.map((x) => (
            <line key={`req${x}`} x1={px(x)} x2={px(x)} y1={0} y2={H} stroke="#2563eb" strokeOpacity={0.25} strokeDasharray="3 4" />
          ))}
          <line x1={0} x2={W} y1={ax} y2={ax} stroke="currentColor" strokeWidth={1.3} />
          <line x1={ay} x2={ay} y1={0} y2={H} stroke="currentColor" strokeWidth={1.3} />
          {gx.map((x) =>
            x === 0 || px(x) < 12 || px(x) > W - 12 ? null : (
              <text key={`lx${x}`} x={px(x)} y={Math.min(ax + 14, H - 3)} textAnchor="middle" fontSize={11} fill="currentColor">
                {formatNumber(x, 4)}
              </text>
            ),
          )}
          {gy.map((y) =>
            y === 0 || py(y) < 8 || py(y) > H - 8 ? null : (
              <text key={`ly${y}`} x={Math.max(ay - 4, 22)} y={py(y) + 4} textAnchor="end" fontSize={11} fill="currentColor">
                {formatNumber(y, 4)}
              </text>
            ),
          )}
          <text x={W - 10} y={Math.min(ax - 6, H - 4)} fontSize={12} fontStyle="italic" fill="currentColor">
            x
          </text>
          <text x={ay + 6} y={12} fontSize={12} fontStyle="italic" fill="currentColor">
            y
          </text>

          {curves.map((d, i) =>
            d ? (
              <path
                key={parsed[i].id}
                d={d}
                fill="none"
                stroke={BOARD_COLORS[parsed[i].color]}
                strokeWidth={parsed[i].dashed ? 2 : 2.4}
                strokeDasharray={parsed[i].dashed ? "7 5" : undefined}
                strokeOpacity={parsed[i].dashed ? 0.7 : 1}
              />
            ) : null,
          )}

          {userPath && <path d={userPath} fill="none" stroke="#dc2626" strokeWidth={2.2} strokeOpacity={0.85} />}
          {userPts.map(([x, y]) => (
            <g key={`p${x}`}>
              <circle cx={px(x)} cy={py(y)} r={6} fill="#dc2626" stroke="white" strokeWidth={1.5} />
              <text x={px(x) + 8} y={py(y) - 8} fontSize={11} fill="#dc2626" fontWeight={600}>
                ({formatNumber(x, 2)}|{formatNumber(y, 2)})
              </text>
            </g>
          ))}

          {hover && traced && traceY !== null && !pointsMode && (
            <g pointerEvents="none">
              <circle cx={px(hover.x)} cy={py(traceY)} r={4} fill={BOARD_COLORS[traced.color]} />
              <text x={px(hover.x) + 8} y={py(traceY) - 8} fontSize={11} fill={BOARD_COLORS[traced.color]} fontWeight={600}>
                {traced.name}({formatNumber(hover.x, 2)}) = {formatNumber(traceY, 2)}
              </text>
            </g>
          )}
        </svg>

        <div className="absolute top-2 right-2 flex flex-col gap-1">
          {(
            [
              [Plus, "Vergrößern", () => zoom(1 / 1.4)],
              [Minus, "Verkleinern", () => zoom(1.4)],
              [Home, "Standardansicht", () => setView(initialView)],
            ] as const
          ).map(([Icon, label, fn]) => (
            <button key={label} type="button" onClick={fn} className="flex size-7 items-center justify-center rounded border bg-background/90 shadow-sm hover:bg-muted" aria-label={label} title={label}>
              <Icon className="size-4" />
            </button>
          ))}
        </div>
      </div>
      <p className="-mt-1 font-mono text-[11px] text-muted-foreground" aria-live="off">
        {hover ? `x = ${formatNumber(hover.x, 2)}   y = ${formatNumber(hover.y, 2)}` : pointsMode ? "Klicken: Punkt setzen · Punkt anklicken: löschen · ziehen: verschieben" : "Ziehen: verschieben · Strg + Mausrad: zoomen"}
      </p>
    </div>
  );
}

/** Glatte Kurve durch Punkte (Catmull-Rom → Bézier), wirkt wie von Hand gezeichnet. */
function smoothPath(pts: number[][]): string {
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${p2[0]},${p2[1]}`;
  }
  return d;
}
