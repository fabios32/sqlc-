import { defineMathTasks, type MathLesson } from "../types";

const md = String.raw;

export const m4: MathLesson = {
  id: "m4",
  order: 4,
  label: "M4",
  title: "e-Funktion und Transformationen",
  subtitle: "Eulersche Zahl, Strecken, Spiegeln, Verschieben",
  theory: [
    {
      kind: "idea",
      title: "Was ist an e besonders?",
      md: md`$e$ ist einfach eine **Zahl**, ungefähr $2{,}718$ – so wie $\pi \approx 3{,}14$. Die Funktion $e^x$ funktioniert genau wie $2^x$ oder $3^x$, nur mit $2{,}718$ als Basis. Sie liegt also zwischen diesen beiden Graphen.

**Woher kommt e?** Stell dir eine Bank vor, die 100 % Zinsen pro Jahr zahlt. Zahlt sie einmal im Jahr aus, hast du am Ende das 2-Fache. Zahlt sie monatlich je $\frac{100}{12}\,\%$, wird es etwas mehr ($\approx 2{,}61$-fach), täglich noch etwas mehr ($\approx 2{,}71$-fach). Zahlt sie in jedem Augenblick aus, landet man genau bei $e \approx 2{,}718$-fach. $e$ ist also der Faktor für **gleichmäßiges, ununterbrochenes Wachstum** – deshalb taucht es in Natur und Technik überall auf.

**Transformationen in einem Satz:** Was **außen** passiert (vor dem $e$ oder hinten dran), wirkt auf die **y-Richtung** – ganz normal. Was **im Exponenten** passiert, wirkt auf die **x-Richtung** – und zwar **umgekehrt**: $x - 2$ heißt 2 nach **rechts**.`,
    },
    {
      kind: "explore",
      title: "Transformationen ausprobieren",
      md: md`Die gestrichelte Linie ist $e^x$. Verändern Sie $a$ (Streckung/Spiegelung), $c$ (links/rechts) und $d$ (oben/unten) und achten Sie auf die Asymptote: Sie liegt immer bei $y = d$.`,
      fns: [
        { expr: "e^x", label: "e^x", dashed: true, color: 1 },
        { expr: "a*e^(x-c)+d", label: "g(x) =", color: 0 },
      ],
      params: {
        a: { min: -3, max: 3, step: 0.5, value: 1 },
        c: { min: -3, max: 3, step: 0.5, value: 0 },
        d: { min: -3, max: 3, step: 0.5, value: 0 },
      },
      view: { x: [-5, 5], y: [-5, 7] },
    },
    {
      kind: "rule",
      title: "Die eulersche Zahl e",
      md: md`$$e \approx 2{,}71828\ldots$$
$e$ ist – wie $\pi$ – eine feste Zahl mit unendlich vielen Nachkommastellen. Die Funktion
$$f(x) = e^x$$
heißt **natürliche Exponentialfunktion** (e-Funktion). Sie ist eine ganz normale Exponentialfunktion mit $q = e$:
- $D = \mathbb{R}$, $W = \mathbb{R}^+$, Schnittpunkt mit der y-Achse $P(0 \mid 1)$
- die x-Achse ist waagerechte Asymptote, der Graph steigt überall.

Taschenrechner: Taste $e^x$ (oft Shift + ln).`,
    },
    {
      kind: "rule",
      title: "Transformationen – was ändert sich am Graphen?",
      md: md`Ausgangsfunktion $f(x) = e^x$:

- $e^x + d$: **Verschiebung in y-Richtung** um $d$ (Asymptote wird $y = d$)
- $e^{x - c}$: **Verschiebung in x-Richtung** um $c$ **nach rechts** ($e^{x+2}$: 2 nach **links**)
- $a \cdot e^x$: **Streckung in y-Richtung** mit Faktor $a$
- $-e^x$: **Spiegelung an der x-Achse**
- $e^{-x}$: **Spiegelung an der y-Achse**
- $e^{b x}$: Streckung/Stauchung in x-Richtung (Faktor $\frac{1}{b}$)

Mehrere Änderungen kombiniert: $g(x) = a \cdot e^{x - c} + d$.`,
    },
    {
      kind: "plot",
      plot: {
        x: [-4, 4],
        y: [-3, 5],
        fns: [
          { expr: "e^x", label: "f(x) = e^x" },
          { expr: "e^(-x)", label: "e^(−x): gespiegelt an der y-Achse" },
          { expr: "e^x-2", label: "e^x − 2: 2 nach unten" },
        ],
        asymptotes: [-2],
      },
    },
    {
      kind: "example",
      title: "Asymptote und y-Achsenabschnitt ablesen",
      md: md`$g(x) = -3e^x + 4$
- Spiegelung an der x-Achse und Streckung mit 3, dann **4 nach oben**.
- Asymptote: $y = 4$ (der Summand ohne $x$)
- Schnittpunkt mit der y-Achse: $g(0) = -3 \cdot e^0 + 4 = -3 + 4 = 1$, also $P(0 \mid 1)$`,
    },
    {
      kind: "example",
      title: "Zwei Sichtweisen auf dieselbe Funktion",
      md: md`$e^{x+1} = e^1 \cdot e^x$ (Potenzgesetz). Der Graph von $e^{x+1}$ entsteht also
- durch Verschiebung um 1 nach **links**, oder
- durch Streckung in y-Richtung mit dem Faktor $e \approx 2{,}72$.`,
    },
    {
      kind: "pitfall",
      title: "Typische Fehler",
      md: md`- $e^{x-2}$ ist **rechts** verschoben, nicht links – das Vorzeichen in der Klammer ist „umgekehrt“.
- $-e^x$ (Spiegelung an der x-Achse) ist etwas anderes als $e^{-x}$ (Spiegelung an der y-Achse).
- Eingabe in der App: Exponenten mit mehreren Zeichen in Klammern: e^(x-2), nicht e^x-2.`,
    },
  ],
  tasks: defineMathTasks("m4", [
    {
      order: 1,
      title: "Transformation erkennen",
      difficulty: "easy",
      topics: ["Verschiebung", "Spiegelung", "Streckung"],
      intro: md`Wie entsteht der Graph von $g$ aus dem Graphen von $f(x) = e^x$?`,
      parts: [
        {
          kind: "choice",
          prompt: md`$g(x) = e^x - 3$`,
          options: ["3 nach oben", "3 nach unten", "3 nach links", "3 nach rechts"],
          answer: 1,
          explain: md`Ein Summand **außerhalb** des Exponenten verschiebt in y-Richtung: $-3$ → 3 nach unten.`,
        },
        {
          kind: "choice",
          prompt: md`$g(x) = e^{x+2}$`,
          options: ["2 nach oben", "2 nach unten", "2 nach links", "2 nach rechts"],
          answer: 2,
          mistakes: [{ value: "3", message: "Vorsicht: Bei e^(x − c) geht es nach rechts. Bei x + 2 also nach links." }],
          explain: md`Ein Summand **im** Exponenten verschiebt in x-Richtung, und zwar „umgekehrt“: $x + 2$ → 2 nach links. (Der Wert, den $f$ bei $x = 0$ hat, hat $g$ schon bei $x = -2$.)`,
        },
        {
          kind: "choice",
          prompt: md`$g(x) = -e^x$`,
          options: ["Spiegelung an der x-Achse", "Spiegelung an der y-Achse", "Verschiebung um 1 nach unten"],
          answer: 0,
          explain: md`Das Minus vor der ganzen Funktion dreht alle y-Werte um → Spiegelung an der **x-Achse**.`,
        },
        {
          kind: "choice",
          prompt: md`$g(x) = e^{-x}$`,
          options: ["Spiegelung an der x-Achse", "Spiegelung an der y-Achse", "Verschiebung um 1 nach links"],
          answer: 1,
          explain: md`Das Minus im Exponenten ersetzt $x$ durch $-x$ → Spiegelung an der **y-Achse**.`,
        },
        {
          kind: "choice",
          prompt: md`$g(x) = 3e^x$`,
          options: ["Verschiebung um 3 nach oben", "Streckung in y-Richtung mit Faktor 3", "Verschiebung um 3 nach links"],
          answer: 1,
          explain: md`Ein Faktor vor der Funktion streckt in y-Richtung: Jeder y-Wert wird verdreifacht, $P(0 \mid 1)$ wird zu $(0 \mid 3)$.`,
        },
      ],
      hints: [
        "Fragen Sie: Steht die Änderung im Exponenten (x-Richtung) oder außerhalb (y-Richtung)?",
        "Außerhalb: + d verschiebt nach oben, ein Faktor streckt, ein Minus spiegelt an der x-Achse.",
        "Im Exponenten: x − c verschiebt nach rechts, x + c nach links, −x spiegelt an der y-Achse.",
      ],
    },
    {
      order: 2,
      title: "Asymptote und Schnittpunkt mit der y-Achse",
      difficulty: "easy",
      topics: ["Asymptote", "y-Achsenabschnitt"],
      intro: md`Bestimmen Sie die waagerechte Asymptote $y = \ldots$ und den y-Achsenabschnitt.`,
      parts: [
        {
          kind: "number",
          prompt: md`$g(x) = 2e^x + 1$: Asymptote $y = \ ?$`,
          answer: 1,
          solution: "1",
          explain: md`Der Summand ohne $x$ verschiebt die Asymptote: $y = 1$.`,
        },
        {
          kind: "number",
          prompt: md`$g(x) = 2e^x + 1$: y-Achsenabschnitt`,
          answer: 3,
          solution: "3",
          mistakes: [{ value: 1, message: "e⁰ = 1, nicht 0. Also g(0) = 2 · 1 + 1." }],
          explain: md`$g(0) = 2 \cdot e^0 + 1 = 2 + 1 = 3$`,
        },
        {
          kind: "number",
          prompt: md`$h(x) = -3e^x + 4$: Asymptote $y = \ ?$`,
          answer: 4,
          solution: "4",
          explain: md`$y = 4$`,
        },
        {
          kind: "number",
          prompt: md`$h(x) = -3e^x + 4$: y-Achsenabschnitt`,
          answer: 1,
          solution: "1",
          explain: md`$h(0) = -3 + 4 = 1$`,
        },
        {
          kind: "number",
          prompt: md`$k(x) = e^{x-2}$: y-Achsenabschnitt (exakt oder auf 2 Nachkommastellen)`,
          answer: Math.exp(-2),
          digits: 2,
          solution: "e^(-2)",
          explain: md`$k(0) = e^{0-2} = e^{-2} = \frac{1}{e^2} \approx 0{,}14$`,
        },
      ],
      hints: [
        "Die Asymptote ist y = d, wobei d der Summand ohne x ist.",
        "Den y-Achsenabschnitt erhält man durch Einsetzen von x = 0. Dabei ist e⁰ = 1.",
        "g(0) = 2 · e⁰ + 1.",
      ],
    },
    {
      order: 3,
      title: "Funktionsterm aus der Beschreibung",
      difficulty: "medium",
      topics: ["Transformation", "Funktionsterm"],
      intro: md`Der Graph von $f(x) = e^x$ wird verändert. Geben Sie den neuen Funktionsterm an (z. B. -e^x + 2 oder e^(x-1) - 3).`,
      parts: [
        {
          kind: "expr",
          prompt: md`An der x-Achse gespiegelt, dann um 2 nach oben verschoben.`,
          answer: "-e^x+2",
          solution: "-e^x + 2",
          mistakes: [{ value: "-(e^x+2)", message: "Erst spiegeln, dann verschieben: Die +2 darf nicht mitgespiegelt werden." }, { value: "e^(-x)+2", message: "e^(−x) ist die Spiegelung an der y-Achse. An der x-Achse spiegelt ein Minus vor der Funktion." }],
          explain: md`Spiegeln: $-e^x$, dann 2 nach oben: $g(x) = -e^x + 2$.`,
        },
        {
          kind: "expr",
          prompt: md`Um 1 nach rechts und um 3 nach unten verschoben.`,
          answer: "e^(x-1)-3",
          solution: "e^(x-1) - 3",
          mistakes: [{ value: "e^(x+1)-3", message: "Nach rechts heißt x − 1 im Exponenten." }],
          explain: md`Rechts um 1: $e^{x-1}$, unten um 3: $g(x) = e^{x-1} - 3$.`,
        },
        {
          kind: "expr",
          prompt: md`In y-Richtung mit dem Faktor 0,5 gestreckt und an der y-Achse gespiegelt.`,
          answer: "0,5e^(-x)",
          solution: "0,5 * e^(-x)",
          explain: md`$g(x) = 0{,}5 \cdot e^{-x}$`,
        },
      ],
      hints: [
        "Bauen Sie den Term Schritt für Schritt auf, in der genannten Reihenfolge.",
        "x-Achse spiegeln: Minus vor die Funktion. y-Achse spiegeln: −x im Exponenten. Nach rechts um c: x − c.",
        "Exponenten mit mehreren Zeichen immer in Klammern: e^(x-1).",
      ],
    },
    {
      order: 4,
      title: "Schaubild zuordnen",
      difficulty: "medium",
      topics: ["Graph", "Transformation"],
      intro: md`Das Schaubild zeigt eine Funktion $g$, die aus $f(x) = e^x$ entstanden ist.`,
      plot: { x: [-5, 3], y: [-4, 4], fns: [{ expr: "-2e^x+3" }], asymptotes: [3], points: [{ x: 0, y: 1 }] },
      parts: [
        {
          kind: "number",
          prompt: md`Asymptote $y = \ ?$`,
          answer: 3,
          solution: "3",
          explain: md`Für $x \to -\infty$ nähert sich der Graph der Geraden $y = 3$ (gestrichelt).`,
        },
        {
          kind: "number",
          prompt: md`y-Achsenabschnitt`,
          answer: 1,
          solution: "1",
          explain: md`Der Graph schneidet die y-Achse bei $(0 \mid 1)$.`,
        },
        {
          kind: "choice",
          prompt: md`Welcher Term gehört zum Schaubild?`,
          options: ["g(x) = 2e^x + 3", "g(x) = −2e^x + 3", "g(x) = −2e^(−x) + 3", "g(x) = −2e^x − 3"],
          answer: 1,
          explain: md`Fallend und von oben an $y = 3$ → gespiegelt an der x-Achse, $d = 3$. Probe: $g(0) = -2 + 3 = 1$ ✓. (Bei $-2e^{-x} + 3$ läge die Asymptote rechts.)`,
        },
      ],
      hints: [
        "Lesen Sie die Asymptote (gestrichelt) und den Schnittpunkt mit der y-Achse ab.",
        "Fällt der Graph nach rechts und nähert sich links der Asymptote, wurde an der x-Achse gespiegelt.",
        "Prüfen Sie jeden Term mit x = 0.",
      ],
    },
    {
      order: 5,
      title: "Werte der e-Funktion",
      difficulty: "easy",
      topics: ["Taschenrechner"],
      intro: md`Berechnen Sie mit dem Taschenrechner und runden Sie auf 2 Nachkommastellen.`,
      parts: [
        {
          kind: "number",
          prompt: md`$e^2$`,
          answer: Math.exp(2),
          digits: 2,
          solution: "7,39",
          mistakes: [{ value: 2 * Math.E, message: "e² ist e · e, nicht 2 · e." }],
          explain: md`$e^2 = e \cdot e \approx 7{,}39$`,
        },
        {
          kind: "number",
          prompt: md`$e^{-1}$`,
          answer: Math.exp(-1),
          digits: 2,
          solution: "0,37",
          explain: md`$e^{-1} = \frac{1}{e} \approx 0{,}37$`,
        },
        {
          kind: "number",
          prompt: md`$3 \cdot e^{0{,}5}$`,
          answer: 3 * Math.exp(0.5),
          digits: 2,
          solution: "4,95",
          explain: md`$3 \cdot e^{0{,}5} = 3 \cdot \sqrt{e} \approx 3 \cdot 1{,}6487 \approx 4{,}95$`,
        },
      ],
      hints: [
        "Die Taste heißt meist eˣ (oft über ln, mit Shift).",
        "Ein negativer Exponent bedeutet wieder Kehrwert: e⁻¹ = 1/e.",
        "Runden Sie erst das Endergebnis.",
      ],
    },
    {
      order: 6,
      title: "Verschieben oder strecken?",
      difficulty: "hard",
      topics: ["Potenzgesetze", "Streckung"],
      intro: md`Mit $e^{x+c} = e^c \cdot e^x$ lässt sich jede Verschiebung in x-Richtung auch als Streckung in y-Richtung schreiben. Bestimmen Sie den Streckfaktor $s$ in $g(x) = s \cdot e^x$ (exakt, z. B. e^2, oder auf 3 Nachkommastellen).`,
      parts: [
        {
          kind: "number",
          prompt: md`$g(x) = e^{x+1} = s \cdot e^x$`,
          answer: Math.E,
          digits: 3,
          solution: "e",
          mistakes: [{ value: 1, message: "e^(x+1) = e¹ · eˣ – der Faktor ist e¹ = e." }],
          explain: md`$e^{x+1} = e^1 \cdot e^x$, also $s = e \approx 2{,}718$.`,
        },
        {
          kind: "number",
          prompt: md`$g(x) = e^{x-2} = s \cdot e^x$`,
          answer: Math.exp(-2),
          digits: 3,
          solution: "e^(-2)",
          explain: md`$e^{x-2} = e^{-2} \cdot e^x$, also $s = e^{-2} \approx 0{,}135$. Eine Verschiebung nach rechts wirkt wie eine Stauchung.`,
        },
        {
          kind: "number",
          prompt: md`Um wie viel muss man $e^x$ nach links verschieben, damit der Graph aussieht wie $e^3 \cdot e^x$?`,
          answer: 3,
          solution: "3",
          explain: md`$e^3 \cdot e^x = e^{x+3}$ → Verschiebung um 3 nach links.`,
        },
      ],
      hints: [
        "Potenzgesetz: e^(x + c) = e^c · e^x.",
        "Der Faktor vor e^x ist also e hoch die Zahl, die im Exponenten zu x addiert wird.",
        "e^(x − 2) = e^(−2) · e^x.",
      ],
    },
    {
      order: 7,
      title: "Graph mit Reglern nachbauen",
      difficulty: "medium",
      topics: ["Transformationen", "Asymptote", "Schieberegler"],
      intro: md`Die Funktion hat die Form $g(x) = a \cdot e^{x - c} + d$.`,
      parts: [
        {
          kind: "slider",
          prompt: md`Stellen Sie $a$, $c$ und $d$ so ein, dass Ihr Graph genau auf dem gestrichelten Zielgraphen liegt.`,
          template: "a*e^(x-c)+d",
          params: {
            a: { min: -3, max: 3, step: 0.5, value: 1 },
            c: { min: -3, max: 3, step: 0.5, value: 0 },
            d: { min: -3, max: 3, step: 0.5, value: 0 },
          },
          target: { a: -1, c: 1, d: 2 },
          view: { x: [-4, 5], y: [-5, 5] },
          explain: md`1. Die Asymptote liegt bei $y = 2$ → $d = 2$.
2. Der Graph fällt nach rechts und liegt unter der Asymptote → gespiegelt, $a = -1$.
3. Der Graph schneidet seine Asymptote-Verschiebung bei $x = 1$: $g(1) = -e^0 + 2 = 1$ → um 1 nach rechts, $c = 1$.
$$g(x) = -e^{x-1} + 2$$`,
        },
        {
          kind: "expr",
          prompt: md`Geben Sie den Funktionsterm des Zielgraphen ein.`,
          answer: "-e^(x-1)+2",
          solution: "-e^(x-1)+2",
          explain: md`Die eingestellten Werte einsetzen: $g(x) = -1 \cdot e^{x-1} + 2 = -e^{x-1} + 2$.`,
        },
        {
          kind: "number",
          prompt: md`Bei welchem y-Wert liegt die waagerechte Asymptote?`,
          answer: 2,
          solution: "2",
          explain: md`Für $x \to -\infty$ wird $e^{x-1}$ fast 0, übrig bleibt $d = 2$.`,
        },
      ],
      hints: [
        "Fangen Sie mit d an: Wo nähert sich der Zielgraph ganz links einer waagerechten Linie?",
        "Fällt der Graph nach rechts ab, muss a negativ sein.",
        "Der Punkt, an dem der Graph genau 1 unter der Asymptote liegt, verrät c (dort ist e^(x−c) = 1).",
      ],
    },
  ]),
};
