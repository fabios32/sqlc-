import { defineMathTasks, type MathLesson } from "@/lib/math/types";

const md = String.raw;
const BEREICHE = [
  "löst nie aus (unter 1,13 · In)",
  "thermischer Bereich: Bimetall, nach Sekunden bis Minuten",
  "Übergang: Spule kann sofort auslösen, muss aber nicht",
  "magnetischer Bereich: Spule löst sicher sofort aus",
];

export const e4: MathLesson = {
  id: "e4",
  order: 4,
  label: "E4",
  title: "Leitungsschutzschalter und Kennlinie",
  subtitle: "Aufdruck, thermischer und magnetischer Auslöser, Kennlinie lesen, Einschaltstrom",
  theory: [
    {
      kind: "idea",
      title: "Zwei Wächter in einem Gehäuse",
      md: md`Im Leitungsschutzschalter (LS, „Automat“) arbeiten zwei völlig verschiedene Wächter:

- **Der Geduldige – das Bimetall (thermischer Auslöser).** Ein Streifen aus zwei Metallen wird vom Strom erwärmt und biegt sich langsam. Bei **Überlast** (etwas zu viel Strom über längere Zeit, z. B. Wasserkocher und Heizlüfter an einer Leiste) löst er nach **Sekunden bis Minuten** aus. Je größer die Überlast, desto schneller.
- **Der Blitzschnelle – die Spule (magnetischer Auslöser).** Ein sehr großer Strom erzeugt ein starkes Magnetfeld, ein Schlaganker wirft den Schalter. Bei **Kurzschluss** trennt er in **Millisekunden**.

**Wichtig:** Der LS schützt die **Leitung in der Wand**, nicht das Gerät. Eine überlastete Ader wird unbemerkt heiß – Brandgefahr.`,
    },
    {
      kind: "rule",
      title: "Der Aufdruck: B16 · 6000 · 3",
      md: md`| Aufdruck | Bedeutung |
|---|---|
| **B** | Auslösecharakteristik: ab welchem Vielfachen die Spule auslöst (B ist Standard in Wohnung und Büro) |
| **16** | Bemessungsstrom (Nennstrom) $I_n = 16\,\text{A}$: so viel darf dauerhaft fließen |
| **6000** | Bemessungsschaltvermögen: Kurzschlussströme bis 6000 A = 6 kA kann er sicher abschalten |
| **3** | Energiebegrenzungsklasse: wie gut er die Energie beim Kurzschluss begrenzt (3 = beste) |

In Wohngebäuden sind mindestens **6 kA** und Klasse **3** vorgeschrieben. Nach einer Auslösung: erst die **Ursache suchen**, dann wieder einschalten.`,
    },
    {
      kind: "rule",
      title: "Die Kennlinie lesen",
      md: md`Die Kennlinie zeigt beide Wächter in **einem** Bild.

- **x-Achse:** das **Vielfache** des Bemessungsstroms, **nicht Ampere**: $\text{Vielfaches} = I \div I_n$. Bei einem B16 steht die „2“ für 32 A.
- **y-Achse:** die Auslösezeit, von Millisekunden unten bis Stunden oben.
- Beide Achsen sind **logarithmisch** – die Abstände werden nach rechts bzw. oben immer größer.

Der gebogene Teil oben gehört dem **Bimetall**, das senkrechte Stück unten der **Spule**. Die Kennlinie ist ein **Band** mit zwei Kanten:
- **$t_1$ (untere Kante):** schnellste Ausschaltzeit – ab hier **kann** er auslösen.
- **$t_2$ (obere Kante):** langsamste Ausschaltzeit – bis hier **muss** er ausgelöst haben.`,
    },
    { kind: "figure", figure: { name: "ls-kennlinie", chars: ["B"], marks: [{ x: 1.8, label: "1,8 · In" }], caption: "Kennlinie B (vereinfacht). Die rote Linie zeigt einen Strom von 1,8 · In." } },
    {
      kind: "example",
      title: "Ablesen Schritt für Schritt: C10 mit 18 A",
      md: md`1. **Rechnen:** $18\,\text{A} \div 10\,\text{A} = 1{,}8$ – ohne diesen Schritt findet man nichts auf der x-Achse.
2. **Einzeichnen:** bei 1,8 senkrecht nach oben, bis man das Band trifft.
3. **Welcher Bereich?** Man trifft den gebogenen Teil – den **thermischen** Auslöser.
4. **Ablesen:** waagerecht nach links: $t_1 \approx 40\,\text{s}$, $t_2 \approx 215\,\text{s}$.

Die 18 A müssten also mindestens 40 Sekunden fließen. Ein Stromstoß von wenigen Millisekunden löst hier **gar nichts** aus.`,
    },
    {
      kind: "rule",
      title: "Die Charakteristiken B, C und D",
      md: md`Der Buchstabe legt fest, **ab wann die Spule zuschlägt**:

| Charakteristik | Spule kann auslösen ab | löst sicher sofort aus ab | typisch für |
|---|---|---|---|
| **B** | $3 \cdot I_n$ | $5 \cdot I_n$ | Steckdosen, Licht |
| **C** | $5 \cdot I_n$ | $10 \cdot I_n$ | Geräte mit hohem Einschaltstrom |
| **D** | $10 \cdot I_n$ | $20 \cdot I_n$ | Motoren, Transformatoren |

Der thermische Teil ist bei allen gleich: unter $1{,}13 \cdot I_n$ löst er nie aus, bei $1{,}45 \cdot I_n$ spätestens nach einer Stunde.`,
    },
    { kind: "figure", figure: { name: "ls-kennlinie", chars: ["B", "C"], caption: "B und C im Vergleich: Der thermische Teil ist gleich, der magnetische Bereich von C liegt weiter rechts." } },
    {
      kind: "rule",
      title: "Der Einschaltstrom – warum der LS beim Einschalten fliegt",
      md: md`Schaltnetzteile (PC, Monitor, Konsole) haben große **Glättungskondensatoren**. Im Einschaltmoment sind sie leer und laden sich schlagartig auf. Für **wenige Millisekunden** fließt ein Vielfaches des Betriebsstroms.

**Faustregel:** $\quad I_\text{ein} \approx 6 \cdot I_\text{Betrieb}$ (je Gerät)

Starten mehrere Geräte **gleichzeitig**, addieren sich die Spitzen. Weil die Spitze nur Millisekunden dauert, kann **nur die Spule** reagieren – das Bimetall ist viel zu träge.

**So prüfen Sie:** $I_\text{ein}$ berechnen → Vielfaches $I_\text{ein} \div I_n$ → liegt es im magnetischen Bereich, kann der LS beim Einschalten auslösen.

**Lösungen:** Geräte **nacheinander** starten (Startregel) oder auf mehr Stromkreise verteilen.`,
    },
    {
      kind: "example",
      title: "Zwei Spielerplätze starten gleichzeitig",
      md: md`Ein B16-Stromkreis trägt im Betrieb $11{,}5\,\text{A}$. Alle Geräte starten zugleich:
$$I_\text{ein} = 6 \cdot 11{,}5\,\text{A} = 69\,\text{A} \qquad \frac{69\,\text{A}}{16\,\text{A}} \approx 4{,}3$$
4,3 liegt beim B16 zwischen 3 und 5: Die Spule **kann** in Millisekunden auslösen. Genau das ist Marc passiert: im Betrieb alles stabil, aber beim gemeinsamen Einschalten fliegt der Automat.`,
    },
    {
      kind: "pitfall",
      title: "Typische Fehler",
      md: md`- Ampere direkt auf der x-Achse suchen. Erst **teilen**: $I \div I_n$.
- „Ich bau einen **größeren** Automaten ein, dann fliegt nichts mehr.“ – Falsch und gefährlich: Ein B32 an einer 2,5-mm²-Leitung lässt die Leitung überhitzen. Querschnitt und Nennstrom gehören zusammen.
- Den Einschaltstrom mit dem **thermischen** Bereich vergleichen: Millisekunden reichen dem Bimetall nie.
- Aus dem Band **einen** Punkt ablesen. Es gibt immer zwei Zeiten: $t_1$ (kann) und $t_2$ (muss).`,
    },
  ],
  tasks: defineMathTasks("e4", [
    {
      order: 1,
      title: "Der Aufdruck",
      difficulty: "easy",
      topics: ["B16", "Nenndaten"],
      intro: md`Auf einem Automaten steht **B16**, darunter **6000** und **3**.`,
      parts: [
        {
          kind: "choice",
          prompt: "Was bedeutet das **B**?",
          options: ["Auslösecharakteristik", "Bemessungsstrom", "Baujahr", "Energiebegrenzungsklasse"],
          answer: 0,
          explain: "B ist die **Auslösecharakteristik**: Die Spule löst ab 3 · In aus, sicher ab 5 · In.",
        },
        { kind: "number", prompt: "Wie viel Ampere dürfen dauerhaft fließen?", answer: 16, solution: "16", unit: "A", explain: "Die **16** ist der Bemessungsstrom $I_n = 16\\,\\text{A}$." },
        {
          kind: "choice",
          prompt: "Was bedeutet **6000**?",
          options: ["Er kann Kurzschlussströme bis 6000 A sicher abschalten.", "Er hält 6000 Schaltvorgänge.", "Er verträgt 6000 W."],
          answer: 0,
          explain: "Das **Bemessungsschaltvermögen**: 6000 A = 6 kA.",
        },
        {
          kind: "choice",
          prompt: "Was bedeutet die **3**?",
          options: ["Energiebegrenzungsklasse", "dreipolig", "Auslösezeit 3 ms"],
          answer: 0,
          explain: "Die **Energiebegrenzungsklasse 3** – in Wohngebäuden vorgeschrieben.",
        },
      ],
      hints: ["Buchstabe – Zahl – Zahl darunter – Zahl im Kästchen.", "Die Zahl direkt hinter dem Buchstaben ist ein Strom.", "B = Charakteristik, 16 = In, 6000 = Schaltvermögen, 3 = Energiebegrenzungsklasse."],
    },
    {
      order: 2,
      title: "Der Geduldige und der Blitzschnelle",
      difficulty: "easy",
      topics: ["thermischer Auslöser", "magnetischer Auslöser"],
      intro: md`Ordnen Sie zu.`,
      parts: [
        { kind: "choice", prompt: "Welcher Auslöser reagiert auf **Überlast**?", options: ["Bimetall (thermisch)", "Spule (magnetisch)"], answer: 0, explain: "Das **Bimetall** erwärmt sich bei dauerhaft zu viel Strom und biegt sich." },
        { kind: "choice", prompt: "Wie schnell löst er bei Überlast aus?", options: ["nach Sekunden bis Minuten", "in Millisekunden", "nie"], answer: 0, explain: "Das Bimetall ist träge: **Sekunden bis Minuten**, je nach Höhe der Überlast." },
        { kind: "choice", prompt: "Welcher Auslöser reagiert auf **Kurzschluss**?", options: ["Bimetall (thermisch)", "Spule (magnetisch)"], answer: 1, explain: "Die **Spule**: Der riesige Strom erzeugt ein starkes Magnetfeld." },
        {
          kind: "choice",
          prompt: "Was schützt der LS eigentlich?",
          options: ["die Leitung in der Wand", "das angeschlossene Gerät", "den Menschen vor einem Stromschlag"],
          answer: 0,
          explain: "Der LS schützt die **Leitung** vor Überhitzung. Den Menschen schützt der RCD.",
        },
      ],
      hints: ["Wärme braucht Zeit, ein Magnetfeld ist sofort da.", "Überlast = etwas zu viel, lange. Kurzschluss = extrem viel, plötzlich.", "Bimetall – Überlast – Minuten. Spule – Kurzschluss – Millisekunden."],
    },
    {
      order: 3,
      title: "In welchem Bereich?",
      difficulty: "medium",
      topics: ["Vielfaches I ÷ In", "Kennlinie B"],
      intro: md`Durch einen **B16** fließen verschiedene Ströme. Berechnen Sie das Vielfache und bestimmen Sie den Bereich.`,
      figure: { name: "ls-kennlinie", chars: ["B"] },
      parts: [
        { kind: "number", prompt: "Vielfaches bei dauerhaft 24 A", answer: 1.5, rel: 0.005, solution: "24/16", explain: "$24 \\div 16 = 1{,}5$", mistakes: [{ value: 16 / 24, message: "Umgekehrt: Strom ÷ Bemessungsstrom." }] },
        { kind: "choice", prompt: "Bereich bei 24 A", options: BEREICHE, answer: 1, explain: "1,5 liegt über 1,13 und weit unter 3: **thermischer Bereich**, das Bimetall löst nach einiger Zeit aus." },
        { kind: "number", prompt: "Vielfaches bei 72 A", answer: 4.5, rel: 0.005, solution: "72/16", explain: "$72 \\div 16 = 4{,}5$" },
        { kind: "choice", prompt: "Bereich bei 72 A", options: BEREICHE, answer: 2, explain: "4,5 liegt beim B zwischen 3 und 5: Die Spule **kann** sofort auslösen, sicher ist es erst ab 5." },
        { kind: "number", prompt: "Vielfaches bei 100 A", answer: 6.25, rel: 0.005, solution: "100/16", explain: "$100 \\div 16 = 6{,}25$" },
        { kind: "choice", prompt: "Bereich bei 100 A", options: BEREICHE, answer: 3, explain: "Ab $5 \\cdot I_n$ löst der B-Automat **sicher sofort** aus." },
      ],
      hints: ["Vielfaches = Strom ÷ 16 A.", "B: unter 1,13 nie, bis 3 thermisch, 3 bis 5 Übergang, ab 5 sicher sofort.", "24 ÷ 16 = 1,5; 72 ÷ 16 = 4,5; 100 ÷ 16 = 6,25."],
    },
    {
      order: 4,
      title: "Zeiten aus der Kennlinie",
      difficulty: "medium",
      topics: ["Kennlinie lesen", "t1 und t2"],
      intro: md`Durch einen **B13** fließen dauerhaft $26\,\text{A}$. Die rote Linie zeigt das Vielfache in der Kennlinie.`,
      figure: { name: "ls-kennlinie", chars: ["B"], marks: [{ x: 2, label: "2 · In" }] },
      parts: [
        { kind: "number", prompt: "Vielfaches", answer: 2, rel: 0.005, solution: "26/13", explain: "$26 \\div 13 = 2$" },
        {
          kind: "choice",
          prompt: "Wann löst der Automat aus?",
          options: ["zwischen etwa 30 Sekunden und gut 2 Minuten", "sofort, in Millisekunden", "erst nach mehreren Stunden", "nie"],
          answer: 0,
          explain: "Bei 2 · In trifft man den thermischen Teil: $t_1 \\approx 30\\,\\text{s}$ (untere Kante), $t_2 \\approx 2\\,\\text{min}$ (obere Kante).",
        },
        {
          kind: "choice",
          prompt: "Was bedeutet die **untere** Kante des Bandes?",
          options: ["Ab hier kann er auslösen, vorher bestimmt nicht.", "Bis hier muss er ausgelöst haben.", "Hier löst die Spule aus."],
          answer: 0,
          explain: "Untere Kante = $t_1$ = schnellste Ausschaltzeit. Die obere Kante $t_2$ ist die Zeit, bis zu der er spätestens ausgelöst haben **muss**.",
        },
      ],
      hints: ["Erst das Vielfache, dann senkrecht nach oben zum Band.", "Bei 2 · In liegt man im gebogenen, thermischen Teil.", "Waagerecht nach links: untere Kante bei etwa 30 s, obere Kante bei etwa 2 min."],
    },
    {
      order: 5,
      title: "Alle starten gleichzeitig",
      difficulty: "hard",
      topics: ["Einschaltstrom", "I_ein ≈ 6 · I_Betrieb", "B oder C"],
      intro: md`Ein Stromkreis mit zwei Spielerplätzen trägt im Betrieb $11{,}5\,\text{A}$ und ist mit **B16** abgesichert. Im Betrieb läuft alles stabil, aber wenn alle gleichzeitig einschalten, fliegt manchmal der Automat.`,
      parts: [
        {
          kind: "number",
          prompt: "Einschaltstrom (Faustregel)",
          answer: 69,
          rel: 0.005,
          unit: "A",
          solution: "6*11,5",
          explain: "$I_\\text{ein} \\approx 6 \\cdot 11{,}5\\,\\text{A} = 69\\,\\text{A}$",
        },
        { kind: "number", prompt: "Vielfaches beim B16", answer: 69 / 16, rel: 0.01, solution: "69/16", explain: "$69 \\div 16 \\approx 4{,}3$" },
        {
          kind: "choice",
          prompt: "Warum fliegt der B16 nur manchmal?",
          options: [
            "4,3 liegt zwischen 3 und 5: Die Spule kann auslösen, muss aber nicht.",
            "Das Bimetall braucht beim Einschalten mehrere Minuten.",
            "Der Betriebsstrom ist zu hoch.",
          ],
          answer: 0,
          explain: "Der Übergangsbereich 3–5 · In: mal löst die Spule aus, mal nicht. Der Betriebsstrom (11,5 A) ist in Ordnung.",
        },
        {
          kind: "choice",
          prompt: "Würde ein **C16** beim Einschalten halten?",
          options: [
            "Ja: 4,3 liegt unter 5, die Spule des C16 reagiert erst ab 5 · In, und für das Bimetall ist die Spitze zu kurz.",
            "Nein: 69 A sind mehr als 16 A, er löst sofort aus.",
          ],
          answer: 0,
          explain: "Beim C16 beginnt der magnetische Bereich erst bei 5 · In = 80 A. Die Spitze von wenigen Millisekunden reicht dem Bimetall nicht.",
        },
        {
          kind: "choice",
          prompt: "Marc schlägt vor: „Bau doch einen **B32** ein.“ An der Leitung NYM-J 3 × 2,5 mm²?",
          options: [
            "Nein: Die 2,5-mm²-Leitung wäre nicht mehr geschützt und könnte überhitzen – Brandgefahr.",
            "Ja, dann fliegt nichts mehr und alles ist sicher.",
          ],
          answer: 0,
          explain: "Der LS schützt die Leitung. Querschnitt und Nennstrom gehören zusammen. Besser: Geräte nacheinander starten oder Plätze auf mehr Stromkreise verteilen.",
        },
      ],
      hints: [
        "Die Spitze dauert nur Millisekunden – welcher Auslöser ist schnell genug?",
        "I_ein = 6 · I_Betrieb, dann ÷ 16 A. B: Spule ab 3, sicher ab 5. C: ab 5, sicher ab 10.",
        "69 A ÷ 16 A ≈ 4,3 → beim B im Übergang, beim C noch unter 5.",
      ],
    },
    {
      order: 6,
      title: "Konsolen am B16",
      difficulty: "medium",
      topics: ["Einschaltstrom", "Kennlinie"],
      intro: md`Sechs Spielkonsolen hängen an einem B16 und starten gleichzeitig. Jede zieht im Betrieb $1{,}4\,\text{A}$.`,
      parts: [
        { kind: "number", prompt: "Betriebsstrom aller Konsolen", answer: 8.4, rel: 0.005, unit: "A", solution: "6*1,4", explain: "$6 \\cdot 1{,}4\\,\\text{A} = 8{,}4\\,\\text{A}$" },
        { kind: "number", prompt: "Einschaltstrom aller Konsolen", answer: 50.4, rel: 0.005, unit: "A", solution: "6*8,4", explain: "$6 \\cdot 8{,}4\\,\\text{A} = 50{,}4\\,\\text{A}$ – die Spitzen addieren sich." },
        { kind: "number", prompt: "Vielfaches des Bemessungsstroms", answer: 3.15, rel: 0.005, solution: "50,4/16", explain: "$50{,}4 \\div 16 = 3{,}15$" },
        {
          kind: "choice",
          prompt: "Löst der B16 beim Einschalten aus?",
          options: [
            "Er kann: 3,15 liegt knapp im Bereich 3 bis 5, die Spule kann reagieren.",
            "Nein, nie: 8,4 A Betriebsstrom sind weit unter 16 A.",
            "Ja, immer: Ab 16 A löst er sofort aus.",
          ],
          answer: 0,
          explain: "Im Betrieb ist alles in Ordnung, aber die gemeinsame Einschaltspitze erreicht knapp den magnetischen Bereich. Mit fünf Konsolen wären es 42 A = 2,6 · In – dann hält er. Abhilfe: nacheinander einschalten.",
        },
      ],
      hints: ["Erst den Betriebsstrom aller Konsolen, dann die Faustregel.", "I_ein = 6 · I_Betrieb; Vielfaches = I_ein ÷ 16 A.", "8,4 A → 50,4 A → 3,15: Liegt das schon im magnetischen Bereich des B?"],
    },
  ]),
};
