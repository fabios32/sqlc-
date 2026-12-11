import { defineMathTasks, type MathLesson } from "@/lib/math/types";

const md = String.raw;
const GROESSEN = ["Wirkleistung P", "Blindleistung Q", "Scheinleistung S", "Leistungsfaktor cos φ"];
const EINHEITEN = ["W (Watt)", "var (Volt-Ampere-reaktiv)", "VA (Volt-Ampere)", "keine Einheit"];

export const e1: MathLesson = {
  id: "e1",
  order: 1,
  label: "E1",
  title: "Leistungsarten",
  subtitle: "Wirk-, Blind- und Scheinleistung, Leistungsfaktor, Bierglas-Modell",
  theory: [
    {
      kind: "idea",
      title: "Warum die Watt-Angabe allein täuscht",
      md: md`Auf jedem Gerät steht eine Leistung in **Watt**. Marc hat alle Watt-Angaben zusammengezählt, alles passte – und trotzdem flog die Sicherung.

Der Grund: Im Wechselstromnetz nimmt ein Gerät **mehr** aus der Leitung, als es wirklich nutzt. Ein PC-Netzteil braucht z. B. einen Teil des Stroms nur, um intern Felder auf- und abzubauen. Dieser Teil **pendelt** zwischen Netz und Gerät hin und her, wird nicht zu Licht oder Wärme – **fließt aber trotzdem durch Leitung und Sicherung**.

Das **Bierglas** macht es greifbar: Das **Bier** löscht den Durst (die genutzte Leistung), der **Schaum** füllt das Glas, macht aber nicht satt. Die Sicherung schaut nur, **wie voll das ganze Glas ist** – Bier und Schaum zusammen.`,
    },
    { kind: "figure", figure: { name: "bierglas", caption: "Das Bierglas-Modell: Bier = Wirkleistung, Schaum = Blindleistung, ganzes Glas = Scheinleistung." } },
    {
      kind: "rule",
      title: "Die vier Größen auf einen Blick",
      md: md`| Größe | Zeichen | Einheit | im Bierglas | Bedeutung |
|---|---|---|---|---|
| Wirkleistung | $P$ | W (Watt) | das Bier | wird im Gerät wirklich umgesetzt: Licht, Wärme, Bewegung, Rechenleistung |
| Blindleistung | $Q$ | var | der Schaum | pendelt hin und her, verrichtet keine Arbeit, belastet aber die Leitung |
| Scheinleistung | $S$ | VA | das ganze Glas | gesamte Belastung von Leitung und Sicherung – die **Planungsgröße** |
| Leistungsfaktor | $\cos\varphi$ | keine | Zapf-Qualität | Anteil der Wirkleistung an der Scheinleistung, zwischen 0 und 1 |

Die Einheiten sind eigentlich alle „Volt mal Ampere“. Man schreibt **W, var und VA** nur, damit man sofort sieht, **welche** Leistung gemeint ist.`,
    },
    {
      kind: "rule",
      title: "Das Leistungsdreieck",
      md: md`P, Q und S bilden ein **rechtwinkliges Dreieck**. Die Scheinleistung S ist die längste Seite (Hypotenuse), der Winkel $\varphi$ liegt zwischen P und S.

$$S^2 = P^2 + Q^2 \qquad \cos\varphi = \frac{P}{S} \qquad \sin\varphi = \frac{Q}{S}$$

Daraus folgen alle Formeln, die Sie brauchen:
$$S = U \cdot I \qquad P = S \cdot \cos\varphi = U \cdot I \cdot \cos\varphi \qquad Q = \sqrt{S^2 - P^2}$$`,
    },
    { kind: "figure", figure: { name: "leistungsdreieck", caption: "Leistungsdreieck: P waagerecht, Q senkrecht, S als schräge Seite." } },
    {
      kind: "rule",
      title: "Was der Leistungsfaktor verrät",
      md: md`- $\cos\varphi = 1$: kein Schaum. Das ganze Glas ist Bier, $S = P$, $Q = 0$. So verhalten sich **rein ohmsche** Verbraucher wie Heizlüfter, Wasserkocher, Glühlampe.
- $\cos\varphi = 0{,}95$: wenig Schaum – ein gutes PC-Netzteil.
- $\cos\varphi = 0{,}6$: viel Schaum. Für dieselbe Wirkleistung fließt deutlich **mehr Strom**.

**Je kleiner $\cos\varphi$, desto größer S und desto größer der Strom** – bei gleicher Wirkleistung.`,
    },
    {
      kind: "example",
      title: "Ein Gerät durchgerechnet",
      md: md`Ein Getränkekühlschrank: $P = 90\,\text{W}$, $\cos\varphi = 0{,}75$, $U = 230\,\text{V}$.

1. Scheinleistung: $S = \dfrac{P}{\cos\varphi} = \dfrac{90\,\text{W}}{0{,}75} = 120\,\text{VA}$
2. Strom: $I = \dfrac{S}{U} = \dfrac{120\,\text{VA}}{230\,\text{V}} \approx 0{,}52\,\text{A}$
3. Blindleistung: $Q = \sqrt{S^2 - P^2} = \sqrt{120^2 - 90^2} \approx 79{,}4\,\text{var}$

Probe: $\sqrt{90^2 + 79{,}4^2} \approx 120$ ✓ – das Dreieck geht auf.`,
    },
    {
      kind: "pitfall",
      title: "Typische Fehler",
      md: md`- **$S = P \cdot \cos\varphi$ ist falsch.** Das Glas ist immer **größer** als das Bier. Also wird durch $\cos\varphi$ **geteilt**: $S = P \div \cos\varphi$. Kommt S kleiner als P heraus, ist die Rechnung falsch.
- **$Q = S - P$ ist falsch.** P und Q stehen senkrecht aufeinander, sie werden „geometrisch“ addiert: $Q = \sqrt{S^2 - P^2}$.
- **$I = P \div U$** gilt nur bei $\cos\varphi = 1$. Sonst unterschätzen Sie den Strom – genau Marcs Fehler.
- Einheiten nicht mischen: P in **W**, Q in **var**, S in **VA**.`,
    },
  ],
  tasks: defineMathTasks("e1", [
    {
      order: 1,
      title: "Welche Größe ist gemeint?",
      difficulty: "easy",
      topics: ["Leistungsarten", "Einheiten"],
      intro: md`Ordnen Sie jeder Beschreibung die passende Größe zu.`,
      parts: [
        { kind: "choice", prompt: "wird im Gerät in Licht, Wärme oder Kälte umgesetzt", options: GROESSEN, answer: 0, explain: "Das ist die **Wirkleistung P** – das Bier im Glas." },
        { kind: "choice", prompt: "pendelt hin und her, belastet aber die Leitung", options: GROESSEN, answer: 1, explain: "Das ist die **Blindleistung Q** – der Schaum." },
        { kind: "choice", prompt: "gesamte Leistung, nach ihr werden Leitung und Sicherung ausgelegt", options: GROESSEN, answer: 2, explain: "Das ist die **Scheinleistung S** – das ganze Glas." },
        { kind: "choice", prompt: "Anteil der Wirkleistung an der Scheinleistung", options: GROESSEN, answer: 3, explain: "Das ist der **Leistungsfaktor** $\\cos\\varphi = P \\div S$." },
        { kind: "choice", prompt: "Einheit der Blindleistung", options: EINHEITEN, answer: 1, explain: "Blindleistung wird in **var** angegeben (Volt-Ampere-reaktiv)." },
        { kind: "choice", prompt: "Einheit der Scheinleistung", options: EINHEITEN, answer: 2, explain: "Scheinleistung wird in **VA** angegeben." },
      ],
      hints: [
        "Denken Sie an das Bierglas: Was löscht den Durst, was ist nur Schaum, was ist das ganze Glas?",
        "„Umgesetzt“ = genutzt = Wirkleistung. „Pendelt“ = Blindleistung. „Gesamt“ = Scheinleistung. Der Leistungsfaktor ist ein Verhältnis.",
        "P in W, Q in var, S in VA, cos φ ohne Einheit.",
      ],
    },
    {
      order: 2,
      title: "Das Bierglas",
      difficulty: "easy",
      topics: ["Bierglas-Modell", "Sicherung"],
      intro: md`Sehen Sie sich das Bierglas an.`,
      figure: { name: "bierglas" },
      parts: [
        { kind: "choice", prompt: "Wofür steht der **Schaum**?", options: GROESSEN.slice(0, 3), answer: 1, explain: "Der Schaum füllt das Glas, macht aber nicht satt: die **Blindleistung Q**." },
        { kind: "choice", prompt: "Welche Leistung muss die **Sicherung** tragen?", options: GROESSEN.slice(0, 3), answer: 2, explain: "Die Sicherung „sieht“ den ganzen Strom, also das ganze Glas: die **Scheinleistung S**." },
        {
          kind: "choice",
          prompt: "Ein Heizlüfter ist ein rein ohmscher Verbraucher. Wie sieht sein Glas aus?",
          options: ["nur Bier, kein Schaum: S = P", "nur Schaum, kein Bier: S = Q", "halb Bier, halb Schaum"],
          answer: 0,
          explain: "Ohmsche Verbraucher (Heizung, Wasserkocher) haben $\\cos\\varphi = 1$: keine Blindleistung, $S = P$.",
        },
        {
          kind: "choice",
          prompt: "Was passiert mit dem Glas, wenn der Leistungsfaktor **schlechter** (kleiner) wird – bei gleicher Wirkleistung?",
          options: ["Mehr Schaum, das Glas wird größer: S und I steigen", "Weniger Schaum, das Glas wird kleiner", "Nichts, es zählt nur P"],
          answer: 0,
          explain: "Gleich viel Bier, aber mehr Schaum: Das Glas (S) und damit der Strom werden größer.",
        },
      ],
      hints: ["Bier = genutzt, Schaum = pendelt, Glas = alles zusammen.", "Die Sicherung misst den Strom – und der gehört zum ganzen Glas.", "cos φ = 1 heißt: P = S, also kein Schaum."],
    },
    {
      order: 3,
      title: "Leistungsfaktor aus Messwerten",
      difficulty: "medium",
      topics: ["S = U · I", "cos φ = P ÷ S", "Q berechnen"],
      intro: md`Am Kaffeevollautomaten in der Lounge misst Marc im Betrieb: $U = 230\,\text{V}$, $I = 3{,}0\,\text{A}$ und eine Wirkleistung von $P = 552\,\text{W}$.`,
      parts: [
        {
          kind: "number",
          prompt: "Scheinleistung S",
          answer: 690,
          rel: 0.005,
          unit: "VA",
          solution: "690",
          explain: "$S = U \\cdot I = 230\\,\\text{V} \\cdot 3{,}0\\,\\text{A} = 690\\,\\text{VA}$",
          mistakes: [{ value: 552, message: "Das ist die Wirkleistung P. Gesucht ist das ganze Glas: S = U · I." }],
        },
        {
          kind: "number",
          prompt: "Leistungsfaktor cos φ",
          answer: 0.8,
          rel: 0.01,
          solution: "0,8",
          explain: "$\\cos\\varphi = \\dfrac{P}{S} = \\dfrac{552\\,\\text{W}}{690\\,\\text{VA}} = 0{,}8$",
          mistakes: [{ value: 1.25, message: "Umgekehrt: cos φ = P ÷ S, das Ergebnis liegt immer zwischen 0 und 1." }],
        },
        {
          kind: "number",
          prompt: "Blindleistung Q",
          answer: 414,
          rel: 0.01,
          unit: "var",
          solution: "sqrt(690^2-552^2)",
          explain: "$Q = \\sqrt{S^2 - P^2} = \\sqrt{690^2 - 552^2} = \\sqrt{171\\,396} = 414\\,\\text{var}$",
          mistakes: [{ value: 138, message: "S − P ist falsch: P und Q stehen senkrecht aufeinander. Rechnen Sie Q = √(S² − P²)." }],
        },
      ],
      hints: [
        "Erst das ganze Glas aus Spannung und Strom, dann das Verhältnis Bier zu Glas, zum Schluss der Schaum.",
        "S = U · I, cos φ = P ÷ S, Q = √(S² − P²).",
        "S = 230 · 3 = 690 VA. cos φ = 552 ÷ 690. Q = √(690² − 552²).",
      ],
    },
    {
      order: 4,
      title: "Wer findet die Fehler?",
      difficulty: "medium",
      topics: ["S = P ÷ cos φ", "Q = √(S² − P²)", "typische Fehler"],
      intro: md`Ein Spieler hat für einen Massagesessel ($P = 180\,\text{W}$, $\cos\varphi = 0{,}6$, $U = 230\,\text{V}$) gerechnet und freut sich: „Nicht mal ein halbes Ampere!“

$$S = P \cdot \cos\varphi = 180\,\text{W} \cdot 0{,}6 = 108\,\text{VA} \qquad I = \frac{108\,\text{VA}}{230\,\text{V}} \approx 0{,}47\,\text{A} \qquad Q = S - P = -72\,\text{var}$$`,
      parts: [
        {
          kind: "choice",
          prompt: "Was ist am Ansatz für S falsch?",
          options: [
            "Er multipliziert mit cos φ. Das Glas muss größer sein als das Bier, also S = P ÷ cos φ.",
            "Nichts, S = P · cos φ stimmt.",
            "Er hätte mit 400 V rechnen müssen.",
          ],
          answer: 0,
          explain: "S kommt bei ihm kleiner als P heraus – das kann nicht sein. Richtig ist $S = P \\div \\cos\\varphi$.",
        },
        {
          kind: "number",
          prompt: "Richtige Scheinleistung S",
          answer: 300,
          rel: 0.005,
          unit: "VA",
          solution: "180/0,6",
          explain: "$S = \\dfrac{180\\,\\text{W}}{0{,}6} = 300\\,\\text{VA}$",
          mistakes: [{ value: 108, message: "Das ist die falsche Rechnung des Spielers (P · cos φ). Teilen Sie durch cos φ." }],
        },
        {
          kind: "number",
          prompt: "Richtiger Strom I",
          answer: 300 / 230,
          rel: 0.01,
          unit: "A",
          solution: "300/230",
          explain: "$I = \\dfrac{S}{U} = \\dfrac{300\\,\\text{VA}}{230\\,\\text{V}} \\approx 1{,}30\\,\\text{A}$ – fast das Dreifache seiner Rechnung.",
          mistakes: [
            { value: 108 / 230, message: "Das ist der Strom aus der falschen Scheinleistung." },
            { value: 180 / 230, message: "P ÷ U gilt nur bei cos φ = 1. Rechnen Sie mit S." },
          ],
        },
        {
          kind: "number",
          prompt: "Richtige Blindleistung Q",
          answer: 240,
          rel: 0.01,
          unit: "var",
          solution: "sqrt(300^2-180^2)",
          explain: "$Q = \\sqrt{300^2 - 180^2} = \\sqrt{57\\,600} = 240\\,\\text{var}$. Eine negative Blindleistung wie bei ihm ist ein sicheres Zeichen für einen Rechenfehler.",
          mistakes: [{ value: 120, message: "S − P ist falsch. Q = √(S² − P²)." }],
        },
      ],
      hints: [
        "Kann das ganze Glas kleiner sein als das Bier darin?",
        "S = P ÷ cos φ, I = S ÷ U, Q = √(S² − P²).",
        "S = 180 ÷ 0,6 = 300 VA, I = 300 ÷ 230, Q = √(300² − 180²).",
      ],
    },
    {
      order: 5,
      title: "Viel oder wenig Schaum?",
      difficulty: "easy",
      topics: ["cos φ vergleichen", "Strom"],
      intro: md`Zwei Geräte nehmen beide $P = 400\,\text{W}$ Wirkleistung auf: eine Soundanlage mit $\cos\varphi = 0{,}85$ und ein LED-Scheinwerfer mit $\cos\varphi = 0{,}5$.`,
      parts: [
        {
          kind: "choice",
          prompt: "Welches Gerät hat im Verhältnis mehr „Schaum“?",
          options: ["der LED-Scheinwerfer (cos φ = 0,5)", "die Soundanlage (cos φ = 0,85)", "beide gleich viel, P ist gleich"],
          answer: 0,
          explain: "Je kleiner $\\cos\\varphi$, desto kleiner der Bier-Anteil am Glas – also mehr Schaum.",
        },
        {
          kind: "number",
          prompt: "Scheinleistung des LED-Scheinwerfers",
          answer: 800,
          rel: 0.005,
          unit: "VA",
          solution: "400/0,5",
          explain: "$S = \\dfrac{400\\,\\text{W}}{0{,}5} = 800\\,\\text{VA}$ – doppelt so viel wie die Wirkleistung.",
          mistakes: [{ value: 200, message: "S muss größer als P sein. Teilen Sie durch cos φ." }],
        },
        {
          kind: "number",
          prompt: "Scheinleistung der Soundanlage",
          answer: 400 / 0.85,
          rel: 0.01,
          unit: "VA",
          solution: "400/0,85",
          explain: "$S = \\dfrac{400\\,\\text{W}}{0{,}85} \\approx 470{,}6\\,\\text{VA}$",
          mistakes: [{ value: 340, message: "S muss größer als P sein. Teilen Sie durch cos φ." }],
        },
      ],
      hints: ["Kleiner Leistungsfaktor = wenig Bier im Verhältnis zum Glas.", "S = P ÷ cos φ für beide Geräte.", "400 ÷ 0,5 und 400 ÷ 0,85."],
    },
  ]),
};
