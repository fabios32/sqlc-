import { defineMathTasks, type MathLesson } from "../types";

const md = String.raw;
const RF = ["richtig", "falsch"];

export const m3: MathLesson = {
  id: "m3",
  order: 3,
  label: "M3",
  title: "Exponentialfunktionen",
  subtitle: "f(x) = a · qˣ, Graphen, Term aus Graph und Punkten",
  theory: [
    {
      kind: "idea",
      title: "Die Funktion als Rezept",
      md: md`$f(x) = a \cdot q^x$ ist wie ein Rezept mit zwei Zutaten:
1. **Starte bei $a$.** Das ist der Wert bei $x = 0$ – dort schneidet der Graph die y-Achse.
2. **Geh einen Schritt nach rechts → mal $q$.** Einen Schritt nach links → durch $q$.

Beispiel $f(x) = 3 \cdot 2^x$:
$$\begin{array}{c|c|c|c|c|c}
x & -1 & 0 & 1 & 2 & 3\\ \hline
f(x) & 1{,}5 & 3 & 6 & 12 & 24
\end{array}$$
Mehr braucht man nicht, um den Graphen zu zeichnen: Wertetabelle machen, Punkte eintragen, glatt verbinden.

**Warum berührt der Graph die x-Achse nie?** Man teilt immer weiter durch $q$: 3 → 1,5 → 0,75 → 0,375 … Die Werte werden winzig, aber nie 0.`,
    },
    {
      kind: "explore",
      title: "a und q verändern",
      md: md`Ziehen Sie an den Reglern und beobachten Sie: $a$ bestimmt, wo der Graph die y-Achse schneidet. $q$ bestimmt, ob er steigt ($q > 1$) oder fällt ($q < 1$). Was passiert bei $a < 0$?`,
      fns: [{ expr: "a*q^x", label: "f(x) =" }],
      params: { a: { min: -4, max: 4, step: 0.5, value: 1 }, q: { min: 0.1, max: 3, step: 0.1, value: 2 } },
      view: { x: [-4, 4], y: [-5, 8] },
    },
    {
      kind: "rule",
      title: "Exponentialfunktion",
      md: md`Eine Funktion der Form
$$f(x) = a \cdot q^x \qquad (q > 0,\ q \neq 1,\ a \neq 0)$$
heißt **Exponentialfunktion**. Die Variable $x$ steht im **Exponenten**.
- $a$ = Startwert = $f(0)$ = Schnittpunkt mit der y-Achse $P(0 \mid a)$
- $q$ = Wachstumsfaktor: Geht man eine Einheit nach rechts, wird der Wert mit $q$ multipliziert.
- Definitionsmenge $D = \mathbb{R}$. Für $a > 0$ ist die Wertemenge $W = \mathbb{R}^+$ (nur positive Werte).
- Die x-Achse ist **waagerechte Asymptote**: Der Graph kommt ihr beliebig nahe, berührt sie aber nie.`,
    },
    {
      kind: "plot",
      plot: {
        x: [-4, 4],
        y: [0, 6],
        fns: [
          { expr: "2^x", label: "f(x) = 2^x (q > 1, steigend)" },
          { expr: "0,5^x", label: "g(x) = 0,5^x (0 < q < 1, fallend)" },
        ],
        points: [{ x: 0, y: 1, label: "P(0|1)" }],
        caption: "Beide Graphen gehen durch P(0|1) und sind Spiegelbilder an der y-Achse.",
      },
    },
    {
      kind: "rule",
      title: "Einfluss von q und a",
      md: md`- $q > 1$: Graph **steigt**. Je größer $q$, desto steiler.
- $0 < q < 1$: Graph **fällt**. Je kleiner $q$, desto steiler fällt er.
- $q$ und $\frac{1}{q}$ (z. B. $4^x$ und $0{,}25^x$) liegen **spiegelbildlich zur y-Achse**, denn $\left(\frac{1}{q}\right)^x = q^{-x}$.
- $a > 1$: Streckung in y-Richtung, $0 < a < 1$: Stauchung.
- $a < 0$: zusätzlich **Spiegelung an der x-Achse** – der Graph liegt dann unterhalb der x-Achse.`,
    },
    {
      kind: "example",
      title: "Term aus dem Graphen ablesen",
      md: md`Ein Graph geht durch $(0 \mid 3)$ und $(1 \mid 6)$.
1. Startwert ablesen: $a = f(0) = 3$
2. Faktor: $q = \frac{f(1)}{f(0)} = \frac{6}{3} = 2$
3. Term: $f(x) = 3 \cdot 2^x$
4. Probe mit einem weiteren Punkt: $f(2) = 3 \cdot 4 = 12$ ✓`,
    },
    {
      kind: "example",
      title: "Term aus zwei beliebigen Punkten",
      md: md`Gesucht ist $f(x) = a \cdot q^x$ durch $P(1 \mid 6)$ und $Q(3 \mid 54)$.
1. Durch Teilen fällt $a$ weg: $\frac{f(3)}{f(1)} = \frac{a \cdot q^3}{a \cdot q^1} = q^2 = \frac{54}{6} = 9 \ \Rightarrow\ q = 3$
2. $a$ aus einem Punkt: $6 = a \cdot 3^1 \ \Rightarrow\ a = 2$
3. $f(x) = 2 \cdot 3^x$

Allgemein: Liegen die Punkte $n$ Schritte auseinander, ist $q^n = \frac{y_2}{y_1}$, also $q = \sqrt[n]{\frac{y_2}{y_1}}$.`,
    },
    {
      kind: "pitfall",
      title: "Typische Fehler",
      md: md`- Der Startwert ist $f(0)$, nicht $f(1)$.
- $q$ ist ein **Quotient** zweier y-Werte, keine Differenz.
- $0{,}8^x$ schneidet die y-Achse bei 1, nicht bei 0,8 – denn $0{,}8^0 = 1$.`,
    },
  ],
  tasks: defineMathTasks("m3", [
    {
      order: 1,
      title: "Steigenden Graphen ablesen",
      difficulty: "easy",
      topics: ["Graph", "Startwert", "Wachstumsfaktor"],
      intro: md`Der Graph gehört zu einer Funktion $f(x) = a \cdot q^x$.`,
      plot: { x: [-3, 3], y: [0, 7], fns: [{ expr: "1,5*2^x" }], points: [{ x: 0, y: 1.5 }, { x: 1, y: 3 }, { x: 2, y: 6 }] },
      parts: [
        {
          kind: "number",
          prompt: md`Startwert $a$`,
          answer: 1.5,
          solution: "1,5",
          explain: md`Schnittpunkt mit der y-Achse: $(0 \mid 1{,}5)$, also $a = 1{,}5$.`,
        },
        {
          kind: "number",
          prompt: md`Wachstumsfaktor $q$`,
          answer: 2,
          solution: "2",
          mistakes: [{ value: 1.5, message: "1,5 ist die Differenz zwischen f(1) und f(0). Gesucht ist der Quotient f(1) : f(0)." }],
          explain: md`$q = \frac{f(1)}{f(0)} = \frac{3}{1{,}5} = 2$. Kontrolle: $f(2) = 3 \cdot 2 = 6$ ✓`,
        },
        {
          kind: "expr",
          prompt: md`Funktionsterm $f(x) = \ ?$`,
          answer: "1,5*2^x",
          solution: "1,5 * 2^x",
          mistakes: [{ value: "2*1,5^x", message: "Startwert und Faktor sind vertauscht: a steht vorne, q in der Basis." }],
          explain: md`$f(x) = 1{,}5 \cdot 2^x$`,
        },
      ],
      hints: [
        "Den Startwert a liest man am Schnittpunkt mit der y-Achse ab.",
        "q = f(1) : f(0) – lesen Sie die beiden Punkte bei x = 0 und x = 1 ab.",
        "Punkte: (0|1,5), (1|3), (2|6).",
      ],
    },
    {
      order: 2,
      title: "Fallenden Graphen ablesen",
      difficulty: "easy",
      topics: ["Graph", "Abnahme"],
      intro: md`Der Graph gehört zu einer Funktion $f(x) = a \cdot q^x$.`,
      plot: { x: [-2, 4], y: [0, 9], fns: [{ expr: "4*0,5^x" }], points: [{ x: -1, y: 8 }, { x: 0, y: 4 }, { x: 1, y: 2 }, { x: 2, y: 1 }] },
      parts: [
        {
          kind: "choice",
          prompt: md`Der Graph ist …`,
          options: ["monoton steigend (q > 1)", "monoton fallend (0 < q < 1)"],
          answer: 1,
          explain: md`Von links nach rechts werden die Werte kleiner → fallend, also $0 < q < 1$.`,
        },
        {
          kind: "number",
          prompt: md`Startwert $a$`,
          answer: 4,
          solution: "4",
          explain: md`$f(0) = 4$`,
        },
        {
          kind: "number",
          prompt: md`Wachstumsfaktor $q$`,
          answer: 0.5,
          solution: "0,5",
          mistakes: [{ value: 2, message: "Das ist der Kehrwert. Rechnen Sie f(1) : f(0) = 2 : 4." }, { value: -2, message: "q ist ein Quotient der y-Werte, keine Differenz – und immer positiv." }],
          explain: md`$q = \frac{f(1)}{f(0)} = \frac{2}{4} = 0{,}5$`,
        },
        {
          kind: "expr",
          prompt: md`Funktionsterm $f(x) = \ ?$`,
          answer: "4*0,5^x",
          solution: "4 * 0,5^x",
          explain: md`$f(x) = 4 \cdot 0{,}5^x$ – gleichwertig: $4 \cdot 2^{-x}$.`,
        },
      ],
      hints: [
        "Fallender Graph → der Faktor q liegt zwischen 0 und 1.",
        "a = f(0), q = f(1) : f(0).",
        "Punkte: (0|4) und (1|2).",
      ],
    },
    {
      order: 3,
      title: "Spiegelbildliche Graphen",
      difficulty: "medium",
      topics: ["Spiegelung", "Kehrwert"],
      intro: md`Graphen von $q^x$ und $\left(\frac{1}{q}\right)^x$ liegen spiegelbildlich zur y-Achse.`,
      plot: {
        x: [-4, 4],
        y: [0, 6],
        fns: [
          { expr: "5^x", label: "f(x) = 5^x" },
          { expr: "1,25^x", label: "g(x) = 1,25^x" },
          { expr: "0,8^x", label: "h(x) = 0,8^x" },
          { expr: "0,2^x", label: "i(x) = 0,2^x" },
        ],
      },
      parts: [
        {
          kind: "choice",
          prompt: md`Welcher Graph ist das Spiegelbild von $f(x) = 5^x$?`,
          options: ["g(x) = 1,25^x", "h(x) = 0,8^x", "i(x) = 0,2^x"],
          answer: 2,
          explain: md`$\frac{1}{5} = 0{,}2$, also ist $i(x) = 0{,}2^x = 5^{-x}$ das Spiegelbild von $f$.`,
        },
        {
          kind: "choice",
          prompt: md`Welcher Graph ist das Spiegelbild von $g(x) = 1{,}25^x$?`,
          options: ["f(x) = 5^x", "h(x) = 0,8^x", "i(x) = 0,2^x"],
          answer: 1,
          explain: md`$\frac{1}{1{,}25} = \frac{4}{5} = 0{,}8$ → $h(x) = 0{,}8^x$.`,
        },
        {
          kind: "choice",
          prompt: md`Welchen Punkt haben alle Graphen gemeinsam?`,
          options: ["P(0|0)", "P(0|1)", "P(1|0)", "P(1|1)"],
          answer: 1,
          explain: md`Für jedes $q$ gilt $q^0 = 1$ → alle gehen durch $P(0 \mid 1)$.`,
        },
        {
          kind: "number",
          prompt: md`Für welches $q$ ist $k(x) = q^x$ das Spiegelbild von $2{,}5^x$?`,
          answer: 0.4,
          solution: "0,4",
          explain: md`$q = \frac{1}{2{,}5} = 0{,}4$`,
        },
      ],
      hints: [
        "Spiegelbild an der y-Achse: die Basis wird durch ihren Kehrwert ersetzt.",
        "Kehrwerte: 1/5 = 0,2; 1/1,25 = 0,8; 1/2,5 = 0,4.",
        "Was ist q⁰ für jede Basis q?",
      ],
    },
    {
      order: 4,
      title: "Funktionswerte berechnen",
      difficulty: "easy",
      topics: ["Einsetzen"],
      intro: md`Gegeben ist $f(x) = 5 \cdot 1{,}2^x$. Berechnen Sie mit dem Taschenrechner und runden Sie auf 2 Nachkommastellen.`,
      parts: [
        {
          kind: "number",
          prompt: md`$f(3)$`,
          answer: 5 * 1.2 ** 3,
          digits: 2,
          solution: "8,64",
          mistakes: [{ value: 6 ** 3, message: "Punkt vor Strich gilt auch hier: Potenz zuerst! 5 · (1,2³), nicht (5 · 1,2)³." }],
          explain: md`$f(3) = 5 \cdot 1{,}2^3 = 5 \cdot 1{,}728 = 8{,}64$ – Potenz vor Punktrechnung!`,
        },
        {
          kind: "number",
          prompt: md`$f(-2)$`,
          answer: 5 * 1.2 ** -2,
          digits: 2,
          solution: "3,47",
          explain: md`$f(-2) = 5 \cdot 1{,}2^{-2} = \frac{5}{1{,}44} \approx 3{,}47$`,
        },
        {
          kind: "number",
          prompt: md`$f(0{,}5)$`,
          answer: 5 * Math.sqrt(1.2),
          digits: 2,
          solution: "5,48",
          explain: md`$f(0{,}5) = 5 \cdot \sqrt{1{,}2} \approx 5{,}48$`,
        },
      ],
      hints: [
        "Setzen Sie den x-Wert in den Exponenten ein.",
        "Erst die Potenz berechnen, dann mit 5 multiplizieren.",
        "Taschenrechner: 5 × 1.2 ^ (−2). Den negativen Exponenten in Klammern eingeben.",
      ],
    },
    {
      order: 5,
      title: "Term aus zwei Punkten",
      difficulty: "medium",
      topics: ["Zwei Punkte", "Funktionsterm"],
      intro: md`Der Graph einer Funktion $f(x) = a \cdot q^x$ geht durch $P(0 \mid 3)$ und $Q(2 \mid 48)$.`,
      parts: [
        {
          kind: "number",
          prompt: md`$a$`,
          answer: 3,
          solution: "3",
          explain: md`P liegt auf der y-Achse: $a = f(0) = 3$.`,
        },
        {
          kind: "number",
          prompt: md`$q$`,
          answer: 4,
          solution: "4",
          mistakes: [{ value: 16, message: "16 ist q². Q liegt 2 Schritte von P entfernt – ziehen Sie noch die Wurzel." }, { value: 8, message: "Aus q² = 16 folgt q = 4, nicht 16 : 2." }],
          explain: md`$3 \cdot q^2 = 48 \Rightarrow q^2 = 16 \Rightarrow q = 4$ (q ist positiv).`,
        },
        {
          kind: "expr",
          prompt: md`$f(x) = \ ?$`,
          answer: "3*4^x",
          solution: "3 * 4^x",
          explain: md`$f(x) = 3 \cdot 4^x$. Probe: $f(2) = 3 \cdot 16 = 48$ ✓`,
        },
      ],
      hints: [
        "Ein Punkt mit x = 0 verrät a sofort.",
        "Setzen Sie Q ein: 48 = 3 · q². Nach q² auflösen.",
        "q² = 16 → q = 4.",
      ],
    },
    {
      order: 6,
      title: "Term aus zwei Punkten (ohne Startwert)",
      difficulty: "hard",
      topics: ["Zwei Punkte", "Gleichungssystem"],
      intro: md`Der Graph einer Funktion $f(x) = a \cdot q^x$ geht durch $P(2 \mid 20)$ und $Q(4 \mid 5)$.`,
      parts: [
        {
          kind: "number",
          prompt: md`$q$`,
          answer: 0.5,
          solution: "0,5",
          mistakes: [{ value: 0.25, message: "0,25 ist q². Die Punkte liegen 2 Schritte auseinander – ziehen Sie die Wurzel." }, { value: 2, message: "Teilen Sie den späteren durch den früheren y-Wert: 5 : 20." }],
          explain: md`$\frac{f(4)}{f(2)} = \frac{a q^4}{a q^2} = q^2 = \frac{5}{20} = 0{,}25 \Rightarrow q = 0{,}5$`,
        },
        {
          kind: "number",
          prompt: md`$a$`,
          answer: 80,
          solution: "80",
          mistakes: [{ value: 20, message: "20 ist f(2), nicht f(0). Rechnen Sie zwei Schritte zurück: 20 : 0,5 : 0,5." }, { value: 5, message: "Setzen Sie q in einen Punkt ein: 20 = a · 0,5²." }],
          explain: md`$20 = a \cdot 0{,}5^2 = a \cdot 0{,}25 \Rightarrow a = 80$`,
        },
        {
          kind: "expr",
          prompt: md`$f(x) = \ ?$`,
          answer: "80*0,5^x",
          solution: "80 * 0,5^x",
          explain: md`$f(x) = 80 \cdot 0{,}5^x$. Probe: $f(4) = 80 \cdot \frac{1}{16} = 5$ ✓`,
        },
      ],
      hints: [
        "Teilen Sie die beiden Gleichungen f(4) = 5 und f(2) = 20 durcheinander – dann fällt a weg.",
        "q² = 5 : 20 = 0,25. Danach q in 20 = a · q² einsetzen.",
        "q = 0,5; 20 = a · 0,25.",
      ],
    },
    {
      order: 7,
      title: "Aussagen über Exponentialfunktionen",
      difficulty: "medium",
      topics: ["Eigenschaften"],
      intro: md`Entscheiden Sie, ob die Aussage über $f(x) = a \cdot q^x$ richtig oder falsch ist.`,
      parts: [
        {
          kind: "choice",
          prompt: md`Für $q > 1$ und $a > 0$ steigt der Graph.`,
          options: RF,
          answer: 0,
          explain: md`Richtig: Pro Schritt wird mit einer Zahl größer 1 multipliziert.`,
        },
        {
          kind: "choice",
          prompt: md`Der Graph von $f(x) = 0{,}8^x$ schneidet die y-Achse bei 0,8.`,
          options: RF,
          answer: 1,
          explain: md`Falsch: $f(0) = 0{,}8^0 = 1$. Der Schnittpunkt ist $(0 \mid 1)$.`,
        },
        {
          kind: "choice",
          prompt: md`Für $a = -2$ verläuft der Graph unterhalb der x-Achse.`,
          options: RF,
          answer: 0,
          explain: md`Richtig: $q^x$ ist immer positiv, mal $-2$ immer negativ – Spiegelung an der x-Achse.`,
        },
        {
          kind: "choice",
          prompt: md`Der Graph von $f(x) = 3 \cdot 2^x$ schneidet die x-Achse.`,
          options: RF,
          answer: 1,
          explain: md`Falsch: $2^x > 0$ für alle $x$, also auch $3 \cdot 2^x > 0$. Die x-Achse ist nur Asymptote.`,
        },
        {
          kind: "choice",
          prompt: md`$3^x$ steigt steiler als $1{,}5^x$ (für $x > 0$).`,
          options: RF,
          answer: 0,
          explain: md`Richtig: Je größer $q > 1$, desto steiler steigt der Graph.`,
        },
      ],
      hints: [
        "Setzen Sie im Zweifel konkrete Werte ein, z. B. x = 0 und x = 1.",
        "Jede Potenz qˣ mit q > 0 ist positiv. Das Vorzeichen von a entscheidet, ob der Graph oben oder unten liegt.",
        "q⁰ = 1 für jedes q.",
      ],
    },
    {
      order: 8,
      title: "Graph zeichnen und anpassen",
      difficulty: "medium",
      topics: ["Graph zeichnen", "Wertetabelle", "Schieberegler"],
      intro: md`Hier zeichnen Sie selbst – wie im Heft, nur am Bildschirm.`,
      parts: [
        {
          kind: "points",
          prompt: md`Zeichnen Sie den Graphen von $f(x) = 0{,}5 \cdot 2^x$. Berechnen Sie dazu die Funktionswerte und setzen Sie die Punkte bei $x = -1;\ 0;\ 1;\ 2;\ 3$.`,
          fn: "0,5*2^x",
          xs: [-1, 0, 1, 2, 3],
          snap: [1, 0.25],
          view: { x: [-3, 4], y: [-1, 5] },
          explain: md`Startwert $f(0) = 0{,}5$, dann bei jedem Schritt nach rechts mal 2:
$$\begin{array}{c|c|c|c|c|c}
x & -1 & 0 & 1 & 2 & 3\\ \hline
f(x) & 0{,}25 & 0{,}5 & 1 & 2 & 4
\end{array}$$`,
        },
        {
          kind: "slider",
          prompt: md`Stellen Sie $a$ und $q$ so ein, dass Ihr Graph (blau) genau auf der gestrichelten Zielkurve liegt.`,
          template: "a*q^x",
          params: { a: { min: -4, max: 4, step: 0.5, value: 1 }, q: { min: 0.25, max: 3, step: 0.25, value: 1.5 } },
          target: { a: 3, q: 0.5 },
          view: { x: [-3, 4], y: [-1, 7] },
          explain: md`Die Zielkurve schneidet die y-Achse bei 3, also $a = 3$. Einen Schritt nach rechts halbiert sich der Wert (3 → 1,5), also $q = 0{,}5$:
$$f(x) = 3 \cdot 0{,}5^x$$`,
        },
      ],
      hints: [
        "Fangen Sie bei x = 0 an: Dort ist der Funktionswert gleich a.",
        "Für jeden Schritt nach rechts wird mit q multipliziert, nach links durch q geteilt.",
        "Bei b): Schnittpunkt mit der y-Achse ablesen → a; Verhältnis von f(1) zu f(0) → q.",
      ],
    },
  ]),
};
