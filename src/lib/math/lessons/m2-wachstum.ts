import { defineMathTasks, type MathLesson } from "../types";

const md = String.raw;
const ART = ["linear", "exponentiell", "weder noch"];

export const m2: MathLesson = {
  id: "m2",
  order: 2,
  label: "M2",
  title: "Lineares und exponentielles Wachstum",
  subtitle: "Differenzen und Quotienten, Wachstumsfaktor, Prozent",
  theory: [
    {
      kind: "idea",
      title: "Plus oder mal?",
      md: md`Stell dir zwei Arten vor, wie etwas größer werden kann:
- **Linear – wie ein Sparschwein:** Jede Woche kommen **5 € dazu**. 10 → 15 → 20 → 25 … Es wird immer **dieselbe Zahl addiert**.
- **Exponentiell – wie ein Gerücht:** Jeder, der es kennt, erzählt es jeden Tag zwei Leuten weiter. 1 → 3 → 9 → 27 … Es wird immer **mit derselben Zahl multipliziert**.

Am Anfang sehen beide harmlos aus. Aber exponentielles Wachstum wird immer schneller, weil es auf den **aktuellen** Bestand aufbaut – je mehr schon da ist, desto mehr kommt dazu. Deshalb überholt es lineares Wachstum irgendwann immer.

**Die eine Frage, die du dir bei jeder Aufgabe stellst:** Kommt pro Schritt immer **gleich viel dazu** (linear) oder wird es immer **gleich oft so viel** (exponentiell)?`,
    },
    {
      kind: "text",
      md: md`Viele Vorgänge verändern sich Schritt für Schritt – pro Minute, Tag oder Jahr. Die zwei wichtigsten Arten:`,
    },
    {
      kind: "rule",
      title: "Linear: immer derselbe Betrag",
      md: md`In jedem Schritt wird **dieselbe Zahl addiert** (oder abgezogen).
$$f(x) = m \cdot x + b$$
$b$ ist der Anfangswert, $m$ die Änderung pro Schritt. Der Graph ist eine **Gerade**.

Test in der Tabelle: Die **Differenzen** benachbarter Werte sind gleich.`,
    },
    {
      kind: "rule",
      title: "Exponentiell: immer derselbe Faktor",
      md: md`In jedem Schritt wird **mit derselben Zahl multipliziert**.
$$f(x) = a \cdot q^x$$
$a$ ist der Anfangswert ($x = 0$), $q$ der **Wachstumsfaktor**. Der Graph ist eine gekrümmte Kurve.

Test in der Tabelle: Die **Quotienten** benachbarter Werte sind gleich: $q = \frac{f(x+1)}{f(x)}$.
- $q > 1$: exponentielles **Wachstum** (Zunahme)
- $0 < q < 1$: exponentielle **Abnahme** (Zerfall)`,
    },
    {
      kind: "example",
      title: "Tabelle prüfen",
      md: md`$$\begin{array}{c|c|c|c|c}
x & 0 & 1 & 2 & 3\\ \hline
f(x) & 5 & 15 & 45 & 135
\end{array}$$
Differenzen: $10,\ 30,\ 90$ → nicht gleich, also **nicht linear**.
Quotienten: $\frac{15}{5} = 3,\ \frac{45}{15} = 3,\ \frac{135}{45} = 3$ → immer gleich, also **exponentiell** mit $q = 3$ und $a = 5$:
$$f(x) = 5 \cdot 3^x$$`,
    },
    {
      kind: "rule",
      title: "Vom Prozentsatz zum Wachstumsfaktor",
      md: md`$$\text{Zunahme um } p\,\%: \quad q = 1 + \frac{p}{100} \qquad \text{Abnahme um } p\,\%: \quad q = 1 - \frac{p}{100}$$
- Zunahme um 5 % → $q = 1{,}05$
- Abnahme um 5 % → $q = 0{,}95$ (es bleiben 95 % übrig)
- Verdopplung → $q = 2$, Halbierung → $q = 0{,}5$, Verdreifachung → $q = 3$`,
    },
    {
      kind: "plot",
      plot: {
        x: [0, 6],
        y: [0, 14],
        step: [1, 2],
        fns: [
          { expr: "2+1,5x", label: "linear: f(x) = 2 + 1,5x" },
          { expr: "2*1,4^x", label: "exponentiell: g(x) = 2 · 1,4^x" },
        ],
        caption: "Gleicher Start – exponentielles Wachstum überholt lineares irgendwann immer.",
      },
    },
    {
      kind: "pitfall",
      title: "Typische Fehler",
      md: md`- Abnahme um 5 % ist $q = 0{,}95$ – **nicht** $0{,}05$ und nicht $-0{,}05$.
- Ein Zuwachs um 150 % ist $q = 2{,}5$, nicht $1{,}5$.
- Gleiche Differenzen prüft man für linear, gleiche **Quotienten** für exponentiell. Ein einziges Paar reicht nicht – prüfen Sie alle.`,
    },
  ],
  tasks: defineMathTasks("m2", [
    {
      order: 1,
      title: "Linear oder exponentiell?",
      difficulty: "easy",
      topics: ["Tabelle", "Differenzen", "Quotienten"],
      intro: md`Untersuchen Sie die Wertetabellen. Welche Art von Wachstum liegt vor?`,
      parts: [
        {
          kind: "choice",
          prompt: md`$$\begin{array}{c|c|c|c|c|c} x & 0 & 1 & 2 & 3 & 4\\ \hline f(x) & 3 & 7 & 11 & 15 & 19 \end{array}$$`,
          options: ART,
          answer: 0,
          explain: md`Differenzen: immer $+4$ → **linear**: $f(x) = 4x + 3$.`,
        },
        {
          kind: "choice",
          prompt: md`$$\begin{array}{c|c|c|c|c|c} x & 0 & 1 & 2 & 3 & 4\\ \hline f(x) & 2 & 8 & 32 & 128 & 512 \end{array}$$`,
          options: ART,
          answer: 1,
          explain: md`Quotienten: immer $\cdot 4$ → **exponentiell**: $f(x) = 2 \cdot 4^x$.`,
        },
        {
          kind: "choice",
          prompt: md`$$\begin{array}{c|c|c|c|c|c} x & 0 & 1 & 2 & 3 & 4\\ \hline f(x) & 96 & 48 & 24 & 12 & 6 \end{array}$$`,
          options: ART,
          answer: 1,
          mistakes: [{ value: "0", message: "Die Differenzen sind −48, −24, −12, −6 – nicht gleich. Prüfen Sie die Quotienten." }],
          explain: md`Quotienten: immer $\cdot 0{,}5$ → **exponentielle Abnahme**: $f(x) = 96 \cdot 0{,}5^x$.`,
        },
        {
          kind: "choice",
          prompt: md`$$\begin{array}{c|c|c|c|c|c} x & 0 & 1 & 2 & 3 & 4\\ \hline f(x) & 60 & 52 & 44 & 36 & 28 \end{array}$$`,
          options: ART,
          answer: 0,
          explain: md`Differenzen: immer $-8$ → **lineare Abnahme**: $f(x) = -8x + 60$.`,
        },
        {
          kind: "choice",
          prompt: md`$$\begin{array}{c|c|c|c|c|c} x & 0 & 1 & 2 & 3 & 4\\ \hline f(x) & 1 & 2 & 4 & 7 & 11 \end{array}$$`,
          options: ART,
          answer: 2,
          mistakes: [{ value: "1", message: "Der Anfang 1, 2, 4 sieht nach Verdopplung aus – aber 4 · 2 wäre 8, nicht 7. Prüfen Sie alle Quotienten." }],
          explain: md`Differenzen: $1, 2, 3, 4$ – nicht gleich. Quotienten: $2;\ 2;\ 1{,}75;\ \approx 1{,}57$ – auch nicht gleich. Also **weder noch**.`,
        },
      ],
      hints: [
        "Berechnen Sie die Differenzen benachbarter Werte (f(x+1) − f(x)) und die Quotienten (f(x+1) : f(x)).",
        "Gleiche Differenzen → linear. Gleiche Quotienten → exponentiell. Beides nicht gleich → weder noch.",
        "Prüfen Sie wirklich alle Paare – ein einziges Paar kann täuschen.",
      ],
    },
    {
      order: 2,
      title: "Wachstumsfaktor bestimmen",
      difficulty: "easy",
      topics: ["Wachstumsfaktor", "Prozent"],
      intro: md`Geben Sie den Wachstumsfaktor $q$ pro Zeitschritt an.`,
      parts: [
        {
          kind: "number",
          prompt: md`Ein Guthaben wächst jährlich um 4 %.`,
          answer: 1.04,
          solution: "1,04",
          mistakes: [{ value: 0.04, message: "0,04 ist nur der Zuwachs. Der Faktor enthält auch den alten Bestand: 1 + 0,04." }, { value: 4, message: "4 % sind 4/100 = 0,04. Der Faktor ist 1 + 0,04." }],
          explain: md`$q = 1 + \frac{4}{100} = 1{,}04$`,
        },
        {
          kind: "number",
          prompt: md`Ein Waldbestand nimmt jährlich um 12 % ab.`,
          answer: 0.88,
          solution: "0,88",
          mistakes: [{ value: 0.12, message: "0,12 ist der Teil, der verloren geht. Übrig bleiben 100 % − 12 % = 88 %." }, { value: -0.12, message: "Der Faktor ist nie negativ. Übrig bleiben 88 % des Bestands." }, { value: 1.12, message: "1,12 wäre eine Zunahme. Bei Abnahme: 1 − 0,12." }],
          explain: md`$q = 1 - \frac{12}{100} = 0{,}88$ – es bleiben 88 % übrig.`,
        },
        {
          kind: "number",
          prompt: md`Eine Hefekultur verdreifacht stündlich ihre Masse.`,
          answer: 3,
          solution: "3",
          explain: md`Verdreifachen heißt: mal 3, also $q = 3$.`,
        },
        {
          kind: "number",
          prompt: md`Ein Medikament im Blut wird jede Stunde halbiert.`,
          answer: 0.5,
          solution: "0,5",
          explain: md`Halbieren heißt: mal $\frac{1}{2}$, also $q = 0{,}5$.`,
        },
        {
          kind: "number",
          prompt: md`Die Zahl der Nutzer einer App steigt jeden Monat um 150 %.`,
          answer: 2.5,
          solution: "2,5",
          mistakes: [{ value: 1.5, message: "Ein Zuwachs um 150 % kommt zum alten Bestand (100 %) dazu: 100 % + 150 % = 250 %." }],
          explain: md`$q = 1 + \frac{150}{100} = 2{,}5$ – aus 100 Nutzern werden 250.`,
        },
      ],
      hints: [
        "Der Wachstumsfaktor gibt an, womit der alte Bestand multipliziert wird.",
        "Zunahme um p %: q = 1 + p/100. Abnahme um p %: q = 1 − p/100.",
        "Beispiel: +7 % → q = 1,07; −7 % → q = 0,93.",
      ],
    },
    {
      order: 3,
      title: "Kerze und Bakterien",
      difficulty: "medium",
      topics: ["Funktionsterm", "Modellieren"],
      intro: md`Beschreiben Sie die Art des Wachstums und geben Sie eine Funktion an ($t$ = Zeit in Stunden). Funktionsterme geben Sie z. B. so ein: 20 - 1,5t oder 4*2^t.`,
      parts: [
        {
          kind: "choice",
          prompt: md`Eine 20 cm hohe Kerze brennt pro Stunde um 1,5 cm herunter. Art der Abnahme?`,
          options: ["linear", "exponentiell"],
          answer: 0,
          explain: md`Jede Stunde wird **derselbe Betrag** (1,5 cm) abgezogen → linear.`,
        },
        {
          kind: "expr",
          prompt: md`Höhe der Kerze: $h(t) = \ ?$`,
          answer: "20-1,5t",
          variable: "t",
          solution: "20 - 1,5t",
          mistakes: [{ value: "20*0,985^t", message: "Die Kerze verliert jede Stunde gleich viele Zentimeter, nicht gleich viel Prozent → lineare Funktion." }, { value: "20+1,5t", message: "Die Kerze wird kürzer – die Änderung ist negativ." }],
          explain: md`Start $20$, pro Stunde $-1{,}5$: $h(t) = 20 - 1{,}5t$. Nach 4 Stunden: $h(4) = 14$ cm.`,
        },
        {
          kind: "choice",
          prompt: md`Eine Bakterienkultur hat eine Masse von 4 g und verdoppelt sich jede Stunde. Art des Wachstums?`,
          options: ["linear", "exponentiell"],
          answer: 1,
          explain: md`Jede Stunde wird mit **demselben Faktor** (2) multipliziert → exponentiell.`,
        },
        {
          kind: "expr",
          prompt: md`Masse der Kultur: $m(t) = \ ?$`,
          answer: "4*2^t",
          variable: "t",
          solution: "4 * 2^t",
          mistakes: [{ value: "4+2t", message: "Verdoppeln heißt mal 2, nicht plus 2 → exponentielle Funktion a · q^t." }, { value: "2*4^t", message: "Anfangswert und Faktor sind vertauscht: a = 4 (Start), q = 2 (Verdopplung)." }],
          explain: md`Anfangswert $a = 4$, Faktor $q = 2$: $m(t) = 4 \cdot 2^t$. Nach 3 Stunden: $4 \cdot 2^3 = 32$ g.`,
        },
      ],
      hints: [
        "Wird pro Stunde ein fester Betrag addiert/abgezogen (linear) oder mit einem festen Faktor multipliziert (exponentiell)?",
        "Linear: f(t) = Start + Änderung · t. Exponentiell: f(t) = Start · q^t.",
        "Die Kerze startet bei 20 und verliert 1,5 pro Stunde; die Kultur startet bei 4 und wird mal 2 genommen.",
      ],
    },
    {
      order: 4,
      title: "Auto und Sparschwein",
      difficulty: "medium",
      topics: ["Funktionsterm", "Prozent"],
      intro: md`Beschreiben Sie die Art des Wachstums und geben Sie eine Funktion an ($t$ = Zeit in Jahren bzw. Wochen).`,
      parts: [
        {
          kind: "choice",
          prompt: md`Ein Auto kostet neu 24 000 € und verliert jedes Jahr 15 % seines Werts.`,
          options: ["lineare Abnahme", "exponentielle Abnahme"],
          answer: 1,
          explain: md`Jedes Jahr gehen 15 % des **aktuellen** Werts verloren – der Betrag wird kleiner, der Faktor bleibt gleich → exponentiell.`,
        },
        {
          kind: "expr",
          prompt: md`Wert des Autos nach $t$ Jahren: $W(t) = \ ?$`,
          answer: "24000*0,85^t",
          variable: "t",
          solution: "24000 * 0,85^t",
          mistakes: [{ value: "24000*0,15^t", message: "0,15 ist der Verlust. Übrig bleiben 85 % → q = 0,85." }, { value: "24000*1,15^t", message: "Der Wert sinkt – der Faktor muss kleiner als 1 sein." }, { value: "24000-3600t", message: "3600 € sind 15 % vom Neupreis – im zweiten Jahr verliert das Auto aber 15 % vom kleineren Restwert." }],
          explain: md`$q = 1 - 0{,}15 = 0{,}85$, also $W(t) = 24\,000 \cdot 0{,}85^t$. Nach 2 Jahren: $24\,000 \cdot 0{,}85^2 = 17\,340$ €.`,
        },
        {
          kind: "choice",
          prompt: md`In einem Sparschwein liegen 30 €. Jede Woche kommen 5 € dazu.`,
          options: ["lineares Wachstum", "exponentielles Wachstum"],
          answer: 0,
          explain: md`Jede Woche kommt derselbe Betrag dazu → linear.`,
        },
        {
          kind: "expr",
          prompt: md`Betrag nach $t$ Wochen: $S(t) = \ ?$`,
          answer: "30+5t",
          variable: "t",
          solution: "30 + 5t",
          explain: md`$S(t) = 30 + 5t$. Nach 10 Wochen: $S(10) = 80$ €.`,
        },
      ],
      hints: [
        "Prozentuale Änderungen führen zu exponentiellen Funktionen, feste Beträge zu linearen.",
        "Abnahme um 15 % → Faktor q = 0,85. Die Funktion lautet dann W(t) = Startwert · q^t.",
        "Sparschwein: Start 30, plus 5 pro Woche → 30 + 5t.",
      ],
    },
    {
      order: 5,
      title: "Wertetabelle vervollständigen",
      difficulty: "medium",
      topics: ["Wertetabelle", "Wachstumsfaktor"],
      intro: md`Ein Bestand wächst exponentiell. Bekannt sind zwei Werte:
$$\begin{array}{c|c|c|c|c|c} x & -1 & 0 & 1 & 2 & 3\\ \hline f(x) & ? & 200 & 240 & ? & ? \end{array}$$`,
      parts: [
        {
          kind: "number",
          prompt: md`Wachstumsfaktor $q$`,
          answer: 1.2,
          solution: "240/200",
          mistakes: [{ value: 40, message: "40 ist die Differenz. Bei exponentiellem Wachstum braucht man den Quotienten 240 : 200." }],
          explain: md`$q = \frac{240}{200} = 1{,}2$`,
        },
        {
          kind: "number",
          prompt: md`$f(2)$`,
          answer: 288,
          solution: "288",
          mistakes: [{ value: 280, message: "Das wäre lineares Wachstum (+40). Exponentiell: 240 · 1,2." }],
          explain: md`$f(2) = 240 \cdot 1{,}2 = 288$`,
        },
        {
          kind: "number",
          prompt: md`$f(3)$`,
          answer: 345.6,
          solution: "345,6",
          explain: md`$f(3) = 288 \cdot 1{,}2 = 345{,}6$`,
        },
        {
          kind: "number",
          prompt: md`$f(-1)$ (auf 2 Nachkommastellen gerundet)`,
          answer: 200 / 1.2,
          digits: 2,
          solution: "166,67",
          mistakes: [{ value: 160, message: "Einen Schritt zurück heißt durch 1,2 teilen – weder 40 abziehen noch mit 0,8 multiplizieren." }],
          explain: md`Rückwärts wird durch $q$ geteilt: $f(-1) = \frac{200}{1{,}2} \approx 166{,}67$.`,
        },
      ],
      hints: [
        "Bei exponentiellem Wachstum ist der Quotient benachbarter Werte immer gleich.",
        "q = f(1) : f(0). Vorwärts: mal q, rückwärts: durch q.",
        "q = 240 : 200 = 1,2. Dann f(2) = 240 · 1,2.",
      ],
    },
    {
      order: 6,
      title: "Tabelle untersuchen und Term angeben",
      difficulty: "medium",
      topics: ["Funktionsterm", "Abnahme"],
      intro: md`$$\begin{array}{c|c|c|c|c} x & 0 & 1 & 2 & 3\\ \hline f(x) & 250 & 225 & 202{,}5 & 182{,}25 \end{array}$$`,
      parts: [
        {
          kind: "choice",
          prompt: md`Welche Art von Prozess liegt vor?`,
          options: ["lineare Abnahme", "exponentielle Abnahme", "exponentielles Wachstum"],
          answer: 1,
          mistakes: [{ value: "0", message: "Die Differenzen sind −25; −22,5; −20,25 – nicht gleich. Prüfen Sie die Quotienten." }],
          explain: md`Quotienten: $\frac{225}{250} = \frac{202{,}5}{225} = \frac{182{,}25}{202{,}5} = 0{,}9$ → immer gleich und kleiner als 1 → exponentielle Abnahme.`,
        },
        {
          kind: "number",
          prompt: md`Wachstumsfaktor $q$`,
          answer: 0.9,
          solution: "0,9",
          explain: md`$q = \frac{225}{250} = 0{,}9$`,
        },
        {
          kind: "number",
          prompt: md`Um wie viel Prozent nimmt der Bestand pro Schritt ab?`,
          answer: 10,
          unit: "%",
          solution: "10",
          mistakes: [{ value: 90, message: "90 % bleiben übrig – abgenommen hat der Bestand um den Rest." }, { value: 0.1, message: "Gefragt ist die Angabe in Prozent: 0,1 = 10 %." }],
          explain: md`$q = 0{,}9$ heißt: 90 % bleiben übrig, also nimmt der Bestand um **10 %** ab.`,
        },
        {
          kind: "expr",
          prompt: md`Funktionsterm: $f(x) = \ ?$`,
          answer: "250*0,9^x",
          solution: "250 * 0,9^x",
          explain: md`Anfangswert $a = f(0) = 250$: $f(x) = 250 \cdot 0{,}9^x$.`,
        },
      ],
      hints: [
        "Bilden Sie die Quotienten benachbarter Werte.",
        "Ist der Quotient konstant und kleiner als 1, liegt exponentielle Abnahme vor. Der Anfangswert ist f(0).",
        "q = 225 : 250 = 0,9 → Abnahme um 10 %, f(x) = 250 · 0,9^x.",
      ],
    },
  ]),
};
