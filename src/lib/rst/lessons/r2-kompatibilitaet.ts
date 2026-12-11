import { defineMathTasks, type MathLesson } from "@/lib/math/types";

const md = String.raw;

const URTEIL = ["passt", "passt nicht", "läuft, aber gebremst"];

/** Bestellung BB-2026-104733 von Herrn Hueske (Kennwerte wie im Unterricht). */
export const HUESKE_BESTELLUNG = md`| Bauteil | Modell | Kennwerte | Preis |
|---|---|---|---|
| CPU | AMD Ryzen 7 9800X3D | Sockel AM5; Speichertyp DDR5 | 390,00 € |
| Mainboard | MSI B650 Gaming Plus WIFI | Sockel AM5; ATX; 4 × DDR5 DIMM; M.2 PCIe 4.0 | 131,00 € |
| Arbeitsspeicher | Corsair Vengeance LPX 32 GB | DDR4-3600, DIMM | 285,00 € |
| Netzteil | be quiet! System Power 11 450W | 450 W; 2 × PCIe 6+2; 140 mm | 47,00 € |
| Gehäuse | ENDORFY Armis 100 Solid | ATX; Grafikkarte bis 335 mm; Kühler bis 165 mm; Netzteil bis 160 mm; ab Werk 1 Lüfter (hinten) | 40,00 € |
| CPU-Kühler | Noctua NH-D15 G2 | 168 mm hoch; Sockel AM4 und AM5 | 147,00 € |
| Grafikkarte | XFX Mercury RX 9070 XT OC | 360 mm; 3 × 8-Pin; empfohlenes Netzteil 800 W | 1.035,00 € |
| SSD | Samsung 9100 PRO 2 TB | M.2; PCIe 5.0 | 380,00 € |
| Lüfter | Arctic P14 PWM PST | 140 mm; 4-Pin; zusätzlich vorne | 8,00 € |
| | | **Summe** | **2.463,00 €** |`;

export const r2: MathLesson = {
  id: "r2",
  order: 2,
  label: "R2",
  title: "Passt alles zusammen?",
  subtitle: "Kennwerte vergleichen: Sockel, RAM-Typ, Maße, Netzteil – der Fall Hueske",
  theory: [
    {
      kind: "idea",
      title: "Jedes Teil einzeln „das Beste“ – und trotzdem passt nichts",
      md: md`Herr Hueske hat sich für 2.463 € einen Gaming-PC bestellt. Jedes Teil hat er einzeln nach Testberichten ausgesucht. Beim Zusammenbau: Der RAM geht nicht in den Steckplatz, die Grafikkarte stößt vorne ans Gehäuse.

Das Problem: **Ein Teil ist nur dann gut, wenn es zu den anderen passt.** Bauteile sind wie Puzzleteile – jedes hat **Kennwerte** (Sockel, Speichertyp, Maße, Leistung), und an jeder Verbindung müssen die Kennwerte **zusammenpassen**.

Deshalb prüft man **paarweise**: Mit welchen Teilen ist ein Bauteil verbunden, oder in welches wird es eingebaut? Für jedes Paar vergleicht man **beide Kennwerte**.`,
    },
    { kind: "figure", figure: { name: "kompatibilitaet", caption: "Welche Kennwerte an welcher Verbindung verglichen werden." } },
    {
      kind: "rule",
      title: "Die Prüfliste: Was muss zu was passen?",
      md: md`| Paar | Kennwert | passt, wenn … |
|---|---|---|
| CPU ↔ Mainboard | **Sockel** | gleicher Sockel, z. B. AM5 = AM5 |
| RAM ↔ Mainboard (und CPU) | **Speichertyp** und **Bauform** | gleicher DDR-Typ (DDR5 ≠ DDR4) und **DIMM** (Desktop) statt SO-DIMM (Notebook) |
| Mainboard ↔ Gehäuse | **Formfaktor** | Gehäuse nimmt die Board-Größe auf (ATX-Gehäuse für ATX-Board) |
| Grafikkarte ↔ Gehäuse | **Länge** | Kartenlänge ≤ max. Länge im Gehäuse |
| CPU-Kühler ↔ Gehäuse | **Höhe** | Kühlerhöhe ≤ max. Kühlerhöhe im Gehäuse |
| CPU-Kühler ↔ CPU | **Sockel** | Kühler unterstützt den Sockel |
| Netzteil ↔ Grafikkarte | **Leistung** und **Stecker** | Watt ≥ empfohlene Watt **und** genug 8-Pin-Stecker |
| Netzteil ↔ Gehäuse | **Länge** | Netzteillänge ≤ max. Länge im Gehäuse |
| SSD ↔ Mainboard | **M.2 / PCIe-Generation** | gleiche oder höhere Generation am Board – sonst läuft sie **gebremst** |`,
    },
    {
      kind: "example",
      title: "Beispiel: ein Büro-PC",
      md: md`Bestellt: CPU Sockel AM4, Mainboard Sockel AM5 mit DDR5, RAM DDR5-DIMM, Gehäuse „Kühler bis 160 mm“, Kühler 154 mm hoch.

| Paar | Vergleich | Ergebnis |
|---|---|---|
| CPU ↔ Mainboard | AM4 ↔ AM5 | **passt nicht** – CPU passt nicht in den Sockel |
| RAM ↔ Mainboard | DDR5-DIMM ↔ DDR5-DIMM | passt |
| Kühler ↔ Gehäuse | 154 mm ≤ 160 mm | passt (6 mm Luft) |

Lösung: entweder CPU **oder** Mainboard tauschen – aber dann wieder prüfen, ob RAM und Kühler zum neuen Teil passen!`,
    },
    {
      kind: "rule",
      title: "Gebremst ist kein Totalausfall",
      md: md`Manche Paare passen **mechanisch**, aber nicht optimal: Eine **PCIe-5.0-SSD** funktioniert in einem **PCIe-4.0-Steckplatz**, läuft dann aber nur mit PCIe-4.0-Tempo. Das ist kein Fehler, der den Bau verhindert – aber der Kunde hat für Leistung bezahlt, die er nicht nutzt. Im Kundengespräch erwähnen!`,
    },
    {
      kind: "pitfall",
      title: "Typische Fehler beim Prüfen",
      md: md`- **Nur eine Seite** anschauen: „Die Grafikkarte ist 360 mm lang“ sagt nichts – erst der Vergleich mit dem **Gehäuse** (bis 335 mm) zeigt den Fehler.
- **DDR4 und DDR5** sehen ähnlich aus, haben aber die Kerbe an einer anderen Stelle – sie passen **nicht** in den falschen Steckplatz, „auch nicht mit Druck“.
- Beim Netzteil nur die **Watt** prüfen und die **Stecker** vergessen (Grafikkarte braucht z. B. 3 × 8-Pin).
- Ein Ersatzteil wählen und **nicht nochmal prüfen**: Das neue Netzteil muss auch ins **Gehäuse** passen.`,
    },
  ],
  tasks: defineMathTasks("r2", [
    {
      order: 1,
      title: "Welcher Kennwert entscheidet?",
      difficulty: "easy",
      topics: ["Kennwerte", "Kompatibilität"],
      intro: md`Welchen Kennwert vergleichen Sie für das Paar?`,
      parts: [
        { kind: "choice", prompt: "CPU ↔ Mainboard", options: ["Sockel", "Länge in mm", "Leistung in W"], answer: 0, explain: "Die CPU muss in den **Sockel** des Mainboards passen, z. B. AM5." },
        { kind: "choice", prompt: "Grafikkarte ↔ Gehäuse", options: ["Speichertyp", "Länge in mm", "Sockel"], answer: 1, explain: "Die **Länge** der Karte muss kleiner oder gleich der maximalen Länge im Gehäuse sein." },
        { kind: "choice", prompt: "Arbeitsspeicher ↔ Mainboard", options: ["DDR-Typ und Bauform (DIMM)", "Höhe in mm", "Anzahl der Lüfter"], answer: 0, explain: "**DDR-Typ** (DDR4/DDR5) und **Bauform** (DIMM für Desktop, SO-DIMM für Notebooks) müssen gleich sein." },
        { kind: "choice", prompt: "Netzteil ↔ Grafikkarte", options: ["Watt und 8-Pin-Stecker", "nur die Länge", "der Sockel"], answer: 0, explain: "Das Netzteil braucht **genug Leistung** (empfohlene Watt) **und genug Stecker**." },
      ],
      hints: ["Was muss physisch ineinanderpassen, was muss in den Platz passen, was muss genug Strom liefern?", "Ineinander: Sockel und RAM-Typ. In den Platz: Maße. Strom: Watt und Stecker.", "Sockel – Länge – DDR-Typ/DIMM – Watt und Stecker."],
    },
    {
      order: 2,
      title: "Fall Hueske: Was passt, was nicht?",
      difficulty: "medium",
      topics: ["Fall Hueske", "Kennwerte vergleichen"],
      intro: md`Herr Hueskes Bestellung:

${HUESKE_BESTELLUNG}

Prüfen Sie die Paare.`,
      parts: [
        { kind: "choice", prompt: "CPU ↔ Mainboard", options: URTEIL, answer: 0, explain: "Sockel AM5 ↔ AM5 – **passt**. (Darum ging die CPU problemlos rein.)" },
        { kind: "choice", prompt: "Arbeitsspeicher ↔ Mainboard", options: URTEIL, answer: 1, explain: "RAM ist **DDR4**, das Board hat **DDR5**-Steckplätze – **passt nicht**, auch nicht mit Druck." },
        { kind: "choice", prompt: "Grafikkarte ↔ Gehäuse", options: URTEIL, answer: 1, explain: "Karte **360 mm**, Gehäuse nur **bis 335 mm** – **passt nicht** (25 mm zu lang)." },
        { kind: "choice", prompt: "CPU-Kühler ↔ Gehäuse", options: URTEIL, answer: 1, explain: "Kühler **168 mm** hoch, Gehäuse nur **bis 165 mm** – **passt nicht** (3 mm zu hoch)." },
        { kind: "choice", prompt: "Netzteil ↔ Grafikkarte", options: URTEIL, answer: 1, explain: "**450 W** statt empfohlener **800 W** und nur **2 × PCIe 6+2** statt **3 × 8-Pin** – **passt nicht**." },
        { kind: "choice", prompt: "SSD ↔ Mainboard", options: URTEIL, answer: 2, explain: "PCIe-**5.0**-SSD im PCIe-**4.0**-Steckplatz: funktioniert, **läuft aber gebremst**." },
      ],
      hints: [
        "Gehen Sie die Tabelle Zeile für Zeile durch und vergleichen Sie jeweils **beide** Kennwerte.",
        "Achten Sie auf DDR4/DDR5, auf mm-Angaben beim Gehäuse und auf „empfohlenes Netzteil“ bei der Grafikkarte.",
        "Vier Paare passen nicht: RAM, Grafikkarte, Kühler, Netzteil. Die SSD läuft gebremst.",
      ],
    },
    {
      order: 3,
      title: "Wie viel fehlt?",
      difficulty: "easy",
      topics: ["Fall Hueske", "Maße", "Leistung"],
      intro: md`Nutzen Sie die Bestellung von Herrn Hueske aus der vorigen Aufgabe.

${HUESKE_BESTELLUNG}`,
      parts: [
        { kind: "number", prompt: "Um wie viel mm ist die Grafikkarte zu lang für das Gehäuse?", answer: 25, unit: "mm", solution: "25", explain: "$360\\,\\text{mm} - 335\\,\\text{mm} = 25\\,\\text{mm}$", mistakes: [{ value: 695, message: "Nicht addieren – die Differenz zeigt, wie viel zu lang die Karte ist." }] },
        { kind: "number", prompt: "Um wie viel mm ist der CPU-Kühler zu hoch?", answer: 3, unit: "mm", solution: "3", explain: "$168\\,\\text{mm} - 165\\,\\text{mm} = 3\\,\\text{mm}$ – schon 3 mm reichen, damit die Seitenwand nicht zugeht." },
        { kind: "number", prompt: "Wie viel Watt fehlen dem Netzteil bis zur Empfehlung der Grafikkarte?", answer: 350, unit: "W", solution: "350", explain: "$800\\,\\text{W} - 450\\,\\text{W} = 350\\,\\text{W}$ – das Netzteil hat nicht einmal 60 % der empfohlenen Leistung." },
        { kind: "number", prompt: "Wie viele 8-Pin-Stromanschlüsse fehlen für die Grafikkarte?", answer: 1, solution: "1", explain: "Die Karte braucht **3 × 8-Pin**, das Netzteil hat nur **2 × PCIe 6+2** → **1** fehlt." },
      ],
      hints: ["Immer: Wert des Bauteils minus Grenze bzw. Empfehlung minus vorhanden.", "Grafikkarte 360 mm, Gehäuse bis 335 mm; Kühler 168 mm, Gehäuse bis 165 mm.", "25 mm, 3 mm, 800 − 450 W, 3 − 2 Stecker."],
    },
    {
      order: 4,
      title: "Das richtige Ersatzteil",
      difficulty: "hard",
      topics: ["Fall Hueske", "Ersatzteile", "Katalog"],
      intro: md`Auszug aus dem Katalog der ByteBude:

| Nr. | Modell | Kennwerte | Preis |
|---|---|---|---|
| R1 | Kingston FURY Impact 2 × 16 GB | DDR5-6400; **SO-DIMM** (Notebook) | 899,69 € |
| R2 | G.Skill Ripjaws V 2 × 16 GB | DDR4-3600; DIMM | 258,00 € |
| R3 | Kingston FURY Beast 2 × 16 GB | DDR5-5600; DIMM | 659,00 € |
| G1 | Zalman P30 Air | nur Micro-ATX; Grafikkarte bis 392 mm; Kühler bis 181 mm | 89,70 € |
| G2 | DeepCool CC560 V2 | ATX; Grafikkarte bis 370 mm; Kühler bis 165 mm; Netzteil bis 170 mm | 63,90 € |
| G3 | Fractal Design Pop Air | ATX; Grafikkarte bis 405 mm; Kühler bis 170 mm; Netzteil bis 170 mm; ab Werk 3 Lüfter | 79,90 € |
| N1 | be quiet! System Power 11 750W | 750 W; 3 × PCIe 6+2; 140 mm | 74,61 € |
| N2 | be quiet! Dark Power 13 850W | 850 W; 4 × PCIe 6+2; **175 mm** | 241,18 € |
| N3 | be quiet! Pure Power 12 850W | 850 W; 3 × PCIe 6+2; 160 mm | 99,90 € |

Herr Hueske behält Mainboard (ATX, DDR5), Grafikkarte (360 mm, 800 W, 3 × 8-Pin) und Kühler (168 mm). Welche Teile passen?`,
      parts: [
        { kind: "choice", prompt: "Neuer Arbeitsspeicher", options: ["R1", "R2", "R3"], answer: 2, explain: "**R3**: DDR5 **und** DIMM. R1 ist SO-DIMM (Notebook), R2 ist DDR4." },
        { kind: "choice", prompt: "Neues Gehäuse", options: ["G1", "G2", "G3"], answer: 2, explain: "**G3**: ATX, Karte bis 405 mm ≥ 360 mm, Kühler bis 170 mm ≥ 168 mm. G1 nimmt kein ATX-Board, bei G2 ist der Kühler mit 168 mm zu hoch (bis 165 mm)." },
        {
          kind: "choice",
          prompt: "Neues Netzteil (es kommt ins neue Gehäuse)",
          options: ["N1", "N2", "N3"],
          answer: 2,
          explain: "**N3**: 850 W ≥ 800 W, 3 Stecker, 160 mm ≤ 170 mm. N1 hat nur 750 W, N2 ist mit 175 mm zu lang für das Gehäuse.",
        },
        {
          kind: "number",
          prompt: "Das neue Gehäuse hat 3 Lüfter ab Werk, der Zusatzlüfter geht zurück. Um wie viel Euro ändert sich der Preis durch RAM, Gehäuse, Netzteil und Lüfter zusammen? (Neupreis minus Rückgabepreis, Rückgabe negativ)",
          answer: 458.8,
          digits: 2,
          unit: "€",
          solution: "(659-285)+(79,9-40)+(99,9-47)-8",
          explain: md`- RAM: $659{,}00 - 285{,}00 = +374{,}00$ €
- Gehäuse: $79{,}90 - 40{,}00 = +39{,}90$ €
- Netzteil: $99{,}90 - 47{,}00 = +52{,}90$ €
- Lüfter zurück: $-8{,}00$ €

Summe: $+458{,}80$ € → neuer Gesamtpreis $2.463{,}00 + 458{,}80 = 2.921{,}80$ €.`,
          mistakes: [
            { value: 466.8, message: "Fast – der Zusatzlüfter geht zurück, das sind −8,00 €." },
            { value: 1050.8, message: "Das ist die Summe der neuen Preise. Gefragt ist die Differenz: Neupreis minus Rückgabepreis." },
          ],
        },
      ],
      hints: [
        "Prüfen Sie jedes Ersatzteil gegen **alle** Teile, die es berührt – auch das neue Netzteil gegen das neue Gehäuse.",
        "RAM: DDR5 + DIMM. Gehäuse: ATX, ≥ 360 mm Karte, ≥ 168 mm Kühler. Netzteil: ≥ 800 W, 3 Stecker, ≤ 170 mm.",
        "R3, G3, N3. Kosten: (659 − 285) + (79,90 − 40) + (99,90 − 47) − 8.",
      ],
    },
  ]),
};
