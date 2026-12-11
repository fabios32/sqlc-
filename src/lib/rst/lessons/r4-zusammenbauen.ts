import { defineMathTasks, type MathLesson } from "@/lib/math/types";

const md = String.raw;

const KATALOG = md`| Nr. | Modell | Kennwerte | Preis |
|---|---|---|---|
| C1 | AMD Ryzen 7 9700X | Sockel AM5; DDR5; ohne Kühler | 299,00 € |
| C2 | AMD Ryzen 7 5800X3D | Sockel AM4; DDR4; ohne Kühler | 324,80 € |
| MB1 | ASUS TUF Gaming B650-Plus WIFI | Sockel AM5; ATX; 4 × DDR5 DIMM | 141,90 € |
| MB2 | MSI MPG B550 Gaming Plus | Sockel AM4; ATX; 4 × DDR4 DIMM | 138,35 € |
| R1 | Kingston FURY Impact 2 × 16 GB | DDR5; SO-DIMM (Notebook) | 899,69 € |
| R2 | G.Skill Ripjaws V 2 × 16 GB | DDR4; DIMM | 258,00 € |
| R3 | Kingston FURY Beast 2 × 16 GB | DDR5; DIMM | 659,00 € |
| GK1 | Sapphire Pulse RX 9070 XT | 320 mm; 2 × 8-Pin; empfohlen 750 W | 999,00 € |
| GK2 | XFX Swift RX 9060 XT | 270 mm; empfohlen 550 W | 651,90 € |
| KÜ1 | be quiet! Pure Rock 3 | 154 mm hoch; AM4 und AM5 | 34,90 € |
| G1 | Zalman P30 Air | nur Micro-ATX; GPU bis 392 mm; Kühler bis 181 mm | 89,70 € |
| G2 | DeepCool CC560 V2 | ATX; GPU bis 370 mm; Kühler bis 165 mm; Netzteil bis 170 mm | 63,90 € |
| N1 | be quiet! System Power 11 750W | 750 W; 3 × PCIe 6+2; 140 mm | 74,61 € |
| S1 | Samsung 990 PRO 2 TB | M.2; PCIe 4.0 | 429,00 € |`;

export const r4: MathLesson = {
  id: "r4",
  order: 4,
  label: "R4",
  title: "PC zusammenstellen und bauen",
  subtitle: "Teile nach Bedarf und Budget auswählen, Einbaureihenfolge",
  theory: [
    {
      kind: "idea",
      title: "Vom Wunsch zum fertigen PC",
      md: md`Erst **fragen** (Zweck, Budget – siehe R3), dann **auswählen**, dann **prüfen** (R2), dann **bauen**. Wer gleich Teile in den Warenkorb legt, landet schnell beim Fall Hueske.

Beim Auswählen hilft eine feste Reihenfolge: **CPU → Mainboard → RAM → Grafikkarte → Kühler → Gehäuse → Netzteil → SSD.** Jedes neue Teil wird gleich gegen die schon gewählten geprüft.`,
    },
    {
      kind: "rule",
      title: "Teile auswählen – Schritt für Schritt",
      md: md`1. **CPU** nach Zweck und Plattform (Sockel, DDR-Typ).
2. **Mainboard** mit **gleichem Sockel** und **gleichem RAM-Typ**.
3. **RAM**: DDR-Typ wie das Board, **DIMM**.
4. **Grafikkarte** nach Zweck und **Budget** – oft das teuerste Teil.
5. **Kühler**: passender Sockel; CPUs „ohne Kühler“ brauchen einen!
6. **Gehäuse**: Formfaktor, GPU-Länge, Kühlerhöhe, Netzteillänge.
7. **Netzteil**: Watt ≥ Empfehlung der Grafikkarte, genug Stecker, Länge passt ins Gehäuse.
8. **SSD**: M.2-Platz am Board.

Zum Schluss **alle Preise addieren** und mit dem Budget vergleichen.`,
    },
    {
      kind: "rule",
      title: "Einbaureihenfolge",
      md: md`1. **Sicherheit**: Netzstecker gezogen, Arbeitsplatz frei, **elektrostatisch entladen** (Erdung/ESD-Armband).
2. **Außerhalb des Gehäuses** auf dem Mainboard: **CPU** einsetzen → **Wärmeleitpaste** und **CPU-Kühler** → **RAM** → **M.2-SSD**.
3. **Mainboard ins Gehäuse** schrauben (I/O-Blende, Abstandshalter).
4. **Netzteil** einbauen.
5. **Grafikkarte** in den PCIe-Slot – kommt spät, weil sie groß ist und den Platz versperrt.
6. **Kabel** anschließen: 24-Pin, CPU-8-Pin, PCIe-Strom zur GPU, Lüfter, Front-Panel.
7. **Erster Start / Test** (BIOS: werden CPU, RAM und SSD erkannt?), dann Betriebssystem installieren.`,
    },
    {
      kind: "pitfall",
      title: "Typische Fehler",
      md: md`- CPU „ohne Kühler“ gekauft und **keinen Kühler** bestellt.
- **Billigstes** Teil gewählt, das aber nicht passt (z. B. Micro-ATX-Gehäuse für ATX-Board).
- Grafikkarte **zuerst** eingebaut – dann kommt man nicht mehr an RAM und Stecker.
- Den **CPU-8-Pin-Stecker** oder den **PCIe-Strom** der Grafikkarte vergessen – der PC startet nicht oder zeigt kein Bild.`,
    },
  ],
  tasks: defineMathTasks("r4", [
    {
      order: 1,
      title: "Einen Gaming-PC zusammenstellen",
      difficulty: "hard",
      topics: ["Zusammenstellen", "Kompatibilität", "Budget"],
      intro: md`Eine Kundin möchte einen Gaming-PC für Full HD. Wünsche: aktuelle Plattform **AM5 mit DDR5**, **Budget höchstens 2.400 €**. Wählen Sie aus dem Katalog **das passende und jeweils günstigste** Teil.

${KATALOG}`,
      parts: [
        { kind: "choice", prompt: "CPU", options: ["C1", "C2"], answer: 0, explain: "**C1**: Sockel AM5 und DDR5 – wie gewünscht. C2 ist AM4/DDR4." },
        { kind: "choice", prompt: "Mainboard", options: ["MB1", "MB2"], answer: 0, explain: "**MB1**: AM5 und DDR5, passt zu C1. MB2 hat Sockel AM4." },
        { kind: "choice", prompt: "Arbeitsspeicher", options: ["R1", "R2", "R3"], answer: 2, explain: "**R3**: DDR5 **und** DIMM. R1 ist SO-DIMM (Notebook), R2 ist DDR4." },
        {
          kind: "choice",
          prompt: "Grafikkarte (Budget beachten!)",
          options: ["GK1", "GK2"],
          answer: 1,
          explain: "Mit GK1 läge der PC bei 2.701,31 € – über dem Budget. **GK2** reicht für Full HD und hält das Budget ein.",
        },
        { kind: "choice", prompt: "Gehäuse", options: ["G1", "G2"], answer: 1, explain: "**G2**: ATX, GPU 270 ≤ 370 mm, Kühler 154 ≤ 165 mm, Netzteil 140 ≤ 170 mm. G1 nimmt nur Micro-ATX." },
        {
          kind: "number",
          prompt: "Gesamtpreis mit C1, MB1, R3, GK2, KÜ1, G2, N1 und S1",
          answer: 2354.21,
          digits: 2,
          unit: "€",
          solution: "299+141,9+659+651,9+34,9+63,9+74,61+429",
          explain: md`$299{,}00 + 141{,}90 + 659{,}00 + 651{,}90 + 34{,}90 + 63{,}90 + 74{,}61 + 429{,}00 = 2.354{,}21$ € → unter 2.400 € ✓

Kühler KÜ1 nicht vergessen – C1 kommt **ohne Kühler**. Netzteil N1: 750 W ≥ 550 W.`,
          mistakes: [{ value: 2319.31, message: "Der Kühler fehlt – die CPU wird ohne Kühler geliefert (34,90 €)." }],
        },
      ],
      hints: [
        "Erst CPU nach Wunsch (AM5, DDR5), dann jedes weitere Teil gegen die schon gewählten prüfen.",
        "RAM: DDR5 und DIMM. Gehäuse: muss ATX aufnehmen. Grafikkarte: Rechnen Sie mit beiden Karten den Gesamtpreis aus.",
        "C1, MB1, R3, GK2, G2; Summe aller acht Preise.",
      ],
    },
    {
      order: 2,
      title: "In welcher Reihenfolge bauen?",
      difficulty: "medium",
      topics: ["Zusammenbau", "Einbaureihenfolge", "ESD"],
      intro: md`Sie bauen den PC aus der vorigen Aufgabe zusammen.`,
      parts: [
        {
          kind: "choice",
          prompt: "Was machen Sie ganz zuerst?",
          options: ["Netzstecker ziehen und sich elektrostatisch entladen", "Grafikkarte einstecken", "Windows installieren"],
          answer: 0,
          explain: "Zuerst **Sicherheit**: spannungsfrei arbeiten und **ESD** vermeiden – eine statische Entladung kann Bauteile zerstören.",
        },
        {
          kind: "choice",
          prompt: "Was bauen Sie auf dem Mainboard ein, **bevor** es ins Gehäuse kommt?",
          options: ["CPU, Kühler, RAM und M.2-SSD", "Netzteil und Grafikkarte", "nur die Gehäuselüfter"],
          answer: 0,
          explain: "Außerhalb des Gehäuses kommt man gut an alles: **CPU → Wärmeleitpaste/Kühler → RAM → M.2-SSD**.",
        },
        {
          kind: "choice",
          prompt: "Warum kommt die Grafikkarte erst spät?",
          options: ["Sie ist groß und versperrt den Zugang zu RAM, SSD und Steckern.", "Sie braucht den Kühler als Halterung.", "Sie darf erst nach Windows eingebaut werden."],
          answer: 0,
          explain: "Die Grafikkarte ist das **größte** Teil – vorher eingebaut, kommt man an vieles nicht mehr heran.",
        },
        {
          kind: "choice",
          prompt: "Der PC zeigt beim ersten Start kein Bild, Lüfter drehen. Was prüfen Sie zuerst?",
          options: ["Ob der PCIe-Strom an der Grafikkarte und der Monitor an der Grafikkarte stecken", "Ob die SSD formatiert ist", "Ob das Betriebssystem aktuell ist"],
          answer: 0,
          explain: "Kein Bild trotz drehender Lüfter: oft fehlt der **Stromstecker der Grafikkarte** oder der Monitor steckt am Mainboard statt an der GPU.",
        },
      ],
      hints: ["Sicherheit vor Technik.", "Alles, was auf dem Mainboard sitzt, zuerst – dann Gehäuse, Netzteil, Grafikkarte, Kabel.", "ESD – CPU/Kühler/RAM/SSD – Größe der GPU – Stromstecker der GPU."],
    },
  ]),
};
