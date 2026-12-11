import { defineMathTasks, type MathLesson } from "@/lib/math/types";

const md = String.raw;

const SCHUTZ = ["NH-Sicherung im Hausanschluss", "Stromzähler", "Fehlerstromschutzschalter (RCD)", "Leitungsschutzschalter (LS)"];
const LEITER = ["L1", "L2", "L3"];

export const e3: MathLesson = {
  id: "e3",
  order: 3,
  label: "E3",
  title: "Plan und Schutzorgane",
  subtitle: "Weg des Stroms, wer schützt was, Stromkreise auf L1 bis L3 verteilen",
  theory: [
    {
      kind: "idea",
      title: "Marc dachte: drei Sicherungen. Es sind viel mehr.",
      md: md`Marc sieht im Kasten nur drei große Sicherungen. Im Plan des Elektrikers stehen aber viele Kästchen. Das ist Absicht: Elektrische Anlagen sind **gestaffelt** geschützt, wie eine Burg mit mehreren Mauern. Jede Ebene schützt **ihren** Abschnitt:

- ganz vorne die **NH-Sicherungen** für die Zuleitung ins Haus,
- dann für jede Gruppe ein **RCD**, der auf Menschen aufpasst,
- dann für jeden einzelnen Stromkreis ein **LS-Schalter** für dessen Leitung.

Weil jeder Stromkreis seinen eigenen LS hat, legt ein Fehler nur **seinen** Bereich lahm. Fliegt der LS von K3, laufen K1, K2 und der Rest weiter.`,
    },
    { kind: "figure", figure: { name: "anlage", caption: "Marcs Anlage (vereinfacht nach dem Plan von Elektro Schmitz): HAK → Zähler → RCD → LS → Steckdosen." } },
    {
      kind: "rule",
      title: "Der Weg des Stroms",
      md: md`**Netz → Hausanschlusskasten (NH-Sicherungen) → Zähler → RCD → LS → Leitung → Steckdose → Gerät**

| Bauteil im Plan | Kennzeichen | Aufgabe |
|---|---|---|
| Hausanschlusskasten (HAK) | 3 × NH 35 A gG | schützt die Zuleitung ins Gebäude; je Außenleiter höchstens 35 A |
| Stromzähler | kWh | misst die verbrauchte Energie – schützt nichts |
| RCD (FI-Schalter) | -F01, -F02, $I_{\Delta n} = 30\,\text{mA}$ | schützt **Menschen** bei Fehlerströmen |
| Leitungsschutzschalter | -F03 … -F09, **B16** | schützt die **Leitung** eines Stromkreises vor Überlast und Kurzschluss |
| Stromkreis | K1 … K7 | eigene Leitung mit eigenen Steckdosen |`,
    },
    {
      kind: "rule",
      title: "Leitungen im Plan lesen",
      md: md`**NYM-J 3 × 2,5 mm²**: Mantelleitung mit **3 Adern** (L, N, PE) mit je **2,5 mm²** Querschnitt – typisch für einen Steckdosenkreis mit B16. „-J“ heißt: mit grün-gelbem Schutzleiter.

**NYM-J 5 × 16 mm²**: die Zuleitung zur Unterverteilung mit **L1, L2, L3, N und PE**.

Im Plan steht hinter jedem LS, an welchem Außenleiter er hängt: K1 (L1), K2 (L2), K3 (L3), K4 (L1) …`,
    },
    {
      kind: "rule",
      title: "Stromkreise auf die Außenleiter verteilen",
      md: md`Jeder Außenleiter hat seine eigene 35-A-NH-Sicherung. Die Last soll deshalb **gleichmäßig** auf L1, L2 und L3 verteilt werden – wie Gewicht auf drei Regalbretter.

So prüfen Sie einen neuen Stromkreis:
1. Für **jeden** Außenleiter: bisherige Last + neuer Strom.
2. Alle Ergebnisse mit 35 A vergleichen.
3. Den Außenleiter wählen, der unter 35 A bleibt – am besten den mit der **größten Reserve**.`,
    },
    {
      kind: "example",
      title: "Ein neuer Stromkreis K8 mit 9,4 A",
      md: md`Bisher: L1 = 27,0 A, L2 = 21,5 A, L3 = 26,2 A. Je Außenleiter höchstens 35 A.

| Außenleiter | neu | Ergebnis |
|---|---|---|
| L1 | $27{,}0 + 9{,}4 = 36{,}4\,\text{A}$ | über 35 A ✗ |
| L2 | $21{,}5 + 9{,}4 = 30{,}9\,\text{A}$ | passt ✓ (4,1 A Reserve) |
| L3 | $26{,}2 + 9{,}4 = 35{,}6\,\text{A}$ | über 35 A ✗ |

→ K8 kommt an **L2**.`,
    },
    {
      kind: "rule",
      title: "Wie viele Spielerplätze an einen B16?",
      md: md`Ein Platz = 1 PC + 2 Monitore. Erst den Strom **eines Platzes** bestimmen, dann:
$$n = \frac{16\,\text{A}}{I_\text{Platz}} \quad \text{→ abrunden}$$
Beispiel: $I_\text{Platz} = 5{,}49\,\text{A} + 2 \cdot 0{,}12\,\text{A} = 5{,}73\,\text{A}$, $n = 16 \div 5{,}73 = 2{,}79$ → **2 Plätze** pro Stromkreis.`,
    },
    {
      kind: "pitfall",
      title: "Typische Fehler",
      md: md`- Der **Zähler** ist kein Schutzorgan. Er misst nur, wie viel Energie verbraucht wird.
- Die **Summe** aller Ströme mit $3 \cdot 35\,\text{A}$ vergleichen reicht nicht – jeder Außenleiter für sich muss unter 35 A bleiben.
- Bei der Anzahl der Plätze immer **abrunden**.
- Die Rechnung gilt für den laufenden Betrieb. Beim **Einschalten** fließt kurz ein Vielfaches – dazu mehr in E4.`,
    },
  ],
  tasks: defineMathTasks("e3", [
    {
      order: 1,
      title: "Wer schützt was?",
      difficulty: "easy",
      topics: ["Schutzorgane", "gestaffelter Schutz"],
      intro: md`Ordnen Sie zu, welches Bauteil gemeint ist.`,
      parts: [
        { kind: "choice", prompt: "schützt die Zuleitung ins Gebäude, je Außenleiter 35 A", options: SCHUTZ, answer: 0, explain: "Die **NH-Sicherungen** im Hausanschlusskasten." },
        { kind: "choice", prompt: "misst die verbrauchte Energie in kWh", options: SCHUTZ, answer: 1, explain: "Der **Zähler** – er schützt nichts." },
        { kind: "choice", prompt: "schützt den Menschen, schaltet schon bei 30 mA Fehlerstrom ab", options: SCHUTZ, answer: 2, explain: "Der **RCD** (FI-Schalter)." },
        { kind: "choice", prompt: "schützt die Leitung eines einzelnen Stromkreises vor Überlast und Kurzschluss", options: SCHUTZ, answer: 3, explain: "Der **Leitungsschutzschalter**, z. B. B16." },
      ],
      hints: ["Von außen nach innen: Hausanschluss, Zähler, RCD, LS.", "Welches Bauteil hat eine Einheit in kWh, welches in mA, welches in A pro Stromkreis?", "NH = Zuleitung, Zähler = Messen, RCD = Mensch, LS = Leitung."],
    },
    {
      order: 2,
      title: "Den Weg des Stroms verfolgen",
      difficulty: "easy",
      topics: ["Plan lesen", "Reihenfolge"],
      intro: md`Der Strom kommt aus dem Netz und fließt zur Steckdose eines Spielerplatzes. Welches Bauteil durchläuft er als …`,
      figure: { name: "anlage" },
      parts: [
        { kind: "choice", prompt: "1. Bauteil", options: SCHUTZ, answer: 0, explain: "Zuerst der **Hausanschlusskasten** mit den NH-Sicherungen." },
        { kind: "choice", prompt: "2. Bauteil", options: SCHUTZ, answer: 1, explain: "Dann der **Zähler**." },
        { kind: "choice", prompt: "3. Bauteil", options: SCHUTZ, answer: 2, explain: "Dann der **RCD**, der eine ganze Gruppe von Stromkreisen überwacht." },
        { kind: "choice", prompt: "4. Bauteil", options: SCHUTZ, answer: 3, explain: "Zuletzt der **LS** des einzelnen Stromkreises – danach kommen Leitung und Steckdose." },
      ],
      hints: ["Im Plan von oben nach unten bzw. von links nach rechts lesen.", "Der RCD sitzt vor mehreren LS, er überwacht eine Gruppe.", "HAK → Zähler → RCD → LS."],
    },
    {
      order: 3,
      title: "Marcs Plan lesen",
      difficulty: "medium",
      topics: ["Plan lesen", "Leitungsbezeichnung", "DIN 18015-2"],
      intro: md`Nutzen Sie den Plan.`,
      figure: { name: "anlage" },
      parts: [
        { kind: "choice", prompt: "An welchem Außenleiter hängt K5?", options: LEITER, answer: 1, explain: "Unter K5 steht **L2**." },
        {
          kind: "choice",
          prompt: "Welche Stromkreise schaltet RCD 1 ab, wenn er auslöst?",
          options: ["K1 bis K6", "nur K1", "K1 bis K7", "nur K7"],
          answer: 0,
          explain: "Hinter RCD 1 hängen alle Spielerplätze **K1 bis K6**. K7 hängt an RCD 2.",
        },
        {
          kind: "choice",
          prompt: "Was bedeutet NYM-J 3 × 2,5 mm²?",
          options: ["3 Adern (L, N, PE) mit je 2,5 mm²", "3 Leitungen mit zusammen 2,5 mm²", "3 Außenleiter L1, L2, L3"],
          answer: 0,
          explain: "Drei Adern je 2,5 mm²: Außenleiter, Neutralleiter und Schutzleiter.",
        },
        {
          kind: "number",
          prompt: "Wie viele Stromkreise dürfen nach DIN 18015-2 höchstens an einem **4-poligen** RCD hängen?",
          answer: 6,
          solution: "6",
          explain: "Höchstens **6** Stromkreise an einem 4-poligen RCD, an einem 2-poligen höchstens 2. Bei Marc: K1–K6 an RCD 1.",
        },
      ],
      hints: ["Unter jedem LS steht der Außenleiter in Klammern.", "Ein RCD schaltet alles ab, was hinter ihm hängt.", "4-polig: höchstens 6 Kreise, 2-polig: höchstens 2."],
    },
    {
      order: 4,
      title: "An welchen Außenleiter?",
      difficulty: "medium",
      topics: ["Außenleiter verteilen", "35 A je Außenleiter"],
      intro: md`Ein neuer Stromkreis K8 trägt im Betrieb $9{,}4\,\text{A}$. Auf den Außenleitern liegen schon L1 = 27,0 A, L2 = 21,5 A und L3 = 26,2 A. Jede NH-Sicherung hat 35 A.`,
      parts: [
        { kind: "number", prompt: "Last auf L1 mit K8", answer: 36.4, rel: 0.002, unit: "A", solution: "27+9,4", explain: "$27{,}0 + 9{,}4 = 36{,}4\\,\\text{A}$ – über 35 A." },
        { kind: "number", prompt: "Last auf L2 mit K8", answer: 30.9, rel: 0.002, unit: "A", solution: "21,5+9,4", explain: "$21{,}5 + 9{,}4 = 30{,}9\\,\\text{A}$ – passt." },
        { kind: "number", prompt: "Last auf L3 mit K8", answer: 35.6, rel: 0.002, unit: "A", solution: "26,2+9,4", explain: "$26{,}2 + 9{,}4 = 35{,}6\\,\\text{A}$ – über 35 A." },
        { kind: "choice", prompt: "An welchen Außenleiter kommt K8?", options: LEITER, answer: 1, explain: "Nur bei **L2** bleibt die Last unter 35 A (4,1 A Reserve)." },
      ],
      hints: ["Für jeden Außenleiter: bisherige Last + 9,4 A.", "Dann mit 35 A vergleichen.", "Nur einer bleibt unter 35 A."],
    },
    {
      order: 5,
      title: "Spielerplätze an einem B16",
      difficulty: "medium",
      topics: ["Strom je Platz", "abrunden"],
      intro: md`Ein Spielerplatz besteht aus 1 Gaming-PC ($I = 5{,}49\,\text{A}$) und 2 Monitoren (je $0{,}12\,\text{A}$). Ein Stromkreis ist mit B16 abgesichert.`,
      parts: [
        {
          kind: "number",
          prompt: "Strom eines Spielerplatzes",
          answer: 5.73,
          rel: 0.005,
          unit: "A",
          solution: "5,49+2*0,12",
          explain: "$I_\\text{Platz} = 5{,}49\\,\\text{A} + 2 \\cdot 0{,}12\\,\\text{A} = 5{,}73\\,\\text{A}$",
          mistakes: [{ value: 5.61, message: "Es sind zwei Monitore pro Platz." }],
        },
        {
          kind: "number",
          prompt: "Wie viele **komplette** Plätze passen an den B16?",
          answer: 2,
          solution: "2",
          explain: "$16 \\div 5{,}73 = 2{,}79$ → **2 Plätze**. Drei Plätze wären 17,2 A.",
          mistakes: [{ value: 3, message: "Aufgerundet! 3 Plätze ziehen 17,2 A – mehr als 16 A." }],
        },
        {
          kind: "number",
          prompt: "Wie viel Reserve bleibt mit dieser Anzahl bis 16 A?",
          answer: 16 - 2 * 5.73,
          rel: 0.01,
          unit: "A",
          solution: "16-2*5,73",
          explain: "$16 - 2 \\cdot 5{,}73 = 4{,}54\\,\\text{A}$",
        },
      ],
      hints: ["Erst den Strom eines Platzes, dann teilen.", "I_Platz = I_PC + 2 · I_Monitor, n = 16 A ÷ I_Platz.", "5,73 A; 16 ÷ 5,73 = 2,79 → abrunden."],
    },
    {
      order: 6,
      title: "Die Belastung je Außenleiter",
      difficulty: "hard",
      topics: ["Außenleiter verteilen", "Planung"],
      intro: md`Im Loft hängen 6 Stromkreise mit je 2 Spielerplätzen ($2 \cdot 5{,}73\,\text{A}$) wie im Plan: K1 und K4 an L1, K2 und K5 an L2, K3 und K6 an L3. An K7 (L3) hängen Server und Klima mit zusammen $11{,}3\,\text{A}$.`,
      figure: { name: "anlage" },
      parts: [
        { kind: "number", prompt: "Strom auf L1", answer: 4 * 5.73, rel: 0.005, unit: "A", solution: "4*5,73", explain: "K1 + K4 = 4 Plätze: $4 \\cdot 5{,}73 = 22{,}92\\,\\text{A}$" },
        { kind: "number", prompt: "Strom auf L3", answer: 4 * 5.73 + 11.3, rel: 0.005, unit: "A", solution: "4*5,73+11,3", explain: "K3 + K6 + K7: $22{,}92 + 11{,}3 = 34{,}22\\,\\text{A}$ – knapp unter 35 A." },
        {
          kind: "choice",
          prompt: "Wo würden Sie einen weiteren Stromkreis mit 5 A anschließen?",
          options: ["an L1 oder L2 (je 22,9 A + 5 A = 27,9 A)", "an L3", "egal, insgesamt sind ja 105 A frei"],
          answer: 0,
          explain: "L3 hätte mit 5 A mehr 39,2 A – zu viel. L1 und L2 haben noch genug Reserve.",
        },
      ],
      hints: ["Zählen Sie, welche Stromkreise an welchem Außenleiter hängen.", "Je Stromkreis 2 Plätze = 11,46 A. L3 trägt zusätzlich K7.", "L1 = 2 · 11,46 A, L3 = 2 · 11,46 A + 11,3 A."],
    },
  ]),
};

