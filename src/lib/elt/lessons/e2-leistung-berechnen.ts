import { defineMathTasks, type MathLesson } from "@/lib/math/types";

const md = String.raw;

// Werte der Beispielgeräte (U = 230 V)
const PC_S = 1200 / 0.95;
const PC_I = PC_S / 230;
const MON_S = 25 / 0.9;
const MON_I = MON_S / 230;
const KLIMA_I = 1500 / 0.85 / 230;

export const e2: MathLesson = {
  id: "e2",
  order: 2,
  label: "E2",
  title: "Leistung berechnen",
  subtitle: "S, Q und I aus dem Datenblatt, Gesamtlast, was eine Sicherung hergibt",
  theory: [
    {
      kind: "idea",
      title: "Vom Datenblatt zum Strom",
      md: md`Im Datenblatt steht fast nie der Strom, sondern die **Wirkleistung P** (in W) und manchmal der **Leistungsfaktor cos φ**. Die Sicherung interessiert aber nur der **Strom I**.

Der Weg ist immer gleich – drei Schritte:
1. **Ganzes Glas:** $S = P \div \cos\varphi$
2. **Strom:** $I = S \div U$ (bei uns $U = 230\,\text{V}$)
3. **Schaum** (wenn gefragt): $Q = \sqrt{S^2 - P^2}$

Steht kein cos φ im Datenblatt, rechnet man mit $\cos\varphi = 1$, also $I = P \div U$. Das ist dann aber nur eine **Untergrenze**.`,
    },
    {
      kind: "rule",
      title: "Rechenschema – so wird in der Klausur gerechnet",
      md: md`| Schritt | Beispiel Gaming-PC |
|---|---|
| **Gegeben** | $P = 1200\,\text{W}$, $\cos\varphi = 0{,}95$, $U = 230\,\text{V}$ |
| **Gesucht** | $S$, $I$, $Q$ |
| **Formel** | $S = \frac{P}{\cos\varphi}$, $I = \frac{S}{U}$, $Q = \sqrt{S^2 - P^2}$ |
| **Rechnung** | $S = \frac{1200\,\text{W}}{0{,}95} = 1263{,}2\,\text{VA}$, $I = \frac{1263{,}2\,\text{VA}}{230\,\text{V}} = 5{,}49\,\text{A}$, $Q = \sqrt{1263{,}2^2 - 1200^2} = 394{,}4\,\text{var}$ |
| **Ergebnis** | $S \approx 1263\,\text{VA}$, $I \approx 5{,}5\,\text{A}$, $Q \approx 394\,\text{var}$ |

Einheiten in jede Zeile schreiben – dann sehen Sie sofort, ob die Formel stimmt (VA ÷ V = A).`,
    },
    {
      kind: "rule",
      title: "Formelsammlung",
      md: md`| gesucht | Formel | gesucht | Formel |
|---|---|---|---|
| $S$ | $S = U \cdot I = \frac{P}{\cos\varphi} = \sqrt{P^2 + Q^2}$ | $I$ | $I = \frac{S}{U} = \frac{P}{U \cdot \cos\varphi}$ |
| $P$ | $P = S \cdot \cos\varphi = U \cdot I \cdot \cos\varphi$ | $\cos\varphi$ | $\cos\varphi = \frac{P}{S}$ |
| $Q$ | $Q = \sqrt{S^2 - P^2} = S \cdot \sin\varphi$ | | |

Umrechnen: $1\,\text{kW} = 1000\,\text{W}$, $1\,\text{A} = 1000\,\text{mA}$.`,
    },
    {
      kind: "rule",
      title: "Mehrere Geräte: Gesamtlast",
      md: md`Bei mehreren gleichen Geräten zuerst **ein** Gerät rechnen, dann mit der Anzahl malnehmen:
$$I_\text{ges} = n \cdot I_\text{Gerät} \qquad S_\text{ges} = n \cdot S_\text{Gerät}$$
Für die ganze Anlage zählt man die Ströme bzw. Scheinleistungen der Geräteklassen zusammen.

Genau genommen dürfte man S verschiedener Geräte nur addieren, wenn ihr cos φ gleich ist. Die einfache Summe ist aber nie zu klein – für die Planung liegt man damit **auf der sicheren Seite**.`,
    },
    {
      kind: "rule",
      title: "Was gibt eine Sicherung her?",
      md: md`Der Hausanschluss hat je Außenleiter (L1, L2, L3) eine **NH-Sicherung**, bei Marc **35 A**. Pro Außenleiter darf also höchstens 35 A fließen:
$$S_\text{max} = U \cdot I = 230\,\text{V} \cdot 35\,\text{A} = 8050\,\text{VA}$$
Alle drei zusammen: $3 \cdot 8050\,\text{VA} = 24\,150\,\text{VA}$.

**Aber:** Die Summe reicht nur, wenn die Geräte **gleichmäßig** auf L1, L2 und L3 verteilt sind. Hängt alles an einem Außenleiter, fliegt dessen Sicherung schon bei 35 A.`,
    },
    {
      kind: "example",
      title: "Wie viele PCs an eine 35-A-Sicherung?",
      md: md`Ein Gaming-PC zieht $I = 5{,}49\,\text{A}$.
$$n = \frac{35\,\text{A}}{5{,}49\,\text{A}} = 6{,}37$$
Es passen **6 PCs** – immer **abrunden**! Mit 7 PCs wären es $7 \cdot 5{,}49\,\text{A} = 38{,}4\,\text{A}$, die Sicherung würde auslösen.`,
    },
    {
      kind: "pitfall",
      title: "Typische Fehler",
      md: md`- **$I = P \div U$** bei Geräten mit $\cos\varphi < 1$: Strom zu klein gerechnet. Erst S, dann I.
- Bei „Wie viele passen?“ **aufrunden** – falsch. Es muss immer abgerundet werden.
- **Zwischenergebnisse nicht zu früh runden.** Mit $I = 5{,}5\,\text{A}$ statt $5{,}49\,\text{A}$ passen rechnerisch nur noch 6,36 – bei knappen Fällen kann das kippen.
- kW und W verwechseln: $1{,}67\,\text{kW} = 1670\,\text{W}$.`,
    },
  ],
  tasks: defineMathTasks("e2", [
    {
      order: 1,
      title: "Der Gaming-PC",
      difficulty: "easy",
      topics: ["S = P ÷ cos φ", "I = S ÷ U", "Q"],
      intro: md`Im Datenblatt eines Gaming-PCs steht: $P = 1200\,\text{W}$, $\cos\varphi = 0{,}95$. Netzspannung $U = 230\,\text{V}$.`,
      parts: [
        {
          kind: "number",
          prompt: "Scheinleistung S",
          answer: PC_S,
          rel: 0.005,
          unit: "VA",
          solution: "1200/0,95",
          explain: "$S = \\dfrac{1200\\,\\text{W}}{0{,}95} \\approx 1263{,}2\\,\\text{VA}$",
          mistakes: [{ value: 1140, message: "S muss größer als P sein – teilen Sie durch cos φ." }],
        },
        {
          kind: "number",
          prompt: "Strom I",
          answer: PC_I,
          rel: 0.01,
          unit: "A",
          solution: "1200/0,95/230",
          explain: "$I = \\dfrac{1263{,}2\\,\\text{VA}}{230\\,\\text{V}} \\approx 5{,}49\\,\\text{A}$",
          mistakes: [{ value: 1200 / 230, message: "P ÷ U ergibt den Strom nur bei cos φ = 1. Rechnen Sie mit S." }],
        },
        {
          kind: "number",
          prompt: "Blindleistung Q",
          answer: Math.sqrt(PC_S ** 2 - 1200 ** 2),
          rel: 0.01,
          unit: "var",
          solution: "sqrt((1200/0,95)^2-1200^2)",
          explain: "$Q = \\sqrt{1263{,}2^2 - 1200^2} \\approx 394\\,\\text{var}$",
          mistakes: [{ value: PC_S - 1200, message: "S − P ist falsch. Q = √(S² − P²)." }],
        },
      ],
      hints: ["Drei Schritte: ganzes Glas, Strom, Schaum.", "S = P ÷ cos φ, I = S ÷ U, Q = √(S² − P²).", "S = 1200 ÷ 0,95; I = S ÷ 230; Q = √(S² − 1200²)."],
    },
    {
      order: 2,
      title: "Die Falle mit dem Billig-Netzteil",
      difficulty: "medium",
      topics: ["cos φ vergleichen", "Strom", "Bewerten"],
      intro: md`Marc vergleicht zwei Netzteile. Beide liefern $P = 900\,\text{W}$. Netzteil A hat $\cos\varphi = 0{,}98$, Netzteil B $\cos\varphi = 0{,}65$ und kostet nur die Hälfte. $U = 230\,\text{V}$.`,
      parts: [
        { kind: "number", prompt: "Strom mit Netzteil A", answer: 900 / 0.98 / 230, rel: 0.01, unit: "A", solution: "900/0,98/230", explain: "$S_A = \\dfrac{900}{0{,}98} = 918{,}4\\,\\text{VA}$, $I_A = \\dfrac{918{,}4}{230} \\approx 3{,}99\\,\\text{A}$" },
        { kind: "number", prompt: "Strom mit Netzteil B", answer: 900 / 0.65 / 230, rel: 0.01, unit: "A", solution: "900/0,65/230", explain: "$S_B = \\dfrac{900}{0{,}65} = 1384{,}6\\,\\text{VA}$, $I_B = \\dfrac{1384{,}6}{230} \\approx 6{,}02\\,\\text{A}$" },
        {
          kind: "number",
          prompt: "Um wie viel Prozent ist der Strom von B größer als der von A?",
          answer: (0.98 / 0.65 - 1) * 100,
          rel: 0.02,
          unit: "%",
          solution: "(6,02/3,99-1)*100",
          explain: "$\\dfrac{6{,}02}{3{,}99} \\approx 1{,}51$ – Netzteil B zieht rund **51 % mehr Strom** für dieselbe Leistung.",
        },
        {
          kind: "choice",
          prompt: "Welches Netzteil ist technisch sinnvoller?",
          options: [
            "A: Für dieselbe Leistung fließt viel weniger Strom, also passen mehr PCs an eine Sicherung.",
            "B: Es ist billiger und liefert dieselbe Wirkleistung.",
            "Egal, beide liefern 900 W.",
          ],
          answer: 0,
          explain: "Mit B fließt pro PC rund 2 A mehr. Bei 12 PCs sind das 24 A zusätzlich – das kostet Sicherungsreserve und eventuell neue Stromkreise.",
        },
      ],
      hints: ["Rechnen Sie für beide Netzteile denselben Weg: S, dann I.", "I = P ÷ (cos φ · U).", "A: 900 ÷ 0,98 ÷ 230, B: 900 ÷ 0,65 ÷ 230. Prozent: (I_B ÷ I_A − 1) · 100."],
    },
    {
      order: 3,
      title: "Rückwärts gerechnet",
      difficulty: "medium",
      topics: ["S = U · I", "cos φ = P ÷ S", "Q"],
      intro: md`Am Server misst Marc: $U = 230\,\text{V}$, $I = 4{,}2\,\text{A}$, $P = 850\,\text{W}$.`,
      parts: [
        { kind: "number", prompt: "Scheinleistung S", answer: 966, rel: 0.005, unit: "VA", solution: "230*4,2", explain: "$S = 230\\,\\text{V} \\cdot 4{,}2\\,\\text{A} = 966\\,\\text{VA}$" },
        {
          kind: "number",
          prompt: "Leistungsfaktor cos φ",
          answer: 850 / 966,
          rel: 0.01,
          solution: "850/966",
          explain: "$\\cos\\varphi = \\dfrac{850}{966} \\approx 0{,}88$",
          mistakes: [{ value: 966 / 850, message: "Umgekehrt: cos φ = P ÷ S liegt immer zwischen 0 und 1." }],
        },
        { kind: "number", prompt: "Blindleistung Q", answer: Math.sqrt(966 ** 2 - 850 ** 2), rel: 0.01, unit: "var", solution: "sqrt(966^2-850^2)", explain: "$Q = \\sqrt{966^2 - 850^2} \\approx 459\\,\\text{var}$", mistakes: [{ value: 116, message: "S − P ist falsch. Q = √(S² − P²)." }] },
      ],
      hints: ["Aus U und I bekommen Sie direkt das ganze Glas.", "S = U · I, cos φ = P ÷ S, Q = √(S² − P²).", "S = 230 · 4,2 = 966 VA."],
    },
    {
      order: 4,
      title: "Eine ganze Geräteklasse",
      difficulty: "easy",
      topics: ["Gesamtlast", "n · I"],
      intro: md`Im Loft stehen 16 Monitore, je $P = 25\,\text{W}$, $\cos\varphi = 0{,}9$, $U = 230\,\text{V}$.`,
      parts: [
        { kind: "number", prompt: "Scheinleistung **eines** Monitors", answer: MON_S, rel: 0.01, unit: "VA", solution: "25/0,9", explain: "$S = \\dfrac{25\\,\\text{W}}{0{,}9} \\approx 27{,}8\\,\\text{VA}$" },
        { kind: "number", prompt: "Scheinleistung **aller** Monitore", answer: 16 * MON_S, rel: 0.01, unit: "VA", solution: "16*25/0,9", explain: "$S_\\text{ges} = 16 \\cdot 27{,}8\\,\\text{VA} \\approx 444{,}4\\,\\text{VA}$" },
        { kind: "number", prompt: "Strom aller Monitore", answer: 16 * MON_I, rel: 0.01, unit: "A", solution: "16*25/0,9/230", explain: "$I_\\text{ges} = \\dfrac{444{,}4\\,\\text{VA}}{230\\,\\text{V}} \\approx 1{,}93\\,\\text{A}$ – Monitore fallen kaum ins Gewicht." },
      ],
      hints: ["Erst ein Gerät, dann mal Anzahl.", "S = P ÷ cos φ, dann · 16, dann ÷ 230.", "25 ÷ 0,9 = 27,8 VA; · 16 = 444,4 VA; ÷ 230 V."],
    },
    {
      order: 5,
      title: "Was gibt Marcs Anschluss her?",
      difficulty: "easy",
      topics: ["NH-Sicherung", "S = U · I", "abrunden"],
      intro: md`Im Hausanschlusskasten sitzen drei NH-Sicherungen mit je 35 A, eine je Außenleiter. Ein Gaming-PC zieht $5{,}49\,\text{A}$.`,
      parts: [
        { kind: "number", prompt: "Scheinleistung über **eine** NH-Sicherung (230 V)", answer: 8050, rel: 0.002, unit: "VA", solution: "230*35", explain: "$S = 230\\,\\text{V} \\cdot 35\\,\\text{A} = 8050\\,\\text{VA}$" },
        { kind: "number", prompt: "über **alle drei** Sicherungen", answer: 24150, rel: 0.002, unit: "VA", solution: "3*230*35", explain: "$3 \\cdot 8050\\,\\text{VA} = 24\\,150\\,\\text{VA}$ – nur, wenn gleichmäßig verteilt." },
        {
          kind: "number",
          prompt: "Wie viele Gaming-PCs passen rechnerisch an **eine** 35-A-Sicherung?",
          answer: 6,
          solution: "6",
          explain: "$\\dfrac{35\\,\\text{A}}{5{,}49\\,\\text{A}} \\approx 6{,}37$ → **6 PCs** (abrunden). 7 PCs wären 38,4 A.",
          mistakes: [
            { value: 7, message: "Aufgerundet! Mit 7 PCs fließen 38,4 A – mehr als 35 A. Immer abrunden." },
            { value: 35 / 5.49, message: "Das ist das genaue Verhältnis. Gesucht ist eine ganze Anzahl PCs – abrunden." },
          ],
        },
      ],
      hints: ["Leistung = Spannung mal Strom.", "Anzahl = Sicherungsstrom ÷ Strom je PC, dann abrunden.", "35 ÷ 5,49 = 6,37."],
    },
    {
      order: 6,
      title: "Reicht der Anschluss fürs Bootcamp?",
      difficulty: "hard",
      topics: ["Gesamtlast", "mehrere Geräteklassen", "Bewerten"],
      intro: md`Fürs Bootcamp sollen laufen ($U = 230\,\text{V}$):

| Gerät | Anzahl | P | cos φ |
|---|---|---|---|
| Gaming-PC | 8 | 1200 W | 0,95 |
| Monitor | 16 | 25 W | 0,9 |
| Klimaanlage | 1 | 1500 W | 0,85 |

Marcs Anschluss: 3 Außenleiter mit je 35 A.`,
      parts: [
        { kind: "number", prompt: "Strom aller PCs", answer: 8 * PC_I, rel: 0.01, unit: "A", solution: "8*1200/0,95/230", explain: "$8 \\cdot 5{,}49\\,\\text{A} \\approx 43{,}9\\,\\text{A}$" },
        { kind: "number", prompt: "Strom der Klimaanlage", answer: KLIMA_I, rel: 0.01, unit: "A", solution: "1500/0,85/230", explain: "$S = \\dfrac{1500}{0{,}85} = 1764{,}7\\,\\text{VA}$, $I = \\dfrac{1764{,}7}{230} \\approx 7{,}67\\,\\text{A}$" },
        {
          kind: "number",
          prompt: "Gesamtstrom aller Geräte",
          answer: 8 * PC_I + 16 * MON_I + KLIMA_I,
          rel: 0.01,
          unit: "A",
          solution: "8*1200/0,95/230+16*25/0,9/230+1500/0,85/230",
          explain: "$43{,}9\\,\\text{A} + 1{,}9\\,\\text{A} + 7{,}7\\,\\text{A} \\approx 53{,}5\\,\\text{A}$",
          mistakes: [{ value: (8 * 1200 + 16 * 25 + 1500) / 230, message: "Das ist P ÷ U – ohne Leistungsfaktor. Rechnen Sie jede Klasse über S." }],
        },
        {
          kind: "choice",
          prompt: "Reicht der Anschluss?",
          options: [
            "Ja, insgesamt 105 A – aber nur, wenn die Geräte auf L1, L2 und L3 verteilt werden (je höchstens 35 A).",
            "Ja, man kann alles an einen Außenleiter hängen.",
            "Nein, 53,5 A sind mehr als 35 A.",
          ],
          answer: 0,
          explain: "53,5 A passen in die 3 · 35 A = 105 A, aber kein einzelner Außenleiter darf über 35 A kommen. Die Verteilung auf L1–L3 ist Planungsarbeit (Lektion E3).",
        },
      ],
      hints: ["Jede Geräteklasse einzeln rechnen, dann addieren.", "I = n · P ÷ (cos φ · U) für jede Klasse.", "PCs 43,9 A, Monitore 1,9 A, Klima 7,7 A. Vergleich mit 35 A je Außenleiter."],
    },
  ]),
};
