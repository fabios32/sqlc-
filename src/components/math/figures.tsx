"use client";

import type { ReactNode } from "react";
import { C1, grenzeB, MAGNETIC, MUST_TRIP, NO_TRIP, SCHWELLE_A, thermalT1, thermalT2 } from "@/lib/elt/physics";
import type { FigureSpec } from "@/lib/math/types";
import { cn } from "@/lib/utils";
import { Eva, Kompatibilitaet, PcAufbau } from "./figures-rst";

/** Fertige Abbildungen für die Elektrotechnik (SVG, hell und dunkel lesbar). */

const BLUE = "#2563eb";
const ORANGE = "#ea580c";
const GREEN = "#16a34a";
const RED = "#dc2626";
const AMBER = "#d97706";

function Frame({ children, caption, className, label }: { children: ReactNode; caption?: string; className?: string; label: string }) {
  return (
    <figure className={cn("my-1 flex flex-col items-center gap-1", className)}>
      <div className="w-full overflow-x-auto rounded-md border bg-background p-2">{children}</div>
      {caption && <figcaption className="text-center text-xs text-muted-foreground">{caption}</figcaption>}
      <span className="sr-only">{label}</span>
    </figure>
  );
}

const txt = "fill-current text-foreground";
const muted = "fill-current text-muted-foreground";

/* ---------------------------------------------------------------- Bierglas */

function Bierglas() {
  return (
    <svg viewBox="0 0 480 250" className="mx-auto w-full max-w-md" role="img" aria-label="Bierglas-Modell der Leistungsarten">
      {/* Glas */}
      <path d="M150 20 L170 230 L270 230 L290 20" fill="none" stroke="currentColor" className="text-muted-foreground" strokeWidth="3" />
      {/* Bier */}
      <path d="M156 80 L170 228 L270 228 L284 80 Z" fill="#f59e0b" opacity="0.75" />
      {/* Schaum */}
      <path d="M151 24 L156 80 L284 80 L289 24 Z" fill="#fef3c7" stroke="#d6d3d1" />
      <circle cx="180" cy="45" r="7" fill="#fff" opacity="0.8" />
      <circle cx="215" cy="38" r="9" fill="#fff" opacity="0.8" />
      <circle cx="255" cy="50" r="7" fill="#fff" opacity="0.8" />
      {/* Klammer S links */}
      <path d="M120 22 L110 22 L110 228 L120 228" fill="none" stroke={BLUE} strokeWidth="2.5" />
      <text x="104" y="118" textAnchor="end" className={txt} fontSize="14" fontWeight="600">
        S
      </text>
      <text x="104" y="135" textAnchor="end" className={muted} fontSize="11">
        Scheinleistung
      </text>
      <text x="104" y="149" textAnchor="end" className={muted} fontSize="11">
        ganzes Glas · VA
      </text>
      {/* Klammer Q rechts oben */}
      <path d="M305 24 L315 24 L315 80 L305 80" fill="none" stroke={ORANGE} strokeWidth="2.5" />
      <text x="322" y="48" className={txt} fontSize="14" fontWeight="600">
        Q
      </text>
      <text x="322" y="64" className={muted} fontSize="11">
        Blindleistung · Schaum
      </text>
      <text x="322" y="78" className={muted} fontSize="11">
        Einheit var
      </text>
      {/* Klammer P rechts unten */}
      <path d="M305 84 L315 84 L315 228 L305 228" fill="none" stroke={GREEN} strokeWidth="2.5" />
      <text x="322" y="150" className={txt} fontSize="14" fontWeight="600">
        P
      </text>
      <text x="322" y="166" className={muted} fontSize="11">
        Wirkleistung · Bier
      </text>
      <text x="322" y="180" className={muted} fontSize="11">
        Einheit W
      </text>
      <text x="220" y="246" textAnchor="middle" className={muted} fontSize="11">
        cos φ = P ÷ S: Anteil Bier am ganzen Glas
      </text>
    </svg>
  );
}

/* ---------------------------------------------------------------- Leistungsdreieck */

function Leistungsdreieck() {
  return (
    <svg viewBox="0 0 420 220" className="mx-auto w-full max-w-md" role="img" aria-label="Leistungsdreieck mit P, Q, S und Winkel φ">
      <path d="M40 180 L330 180" stroke={GREEN} strokeWidth="4" />
      <path d="M330 180 L330 40" stroke={ORANGE} strokeWidth="4" />
      <path d="M40 180 L330 40" stroke={BLUE} strokeWidth="4" />
      <path d="M318 180 L318 168 L330 168" fill="none" stroke="currentColor" className="text-muted-foreground" />
      <path d="M100 180 A60 60 0 0 0 94 154" fill="none" stroke="currentColor" className="text-foreground" strokeWidth="1.5" />
      <text x="110" y="171" className={txt} fontSize="15">
        φ
      </text>
      <text x="185" y="203" textAnchor="middle" className={txt} fontSize="14" fontWeight="600">
        P in W (Wirkleistung)
      </text>
      <text x="340" y="105" className={txt} fontSize="14" fontWeight="600">
        Q in var
      </text>
      <text x="340" y="122" className={muted} fontSize="11">
        (Blind-
      </text>
      <text x="340" y="136" className={muted} fontSize="11">
        leistung)
      </text>
      <text x="160" y="95" textAnchor="middle" className={txt} fontSize="14" fontWeight="600" transform="rotate(-25.8 160 95)">
        S in VA (Scheinleistung)
      </text>
      <text x="40" y="24" className={muted} fontSize="12">
        S² = P² + Q² · cos φ = P ÷ S · sin φ = Q ÷ S
      </text>
    </svg>
  );
}

/* ---------------------------------------------------------------- Log-Diagramme */

interface Axis {
  min: number;
  max: number;
  px0: number;
  px1: number;
}
const logPos = (a: Axis, v: number) => a.px0 + ((Math.log10(v) - Math.log10(a.min)) / (Math.log10(a.max) - Math.log10(a.min))) * (a.px1 - a.px0);

function fmt(v: number): string {
  if (v >= 1000) return `${v / 1000}k`.replace(".", ",");
  return String(v).replace(".", ",");
}

/* ---------------------------------------------------------------- LS-Kennlinie */

const CHAR_COLORS: Record<string, string> = { B: BLUE, C: ORANGE, D: GREEN };

function bandPath(char: "B" | "C" | "D", X: Axis, Y: Axis): { band: string; t1: string; t2: string } {
  const [m1, m2] = MAGNETIC[char];
  const tMin = 0.004;
  const tMax = 7200;
  const lower: [number, number][] = [];
  const upper: [number, number][] = [];
  // t1: thermische untere Kante bis m1, dann senkrecht nach unten
  for (let i = 0; i <= 60; i++) {
    const x = NO_TRIP * 1.0005 * (m1 / (NO_TRIP * 1.0005)) ** (i / 60);
    lower.push([x, Math.min(thermalT1(x), tMax)]);
  }
  lower.push([m1, tMin]);
  // t2: thermische obere Kante bis m2, dann senkrecht nach unten
  for (let i = 0; i <= 60; i++) {
    const x = MUST_TRIP * 1.0005 * (m2 / (MUST_TRIP * 1.0005)) ** (i / 60);
    upper.push([x, Math.min(thermalT2(x), tMax)]);
  }
  upper.push([m2, 0.01], [X.max, 0.01]);
  const p = ([x, t]: [number, number]) => `${logPos(X, x).toFixed(1)},${logPos(Y, t).toFixed(1)}`;
  const t1 = "M" + lower.map(p).join(" L");
  const t2 = "M" + upper.map(p).join(" L");
  const band = "M" + [...lower, [X.max, tMin] as [number, number], ...[...upper].reverse()].map(p).join(" L") + " Z";
  return { band, t1, t2 };
}

function LsKennlinie({ spec }: { spec: FigureSpec }) {
  const chars = spec.chars ?? ["B"];
  const X: Axis = { min: 1, max: 30, px0: 56, px1: 470 };
  // y wächst nach unten: große Zeiten oben
  const Y: Axis = { min: 10000, max: 0.001, px0: 16, px1: 286 };
  const xTicks = [1, 1.5, 2, 3, 4, 5, 7, 10, 15, 20, 30];
  const yTicks = [0.001, 0.01, 0.1, 1, 10, 60, 600, 3600];
  const yLabel = (t: number) => (t >= 3600 ? "1 h" : t >= 60 ? `${t / 60} min` : t < 1 ? `${fmt(t * 1000)} ms` : `${t} s`);
  return (
    <svg viewBox="0 0 490 330" className="mx-auto w-full max-w-xl" role="img" aria-label={`Auslösekennlinie ${chars.join(", ")}`}>
      {xTicks.map((v) => (
        <g key={`x${v}`}>
          <line x1={logPos(X, v)} x2={logPos(X, v)} y1={Y.px0} y2={Y.px1} stroke="currentColor" className="text-border" />
          <text x={logPos(X, v)} y={Y.px1 + 14} textAnchor="middle" className={muted} fontSize="10">
            {fmt(v)}
          </text>
        </g>
      ))}
      {yTicks.map((v) => (
        <g key={`y${v}`}>
          <line x1={X.px0} x2={X.px1} y1={logPos(Y, v)} y2={logPos(Y, v)} stroke="currentColor" className="text-border" />
          <text x={X.px0 - 4} y={logPos(Y, v) + 3} textAnchor="end" className={muted} fontSize="10">
            {yLabel(v)}
          </text>
        </g>
      ))}
      {chars.map((c) => {
        const { band, t1, t2 } = bandPath(c, X, Y);
        const col = CHAR_COLORS[c];
        return (
          <g key={c}>
            <path d={band} fill={col} opacity="0.16" />
            <path d={t1} fill="none" stroke={col} strokeWidth="2" />
            <path d={t2} fill="none" stroke={col} strokeWidth="2" />
            <text x={logPos(X, MAGNETIC[c][1]) + 4} y={Y.px1 - 30} className="fill-current" fontSize="12" fontWeight="700" style={{ color: col }}>
              {c}
            </text>
          </g>
        );
      })}
      {/* Bereiche beschriften (nur bei einer Kennlinie, sonst zu voll) */}
      {chars.length === 1 && (
        <>
          <text x={logPos(X, 1.9)} y={logPos(Y, 2)} textAnchor="middle" className={muted} fontSize="10.5">
            thermisch (Bimetall)
          </text>
          <text x={logPos(X, 1.9)} y={logPos(Y, 0.8)} textAnchor="middle" className={muted} fontSize="10.5">
            Sekunden bis Stunden
          </text>
          <text x={logPos(X, MAGNETIC[chars[0]][1] * 1.6)} y={logPos(Y, 0.06)} textAnchor="middle" className={muted} fontSize="10.5">
            magnetisch (Spule)
          </text>
          <text x={logPos(X, MAGNETIC[chars[0]][1] * 1.6)} y={logPos(Y, 0.025)} textAnchor="middle" className={muted} fontSize="10.5">
            in Millisekunden
          </text>
        </>
      )}
      {(spec.marks ?? []).map((m, i) => (
        <g key={i}>
          <line x1={logPos(X, m.x)} x2={logPos(X, m.x)} y1={Y.px0} y2={Y.px1} stroke={RED} strokeWidth="2" strokeDasharray="5 3" />
          {m.label && (
            <text x={logPos(X, m.x) + 4} y={Y.px0 + 12 + i * 13} className="fill-current" style={{ color: RED }} fontSize="11" fontWeight="600">
              {m.label}
            </text>
          )}
        </g>
      ))}
      <rect x={X.px0} y={Y.px0} width={X.px1 - X.px0} height={Y.px1 - Y.px0} fill="none" stroke="currentColor" className="text-muted-foreground" />
      <text x={(X.px0 + X.px1) / 2} y={326} textAnchor="middle" className={txt} fontSize="11">
        Vielfaches des Bemessungsstroms I ÷ In
      </text>
      <text x={12} y={(Y.px0 + Y.px1) / 2} textAnchor="middle" className={txt} fontSize="11" transform={`rotate(-90 12 ${(Y.px0 + Y.px1) / 2})`}>
        Auslösezeit t
      </text>
    </svg>
  );
}

/* ---------------------------------------------------------------- Körperstrom-Zonen */

function Koerperstrom({ spec }: { spec: FigureSpec }) {
  const X: Axis = { min: 0.1, max: 5000, px0: 50, px1: 470 };
  const Y: Axis = { min: 10000, max: 10, px0: 14, px1: 270 };
  const xTicks = [0.1, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000];
  const yTicks = [10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000];
  const ys = Array.from({ length: 61 }, (_, i) => 10 ** (1 + (3 * i) / 60));
  const p = (mA: number, ms: number) => `${logPos(X, mA).toFixed(1)},${logPos(Y, ms).toFixed(1)}`;
  const xa = logPos(X, SCHWELLE_A);
  const lineB = ys.map((ms) => [grenzeB(ms), ms] as const);
  const lineC = C1.map(([ms, mA]) => [mA, ms] as const);
  const zone2 = `M${xa},${Y.px0} L${xa},${Y.px1} L${lineB.map(([a, t]) => p(a, t)).join(" L")} Z`;
  const zone3 = `M${lineB.map(([a, t]) => p(a, t)).join(" L")} L${[...lineC].reverse().map(([a, t]) => p(a, t)).join(" L")} Z`;
  const zone4 = `M${lineC.map(([a, t]) => p(a, t)).join(" L")} L${X.px1},${Y.px0} L${X.px1},${Y.px1} Z`;
  return (
    <svg viewBox="0 0 490 310" className="mx-auto w-full max-w-xl" role="img" aria-label="Wirkungsbereiche von Wechselstrom auf den Körper">
      <rect x={X.px0} y={Y.px0} width={xa - X.px0} height={Y.px1 - Y.px0} fill={GREEN} opacity="0.35" />
      <rect x={xa} y={Y.px0} width={X.px1 - xa} height={Y.px1 - Y.px0} fill="#facc15" opacity="0.35" />
      <path d={zone3} fill="#fb923c" opacity="0.55" />
      <path d={zone2} fill="#facc15" opacity="0.15" />
      <path d={zone4} fill={RED} opacity="0.6" />
      {xTicks.map((v) => (
        <g key={`x${v}`}>
          <line x1={logPos(X, v)} x2={logPos(X, v)} y1={Y.px0} y2={Y.px1} stroke="currentColor" className="text-foreground" opacity="0.15" />
          <text x={logPos(X, v)} y={Y.px1 + 13} textAnchor="middle" className={muted} fontSize="9.5">
            {fmt(v)}
          </text>
        </g>
      ))}
      {yTicks.map((v) => (
        <g key={`y${v}`}>
          <line x1={X.px0} x2={X.px1} y1={logPos(Y, v)} y2={logPos(Y, v)} stroke="currentColor" className="text-foreground" opacity="0.15" />
          <text x={X.px0 - 4} y={logPos(Y, v) + 3} textAnchor="end" className={muted} fontSize="9.5">
            {fmt(v)}
          </text>
        </g>
      ))}
      {[
        [0.22, 1, "1"],
        [3, 1, "2"],
        [40, 30, "3"],
        [1500, 400, "4"],
      ].map(([mA, ms, z]) => (
        <text key={z as string} x={logPos(X, mA as number)} y={logPos(Y, (ms as number) * 50)} textAnchor="middle" className={txt} fontSize="15" fontWeight="700">
          {z}
        </text>
      ))}
      {(spec.marks ?? []).map((m, i) =>
        m.y !== undefined ? (
          <g key={i}>
            <circle cx={logPos(X, m.x)} cy={logPos(Y, m.y)} r="5" fill="#fff" stroke="#111" strokeWidth="2" />
            {m.label && (
              <text x={logPos(X, m.x) + 8} y={logPos(Y, m.y) - 6} className="fill-current text-foreground" fontSize="11" fontWeight="700" paintOrder="stroke" stroke="var(--background)" strokeWidth="3">
                {m.label}
              </text>
            )}
          </g>
        ) : null,
      )}
      <rect x={X.px0} y={Y.px0} width={X.px1 - X.px0} height={Y.px1 - Y.px0} fill="none" stroke="currentColor" className="text-muted-foreground" />
      <text x={(X.px0 + X.px1) / 2} y={303} textAnchor="middle" className={txt} fontSize="11">
        Körperstrom in mA (50 Hz)
      </text>
      <text x={11} y={(Y.px0 + Y.px1) / 2} textAnchor="middle" className={txt} fontSize="11" transform={`rotate(-90 11 ${(Y.px0 + Y.px1) / 2})`}>
        Einwirkdauer in ms
      </text>
    </svg>
  );
}

/* ---------------------------------------------------------------- Anlage (Übersichtsschaltplan, vereinfacht) */

function Box({ x, y, w, h, title, sub, color }: { x: number; y: number; w: number; h: number; title: string; sub?: string; color?: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="5" fill={color ?? "currentColor"} className={color ? undefined : "text-muted"} opacity={color ? 0.15 : 1} />
      <rect x={x} y={y} width={w} height={h} rx="5" fill="none" stroke={color ?? "currentColor"} className={color ? undefined : "text-muted-foreground"} strokeWidth="1.5" />
      <text x={x + w / 2} y={y + (sub ? h / 2 - 2 : h / 2 + 4)} textAnchor="middle" className={txt} fontSize="11.5" fontWeight="600">
        {title}
      </text>
      {sub && (
        <text x={x + w / 2} y={y + h / 2 + 12} textAnchor="middle" className={muted} fontSize="9.5">
          {sub}
        </text>
      )}
    </g>
  );
}

function Anlage() {
  const kreise = [
    ["K1", "L1"],
    ["K2", "L2"],
    ["K3", "L3"],
    ["K4", "L1"],
    ["K5", "L2"],
    ["K6", "L3"],
  ];
  const line = "currentColor";
  return (
    <svg viewBox="0 0 520 300" className="mx-auto w-full max-w-2xl" role="img" aria-label="Vereinfachter Plan der Stromversorgung im NEXUS-Loft">
      <g className="text-muted-foreground">
        <path d="M70 58 L70 92 M70 132 L70 160 M70 160 L180 160 M70 160 L70 160" stroke={line} strokeWidth="2" fill="none" />
        <path d="M70 160 L70 190 M70 190 L180 190" stroke={line} strokeWidth="2" fill="none" />
        <path d="M250 160 L470 160 M250 190 L470 190" stroke={line} strokeWidth="1.5" fill="none" />
        {kreise.map((_, i) => (
          <path key={i} d={`M${282 + i * 36} 160 L${282 + i * 36} 212`} stroke={line} strokeWidth="1.5" />
        ))}
        <path d="M480 190 L480 212" stroke={line} strokeWidth="1.5" />
      </g>
      <Box x={10} y={14} w={120} h={44} title="Hausanschluss (HAK)" sub="3 × NH-Sicherung 35 A" color={AMBER} />
      <Box x={10} y={92} w={120} h={40} title="Zähler" sub="kWh" />
      <Box x={180} y={146} w={70} h={28} title="RCD 1" color={GREEN} />
      <Box x={180} y={176} w={70} h={28} title="RCD 2" color={GREEN} />
      <text x={215} y={140} textAnchor="middle" className={muted} fontSize="9.5">
        30 mA · Typ A
      </text>
      <text x={215} y={218} textAnchor="middle" className={muted} fontSize="9.5">
        30 mA · Typ B
      </text>
      {kreise.map(([k, l], i) => (
        <g key={k}>
          <Box x={266 + i * 36} y={212} w={32} h={40} title="B16" sub={l} color={BLUE} />
          <text x={282 + i * 36} y={268} textAnchor="middle" className={txt} fontSize="10.5" fontWeight="600">
            {k}
          </text>
        </g>
      ))}
      <Box x={464} y={212} w={32} h={40} title="B16" sub="L3" color={BLUE} />
      <text x={480} y={268} textAnchor="middle" className={txt} fontSize="10.5" fontWeight="600">
        K7
      </text>
      <text x={372} y={288} textAnchor="middle" className={muted} fontSize="10">
        Spielerplätze (Steckdosen)
      </text>
      <text x={480} y={288} textAnchor="middle" className={muted} fontSize="10">
        Technik
      </text>
      <text x={150} y={36} className={muted} fontSize="10">
        Zuleitung NYM-J 5 × 16 mm² (L1, L2, L3, N, PE)
      </text>
      <text x={150} y={50} className={muted} fontSize="10">
        Steckdosenkreise NYM-J 3 × 2,5 mm²
      </text>
    </svg>
  );
}

/* ---------------------------------------------------------------- Summenstromwandler */

function Summenstromwandler({ fault }: { fault?: boolean }) {
  return (
    <svg viewBox="0 0 460 250" className="mx-auto w-full max-w-lg" role="img" aria-label={fault ? "RCD im Fehlerfall" : "RCD ohne Fehler"}>
      <ellipse cx="150" cy="110" rx="48" ry="70" fill="none" stroke={AMBER} strokeWidth="10" opacity="0.8" />
      <path d="M20 90 L400 90" stroke={RED} strokeWidth="3" />
      <path d="M20 130 L400 130" stroke={BLUE} strokeWidth="3" />
      <text x="22" y="82" className={txt} fontSize="12" fontWeight="600">
        L: I hin
      </text>
      <text x="22" y="150" className={txt} fontSize="12" fontWeight="600">
        N: I zurück
      </text>
      <path d="M300 84 l12 6 l-12 6" fill="none" stroke={RED} strokeWidth="2.5" />
      <path d="M312 124 l-12 6 l12 6" fill="none" stroke={BLUE} strokeWidth="2.5" />
      <rect x="400" y="80" width="40" height="60" rx="4" fill="none" stroke="currentColor" className="text-muted-foreground" strokeWidth="2" />
      <text x="420" y="114" textAnchor="middle" className={muted} fontSize="10">
        Gerät
      </text>
      {fault && (
        <>
          <path d="M420 140 L420 200 L230 200" stroke={GREEN} strokeWidth="3" strokeDasharray="7 4" fill="none" />
          <text x="440" y="218" textAnchor="end" className="fill-current" style={{ color: GREEN }} fontSize="11.5" fontWeight="600">
            Fehlerstrom ΔI über PE / Körper – am Wandler vorbei
          </text>
        </>
      )}
      <text x="150" y="20" textAnchor="middle" className={txt} fontSize="11.5" fontWeight="600">
        Summenstromwandler
      </text>
      <text x="230" y="242" textAnchor="middle" className={muted} fontSize="11">
        {fault ? "I hin ≠ I zurück → Magnetfeld bleibt → RCD löst aus" : "I hin = I zurück → Felder heben sich auf → nichts passiert"}
      </text>
    </svg>
  );
}

/* ---------------------------------------------------------------- Körpermodell */

function Resistor({ x, y, label, v }: { x: number; y: number; label: string; v: string }) {
  return (
    <g>
      <rect x={x - 7} y={y - 18} width="14" height="36" rx="2" fill="var(--background)" stroke="currentColor" className="text-foreground" strokeWidth="1.5" />
      <text x={x + 12} y={y - 2} className={muted} fontSize="10">
        {label}
      </text>
      <text x={x + 12} y={y + 11} className={txt} fontSize="10.5" fontWeight="600">
        {v}
      </text>
    </g>
  );
}

function Koerper() {
  return (
    <svg viewBox="0 0 320 270" className="mx-auto w-full max-w-xs" role="img" aria-label="Widerstände im Körper: Arm je 500 Ω, Rumpf 100 Ω, Bein je 500 Ω">
      <circle cx="160" cy="26" r="16" fill="currentColor" className="text-muted" />
      <path d="M90 60 L230 60 M160 60 L160 150 M130 150 L190 150 M90 60 L70 140 M230 60 L250 140 M130 150 L120 245 M190 150 L200 245" stroke="currentColor" className="text-muted-foreground" strokeWidth="2.5" fill="none" />
      <Resistor x={80} y={100} label="Arm" v="500 Ω" />
      <Resistor x={240} y={100} label="Arm" v="500 Ω" />
      <Resistor x={160} y={105} label="Rumpf" v="100 Ω" />
      <Resistor x={125} y={200} label="Bein" v="500 Ω" />
      <Resistor x={195} y={200} label="Bein" v="500 Ω" />
      <text x="62" y="156" textAnchor="middle" className={muted} fontSize="10">
        rechte Hand
      </text>
      <text x="258" y="156" textAnchor="middle" className={muted} fontSize="10">
        linke Hand
      </text>
      <text x="112" y="262" textAnchor="middle" className={muted} fontSize="10">
        rechter Fuß
      </text>
      <text x="210" y="262" textAnchor="middle" className={muted} fontSize="10">
        linker Fuß
      </text>
    </svg>
  );
}

const LABELS: Record<FigureSpec["name"], string> = {
  bierglas: "Bierglas-Modell",
  leistungsdreieck: "Leistungsdreieck",
  "ls-kennlinie": "Auslösekennlinie eines Leitungsschutzschalters",
  koerperstrom: "Körperstrom-Zeit-Diagramm mit vier Zonen",
  anlage: "Übersichtsplan der Anlage",
  summenstromwandler: "Summenstromwandler im RCD",
  koerper: "Widerstands-Männchen",
  eva: "EVA-Prinzip",
  "pc-aufbau": "Aufbau eines PCs im Gehäuse",
  kompatibilitaet: "Kompatibilität der PC-Komponenten",
};

export function Figure({ spec, className }: { spec: FigureSpec; className?: string }) {
  const body = (() => {
    switch (spec.name) {
      case "bierglas":
        return <Bierglas />;
      case "leistungsdreieck":
        return <Leistungsdreieck />;
      case "ls-kennlinie":
        return <LsKennlinie spec={spec} />;
      case "koerperstrom":
        return <Koerperstrom spec={spec} />;
      case "anlage":
        return <Anlage />;
      case "summenstromwandler":
        return <Summenstromwandler fault={spec.fault} />;
      case "koerper":
        return <Koerper />;
      case "eva":
        return <Eva />;
      case "pc-aufbau":
        return <PcAufbau />;
      case "kompatibilitaet":
        return <Kompatibilitaet />;
    }
  })();
  return (
    <Frame caption={spec.caption} className={className} label={LABELS[spec.name]}>
      {body}
    </Frame>
  );
}
