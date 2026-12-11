import { defineMathTasks, type MathLesson } from "@/lib/math/types";

const md = String.raw;
const ZONEN = ["Zone 1", "Zone 2", "Zone 3", "Zone 4"];
const WER = ["Ja – der RCD schaltet ab", "Nein – das muss der LS übernehmen", "Nein – und auch der LS merkt nichts"];

export const e7: MathLesson = {
  id: "e7",
  order: 7,
  label: "E7",
  title: "Fit für die Klausur",
  subtitle: "Die kurzen Aufgaben aus dem Lernpfad – alle sechs Themen gemischt",
  theory: [
    {
      kind: "idea",
      title: "So nutzen Sie diese Lektion",
      md: md`Hier stehen die **kurzen Aufgaben aus dem Lernpfad „Fit für die Klausur“** – eine pro Themenbereich. Gehen Sie so vor wie im Lernpfad:

1. **Ampel:** Schätzen Sie sich zu jedem Thema ein – grün (kann ich erklären), gelb (unsicher), rot (keine Ahnung).
2. Fangen Sie beim **unsichersten** Thema an. Erst die Aufgabe selbst versuchen, dann die Erklärung der passenden Lektion (E1 bis E6) lesen.
3. **Selbstcheck:** Nach jeder Aufgabe die Frage unten beantworten – laut, ohne Unterlagen. Klappt es nicht, zurück in die Lektion.`,
    },
    {
      kind: "rule",
      title: "Die sechs Themen und ihr Selbstcheck",
      md: md`| Thema | Lektion | Selbstcheck – können Sie das erklären? |
|---|---|---|
| Leistungsarten | E1 | Warum reicht die Watt-Angabe allein nicht? (am Bierglas) |
| Leistung berechnen | E2 | Geht die Probe $S^2 = P^2 + Q^2$ auf? |
| Plan und Schutzorgane | E3 | Der Weg des Stroms vom Hausanschluss bis zur Steckdose |
| LS und Kennlinie | E4 | Warum löst ein Kurzschluss sofort aus, Überlast erst später? |
| RCD | E5 | „Der LS denkt in Ampere, der RCD in Milliampere.“ Was heißt das? |
| Gefahren des Stroms | E6 | Die fünf Sicherheitsregeln auswendig. Wer darf an Anlagen arbeiten? |`,
    },
    {
      kind: "rule",
      title: "Alle Formeln auf einen Blick",
      md: md`| Thema | Formeln |
|---|---|
| Leistung | $S = U \cdot I$, $P = S \cdot \cos\varphi$, $S = \frac{P}{\cos\varphi}$, $Q = \sqrt{S^2 - P^2}$, $\cos\varphi = \frac{P}{S}$ |
| Strom | $I = \frac{S}{U} = \frac{P}{U \cdot \cos\varphi}$ |
| Sicherung | $S_\text{max} = 230\,\text{V} \cdot 35\,\text{A} = 8050\,\text{VA}$ je Außenleiter |
| Kennlinie | Vielfaches $= I \div I_n$; B: 3–5, C: 5–10, D: 10–20 |
| Einschaltstrom | $I_\text{ein} \approx 6 \cdot I_\text{Betrieb}$ (Spitzen addieren sich) |
| RCD | $\Delta I = I_\text{hin} - I_\text{zurück}$; sicher ab 30 mA; $\Sigma I_\text{Ableit} \le 0{,}4 \cdot I_{\Delta n}$ |
| Körperstrom | $I = \frac{U}{R_K}$; Arm 500 Ω, Rumpf 100 Ω, Bein 500 Ω |
| Fehlerschleife | $I_k = \frac{U_0}{Z_s}$ |`,
    },
  ],
  tasks: defineMathTasks("e7", [
    {
      order: 1,
      title: "Bühnenbeleuchtung (Thema 2)",
      difficulty: "medium",
      topics: ["S, Q, I", "Probe S² = P² + Q²"],
      intro: md`Die Bühnenbeleuchtung im Loft hat laut Datenblatt $P = 230\,\text{W}$, $\cos\varphi = 0{,}8$ und $U = 230\,\text{V}$. Berechnen Sie S, Q und I.`,
      parts: [
        { kind: "number", prompt: "Scheinleistung S", answer: 287.5, rel: 0.003, unit: "VA", solution: "230/0,8", explain: "$S = \\dfrac{230\\,\\text{W}}{0{,}8} = 287{,}5\\,\\text{VA}$", mistakes: [{ value: 184, message: "S muss größer sein als P – durch cos φ teilen." }] },
        { kind: "number", prompt: "Blindleistung Q", answer: 172.5, rel: 0.005, unit: "var", solution: "sqrt(287,5^2-230^2)", explain: "$Q = \\sqrt{287{,}5^2 - 230^2} = 172{,}5\\,\\text{var}$", mistakes: [{ value: 57.5, message: "S − P ist falsch. Q = √(S² − P²)." }] },
        { kind: "number", prompt: "Strom I", answer: 1.25, rel: 0.005, unit: "A", solution: "287,5/230", explain: "$I = \\dfrac{287{,}5\\,\\text{VA}}{230\\,\\text{V}} = 1{,}25\\,\\text{A}$", mistakes: [{ value: 1, message: "P ÷ U gilt nur bei cos φ = 1. Rechnen Sie mit S." }] },
        {
          kind: "number",
          prompt: "Selbstcheck: Berechnen Sie $\\sqrt{P^2 + Q^2}$ mit Ihrem Q.",
          answer: 287.5,
          rel: 0.003,
          unit: "VA",
          solution: "sqrt(230^2+172,5^2)",
          explain: "$\\sqrt{230^2 + 172{,}5^2} = \\sqrt{82\\,656{,}25} = 287{,}5\\,\\text{VA} = S$ ✓ – die Rechnung geht auf.",
        },
      ],
      hints: ["Ganzes Glas – Schaum – Strom.", "S = P ÷ cos φ, Q = √(S² − P²), I = S ÷ U.", "230 ÷ 0,8 = 287,5 VA."],
    },
    {
      order: 2,
      title: "Stromkreis K9 (Thema 3)",
      difficulty: "medium",
      topics: ["Außenleiter verteilen"],
      intro: md`Ein neuer Stromkreis K9 trägt im Betrieb $12{,}6\,\text{A}$. Auf den Außenleitern liegen schon L1 = 24,1 A, L2 = 19,8 A und L3 = 23,5 A, jede NH-Sicherung hat 35 A.`,
      parts: [
        { kind: "number", prompt: "L1 mit K9", answer: 36.7, rel: 0.002, unit: "A", solution: "24,1+12,6", explain: "$24{,}1 + 12{,}6 = 36{,}7\\,\\text{A}$ ✗" },
        { kind: "number", prompt: "L2 mit K9", answer: 32.4, rel: 0.002, unit: "A", solution: "19,8+12,6", explain: "$19{,}8 + 12{,}6 = 32{,}4\\,\\text{A}$ ✓" },
        { kind: "number", prompt: "L3 mit K9", answer: 36.1, rel: 0.002, unit: "A", solution: "23,5+12,6", explain: "$23{,}5 + 12{,}6 = 36{,}1\\,\\text{A}$ ✗" },
        { kind: "choice", prompt: "An welchen Außenleiter schließen Sie K9 an?", options: ["L1", "L2", "L3"], answer: 1, explain: "Nur **L2** bleibt unter 35 A." },
      ],
      hints: ["Für jeden Außenleiter die neue Summe bilden.", "Mit 35 A vergleichen.", "Nur einer bleibt darunter."],
    },
    {
      order: 3,
      title: "Vier Konsolen am B16 (Thema 4)",
      difficulty: "medium",
      topics: ["Einschaltstrom", "Kennlinie"],
      intro: md`Vier Spielkonsolen an einem B16 starten gleichzeitig. Jede zieht im Betrieb $1{,}5\,\text{A}$.`,
      figure: { name: "ls-kennlinie", chars: ["B"] },
      parts: [
        { kind: "number", prompt: "a) Einschaltstrom (abgeschätzt)", answer: 36, rel: 0.005, unit: "A", solution: "6*4*1,5", explain: "$I_\\text{ein} \\approx 6 \\cdot (4 \\cdot 1{,}5\\,\\text{A}) = 6 \\cdot 6\\,\\text{A} = 36\\,\\text{A}$", mistakes: [{ value: 9, message: "Das ist die Spitze einer einzelnen Konsole. Starten alle gleichzeitig, addieren sich die Spitzen." }] },
        { kind: "number", prompt: "b) Vielfaches des Bemessungsstroms", answer: 2.25, rel: 0.005, solution: "36/16", explain: "$36 \\div 16 = 2{,}25$" },
        {
          kind: "choice",
          prompt: "c) Löst der B16 beim Einschalten aus?",
          options: [
            "Nein: 2,25 liegt unter 3, die Spule reagiert nicht – und für das Bimetall dauert die Spitze viel zu kurz.",
            "Ja: 36 A sind mehr als 16 A.",
          ],
          answer: 0,
          explain: "Die Spitze dauert nur Millisekunden. Bei 2,25 · In bräuchte das Bimetall Sekunden bis Minuten.",
        },
        {
          kind: "choice",
          prompt: "Selbstcheck: Warum löst ein Kurzschluss sofort aus, Überlast erst später?",
          options: [
            "Kurzschluss: riesiger Strom → Spule sofort. Überlast: Bimetall muss sich erst erwärmen.",
            "Weil der Kurzschluss über den RCD läuft.",
            "Weil die Überlast durch den Schutzleiter fließt.",
          ],
          answer: 0,
          explain: "Zwei Wächter: Die Spule reagiert auf große Ströme sofort, das Bimetall auf Wärme – und Wärme braucht Zeit.",
        },
      ],
      hints: ["Betriebsstrom aller Konsolen · 6.", "Vielfaches = I_ein ÷ 16 A, dann in der Kennlinie nachsehen.", "6 A → 36 A → 2,25."],
    },
    {
      order: 4,
      title: "Löst der RCD aus? (Thema 5)",
      difficulty: "medium",
      topics: ["RCD oder LS"],
      intro: md`Tragen Sie ein, ob der RCD auslöst, und wer den Fehler abschaltet.`,
      parts: [
        { kind: "choice", prompt: "Gehäuse unter Spannung, Strom fließt über den Schutzleiter ab", options: WER, answer: 0, explain: "Strom am Wandler vorbei → **RCD**. Bei großem Fehlerstrom löst zusätzlich der LS aus." },
        { kind: "choice", prompt: "Im Netzteil berühren sich L und N (Kurzschluss)", options: WER, answer: 1, explain: "Alles kommt zurück → **LS** (Spule)." },
        { kind: "choice", prompt: "Zu viele Geräte an einem Stromkreis (Überlast)", options: WER, answer: 1, explain: "Alles kommt zurück → **LS** (Bimetall)." },
        { kind: "choice", prompt: "Marc bohrt eine Leitung an, fasst L an und steht auf dem Boden", options: WER, answer: 0, explain: "Strom über den Körper zur Erde → **RCD**." },
        {
          kind: "choice",
          prompt: "Selbstcheck: „Der LS denkt in Ampere, der RCD in Milliampere.“",
          options: [
            "Der LS misst den Strom selbst und schützt die Leitung (16 A); der RCD vergleicht hin und zurück und schützt den Menschen (30 mA).",
            "Beide machen dasselbe, nur unterschiedlich schnell.",
          ],
          answer: 0,
          explain: "LS und RCD ersetzen sich nicht – sie schützen verschiedene Dinge.",
        },
      ],
      hints: ["Fließt Strom zur Erde/über PE ab?", "Nur dann sieht der RCD eine Differenz.", "Schutzleiter und Mensch → RCD; Kurzschluss und Überlast → LS."],
    },
    {
      order: 5,
      title: "Der Gast am defekten Gerät (Thema 6)",
      difficulty: "medium",
      topics: ["I = U ÷ R", "Zonen"],
      intro: md`Ein Gast fasst ein defektes Gerät an, das Gehäuse steht unter 230 V. Weg Hand–Fuß, $R_K = 1150\,\Omega$.`,
      figure: { name: "koerperstrom" },
      parts: [
        { kind: "number", prompt: "a) Strom durch den Körper in mA", answer: 200, rel: 0.005, unit: "mA", solution: "230/1150*1000", explain: "$I = \\dfrac{230\\,\\text{V}}{1150\\,\\Omega} = 0{,}2\\,\\text{A} = 200\\,\\text{mA}$", mistakes: [{ value: 0.2, message: "Das ist der Wert in Ampere. Für das Diagramm brauchen Sie mA." }] },
        { kind: "choice", prompt: "b) Zone, wenn der Strom 1 s fließt", options: ZONEN, answer: 3, explain: "200 mA bei 1000 ms → **Zone 4**." },
        { kind: "choice", prompt: "b) Zone, wenn der RCD nach 0,04 s abschaltet", options: ZONEN, answer: 2, explain: "200 mA bei 40 ms → **Zone 3**." },
        {
          kind: "choice",
          prompt: "Selbstcheck: Wer darf an elektrischen Anlagen arbeiten?",
          options: ["nur Elektrofachkräfte", "jeder, der vorher den FI ausschaltet", "jeder mit einem Phasenprüfer"],
          answer: 0,
          explain: "Nur **Elektrofachkräfte** – und die arbeiten nach den fünf Sicherheitsregeln.",
        },
      ],
      hints: ["Ohmsches Gesetz.", "Im Diagramm: x = Strom in mA, y = Zeit in ms. 1 s = 1000 ms, 0,04 s = 40 ms.", "200 mA; bei 1000 ms und bei 40 ms ablesen."],
    },
    {
      order: 6,
      title: "Welche Größe ist gemeint? (Thema 1)",
      difficulty: "easy",
      topics: ["Leistungsarten"],
      intro: md`Welche Größe ist gemeint? Tragen Sie Größe, Einheit und den Teil des Bierglases zusammen.`,
      parts: [
        { kind: "choice", prompt: "wird im Gerät in Licht, Wärme oder Kälte umgesetzt", options: ["P · W · Bier", "Q · var · Schaum", "S · VA · ganzes Glas", "cos φ · ohne · Zapf-Qualität"], answer: 0, explain: "Wirkleistung **P** in **W** – das **Bier**." },
        { kind: "choice", prompt: "pendelt hin und her, belastet aber die Leitung", options: ["P · W · Bier", "Q · var · Schaum", "S · VA · ganzes Glas", "cos φ · ohne · Zapf-Qualität"], answer: 1, explain: "Blindleistung **Q** in **var** – der **Schaum**." },
        { kind: "choice", prompt: "gesamte Leistung, Maß für Leitung und Sicherung", options: ["P · W · Bier", "Q · var · Schaum", "S · VA · ganzes Glas", "cos φ · ohne · Zapf-Qualität"], answer: 2, explain: "Scheinleistung **S** in **VA** – das **ganze Glas**." },
        { kind: "choice", prompt: "Anteil der Wirkleistung an der Scheinleistung", options: ["P · W · Bier", "Q · var · Schaum", "S · VA · ganzes Glas", "cos φ · ohne · Zapf-Qualität"], answer: 3, explain: "Leistungsfaktor **cos φ**, ohne Einheit – die **Zapf-Qualität**." },
      ],
      hints: ["Bier – Schaum – Glas – Verhältnis.", "W für Wirk, var für Blind, VA für Schein.", "Die Sicherung sieht das ganze Glas."],
    },
  ]),
};
