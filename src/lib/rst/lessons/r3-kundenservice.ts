import { defineMathTasks, type MathLesson } from "@/lib/math/types";

const md = String.raw;

const RECHT = ["Widerruf", "Gewährleistung", "Garantie"];

export const r3: MathLesson = {
  id: "r3",
  order: 3,
  label: "R3",
  title: "PC-Kundenservice",
  subtitle: "Widerruf, Gewährleistung, Antwortmail und Bedarfsanalyse",
  theory: [
    {
      kind: "idea",
      title: "Der Kunde will zwei Dinge wissen",
      md: md`Herr Hueske schreibt der ByteBude zwei Fragen:

1. **Bekomme ich mein Geld zurück?** → eine **rechtliche** Frage (Widerruf, Gewährleistung)
2. **Ist sonst noch etwas falsch?** → eine **technische** Frage (Kompatibilität, siehe R2)

Guter Kundenservice beantwortet **beide** – freundlich, verständlich und mit Begründung. Und noch besser: Man sorgt dafür, dass so ein Fall **gar nicht erst passiert** – mit einer Prüfliste für jede Bestellung und einer guten **Bedarfsanalyse**, bevor der Kunde bestellt.`,
    },
    {
      kind: "rule",
      title: "Widerruf, Gewährleistung, Garantie",
      md: md`| | **Widerruf** | **Gewährleistung** | **Garantie** |
|---|---|---|---|
| Wer? | Verbraucher beim **Online-/Fernkauf** | Händler – **gesetzlich** Pflicht | Hersteller (oder Händler) – **freiwillig** |
| Wann? | **14 Tage** ab Erhalt der Ware | **2 Jahre** ab Übergabe | so lange, wie versprochen |
| Grund nötig? | **nein** – ohne Angabe von Gründen | ja: die Ware hat einen **Mangel** (defekt / nicht wie beschrieben) | je nach Garantiebedingungen |
| Folge | Ware zurück, **Geld zurück** | erst **Nacherfüllung** (Reparatur oder Ersatz) | wie in den Bedingungen |

**Wichtig beim Widerruf:** Die Ware darf man **prüfen** wie im Laden. Wer sie darüber hinaus benutzt (z. B. CPU eingebaut, Kühlpaste verteilt), muss eventuell **Wertersatz** zahlen. Unbeschädigt und möglichst in Originalverpackung zurückschicken.`,
    },
    {
      kind: "example",
      title: "Fall Hueske: Bekommt er sein Geld zurück?",
      md: md`- Geliefert am **26.10.2026**, Online-Bestellung → Widerrufsrecht.
- Die Frist beginnt am Tag **nach** dem Erhalt: 27.10. ist Tag 1, Tag 14 ist der **09.11.2026**.
- Die Teile sind **nicht defekt** – sie passen nur nicht zusammen. Das ist **kein Mangel** → **keine Gewährleistung**.

→ Herr Hueske kann die unpassenden Teile **widerrufen**, wenn er sie bis zum 09.11.2026 zurückschickt. Für die eingebaute CPU kann Wertersatz fällig werden – die CPU passt aber, also behält er sie ohnehin.`,
    },
    {
      kind: "rule",
      title: "So schreiben Sie die Antwortmail",
      md: md`1. **Freundliche Anrede** und Dank für die Nachricht – Verständnis zeigen.
2. **Geldfrage beantworten**: Widerruf möglich bis …, was zurückgeht.
3. **Jeden Fehler erklären – mit Kennwert**: „Wir empfehlen Ihnen, den Arbeitsspeicher zu tauschen, **weil** Ihr Mainboard DDR5 braucht und Ihr RAM DDR4 ist.“
4. **Ersatzteil nennen**: „Damit passt …, **denn** … (Kennwert).“
5. **Neuer Gesamtpreis**: „Ihr PC kostet dann insgesamt … €, also … € mehr / weniger als bisher.“
6. **Freundlicher Abschluss**, Angebot für Rückfragen.

Keine Fachbegriffe ohne Erklärung, keine Schuldzuweisung („Sie haben falsch bestellt“).`,
    },
    {
      kind: "rule",
      title: "Bedarfsanalyse: erst fragen, dann zusammenstellen",
      md: md`Sagt ein Kunde nur „Ich brauche einen neuen Computer“, ist das **zu unspezifisch**. Gute Fragen:

| Frage | Warum wichtig? |
|---|---|
| **Wofür** nutzen Sie den PC? (Office, Gaming, Videoschnitt, …) | bestimmt CPU, GPU, RAM |
| Bei Gaming: **welche Spiele**, welche **Auflösung**? | bestimmt die Grafikkarte |
| Wie hoch ist Ihr **Budget**? | grenzt die Auswahl ein |
| Was ist **schon vorhanden**? (Monitor, Tastatur, Windows-Lizenz) | spart Geld |
| Wie wichtig sind **Lautstärke**, **Größe**, **Aufrüstbarkeit**? | bestimmt Gehäuse, Kühlung, Netzteil |

Offene Fragen („Wofür …?“) bringen mehr Information als Ja/Nein-Fragen.`,
    },
    {
      kind: "pitfall",
      title: "Typische Fehler",
      md: md`- **Widerruf und Gewährleistung verwechseln**: Passt ein Teil nur nicht, ist es **nicht defekt** → kein Gewährleistungsfall.
- **Frist falsch zählen**: Der Liefertag zählt nicht mit – Tag 1 ist der Tag danach.
- In der Mail **nur „passt nicht“** schreiben – immer den **Kennwert** nennen, sonst versteht der Kunde nicht, warum.
- Bei der Bedarfsanalyse sofort Teile vorschlagen, **bevor** Zweck und Budget klar sind.`,
    },
  ],
  tasks: defineMathTasks("r3", [
    {
      order: 1,
      title: "Widerruf, Gewährleistung oder Garantie?",
      difficulty: "easy",
      topics: ["Widerruf", "Gewährleistung", "Garantie"],
      intro: md`Welches Recht passt zur Situation?`,
      parts: [
        {
          kind: "choice",
          prompt: "Eine online gekaufte Maus gefällt nach 5 Tagen nicht mehr. Sie ist in Ordnung.",
          options: RECHT,
          answer: 0,
          explain: "Online-Kauf, innerhalb von 14 Tagen, ohne Grund → **Widerruf**.",
        },
        {
          kind: "choice",
          prompt: "Nach 8 Monaten startet das Netzteil nicht mehr.",
          options: RECHT,
          answer: 1,
          explain: "Ein **Mangel** innerhalb von 2 Jahren → gesetzliche **Gewährleistung** beim Händler.",
        },
        {
          kind: "choice",
          prompt: "Der Hersteller verspricht 5 Jahre Ersatz für seine SSD. Sie fällt nach 3 Jahren aus.",
          options: RECHT,
          answer: 2,
          explain: "Nach 3 Jahren ist die Gewährleistung vorbei – hier hilft nur die **freiwillige Garantie** des Herstellers.",
        },
        {
          kind: "choice",
          prompt: "Herr Hueskes DDR4-RAM passt nicht in sein DDR5-Mainboard. Der RAM ist nicht kaputt.",
          options: RECHT,
          answer: 0,
          explain: "Nicht kaputt → **kein Mangel**. Er kann ihn innerhalb der Frist **widerrufen**.",
        },
      ],
      hints: ["Ist die Ware kaputt? Wenn nein, bleibt nur der Widerruf.", "Widerruf: 14 Tage, kein Grund. Gewährleistung: 2 Jahre, Mangel. Garantie: freiwillig, so lange versprochen.", "Widerruf – Gewährleistung – Garantie – Widerruf."],
    },
    {
      order: 2,
      title: "Frist und Kosten im Fall Hueske",
      difficulty: "medium",
      topics: ["Widerrufsfrist", "Kosten"],
      intro: md`Herr Hueske hat seine Bestellung am **26.10.2026** erhalten. Er schickt den DDR4-RAM (285,00 €) zurück und bestellt den passenden DDR5-RAM (659,00 €).`,
      parts: [
        {
          kind: "choice",
          prompt: "Bis wann kann er den RAM spätestens widerrufen?",
          options: ["08.11.2026", "09.11.2026", "26.11.2026"],
          answer: 1,
          explain: "Der Liefertag zählt nicht: 27.10. ist Tag 1 → Tag 14 ist der **09.11.2026**.",
        },
        {
          kind: "number",
          prompt: "Um wie viel Euro wird der PC durch den RAM-Tausch teurer?",
          answer: 374,
          digits: 2,
          unit: "€",
          solution: "659-285",
          explain: "Neupreis minus Rückgabepreis: $659{,}00 - 285{,}00 = 374{,}00$ €.",
          mistakes: [{ value: 944, message: "Nicht addieren – der alte RAM geht zurück, sein Preis wird abgezogen." }],
        },
        {
          kind: "choice",
          prompt: "Er hat die CPU schon eingebaut. Was gilt für sie beim Widerruf?",
          options: [
            "Er kann Wertersatz zahlen müssen, weil er sie über das Prüfen hinaus benutzt hat.",
            "Ein Widerruf ist ausgeschlossen, sobald die Verpackung offen ist.",
            "Die CPU fällt automatisch unter die Gewährleistung.",
          ],
          answer: 0,
          explain: "Prüfen ist erlaubt, Benutzen darüber hinaus kann **Wertersatz** kosten. Die offene Verpackung allein schließt den Widerruf nicht aus. (Die CPU passt aber – er behält sie.)",
        },
      ],
      hints: ["Frist: 14 Tage ab Erhalt, der Liefertag selbst zählt nicht.", "Kosten eines Tauschs = Neupreis − Rückgabepreis.", "09.11.2026; 659 − 285; Wertersatz."],
    },
    {
      order: 3,
      title: "Antwortmail und Bedarfsanalyse",
      difficulty: "medium",
      topics: ["Antwortmail", "Bedarfsanalyse"],
      intro: md`Sie arbeiten im Kundenservice der ByteBude.`,
      parts: [
        {
          kind: "choice",
          prompt: "Welcher Satz gehört in die Antwort an Herrn Hueske?",
          options: [
            "Wir empfehlen Ihnen, das Netzteil zu tauschen, weil Ihre Grafikkarte 800 W und 3 × 8-Pin braucht, Ihr Netzteil aber nur 450 W und 2 Stecker hat.",
            "Ihr Netzteil passt nicht. Bitte bestellen Sie ein anderes.",
            "Sie hätten die Teile vorher besser prüfen sollen.",
          ],
          answer: 0,
          explain: "Ein guter Satz nennt **was** getauscht wird, **warum** und den **Kennwert**. Satz 2 erklärt nichts, Satz 3 macht dem Kunden Vorwürfe.",
        },
        {
          kind: "choice",
          prompt: "Ein Kunde sagt: „Ich brauche einen neuen Computer.“ Welche Frage stellen Sie zuerst?",
          options: ["Wofür möchten Sie den PC nutzen?", "Möchten Sie eine RGB-Beleuchtung?", "Soll es ein Netzteil von be quiet! sein?"],
          answer: 0,
          explain: "Erst der **Zweck** (und das **Budget**) – davon hängt alles andere ab. Details wie RGB oder Marke kommen später.",
        },
        {
          kind: "choice",
          prompt: "Der Kunde antwortet: „Zum Zocken.“ Was fragen Sie nach?",
          options: ["Welche Spiele und in welcher Auflösung – und wie hoch ist Ihr Budget?", "Nichts – Zocken reicht als Angabe.", "Ob er lieber Intel oder AMD mag."],
          answer: 0,
          explain: "„Zocken“ ist **zu unspezifisch**: Ein Strategiespiel in Full HD braucht eine ganz andere Grafikkarte als ein Shooter in 4K. Dazu immer das **Budget**.",
        },
      ],
      hints: ["Eine gute Antwort erklärt mit Kennwerten und bleibt freundlich.", "Bedarfsanalyse: zuerst Zweck und Budget, dann Details.", "Satz mit „weil …“ und Kennwert; „Wofür …?“; Spiele, Auflösung, Budget."],
    },
  ]),
};
