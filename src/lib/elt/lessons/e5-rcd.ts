import { defineMathTasks, type MathLesson } from "@/lib/math/types";

const md = String.raw;
const WER = ["Ja – der RCD schaltet ab", "Nein – das muss der LS übernehmen", "Nein – und auch der LS merkt nichts"];
const AUSLOESEN = ["löst sicher aus (ab 30 mA)", "kann auslösen (15 bis 30 mA)", "löst nicht aus (unter 15 mA)"];

export const e5: MathLesson = {
  id: "e5",
  order: 5,
  label: "E5",
  title: "Der Fehlerstromschutzschalter (RCD)",
  subtitle: "Summenstromwandler, 30 mA, wann er auslöst, Prüftaste, Typen, Ableitströme",
  theory: [
    {
      kind: "idea",
      title: "Der RCD fragt: Kommt alles zurück?",
      md: md`Der LS fragt: **Wie viel Strom fließt?** Der RCD (FI-Schalter) stellt eine ganz andere Frage: **Kommt alles zurück, was hingeflossen ist?**

Normalerweise fließt der Strom über den Außenleiter L zum Gerät und über den Neutralleiter N genauso groß wieder zurück. Fasst aber ein Mensch an ein Teil unter Spannung, fließt ein kleiner Teil des Stroms **durch den Körper in die Erde** – er nimmt einen Weg, den er nicht nehmen darf, und **fehlt auf dem Rückweg**.

Genau diese kleine Differenz erkennt der RCD – schon ab **30 Milliampere**. Der LS würde davon nichts merken: Für ihn sind 30 mA bei 16 A Nennstrom gar nichts.`,
    },
    { kind: "figure", figure: { name: "summenstromwandler", caption: "Kein Fehler: Hin- und Rückstrom sind gleich, die Magnetfelder im Ring heben sich auf." } },
    { kind: "figure", figure: { name: "summenstromwandler", fault: true, caption: "Fehler: Ein Teil des Stroms fließt am Wandler vorbei. Im Ring bleibt ein Magnetfeld übrig, der RCD löst aus." } },
    {
      kind: "rule",
      title: "So funktioniert der Summenstromwandler",
      md: md`1. Alle Außenleiter **und** der Neutralleiter laufen durch einen Ringkern, den **Summenstromwandler**.
2. Jeder Leiter erzeugt darin ein Magnetfeld. Fließt gleich viel hin wie zurück, **heben sich die Felder auf**.
3. Fließt ein **Fehlerstrom** über den Schutzleiter oder einen Menschen zur Erde, bleibt ein Feld übrig.
4. Es erzeugt in der **Hilfswicklung** eine Spannung, das **Auslöserelais** entriegelt das Schaltschloss, die Kontakte trennen **alle** Leiter.

Differenzstrom: $\quad \Delta I = I_\text{hin} - I_\text{zurück}$`,
    },
    {
      kind: "rule",
      title: "Die Aufschrift und die Grenzwerte",
      md: md`| Angabe | Bedeutung |
|---|---|
| $I_{\Delta n} = 30\,\text{mA}$ | **Bemessungsfehlerstrom**: ab diesem Fehlerstrom löst er sicher aus. Für Steckdosen vorgeschrieben. |
| $I_n = 40\,\text{A}$ | Strom, den die Kontakte dauernd führen dürfen – **die Leitung schützt er nicht** |
| Typ A / F / B | welche Fehlerstrom-Formen er erkennt |

- Auslösen **darf** er schon ab der Hälfte: $0{,}5 \cdot 30\,\text{mA} = 15\,\text{mA}$. Unter 15 mA löst er nicht aus.
- **Abschaltzeit:** bei 30 mA spätestens nach 0,3 s, bei $5 \cdot I_{\Delta n} = 150\,\text{mA}$ spätestens nach **0,04 s**. Meist schaltet er in 10 bis 30 ms ab.`,
    },
    {
      kind: "rule",
      title: "Wann löst er aus – und wann nicht?",
      md: md`| Fall | RCD | wer schaltet ab? |
|---|---|---|
| Mensch berührt L und steht auf dem Boden | löst aus | RCD |
| Körperschluss: Gehäuse unter Spannung, Strom fließt über den Schutzleiter | löst aus | RCD (bei großem Strom auch der LS) |
| Kurzschluss zwischen L und N | **löst nicht aus** – alles kommt zurück | LS |
| Überlast: zu viele Geräte | **löst nicht aus** | LS |
| Mensch fasst L **und** N an, ohne Kontakt zur Erde | **löst nicht aus** – der Strom fließt über N zurück | niemand! |

Merksatz: **Der LS denkt in Ampere und schützt die Leitung. Der RCD denkt in Milliampere und schützt den Menschen.** Sie ersetzen sich nicht.`,
    },
    {
      kind: "rule",
      title: "Prüftaste und Anzahl der Stromkreise",
      md: md`- Die **Prüftaste** schickt über einen **Prüfwiderstand** einen kleinen Strom am Wandler vorbei – wie ein echter Fehler. Fällt der RCD heraus, funktioniert er. Weil die Mechanik verkleben kann: **halbjährlich drücken**.
  Prüfwiderstand: $R = U \div I_{\Delta n} = 230\,\text{V} \div 0{,}03\,\text{A} \approx 7{,}7\,\text{k}\Omega$.
- Löst ein RCD aus, ist **alles dahinter** aus. Deshalb an einem **4-poligen RCD höchstens 6**, an einem 2-poligen höchstens 2 Stromkreise (DIN 18015-2).
- Bei Marc: RCD 1 für K1–K6 (Spieler), RCD 2 für K7 (Server, Klima). Fällt RCD 1, laufen Server und Klima weiter.`,
    },
    {
      kind: "rule",
      title: "RCD-Typen",
      md: md`| Typ | erkennt | Einsatz |
|---|---|---|
| AC | nur sinusförmige Wechselfehlerströme | in Deutschland **nicht mehr zulässig** |
| **A** | zusätzlich pulsierende Gleichfehlerströme | Standard, z. B. Steckdosen mit PCs und Monitoren |
| **F** | wie A, dazu gemischte Frequenzen aus **einphasigen** Umrichtern | Waschmaschine, Wärmepumpe, einphasiges Klimagerät |
| **B** | allstromsensitiv, auch **glatte** Gleichfehlerströme | dreiphasige Umrichter, viele Klimaanlagen, Wallbox |

Ein glatter Gleichfehlerstrom macht einen Typ-A-RCD „blind“. Darum darf ein Typ B **nie hinter** einem Typ A oder F sitzen. Welcher Typ nötig ist, steht im **Datenblatt** des Geräts.`,
    },
    {
      kind: "rule",
      title: "Ableitströme: wenn der RCD ohne Fehler fliegt",
      md: md`PC-Netzteile und Monitore haben Netzfilter. Über deren Kondensatoren fließt auch im fehlerfreien Betrieb ein kleiner **Ableitstrom** zum Schutzleiter – für den RCD sieht das aus wie ein Fehlerstrom. Hinter einem RCD **addieren** sich alle Ableitströme.

Regel: $\quad \Sigma I_\text{Ableit} \le 0{,}4 \cdot I_{\Delta n} \quad$ – bei 30 mA also höchstens **12 mA**. Sonst die Stromkreise auf mehrere RCDs (oder FI/LS je Kreis) verteilen.`,
    },
    {
      kind: "example",
      title: "Der Bohr-Vorfall bei Marc",
      md: md`Marc bohrt eine Leitung von K3 an. Über L fließen 11,34 A hin, über N kommen 11,04 A zurück.
$$\Delta I = 11{,}34\,\text{A} - 11{,}04\,\text{A} = 0{,}30\,\text{A} = 300\,\text{mA}$$
300 mA ≥ 30 mA → **RCD 1 löst aus**, alle Spielerplätze K1–K6 sind aus. Der LS von K3 bleibt drin: 11,34 A sind für einen B16 kein Problem. Server und Klima an RCD 2 laufen weiter.`,
    },
    {
      kind: "pitfall",
      title: "Typische Fehler",
      md: md`- „Der RCD schützt vor Kurzschluss.“ – Nein. Beim Kurzschluss kommt alles über N zurück. Das ist Sache des LS.
- „Mit RCD kann nichts passieren.“ – Fasst jemand L und N gleichzeitig an, ohne Erdkontakt, sieht der RCD keine Differenz.
- Ampere und Milliampere verwechseln: $0{,}03\,\text{A} = 30\,\text{mA}$.
- $I_n = 40\,\text{A}$ auf dem RCD ist **kein** Leitungsschutz.`,
    },
  ],
  tasks: defineMathTasks("e5", [
    {
      order: 1,
      title: "Löst der RCD aus?",
      difficulty: "medium",
      topics: ["Fehlerfälle", "LS oder RCD"],
      intro: md`Entscheiden Sie für jeden Fall, ob der RCD auslöst und wer den Fehler abschaltet.`,
      parts: [
        { kind: "choice", prompt: "Die Waschmaschine hat einen Körperschluss: Das Metallgehäuse steht unter Spannung, Strom fließt über den Schutzleiter ab.", options: WER, answer: 0, explain: "Der Strom fließt über PE am Wandler vorbei → Differenz → **RCD löst aus**. Ist der Fehlerstrom groß, löst zusätzlich der LS magnetisch aus." },
        { kind: "choice", prompt: "Ein Kind steckt einen Draht in die Steckdose, erwischt L und steht barfuß auf dem Fliesenboden.", options: WER, answer: 0, explain: "Strom fließt durch den Körper zur Erde und fehlt auf dem Rückweg → **RCD löst aus**." },
        { kind: "choice", prompt: "Wasserkocher, Heizlüfter und Toaster laufen an einer Steckdosenleiste am B16 – zusammen 26 A.", options: WER, answer: 1, explain: "Überlast: Alles kommt über N zurück, der RCD sieht nichts. Das **Bimetall des LS** löst nach einiger Zeit aus." },
        { kind: "choice", prompt: "Im Netzteil berühren sich L und N (Kurzschluss).", options: WER, answer: 1, explain: "Riesiger Strom, aber alles fließt über N zurück → **LS** (Spule) schaltet sofort ab." },
        { kind: "choice", prompt: "Ein Monteur auf einer Holzleiter fasst mit einer Hand L und mit der anderen N an.", options: WER, answer: 2, explain: "Der Strom fließt durch den Körper von L nach N und **kommt vollständig zurück**. Keine Differenz → kein RCD. Für den LS sind ein paar hundert mA nichts. Hier schützen nur die **fünf Sicherheitsregeln**." },
      ],
      hints: ["Fragen Sie bei jedem Fall: Fließt Strom an L und N vorbei zur Erde?", "Nur wenn etwas am Wandler vorbei abfließt, merkt der RCD es. Überlast und Kurzschluss sind Fälle für den LS.", "Fehler mit Erde/PE → RCD. Kurzschluss, Überlast → LS. L und N gleichzeitig ohne Erde → keiner."],
    },
    {
      order: 2,
      title: "Differenzstrom berechnen",
      difficulty: "medium",
      topics: ["ΔI = I_hin − I_zurück", "mA", "Auslösebereich"],
      intro: md`Ein RCD mit $I_{\Delta n} = 30\,\text{mA}$ überwacht einen Stromkreis.`,
      parts: [
        {
          kind: "number",
          prompt: "Über L fließen 9,82 A hin, über N kommen 9,77 A zurück. Differenzstrom in mA:",
          answer: 50,
          rel: 0.01,
          unit: "mA",
          solution: "(9,82-9,77)*1000",
          explain: "$\\Delta I = 9{,}82\\,\\text{A} - 9{,}77\\,\\text{A} = 0{,}05\\,\\text{A} = 50\\,\\text{mA}$",
          mistakes: [{ value: 0.05, message: "Das ist der Wert in Ampere. Gesucht sind Milliampere: · 1000." }],
        },
        { kind: "choice", prompt: "Was macht der RCD bei 50 mA?", options: AUSLOESEN, answer: 0, explain: "50 mA ≥ 30 mA → **löst sicher aus**." },
        {
          kind: "number",
          prompt: "Bei einem anderen Gerät: 6,430 A hin, 6,418 A zurück. Differenzstrom in mA:",
          answer: 12,
          rel: 0.01,
          unit: "mA",
          solution: "(6,430-6,418)*1000",
          explain: "$\\Delta I = 0{,}012\\,\\text{A} = 12\\,\\text{mA}$",
          mistakes: [{ value: 0.012, message: "Das ist der Wert in Ampere. Gesucht sind Milliampere." }],
        },
        { kind: "choice", prompt: "Was macht der RCD bei 12 mA?", options: AUSLOESEN, answer: 2, explain: "Unter $0{,}5 \\cdot 30\\,\\text{mA} = 15\\,\\text{mA}$ löst er **nicht** aus." },
      ],
      hints: ["Differenz = hin − zurück, dann in mA umrechnen.", "1 A = 1000 mA. Grenzen: unter 15 mA nie, 15–30 mA kann, ab 30 mA sicher.", "0,05 A = 50 mA; 0,012 A = 12 mA."],
    },
    {
      order: 3,
      title: "Die Prüftaste",
      difficulty: "easy",
      topics: ["Prüfwiderstand", "R = U ÷ I"],
      intro: md`Die Prüftaste soll beim Drücken einen Fehlerstrom von $30\,\text{mA}$ erzeugen ($U = 230\,\text{V}$).`,
      parts: [
        {
          kind: "number",
          prompt: "Wie groß muss der Prüfwiderstand sein?",
          answer: 230 / 0.03,
          rel: 0.01,
          unit: "Ω",
          solution: "230/0,03",
          explain: "$R = \\dfrac{U}{I} = \\dfrac{230\\,\\text{V}}{0{,}03\\,\\text{A}} \\approx 7667\\,\\Omega \\approx 7{,}7\\,\\text{k}\\Omega$",
          mistakes: [{ value: 230 / 30, message: "30 mA sind 0,03 A, nicht 30 A." }],
        },
        {
          kind: "choice",
          prompt: "Was prüft man mit der Taste?",
          options: ["ob Wandler, Auslöser und Mechanik noch funktionieren", "ob die Leitung überlastet ist", "wie viel Strom die Geräte ziehen"],
          answer: 0,
          explain: "Die Taste simuliert einen Fehler am Wandler vorbei. Fällt der RCD heraus, funktioniert die ganze Kette.",
        },
        { kind: "choice", prompt: "Wie oft sollte man sie drücken?", options: ["halbjährlich", "nie, sonst geht er kaputt", "alle zehn Jahre"], answer: 0, explain: "**Halbjährlich**, weil die Mechanik verkleben kann." },
      ],
      hints: ["Ohmsches Gesetz: R = U ÷ I.", "Milliampere in Ampere umrechnen: 30 mA = 0,03 A.", "230 ÷ 0,03."],
    },
    {
      order: 4,
      title: "Ableitströme",
      difficulty: "hard",
      topics: ["Ableitstrom", "0,4 · IΔn", "Planung"],
      intro: md`Hinter einem RCD mit $30\,\text{mA}$ hängen 9 PCs (Ableitstrom je 0,9 mA) und 18 Monitore (je 0,25 mA). Beim gemeinsamen Einschalten fliegt der RCD, obwohl kein Fehler da ist.`,
      parts: [
        { kind: "number", prompt: "Summe der Ableitströme", answer: 12.6, rel: 0.005, unit: "mA", solution: "9*0,9+18*0,25", explain: "$9 \\cdot 0{,}9 + 18 \\cdot 0{,}25 = 8{,}1 + 4{,}5 = 12{,}6\\,\\text{mA}$" },
        { kind: "number", prompt: "Erlaubte Summe hinter diesem RCD", answer: 12, rel: 0.005, unit: "mA", solution: "0,4*30", explain: "$0{,}4 \\cdot 30\\,\\text{mA} = 12\\,\\text{mA}$" },
        {
          kind: "choice",
          prompt: "Was empfehlen Sie?",
          options: [
            "Die Plätze auf mehrere RCDs (oder FI/LS je Stromkreis) verteilen.",
            "Einen RCD mit 300 mA einbauen.",
            "Den RCD weglassen, er stört nur.",
          ],
          answer: 0,
          explain: "12,6 mA > 12 mA. Mehr RCDs teilen die Ableitströme auf – und bei einer Auslösung ist nur ein Teil der Plätze dunkel. 300 mA schützen keine Menschen.",
        },
      ],
      hints: ["Alle Ableitströme hinter dem RCD addieren sich.", "Summe = Anzahl · Ableitstrom für PCs und Monitore. Grenze = 0,4 · 30 mA.", "8,1 mA + 4,5 mA; Grenze 12 mA."],
    },
    {
      order: 5,
      title: "Welcher RCD-Typ?",
      difficulty: "medium",
      topics: ["Typ A, F, B", "Datenblatt"],
      intro: md`Wählen Sie den passenden Typ.`,
      parts: [
        { kind: "choice", prompt: "Steckdosen für Gaming-PCs und Monitore", options: ["Typ AC", "Typ A", "Typ F", "Typ B"], answer: 1, explain: "Einphasige PC-Netzteile: **Typ A** reicht." },
        { kind: "choice", prompt: "einphasiges Klimagerät mit Umrichter", options: ["Typ AC", "Typ A", "Typ F", "Typ B"], answer: 2, explain: "Gemischte Frequenzen aus einem einphasigen Umrichter: **Typ F** (oder B, wenn der Hersteller es verlangt)." },
        { kind: "choice", prompt: "Wallbox für den Team-Bus (dreiphasig)", options: ["Typ AC", "Typ A", "Typ F", "Typ B"], answer: 3, explain: "Dreiphasige Umrichter können glatte Gleichfehlerströme erzeugen: **Typ B** (oder eine Wallbox mit eingebauter Gleichfehlerstrom-Erkennung)." },
        { kind: "choice", prompt: "Welcher Typ ist in Deutschland nicht mehr zulässig?", options: ["Typ AC", "Typ A", "Typ F", "Typ B"], answer: 0, explain: "**Typ AC** erkennt nur sinusförmige Wechselfehlerströme." },
      ],
      hints: ["Je mehr Elektronik (Umrichter), desto „anspruchsvoller“ der Typ.", "A = Standard, F = einphasige Umrichter, B = allstromsensitiv (dreiphasig).", "PC → A, Klima einphasig → F, Wallbox → B, AC → verboten."],
    },
    {
      order: 6,
      title: "Warum zwei RCDs?",
      difficulty: "medium",
      topics: ["Plan", "Abschaltzeit", "Verfügbarkeit"],
      intro: md`Marcs Anlage hat RCD 1 für K1–K6 und RCD 2 für K7 (Server, Klima).`,
      figure: { name: "anlage" },
      parts: [
        {
          kind: "choice",
          prompt: "Beim Bohren wird die Leitung von K3 getroffen. Was ist danach aus?",
          options: ["alle Spielerplätze K1–K6", "nur K3", "die ganze Anlage inklusive Server"],
          answer: 0,
          explain: "RCD 1 schaltet **alles hinter sich** ab: K1–K6. K7 an RCD 2 läuft weiter.",
        },
        {
          kind: "choice",
          prompt: "Warum hat der Elektriker zwei RCDs eingebaut?",
          options: [
            "Höchstens 6 Kreise an einem 4-poligen RCD, und bei einem Fehler bleibt ein Teil der Anlage in Betrieb.",
            "Damit doppelt so schnell abgeschaltet wird.",
            "Weil ein RCD nur 16 A tragen darf.",
          ],
          answer: 0,
          explain: "Norm (max. 6 Kreise) und **Verfügbarkeit**: Server und Klima sollen nicht ausgehen, wenn bei den Spielern ein Fehler auftritt.",
        },
        {
          kind: "number",
          prompt: "Spätestens nach wie vielen Millisekunden muss der RCD bei einem Fehlerstrom von 150 mA abgeschaltet haben?",
          answer: 40,
          rel: 0.001,
          unit: "ms",
          solution: "40",
          explain: "Bei $5 \\cdot I_{\\Delta n} = 150\\,\\text{mA}$ spätestens nach **0,04 s = 40 ms**.",
          mistakes: [{ value: 300, message: "300 ms gilt bei 30 mA. Bei 150 mA muss er viel schneller sein." }, { value: 0.04, message: "Das ist der Wert in Sekunden. Gesucht sind Millisekunden." }],
        },
      ],
      hints: ["Welche Stromkreise hängen hinter RCD 1?", "Denken Sie an DIN 18015-2 und daran, was ausfällt.", "150 mA = 5 · 30 mA → 0,04 s."],
    },
  ]),
};
