/**
 * Vereinfachte Modelle für die ELT-Diagramme. Sie dienen zum Zeichnen und dazu, in Tests zu prüfen,
 * dass die Lösungen der Aufgaben zu den Diagrammen passen. Die Werte sind an die Unterrichtsunterlagen
 * angelehnt (Kennlinie nach DIN EN 60898-1, Körperstrom-Zonen nach IEC 60479-1, vereinfacht).
 */

/** Magnetischer Auslösebereich als Vielfaches des Bemessungsstroms: ab [0] kann, ab [1] muss er sofort auslösen. */
export const MAGNETIC: Record<"B" | "C" | "D", [number, number]> = {
  B: [3, 5],
  C: [5, 10],
  D: [10, 20],
};

/** Thermischer Bereich: unter 1,13 · In löst der LS nie aus, ab 1,45 · In muss er innerhalb einer Stunde auslösen. */
export const NO_TRIP = 1.13;
export const MUST_TRIP = 1.45;

/** Untere Kante des thermischen Bandes (schnellste Ausschaltzeit t1) in Sekunden. */
export function thermalT1(x: number): number {
  return x <= NO_TRIP ? Infinity : 78.5 / (x * x - NO_TRIP * NO_TRIP);
}

/** Obere Kante des thermischen Bandes (langsamste Ausschaltzeit t2) in Sekunden. */
export function thermalT2(x: number): number {
  return x <= MUST_TRIP ? Infinity : 245 / (x * x - MUST_TRIP * MUST_TRIP);
}

export type LsBereich = "keine" | "thermisch" | "uebergang" | "magnetisch";

/**
 * In welchem Bereich der Kennlinie liegt ein Strom?
 * keine: unter 1,13 · In · thermisch: Bimetall, Sekunden bis Stunden ·
 * uebergang: magnetischer Bereich erreicht, Auslösung in Millisekunden möglich, aber nicht sicher ·
 * magnetisch: Spule löst sicher sofort aus.
 */
export function lsBereich(strom: number, bemessungsstrom: number, char: "B" | "C" | "D"): LsBereich {
  const x = strom / bemessungsstrom;
  const [m1, m2] = MAGNETIC[char];
  if (x >= m2) return "magnetisch";
  if (x >= m1) return "uebergang";
  if (x > NO_TRIP) return "thermisch";
  return "keine";
}

/** Grenzlinie b (Loslassschwelle) im Körperstrom-Diagramm: Strom in mA, ab dem Zone 3 beginnt. */
export function grenzeB(ms: number): number {
  const t = Math.min(Math.max(ms, 10), 10000);
  // Gerade im doppelt-logarithmischen Diagramm von (200 mA | 10 ms) bis (10 mA | 10 000 ms)
  const f = (Math.log10(t) - 1) / 3;
  return 10 ** (Math.log10(200) + f * (Math.log10(10) - Math.log10(200)));
}

/** Stützpunkte der Grenzlinie c1 (Beginn von Zone 4, Herzkammerflimmern möglich): [ms, mA]. */
export const C1: [number, number][] = [
  [10, 500],
  [100, 400],
  [300, 300],
  [600, 60],
  [1000, 50],
  [10000, 40],
];

/** Grenzlinie c1: Strom in mA, ab dem bei dieser Einwirkdauer Zone 4 beginnt. */
export function grenzeC1(ms: number): number {
  const t = Math.min(Math.max(ms, 10), 10000);
  for (let i = 1; i < C1.length; i++) {
    const [t0, i0] = C1[i - 1];
    const [t1, i1] = C1[i];
    if (t <= t1) {
      const f = (Math.log10(t) - Math.log10(t0)) / (Math.log10(t1) - Math.log10(t0));
      return 10 ** (Math.log10(i0) + f * (Math.log10(i1) - Math.log10(i0)));
    }
  }
  return C1[C1.length - 1][1];
}

/** Wahrnehmbarkeitsschwelle in mA (Grenze Zone 1/2). */
export const SCHWELLE_A = 0.5;

/** Zone (1–4) für Körperstrom in mA und Einwirkdauer in ms. */
export function zone(mA: number, ms: number): 1 | 2 | 3 | 4 {
  if (mA < SCHWELLE_A) return 1;
  if (mA < grenzeB(ms)) return 2;
  if (mA < grenzeC1(ms)) return 3;
  return 4;
}

/** Wie deutlich liegt ein Punkt in seiner Zone? Abstand zur nächsten Grenze als Faktor (≥ 1,2 heißt eindeutig ablesbar). */
export function zoneAbstand(mA: number, ms: number): number {
  const grenzen = [SCHWELLE_A, grenzeB(ms), grenzeC1(ms)];
  return Math.min(...grenzen.map((g) => (mA > g ? mA / g : g / mA)));
}
