import { defineMathTasks, type MathLesson } from "@/lib/math/types";

const md = String.raw;
const ZONEN = ["Zone 1: keine Wirkung", "Zone 2: spürbar, meist harmlos", "Zone 3: gefährlich (Verkrampfen, Atemnot)", "Zone 4: lebensgefährlich (Kammerflimmern)"];
const REGELN = [
  "Freischalten",
  "Gegen Wiedereinschalten sichern",
  "Spannungsfreiheit feststellen",
  "Erden und kurzschließen",
  "Benachbarte, unter Spannung stehende Teile abdecken oder abschranken",
];
const UNFALL = ["Person nicht anfassen, solange Strom fließt", "Stromkreis abschalten", "Notruf 112", "Ansprechen, Atmung prüfen", "zum Arzt"];
const JN = ["ja", "nein"];

export const e6: MathLesson = {
  id: "e6",
  order: 6,
  label: "E6",
  title: "Gefahren des Stroms",
  subtitle: "Körperstrom berechnen, Zonen-Diagramm, fünf Sicherheitsregeln, Verhalten bei Unfällen",
  theory: [
    {
      kind: "idea",
      title: "Warum schon ein kleiner Strom gefährlich ist",
      md: md`Nerven und Muskeln – auch das **Herz** – werden durch winzige elektrische Signale gesteuert. Ein Strom von außen **überlagert** diese Signale. Was dann passiert, hängt von zwei Dingen ab: **wie groß** der Strom ist und **wie lange** er fließt.

- **Kribbeln:** spürbar, aber harmlos.
- **Verkrampfen:** Ab der **Loslassschwelle** (etwa 10 mA) kann man den Leiter nicht mehr loslassen – der Strom fließt dann lange.
- **Atemnot:** Auch die Atemmuskeln verkrampfen.
- **Kammerflimmern:** Das Herz zuckt ungeordnet und pumpt kein Blut mehr – ohne Hilfe tödlich. Bei langer Dauer schon ab etwa 20 bis 30 mA.
- **Verbrennungen** an Ein- und Austrittsstelle, **Folgeunfälle** (Sturz von der Leiter) und **Spätfolgen** (Herzrhythmusstörungen noch Stunden später).

Deshalb gehört **jeder** nach einem Stromschlag zum Arzt – auch wenn es ihm gut geht.`,
    },
    {
      kind: "rule",
      title: "Wie viel Strom fließt durch den Körper?",
      md: md`Der Körper wirkt wie ein Widerstand. Es gilt das **Ohmsche Gesetz**:
$$I = \frac{U}{R_K} \qquad R_K = \text{Körperwiderstand}$$
Wir rechnen mit ungünstigen Werten (nasse Haut, Übergang 0 Ω): **Arm 500 Ω, Rumpf 100 Ω, Bein 500 Ω**. Der Strom fließt nur durch die Teile auf seinem Weg:

| Weg | Rechnung | $R_K$ | übers Herz? |
|---|---|---|---|
| Hand – Hand | $500 + 500$ | 1000 Ω | ja |
| Hand – ein Fuß | $500 + 100 + 500$ | 1100 Ω | ja |
| Hand – beide Füße | $500 + 100 + \frac{500}{2}$ | 850 Ω | ja |
| Fuß – Fuß | $500 + 500$ | 1000 Ω | nein |

Stehen beide Füße am Boden, sind die Beine **parallel**: zwei gleiche Widerstände parallel ergeben die Hälfte. Kommen Übergangswiderstände dazu (Schuhe, Boden), werden sie **addiert**.`,
    },
    { kind: "figure", figure: { name: "koerper", caption: "Widerstands-Männchen mit ungünstigen Werten (nasse Haut)." } },
    {
      kind: "example",
      title: "Marc fasst an ein Gehäuse unter 230 V",
      md: md`Weg Hand – Fuß, ungünstig gerechnet $R_K = 1000\,\Omega$:
$$I = \frac{230\,\text{V}}{1000\,\Omega} = 0{,}23\,\text{A} = 230\,\text{mA}$$
Für einen B16 sind 0,23 A nichts – für den Menschen ist es lebensgefährlich.`,
    },
    {
      kind: "rule",
      title: "Das Diagramm: Körperstrom und Zeit",
      md: md`1. Strom auf der **x-Achse** suchen (in **mA**).
2. Einwirkdauer auf der **y-Achse** suchen (in **ms**; 1 s = 1000 ms).
3. Wo sich beide treffen, liegt die **Zone**.

| Zone | Wirkung |
|---|---|
| 1 | keine Wirkung spürbar |
| 2 | spürbar, meist ohne schädliche Wirkung |
| 3 | gefährlich: Verkrampfung und Atemnot möglich, Loslassen oft nicht mehr möglich |
| 4 | lebensgefährlich: Herzkammerflimmern kann auftreten |

Beide Achsen sind **logarithmisch**, wie bei der LS-Kennlinie.`,
    },
    {
      kind: "figure",
      figure: {
        name: "koerperstrom",
        marks: [
          { x: 230, y: 1000, label: "ohne RCD: 1 s" },
          { x: 230, y: 40, label: "mit RCD: 0,04 s" },
        ],
        caption: "Marcs Fall: 230 mA. Ohne RCD 1 s lang → Zone 4. Mit RCD nach höchstens 0,04 s abgeschaltet → Zone 3.",
      },
    },
    {
      kind: "rule",
      title: "Warum 30 mA – und warum so schnell?",
      md: md`Je **kürzer** der Strom fließt, desto mehr hält der Körper aus. Der RCD löst ab 30 mA aus und trennt bei größeren Fehlerströmen in wenigen Millisekunden. So bleibt man bei den meisten Unfällen **links von Zone 4**.

Der RCD kann einen Stromschlag **nicht verhindern**, er verkürzt ihn. Und er hat Grenzen: Fasst jemand **L und N** (oder L1 und L2) gleichzeitig an, ohne Erdkontakt, kommt der ganze Strom zurück – der RCD sieht nichts.`,
    },
    {
      kind: "rule",
      title: "Die fünf Sicherheitsregeln (DIN VDE 0105-100)",
      md: md`Vor jeder Arbeit an einer elektrischen Anlage, **in dieser Reihenfolge**:
1. **Freischalten** – allpolig trennen, z. B. LS aus oder Hauptschalter. Der Lichtschalter reicht nicht!
2. **Gegen Wiedereinschalten sichern** – Sperre, Schloss, Schild „Nicht schalten“.
3. **Spannungsfreiheit feststellen** – mit einem **zweipoligen** Spannungsprüfer direkt an der Arbeitsstelle, nicht mit einem Phasenprüfer.
4. **Erden und kurzschließen** – Pflicht bei Anlagen über 1000 V.
5. **Benachbarte, unter Spannung stehende Teile abdecken oder abschranken.**

Nach der Arbeit werden sie **rückwärts** aufgehoben. An elektrischen Anlagen arbeiten nur **Elektrofachkräfte**. Für alle anderen gilt: abschalten, nichts anfassen, Elektriker rufen.`,
    },
    {
      kind: "rule",
      title: "Verhalten bei einem Stromunfall",
      md: md`1. **Eigenschutz:** Die Person **nicht anfassen**, solange Strom fließt.
2. **Abschalten:** LS oder RCD aus, Stecker ziehen.
3. **Notruf 112:** Wo? Was ist passiert? Wie viele Verletzte?
4. **Erste Hilfe:** ansprechen, Atmung prüfen; atmet die Person nicht: Herzdruckmassage, Defibrillator (AED) holen lassen.
5. **Zum Arzt** – immer, auch wenn es der Person gut geht.`,
    },
    {
      kind: "rule",
      title: "Vertiefung: Warum der LS beim Körperschluss trotzdem hilft (TN-S)",
      md: md`Im TN-S-System sind die Gehäuse über den **Schutzleiter PE** mit dem geerdeten Sternpunkt des Trafos verbunden. Berührt L das Metallgehäuse, fließt der Strom über PE zurück. Diese Fehlerschleife hat einen **kleinen** Widerstand $Z_s$, der Strom wird **riesig**:
$$I_k = \frac{U_0}{Z_s} \qquad \text{z. B. } \frac{230\,\text{V}}{0{,}8\,\Omega} \approx 290\,\text{A}$$
Das ist mehr als $5 \cdot 16\,\text{A} = 80\,\text{A}$: Der B16 löst **magnetisch** in Millisekunden aus. Bei einem Menschen (230 mA) merkt der LS dagegen nichts – da hilft nur der RCD.`,
    },
    {
      kind: "pitfall",
      title: "Typische Fehler",
      md: md`- Strom in **A** ins Diagramm eintragen. Die x-Achse ist in **mA**: 0,23 A = 230 mA.
- Zeit in Sekunden auf der ms-Achse suchen: 1 s = 1000 ms, 0,04 s = 40 ms.
- Beide Füße am Boden: Beine **parallel** (250 Ω), nicht 1000 Ω.
- „Ich hab den FI ausgeschaltet, das reicht.“ – Es fehlen mindestens **Sichern** und **Spannungsfreiheit feststellen**.
- Fuß–Fuß fließt der Strom **nicht** über das Herz – gefährlich ist er trotzdem (Sturz, Verkrampfen).`,
    },
  ],
  tasks: defineMathTasks("e6", [
    {
      order: 1,
      title: "Bohrmaschine auf nassem Boden",
      difficulty: "medium",
      topics: ["Körperwiderstand", "I = U ÷ R", "Zonen"],
      intro: md`Ein Spieler bohrt barfuß auf nassem Boden, die Bohrmaschine in der rechten Hand. Das Gehäuse liegt plötzlich an 230 V. Der Strom fließt von der Hand durch den Körper in **beide** Füße (nasse Haut: Übergang 0 Ω).`,
      figure: { name: "koerper" },
      parts: [
        {
          kind: "number",
          prompt: "Körperwiderstand $R_K$",
          answer: 850,
          rel: 0.002,
          unit: "Ω",
          solution: "500+100+500/2",
          explain: "Arm + Rumpf + zwei Beine parallel: $500 + 100 + \\dfrac{500}{2} = 850\\,\\Omega$",
          mistakes: [
            { value: 1100, message: "Er steht auf **beiden** Füßen: Die Beine sind parallel geschaltet, zusammen 250 Ω." },
            { value: 1600, message: "Parallel heißt nicht addieren: zwei gleiche Widerstände parallel ergeben die Hälfte." },
          ],
        },
        {
          kind: "number",
          prompt: "Körperstrom in mA",
          answer: (230 / 850) * 1000,
          rel: 0.01,
          unit: "mA",
          solution: "230/850*1000",
          explain: "$I = \\dfrac{230\\,\\text{V}}{850\\,\\Omega} \\approx 0{,}271\\,\\text{A} = 271\\,\\text{mA}$",
          mistakes: [{ value: 230 / 850, message: "Das ist der Wert in Ampere. Gesucht sind Milliampere." }],
        },
        { kind: "choice", prompt: "Zone, wenn **kein RCD** da ist und der Strom 1 s fließt", options: ZONEN, answer: 3, explain: "271 mA bei 1000 ms → **Zone 4**, Kammerflimmern möglich." },
        { kind: "choice", prompt: "Zone, wenn ein **RCD nach 30 ms** abschaltet", options: ZONEN, answer: 2, explain: "271 mA bei 30 ms → **Zone 3**: gefährlich, aber meist kein Kammerflimmern." },
        { kind: "choice", prompt: "Fließt der Strom über das Herz?", options: JN, answer: 0, explain: "Ja – der Weg Hand–Fuß führt durch den Brustkorb." },
      ],
      hints: [
        "Zeichnen Sie den Weg ein: rechte Hand → Arm → Rumpf → beide Beine.",
        "Beine parallel: 500 Ω ÷ 2. Dann I = U ÷ R, in mA umrechnen. Im Diagramm: x in mA, y in ms.",
        "R = 850 Ω, I ≈ 271 mA. 1 s = 1000 ms, 30 ms.",
      ],
    },
    {
      order: 2,
      title: "Schrittspannung im Keller",
      difficulty: "medium",
      topics: ["Fuß–Fuß", "Zonen", "Weg übers Herz"],
      intro: md`Im überfluteten Keller liegt ein defektes Kabel im Wasser. Eine Person läuft barfuß hinein. Zwischen ihren Füßen liegen bei einem Schritt $150\,\text{V}$ (Schrittspannung). Mit den Händen berührt sie nichts. Nach 0,8 s springt sie zurück.`,
      parts: [
        { kind: "number", prompt: "Körperwiderstand Fuß – Fuß", answer: 1000, rel: 0.002, unit: "Ω", solution: "500+500", explain: "Bein + Bein: $500 + 500 = 1000\\,\\Omega$" },
        { kind: "number", prompt: "Körperstrom in mA", answer: 150, rel: 0.01, unit: "mA", solution: "150/1000*1000", explain: "$I = \\dfrac{150\\,\\text{V}}{1000\\,\\Omega} = 0{,}15\\,\\text{A} = 150\\,\\text{mA}$" },
        { kind: "choice", prompt: "Zone bei 0,8 s", options: ZONEN, answer: 3, explain: "150 mA bei 800 ms → **Zone 4**." },
        { kind: "choice", prompt: "Fließt der Strom über das Herz?", options: JN, answer: 1, explain: "Nein – von Fuß zu Fuß fließt der Strom nicht durch den Brustkorb. Die Gefahr ist trotzdem groß: Verkrampfen, Sturz ins Wasser." },
      ],
      hints: ["Welche Körperteile liegen auf dem Weg von Fuß zu Fuß?", "R = 2 · 500 Ω, dann I = U ÷ R. 0,8 s = 800 ms.", "150 mA bei 800 ms im Diagramm suchen."],
    },
    {
      order: 3,
      title: "Zwei Adern gleichzeitig",
      difficulty: "hard",
      topics: ["RCD-Grenze", "LS", "Zonen"],
      intro: md`Ein Monteur prüft nicht auf Spannungsfreiheit und fasst mit beiden Händen zwei Adern an: L und N, 230 V. Er steht auf einer Holzleiter (kein Kontakt zur Erde). Seine Hände sind trocken, Haut an Ein- und Austritt zusammen $1000\,\Omega$, dazu Hand–Hand $1000\,\Omega$. Nach 0,2 s reißt er sich los.`,
      parts: [
        { kind: "number", prompt: "Körperstrom in mA", answer: 115, rel: 0.01, unit: "mA", solution: "230/2000*1000", explain: "$R = 1000 + 1000 = 2000\\,\\Omega$, $I = \\dfrac{230\\,\\text{V}}{2000\\,\\Omega} = 115\\,\\text{mA}$" },
        { kind: "choice", prompt: "Zone bei 0,2 s", options: ZONEN, answer: 2, explain: "115 mA bei 200 ms → **Zone 3**." },
        {
          kind: "choice",
          prompt: "Löst der RCD aus?",
          options: ["Nein: Der Strom fließt von L über den Körper nach N und kommt vollständig zurück.", "Ja, ab 30 mA immer."],
          answer: 0,
          explain: "Keine Erde, keine Differenz – der Summenstromwandler sieht nichts.",
        },
        {
          kind: "choice",
          prompt: "Löst der LS (B16) aus?",
          options: ["Nein: 0,115 A sind für ihn viel zu wenig.", "Ja, magnetisch."],
          answer: 0,
          explain: "$0{,}115\\,\\text{A} \\div 16\\,\\text{A} \\approx 0{,}007$ – weit unter allem, was den LS interessiert. Schutz bieten hier nur die **fünf Sicherheitsregeln**.",
        },
      ],
      hints: ["Alle Widerstände auf dem Weg addieren.", "Für den RCD: Fließt etwas zur Erde ab? Für den LS: Vielfaches von 16 A?", "I = 230 V ÷ 2000 Ω = 115 mA; 0,2 s = 200 ms."],
    },
    {
      order: 4,
      title: "Die fünf Sicherheitsregeln",
      difficulty: "easy",
      topics: ["Sicherheitsregeln", "Reihenfolge"],
      intro: md`Bringen Sie die Regeln in die richtige Reihenfolge.`,
      parts: [
        { kind: "choice", prompt: "1. Regel", options: REGELN, answer: 0, explain: "**Freischalten** – allpolig, z. B. am LS." },
        { kind: "choice", prompt: "2. Regel", options: REGELN, answer: 1, explain: "**Gegen Wiedereinschalten sichern**." },
        { kind: "choice", prompt: "3. Regel", options: REGELN, answer: 2, explain: "**Spannungsfreiheit feststellen** – zweipolig, an der Arbeitsstelle." },
        { kind: "choice", prompt: "4. Regel", options: REGELN, answer: 3, explain: "**Erden und kurzschließen** – Pflicht über 1000 V." },
        { kind: "choice", prompt: "5. Regel", options: REGELN, answer: 4, explain: "**Benachbarte Teile abdecken oder abschranken**." },
        {
          kind: "choice",
          prompt: "Ein Installateur drückt nur auf den Lichtschalter und prüft dort. Welche Regel hat er als Erstes verletzt?",
          options: REGELN,
          answer: 0,
          explain: "Der Lichtschalter trennt nicht allpolig – er hat **nicht freigeschaltet** (und auch nicht an der Arbeitsstelle geprüft).",
        },
      ],
      hints: ["Erst aus, dann sicher aus, dann prüfen, ob wirklich aus.", "Die letzten beiden betreffen Erdung und Nachbarteile.", "Freischalten – Sichern – Prüfen – Erden – Abdecken."],
    },
    {
      order: 5,
      title: "Ein Stromunfall – was zuerst?",
      difficulty: "easy",
      topics: ["Erste Hilfe", "Eigenschutz"],
      intro: md`Ein Spieler hängt an einem defekten Gerät und kann nicht loslassen. Was tun Sie als …`,
      parts: [
        { kind: "choice", prompt: "1. Schritt", options: UNFALL, answer: 0, explain: "**Eigenschutz**: nicht anfassen, sonst fließt der Strom auch durch Sie." },
        { kind: "choice", prompt: "2. Schritt", options: UNFALL, answer: 1, explain: "**Abschalten**: LS oder RCD aus, Stecker ziehen." },
        { kind: "choice", prompt: "3. Schritt", options: UNFALL, answer: 2, explain: "**Notruf 112**." },
        { kind: "choice", prompt: "4. Schritt", options: UNFALL, answer: 3, explain: "**Erste Hilfe**: ansprechen, Atmung prüfen, ggf. Herzdruckmassage und AED." },
        { kind: "choice", prompt: "5. Schritt", options: UNFALL, answer: 4, explain: "**Zum Arzt** – immer, wegen möglicher Herzrhythmusstörungen." },
        {
          kind: "choice",
          prompt: "Marcs Kumpel will die angebohrte Leitung selbst flicken: „Ich schalte einfach den FI aus.“ Reicht das?",
          options: [
            "Nein: Es fehlen Sichern und Spannungsfreiheit feststellen – und nur Elektrofachkräfte dürfen an der Anlage arbeiten.",
            "Ja, ohne FI ist die Leitung spannungsfrei.",
          ],
          answer: 0,
          explain: "Ausschalten allein ist nur Regel 1. Und ein Laie darf das gar nicht: Elektriker rufen.",
        },
      ],
      hints: ["Wer zuerst hilft, darf nicht selbst zum Opfer werden.", "Erst den Strom weg, dann Hilfe holen, dann helfen.", "Eigenschutz – Abschalten – 112 – Erste Hilfe – Arzt."],
    },
    {
      order: 6,
      title: "Körperschluss im TN-S-System",
      difficulty: "hard",
      topics: ["Ik = U0 ÷ Zs", "magnetische Auslösung", "LS gegen RCD"],
      intro: md`In einem Gerät berührt L das Metallgehäuse. Die Fehlerschleife über den Schutzleiter hat $Z_s = 1{,}15\,\Omega$, $U_0 = 230\,\text{V}$. Der Stromkreis ist mit B16 abgesichert.`,
      parts: [
        { kind: "number", prompt: "Fehlerstrom $I_k$", answer: 200, rel: 0.005, unit: "A", solution: "230/1,15", explain: "$I_k = \\dfrac{230\\,\\text{V}}{1{,}15\\,\\Omega} = 200\\,\\text{A}$" },
        { kind: "number", prompt: "Vielfaches des Bemessungsstroms", answer: 12.5, rel: 0.005, solution: "200/16", explain: "$200 \\div 16 = 12{,}5$" },
        {
          kind: "choice",
          prompt: "Was macht der B16?",
          options: ["Er löst magnetisch in Millisekunden aus (12,5 > 5).", "Er löst nach einigen Minuten thermisch aus.", "Gar nichts."],
          answer: 0,
          explain: "Ab $5 \\cdot I_n$ löst der B-Automat sicher sofort aus.",
        },
        {
          kind: "choice",
          prompt: "Der Schutzleiter ist unterbrochen, ein Mensch fasst das Gehäuse an (230 mA). Wer schützt jetzt?",
          options: ["nur der RCD", "der LS", "keiner von beiden"],
          answer: 0,
          explain: "Ohne PE fließt der Strom durch den Menschen – für den LS viel zu wenig, für den RCD (30 mA) genug.",
        },
      ],
      hints: ["Ohmsches Gesetz für die Fehlerschleife.", "I_k = U0 ÷ Zs, dann ÷ 16 A. B: sicher sofort ab 5 · In.", "230 ÷ 1,15 = 200 A; 200 ÷ 16 = 12,5."],
    },
  ]),
};
