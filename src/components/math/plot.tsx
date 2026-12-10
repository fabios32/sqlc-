"use client";

import { useId, useMemo } from "react";
import { evaluate, formatNumber, parse } from "@/lib/math/expr";
import type { PlotSpec } from "@/lib/math/types";

/** Farben für Graphen (gut unterscheidbar, auch hell/dunkel). */
const COLORS = ["#2563eb", "#ea580c", "#16a34a", "#dc2626"];

const W = 480;
const PAD = 28;

/** Koordinatensystem mit Gitter, Graphen, Punkten und Asymptoten als SVG. */
export function Plot({ spec, className }: { spec: PlotSpec; className?: string }) {
  const [x0, x1] = spec.x;
  const [y0, y1] = spec.y;
  const [sx, sy] = spec.step ?? [1, 1];
  const inner = W - 2 * PAD;
  const unit = inner / (x1 - x0);
  // Seitenverhältnis: gleiche Einheit in x und y, aber höchstens 1,4 × Breite
  // Möglichst gleiche Einheiten in x und y, aber Höhe zwischen 200 und 330 px halten
  const plotH = Math.min(Math.max((y1 - y0) * unit, 200), 330);
  const yUnit = plotH / (y1 - y0);
  const height = Math.round(plotH) + 2 * PAD;
  const px = (x: number) => PAD + (x - x0) * unit;
  const py = (y: number) => PAD + (y1 - y) * yUnit;

  const paths = useMemo(
    () =>
      spec.fns.map((f) => {
        const node = parse(f.expr);
        const n = 400;
        let d = "";
        let pen = false;
        for (let i = 0; i <= n; i++) {
          const x = x0 + ((x1 - x0) * i) / n;
          let y: number;
          try {
            y = evaluate(node, { x, t: x });
          } catch {
            y = NaN;
          }
          // Außerhalb des sichtbaren Bereichs abschneiden (etwas Rand für saubere Kanten)
          const visible = Number.isFinite(y) && y >= y0 - (y1 - y0) && y <= y1 + (y1 - y0);
          if (!visible) {
            pen = false;
            continue;
          }
          d += `${pen ? "L" : "M"}${px(x).toFixed(1)},${py(y).toFixed(1)}`;
          pen = true;
        }
        return d;
      }),
    [spec.fns, x0, x1, y0, y1, unit, yUnit], // eslint-disable-line react-hooks/exhaustive-deps
  );

  const gridX: number[] = [];
  for (let x = Math.ceil(x0 / sx) * sx; x <= x1 + 1e-9; x += sx) gridX.push(Math.round(x * 1e6) / 1e6);
  const gridY: number[] = [];
  for (let y = Math.ceil(y0 / sy) * sy; y <= y1 + 1e-9; y += sy) gridY.push(Math.round(y * 1e6) / 1e6);
  const labelEvery = (n: number) => Math.max(1, Math.ceil(n / 12));
  const lx = labelEvery(gridX.length);
  const ly = labelEvery(gridY.length);
  const axisX = Math.min(Math.max(0, y0), y1);
  const axisY = Math.min(Math.max(0, x0), x1);
  const clipId = `clip${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const [ax, ay] = spec.axes ?? ["x", "y"];

  return (
    <figure className={className}>
      <svg
        viewBox={`0 0 ${W} ${height}`}
        className="h-auto w-full max-w-[520px] rounded border bg-white text-[11px] text-slate-600 dark:bg-[#1e1f22] dark:text-slate-300"
        role="img"
        aria-label={spec.caption ?? `Koordinatensystem mit ${spec.fns.map((f) => f.label ?? f.expr).join(", ")}`}
      >
        <defs>
          <clipPath id={clipId}>
            <rect x={PAD} y={PAD} width={inner} height={height - 2 * PAD} />
          </clipPath>
        </defs>
        {gridX.map((x) => (
          <line key={`gx${x}`} x1={px(x)} x2={px(x)} y1={PAD} y2={height - PAD} stroke="currentColor" strokeOpacity={0.14} strokeWidth={0.8} />
        ))}
        {gridY.map((y) => (
          <line key={`gy${y}`} x1={PAD} x2={W - PAD} y1={py(y)} y2={py(y)} stroke="currentColor" strokeOpacity={0.14} strokeWidth={0.8} />
        ))}
        {/* Achsen */}
        <line x1={PAD} x2={W - PAD + 8} y1={py(axisX)} y2={py(axisX)} stroke="currentColor" strokeWidth={1.2} />
        <line x1={px(axisY)} x2={px(axisY)} y1={height - PAD} y2={PAD - 8} stroke="currentColor" strokeWidth={1.2} />
        <path d={`M${W - PAD + 8},${py(axisX)} l-6,-3 v6 z`} fill="currentColor" />
        <path d={`M${px(axisY)},${PAD - 8} l-3,6 h6 z`} fill="currentColor" />
        <text x={W - PAD + 4} y={py(axisX) + 14} fill="currentColor" fontStyle="italic">
          {ax}
        </text>
        <text x={px(axisY) + 6} y={PAD - 2} fill="currentColor" fontStyle="italic">
          {ay}
        </text>
        {gridX.map((x, i) =>
          x !== 0 && i % lx === 0 ? (
            <text key={`lx${x}`} x={px(x)} y={py(axisX) + 13} textAnchor="middle" fill="currentColor">
              {formatNumber(x, 2)}
            </text>
          ) : null,
        )}
        {gridY.map((y, i) =>
          y !== 0 && i % ly === 0 ? (
            <text key={`ly${y}`} x={px(axisY) - 4} y={py(y) + 4} textAnchor="end" fill="currentColor">
              {formatNumber(y, 2)}
            </text>
          ) : null,
        )}
        <text x={px(axisY) - 4} y={py(axisX) + 13} textAnchor="end" fill="currentColor">
          0
        </text>

        <g clipPath={`url(#${clipId})`}>
          {spec.asymptotes?.map((y) => (
            <line key={`as${y}`} x1={PAD} x2={W - PAD} y1={py(y)} y2={py(y)} stroke="#64748b" strokeWidth={1.2} strokeDasharray="5 4" />
          ))}
          {paths.map((d, i) => (
            <path
              key={i}
              d={d}
              fill="none"
              stroke={COLORS[spec.fns[i].color ?? i % COLORS.length]}
              strokeWidth={2.2}
              strokeDasharray={spec.fns[i].dashed ? "6 4" : undefined}
              strokeLinejoin="round"
            />
          ))}
          {spec.points?.map((p, i) => (
            <g key={`p${i}`}>
              <circle cx={px(p.x)} cy={py(p.y)} r={3.5} fill={COLORS[p.color ?? 3]} />
              {p.label && (
                <text x={px(p.x) + 6} y={py(p.y) - 6} fill={COLORS[p.color ?? 3]} fontWeight={600}>
                  {p.label}
                </text>
              )}
            </g>
          ))}
        </g>
      </svg>
      {(spec.fns.some((f) => f.label) || spec.caption) && (
        <figcaption className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          {spec.fns.map(
            (f, i) =>
              f.label && (
                <span key={i} className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-0.5 w-4" style={{ background: COLORS[f.color ?? i % COLORS.length] }} aria-hidden />
                  {f.label}
                </span>
              ),
          )}
          {spec.caption && <span>{spec.caption}</span>}
        </figcaption>
      )}
    </figure>
  );
}
