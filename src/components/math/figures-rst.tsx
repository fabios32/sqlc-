/** Abbildungen für RST (Rechner- und Systemtechnik), SVG, hell und dunkel lesbar. */

const BLUE = "#2563eb";
const ORANGE = "#ea580c";
const GREEN = "#16a34a";
const VIOLET = "#7c3aed";
const RED = "#dc2626";
const AMBER = "#d97706";

const txt = "fill-current text-foreground";
const muted = "fill-current text-muted-foreground";

function Node({ x, y, w, h, title, lines, color }: { x: number; y: number; w: number; h: number; title: string; lines?: string[]; color: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="6" className="fill-background" />
      <rect x={x} y={y} width={w} height={h} rx="6" fill={color} opacity="0.14" />
      <rect x={x} y={y} width={w} height={h} rx="6" fill="none" stroke={color} strokeWidth="1.6" />
      <text x={x + w / 2} y={y + 17} textAnchor="middle" className={txt} fontSize="12" fontWeight="600">
        {title}
      </text>
      {lines?.map((l, i) => (
        <text key={l} x={x + w / 2} y={y + 33 + i * 13} textAnchor="middle" className={muted} fontSize="10">
          {l}
        </text>
      ))}
    </g>
  );
}

function Arrow({ d, label, lx, ly }: { d: string; label?: string; lx?: number; ly?: number }) {
  return (
    <g className="text-muted-foreground">
      <path d={d} stroke="currentColor" strokeWidth="1.8" fill="none" markerEnd="url(#rst-arrow)" />
      {label && (
        <text x={lx} y={ly} textAnchor="middle" className={muted} fontSize="10">
          {label}
        </text>
      )}
    </g>
  );
}

function ArrowDef() {
  return (
    <defs>
      <marker id="rst-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0 0 L10 5 L0 10 z" fill="currentColor" className="text-muted-foreground" />
      </marker>
    </defs>
  );
}

/* ---------------------------------------------------------------- EVA-Prinzip */

export function Eva() {
  return (
    <svg viewBox="0 0 560 250" className="mx-auto w-full max-w-2xl" role="img" aria-label="EVA-Prinzip mit Beispielen">
      <ArrowDef />
      <Node x={10} y={20} w={150} h={96} title="Eingabe" lines={["Tastatur, Maus", "Mikrofon, Webcam", "Touchscreen", "Körper: Augen, Ohren"]} color={BLUE} />
      <Node x={205} y={20} w={150} h={96} title="Verarbeitung" lines={["CPU, Grafikkarte", "Mainboard, RAM", "", "Körper: Gehirn, Nerven"]} color={ORANGE} />
      <Node x={400} y={20} w={150} h={96} title="Ausgabe" lines={["Monitor", "Lautsprecher", "Kopfhörer, Drucker", "Körper: Mund, Muskeln"]} color={GREEN} />
      <Node x={205} y={160} w={150} h={70} title="Speicher" lines={["SSD, Festplatte (HDD)", "Körper: Gedächtnis"]} color={VIOLET} />
      <Arrow d="M162 68 L201 68" />
      <Arrow d="M357 68 L396 68" />
      <path d="M268 119 L268 156" stroke="currentColor" className="text-muted-foreground" strokeWidth="1.8" fill="none" markerStart="url(#rst-arrow)" markerEnd="url(#rst-arrow)" />
      <text x={278} y={142} className={muted} fontSize="10">
        speichern / laden
      </text>
    </svg>
  );
}

/* ---------------------------------------------------------------- Aufbau im Gehäuse */

function Part({ x, y, w, h, label, color, small }: { x: number; y: number; w: number; h: number; label: string; color: string; small?: boolean }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="3" fill={color} opacity="0.2" />
      <rect x={x} y={y} width={w} height={h} rx="3" fill="none" stroke={color} strokeWidth="1.5" />
      <text x={x + w / 2} y={y + h / 2 + 4} textAnchor="middle" className={txt} fontSize={small ? 9.5 : 11} fontWeight="600">
        {label}
      </text>
    </g>
  );
}

function Fan({ cx, cy, label, lx, anchor }: { cx: number; cy: number; label: string; lx: number; anchor: "start" | "end" }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r="17" fill="none" stroke={BLUE} strokeWidth="1.5" />
      <circle cx={cx} cy={cy} r="4" fill={BLUE} />
      <path d={`M${cx} ${cy - 13} Q${cx + 9} ${cy - 4} ${cx} ${cy} M${cx + 13} ${cy} Q${cx + 4} ${cy + 9} ${cx} ${cy} M${cx} ${cy + 13} Q${cx - 9} ${cy + 4} ${cx} ${cy} M${cx - 13} ${cy} Q${cx - 4} ${cy - 9} ${cx} ${cy}`} stroke={BLUE} strokeWidth="1.2" fill="none" />
      {label.split("|").map((l, i) => (
        <text key={l} x={lx} y={cy - 2 + i * 13} textAnchor={anchor} className={muted} fontSize="10">
          {l}
        </text>
      ))}
    </g>
  );
}

export function PcAufbau() {
  return (
    <svg viewBox="0 0 560 330" className="mx-auto w-full max-w-2xl" role="img" aria-label="Aufbau eines PCs im Gehäuse">
      {/* Gehäuse */}
      <rect x={110} y={10} width={340} height={300} rx="8" fill="none" stroke="currentColor" className="text-muted-foreground" strokeWidth="2.5" />
      <text x={280} y={326} textAnchor="middle" className={muted} fontSize="10.5">
        Gehäuse (Seitenansicht) – vorne links, hinten rechts
      </text>
      {/* Mainboard */}
      <rect x={200} y={28} width={215} height={190} rx="4" fill={GREEN} opacity="0.12" />
      <rect x={200} y={28} width={215} height={190} rx="4" fill="none" stroke={GREEN} strokeWidth="1.5" />
      <text x={208} y={44} className={txt} fontSize="11" fontWeight="600">
        Mainboard
      </text>
      {/* CPU + Kühler */}
      <Part x={300} y={45} w={62} h={62} label="" color={ORANGE} />
      <Part x={315} y={60} w={32} h={32} label="CPU" color={RED} small />
      <text x={331} y={41} textAnchor="middle" className={muted} fontSize="9.5">
        CPU-Kühler
      </text>
      {/* RAM */}
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={374 + i * 8} y={42} width={5} height={70} rx="1" fill={VIOLET} opacity="0.7" />
      ))}
      <text x={390} y={124} textAnchor="middle" className={txt} fontSize="10" fontWeight="600">
        RAM
      </text>
      {/* SSD */}
      <Part x={226} y={122} w={60} h={14} label="SSD (M.2)" color={AMBER} small />
      {/* Grafikkarte */}
      <Part x={160} y={150} w={235} h={30} label="Grafikkarte (GPU)" color={BLUE} />
      {/* Netzteil */}
      <Part x={300} y={245} w={130} h={50} label="Netzteil (PSU)" color={AMBER} />
      {/* HDD */}
      <Part x={130} y={245} w={70} h={30} label="HDD" color={VIOLET} small />
      {/* Lüfter */}
      <Fan cx={128} cy={70} label="Lüfter vorne|kalt rein" lx={100} anchor="end" />
      <Fan cx={432} cy={70} label="Lüfter hinten|warm raus" lx={460} anchor="start" />
      {/* Maße */}
      <path d="M160 192 L395 192" stroke={BLUE} strokeWidth="1" strokeDasharray="3 3" />
      <text x={277} y={204} textAnchor="middle" fill={BLUE} fontSize="9.5">
        Länge der Grafikkarte ≤ Platz im Gehäuse
      </text>
    </svg>
  );
}

/* ---------------------------------------------------------------- Kompatibilität */

function Link({ d, label, lx, ly, anchor = "middle" }: { d: string; label: string; lx: number; ly: number; anchor?: "start" | "middle" | "end" }) {
  return (
    <g>
      <path d={d} stroke={RED} strokeWidth="1.6" strokeDasharray="5 3" fill="none" />
      {label.split("|").map((l, i) => (
        <text key={l} x={lx} y={ly + i * 12} textAnchor={anchor} fill={RED} fontSize="10" fontWeight="600" stroke="var(--background)" strokeWidth="3" paintOrder="stroke">
          {l}
        </text>
      ))}
    </g>
  );
}

export function Kompatibilitaet() {
  const W = 130;
  const H = 40;
  return (
    <svg viewBox="0 0 630 300" className="mx-auto w-full max-w-2xl" role="img" aria-label="Welche Kennwerte an welcher Verbindung verglichen werden">
      {/* Verbindungen zuerst, Kästen darüber */}
      <Link d="M95 60 L95 130" label="Sockel" lx={101} ly={99} anchor="start" />
      <Link d="M160 150 L225 150" label="Sockel" lx={192} ly={143} />
      <Link d="M160 260 L225 170" label="DDR-Typ, DIMM" lx={150} ly={215} anchor="start" />
      <Link d="M290 170 L290 240" label="M.2, PCIe-Gen." lx={296} ly={210} anchor="start" />
      <Link d="M355 150 L420 150" label="Formfaktor" lx={388} ly={143} />
      <Link d="M160 40 L420 140" label="Kühlerhöhe" lx={250} ly={64} />
      <Link d="M485 60 L485 130" label="Länge" lx={479} ly={99} anchor="end" />
      <Link d="M485 240 L485 170" label="Länge" lx={479} ly={210} anchor="end" />
      <Link d="M550 40 L570 40 L570 260 L550 260" label="Watt,|8-Pin" lx={576} ly={146} anchor="start" />
      <Node x={30} y={20} w={W} h={H} title="CPU-Kühler" lines={["Höhe, Sockel"]} color={ORANGE} />
      <Node x={30} y={130} w={W} h={H} title="CPU" lines={["Sockel, Speichertyp"]} color={RED} />
      <Node x={30} y={240} w={W} h={H} title="RAM" lines={["DDR4/DDR5, DIMM"]} color={VIOLET} />
      <Node x={225} y={130} w={W} h={H} title="Mainboard" lines={["Sockel, ATX, RAM-Typ"]} color={GREEN} />
      <Node x={225} y={240} w={W} h={H} title="SSD" lines={["M.2, PCIe 4.0/5.0"]} color={AMBER} />
      <Node x={420} y={20} w={W} h={H} title="Grafikkarte" lines={["Länge, Watt, Stecker"]} color={BLUE} />
      <Node x={420} y={130} w={W} h={H} title="Gehäuse" lines={["max. Längen/Höhe"]} color="#64748b" />
      <Node x={420} y={240} w={W} h={H} title="Netzteil" lines={["Watt, Stecker, Länge"]} color={AMBER} />
    </svg>
  );
}
