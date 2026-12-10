import { defineMathTasks, type MathLesson } from "../types";

const md = String.raw;
const RF = ["richtig", "falsch"];

export const m5: MathLesson = {
  id: "m5",
  order: 5,
  label: "M5",
  title: "Logarithmen",
  subtitle: "Definition, ln und lg, Rechengesetze, Basiswechsel",
  theory: [
    {
      kind: "idea",
      title: "Die Rückwärts-Frage",
      md: md`Eine Potenz stellt die Frage vorwärts: „$2$ hoch $3$ ist?“ → $8$.
Der Logarithmus stellt sie **rückwärts**: „$2$ hoch **wie viel** ist $8$?“ → $3$. Man schreibt $\log_2(8) = 3$.

Das ist dasselbe Prinzip wie bei anderen Umkehrungen:
- Minus macht Plus rückgängig, Geteilt macht Mal rückgängig,
- die Wurzel macht das Quadrieren rückgängig,
- der **Logarithmus macht das Potenzieren rückgängig** – er holt die Hochzahl herunter.

**Wozu?** Sobald die gesuchte Zahl **oben im Exponenten** steht („Nach wie vielen Jahren …?“), kommt man mit normalen Umformungen nicht an sie heran. Der Logarithmus ist das Werkzeug, mit dem man sie herunterholt.

Merksatz zum Lesen: $\log_a(b)$ = „Welche Hochzahl macht aus $a$ die Zahl $b$?“`,
    },
    {
      kind: "explore",
      title: "Logarithmus als Spiegelbild",
      md: md`Der Graph von $\log_b(x)$ ist das Spiegelbild von $b^x$ an der Geraden $y = x$ (gestrichelt) – weil der Logarithmus die Potenz umkehrt: Aus dem Punkt $(1 \mid b)$ wird $(b \mid 1)$. Verändern Sie die Basis $b$.`,
      fns: [
        { expr: "b^x", label: "y = b^x", color: 0 },
        { expr: "log_b(x)", label: "y = log_b(x)", color: 2 },
        { expr: "x", label: "y = x", dashed: true, color: 1 },
      ],
      params: { b: { min: 1.5, max: 5, step: 0.5, value: 2 } },
      view: { x: [-4, 6], y: [-4, 6] },
    },
    {
      kind: "rule",
      title: "Was ist ein Logarithmus?",
      md: md`Der Logarithmus beantwortet die Frage: **Mit welcher Hochzahl muss ich die Basis potenzieren, um die Zahl zu erhalten?**
$$\log_a(b) = x \quad \Longleftrightarrow \quad a^x = b \qquad (a, b > 0,\ a \neq 1)$$
Beispiel: $\log_2(8) = 3$, denn $2^3 = 8$.

- $\ln(b) = \log_e(b)$ – **natürlicher Logarithmus** (Basis $e$)
- $\lg(b) = \log_{10}(b)$ – **Zehnerlogarithmus** (auf dem Taschenrechner oft „log“)`,
    },
    {
      kind: "example",
      title: "Logarithmen im Kopf",
      md: md`- $\log_3(9) = 2$, denn $3^2 = 9$
- $\log_{10}(1000) = 3$, denn $10^3 = 1000$
- $\log_2\left(\frac{1}{8}\right) = -3$, denn $2^{-3} = \frac{1}{8}$
- $\log_9(3) = \frac{1}{2}$, denn $9^{1/2} = \sqrt{9} = 3$
- $\log_5(1) = 0$, denn $5^0 = 1$`,
    },
    {
      kind: "rule",
      title: "Besondere Werte",
      md: md`$$\log_a(1) = 0 \qquad \log_a(a) = 1 \qquad \log_a(a^r) = r \qquad a^{\log_a(b)} = b$$
$$\ln(1) = 0 \qquad \ln(e) = 1 \qquad \ln(e^x) = x \qquad e^{\ln(x)} = x$$
Logarithmus und Potenz heben sich gegenseitig auf. Von Zahlen $\le 0$ gibt es **keinen** Logarithmus.`,
    },
    {
      kind: "rule",
      title: "Logarithmusgesetze",
      md: md`$$\begin{aligned}
\log_a(u \cdot v) &= \log_a(u) + \log_a(v) && \text{Produkt → Summe}\\
\log_a\left(\frac{u}{v}\right) &= \log_a(u) - \log_a(v) && \text{Quotient → Differenz}\\
\log_a\left(u^r\right) &= r \cdot \log_a(u) && \text{Exponent wird Faktor}
\end{aligned}$$
Das letzte Gesetz ist der Schlüssel zum Lösen von Exponentialgleichungen (Lektion M6).`,
    },
    {
      kind: "rule",
      title: "Basiswechsel – so rechnet der Taschenrechner",
      md: md`$$\log_a(b) = \frac{\ln(b)}{\ln(a)} = \frac{\lg(b)}{\lg(a)}$$
Beispiel: $\log_3(20) = \frac{\ln(20)}{\ln(3)} \approx \frac{2{,}996}{1{,}099} \approx 2{,}73$. Probe: $3^{2{,}73} \approx 20$ ✓`,
    },
    {
      kind: "plot",
      plot: {
        x: [-2, 3],
        y: [-1, 7],
        fns: [
          { expr: "e^x", label: "y = e^x" },
          { expr: "2^x", label: "y = 2^x" },
        ],
        points: [{ x: Math.log(5), y: 5, label: "ln(5) ≈ 1,6" }],
        caption: "ln(5) liest man ab, indem man bei y = 5 zur Kurve e^x geht und den x-Wert abliest.",
      },
    },
    {
      kind: "pitfall",
      title: "Typische Fehler",
      md: md`- $\log(u + v) \neq \log(u) + \log(v)$ – für Summen gibt es kein Gesetz.
- $\ln(3 \cdot 2^x) \neq 3 \cdot \ln(2^x)$ – richtig ist $\ln(3) + x \cdot \ln(2)$.
- $\frac{\ln(8)}{\ln(2)} \neq \ln(4)$ – man darf im Logarithmus nicht „kürzen“.

**Eingabe in der App:** log_2(8) oder log2(8), ln(5), lg(100); Basiswechsel z. B. ln(20)/ln(3).`,
    },
  ],
  tasks: defineMathTasks("m5", [
    {
      order: 1,
      title: "Logarithmen ohne Taschenrechner",
      difficulty: "easy",
      topics: ["Definition"],
      intro: md`Bestimmen Sie den Logarithmus. Fragen Sie sich jeweils: Basis hoch **wie viel** ergibt die Zahl?`,
      parts: [
        { kind: "number", prompt: md`$\log_2(32)$`, answer: 5, solution: "5", explain: md`$2^5 = 32$ → $\log_2(32) = 5$` },
        { kind: "number", prompt: md`$\log_3(81)$`, answer: 4, solution: "4", explain: md`$3^4 = 81$ → $4$` },
        {
          kind: "number",
          prompt: md`$\log_{10}(0{,}001)$`,
          answer: -3,
          solution: "-3",
          mistakes: [{ value: 3, message: "0,001 ist kleiner als 1 – der Exponent muss negativ sein." }],
          explain: md`$10^{-3} = 0{,}001$ → $-3$`,
        },
        {
          kind: "number",
          prompt: md`$\log_2(0{,}25)$`,
          answer: -2,
          solution: "-2",
          explain: md`$0{,}25 = \frac{1}{4} = 2^{-2}$ → $-2$`,
        },
        {
          kind: "number",
          prompt: md`$\log_7(1)$`,
          answer: 0,
          solution: "0",
          mistakes: [{ value: 1, message: "7¹ = 7, nicht 1. Welche Hochzahl ergibt immer 1?" }],
          explain: md`$7^0 = 1$ → $0$`,
        },
        {
          kind: "number",
          prompt: md`$\log_5\left(5^{-4}\right)$`,
          answer: -4,
          solution: "-4",
          explain: md`$\log_a(a^r) = r$ → $-4$`,
        },
      ],
      hints: [
        "log_a(b) ist die Hochzahl x mit aˣ = b.",
        "Zahlen kleiner als 1 haben negative Logarithmen (bei Basis > 1). log_a(1) ist immer 0.",
        "Beispiel: log_2(16) = 4, denn 2⁴ = 16.",
      ],
    },
    {
      order: 2,
      title: "Wurzeln und Brüche",
      difficulty: "medium",
      topics: ["Definition", "rationale Exponenten"],
      intro: md`Diese Logarithmen sind Brüche. Schreiben Sie die Zahl als Potenz der Basis.`,
      parts: [
        {
          kind: "number",
          prompt: md`$\log_4(2)$`,
          answer: 0.5,
          solution: "1/2",
          mistakes: [{ value: 2, message: "4² = 16, nicht 2. Gesucht: 4 hoch wie viel = 2? → Wurzel." }],
          explain: md`$4^{1/2} = \sqrt{4} = 2$ → $\frac{1}{2}$`,
        },
        { kind: "number", prompt: md`$\log_8(2)$`, answer: 1 / 3, solution: "1/3", explain: md`$8^{1/3} = \sqrt[3]{8} = 2$ → $\frac{1}{3}$` },
        {
          kind: "number",
          prompt: md`$\log_9\left(\frac{1}{3}\right)$`,
          answer: -0.5,
          solution: "-1/2",
          explain: md`$\frac{1}{3} = 3^{-1} = \left(9^{1/2}\right)^{-1} = 9^{-1/2}$ → $-\frac{1}{2}$`,
        },
        {
          kind: "number",
          prompt: md`$\log_2\left(\sqrt{8}\right)$`,
          answer: 1.5,
          solution: "3/2",
          explain: md`$\sqrt{8} = 8^{1/2} = (2^3)^{1/2} = 2^{3/2}$ → $\frac{3}{2}$`,
        },
      ],
      hints: [
        "Wurzeln sind Potenzen mit Bruch-Exponent: √a = a^(1/2), ∛a = a^(1/3).",
        "Schreiben Sie Basis und Zahl als Potenz derselben Grundzahl, z. B. 4 = 2² und 2 = 2¹.",
        "log_4(2): 4^x = 2 ⇔ 2^(2x) = 2¹ ⇔ 2x = 1.",
      ],
    },
    {
      order: 3,
      title: "Mit dem Taschenrechner",
      difficulty: "easy",
      topics: ["Basiswechsel", "ln"],
      intro: md`Berechnen Sie mit dem Basiswechsel $\log_a(b) = \frac{\ln(b)}{\ln(a)}$ und runden Sie auf 2 Nachkommastellen. Sie können auch den Rechenausdruck eingeben, z. B. ln(20)/ln(3).`,
      parts: [
        {
          kind: "number",
          prompt: md`$\log_3(20)$`,
          answer: Math.log(20) / Math.log(3),
          digits: 2,
          solution: "2,73",
          mistakes: [{ value: Math.log(3) / Math.log(20), message: "Zähler und Nenner vertauscht: ln(Zahl) / ln(Basis)." }, { value: Math.log(20 / 3), message: "ln(20)/ln(3) ist nicht ln(20/3) – man darf im Logarithmus nicht kürzen." }],
          explain: md`$\frac{\ln(20)}{\ln(3)} \approx \frac{2{,}9957}{1{,}0986} \approx 2{,}73$`,
        },
        {
          kind: "number",
          prompt: md`$\log_{1{,}5}(10)$`,
          answer: Math.log(10) / Math.log(1.5),
          digits: 2,
          solution: "5,68",
          explain: md`$\frac{\ln(10)}{\ln(1{,}5)} \approx 5{,}68$. Probe: $1{,}5^{5{,}68} \approx 10$ ✓`,
        },
        {
          kind: "number",
          prompt: md`$\ln(50)$`,
          answer: Math.log(50),
          digits: 2,
          solution: "3,91",
          mistakes: [{ value: Math.log10(50), message: "Das ist lg(50) (Taste log). ln ist der Logarithmus zur Basis e." }],
          explain: md`$\ln(50) \approx 3{,}91$ (Taste ln)`,
        },
        {
          kind: "number",
          prompt: md`$\log_{0{,}5}(0{,}1)$`,
          answer: Math.log(0.1) / Math.log(0.5),
          digits: 2,
          solution: "3,32",
          explain: md`$\frac{\ln(0{,}1)}{\ln(0{,}5)} \approx \frac{-2{,}3026}{-0{,}6931} \approx 3{,}32$ – beide negativ, Ergebnis positiv.`,
        },
      ],
      hints: [
        "log_a(b) = ln(b) : ln(a) – die Zahl kommt nach oben, die Basis nach unten.",
        "Taschenrechner: ln(20) ÷ ln(3) =. Klammern nicht vergessen!",
        "Probe: Basis hoch Ergebnis muss wieder die Zahl ergeben.",
      ],
    },
    {
      order: 4,
      title: "Logarithmusgesetze anwenden",
      difficulty: "medium",
      topics: ["Logarithmusgesetze"],
      intro: md`Fassen Sie mit den Logarithmusgesetzen zusammen und berechnen Sie ohne Taschenrechner.`,
      parts: [
        {
          kind: "number",
          prompt: md`$\log_6(4) + \log_6(9)$`,
          answer: 2,
          solution: "2",
          explain: md`$\log_6(4 \cdot 9) = \log_6(36) = 2$`,
        },
        {
          kind: "number",
          prompt: md`$\log_2(48) - \log_2(3)$`,
          answer: 4,
          solution: "4",
          explain: md`$\log_2\left(\frac{48}{3}\right) = \log_2(16) = 4$`,
        },
        {
          kind: "number",
          prompt: md`$\lg(25) + \lg(4)$`,
          answer: 2,
          solution: "2",
          explain: md`$\lg(25 \cdot 4) = \lg(100) = 2$`,
        },
        {
          kind: "number",
          prompt: md`$\ln\left(e^5\right) - \ln(e)$`,
          answer: 4,
          solution: "4",
          explain: md`$5 - 1 = 4$ (oder $\ln(e^5 / e) = \ln(e^4) = 4$)`,
        },
        {
          kind: "number",
          prompt: md`$3 \cdot \log_5\left(\sqrt[3]{25}\right)$`,
          answer: 2,
          solution: "2",
          explain: md`$3 \cdot \log_5\left(25^{1/3}\right) = 3 \cdot \frac{1}{3} \cdot \log_5(25) = \log_5(25) = 2$`,
        },
      ],
      hints: [
        "Summe von Logarithmen → Logarithmus des Produkts. Differenz → Logarithmus des Quotienten.",
        "Ein Faktor vor dem Logarithmus darf als Exponent in den Logarithmus wandern (und umgekehrt).",
        "log_6(4) + log_6(9) = log_6(36).",
      ],
    },
    {
      order: 5,
      title: "Logarithmen am Schaubild ablesen",
      difficulty: "medium",
      topics: ["Graph", "Ablesen"],
      intro: md`Lesen Sie mithilfe der Schaubilder von $f(x) = 2^x$ und $g(x) = e^x$ ab (auf eine Nachkommastelle).

Idee: $\log_2(3)$ ist die Lösung von $2^x = 3$. Gehen Sie bei $y = 3$ waagerecht zur Kurve und lesen Sie den x-Wert ab.`,
      plot: {
        x: [-1, 3],
        y: [0, 6],
        step: [0.5, 1],
        fns: [
          { expr: "2^x", label: "f(x) = 2^x", color: 0 },
          { expr: "e^x", label: "g(x) = e^x", color: 1 },
        ],
        asymptotes: [3],
      },
      parts: [
        {
          kind: "number",
          prompt: md`$\log_2(3) \approx \ ?$`,
          answer: Math.log2(3),
          rel: 0.07,
          solution: "1,6",
          explain: md`$2^x = 3$: Die Gerade $y = 3$ schneidet $f$ bei $x \approx 1{,}6$ (genau: $\frac{\ln 3}{\ln 2} \approx 1{,}585$).`,
        },
        {
          kind: "number",
          prompt: md`$\ln(3) \approx \ ?$`,
          answer: Math.log(3),
          rel: 0.07,
          solution: "1,1",
          explain: md`$e^x = 3$: Schnittpunkt mit $g$ bei $x \approx 1{,}1$ (genau: $1{,}0986$).`,
        },
        {
          kind: "number",
          prompt: md`$\ln(1)$`,
          answer: 0,
          solution: "0",
          explain: md`$e^0 = 1$ → $\ln(1) = 0$: der Punkt $(0 \mid 1)$.`,
        },
      ],
      hints: [
        "log_a(b) ist der x-Wert, an dem die Kurve von aˣ die Höhe b erreicht.",
        "Die gestrichelte Linie ist y = 3. Wo schneidet sie die beiden Kurven?",
        "Lesen Sie die x-Koordinate der Schnittpunkte ab.",
      ],
    },
    {
      order: 6,
      title: "Richtig oder falsch?",
      difficulty: "medium",
      topics: ["Logarithmusgesetze", "Definitionsbereich"],
      intro: md`Entscheiden Sie (für positive $u$, $v$).`,
      parts: [
        {
          kind: "choice",
          prompt: md`$\log(u + v) = \log(u) + \log(v)$`,
          options: RF,
          answer: 1,
          explain: md`Falsch. Gegenbeispiel: $\lg(5 + 5) = 1$, aber $\lg(5) + \lg(5) \approx 1{,}4$. Das Gesetz gilt für das **Produkt**.`,
        },
        {
          kind: "choice",
          prompt: md`$\ln\left(x^3\right) = 3 \ln(x)$ für $x > 0$`,
          options: RF,
          answer: 0,
          explain: md`Richtig: Der Exponent wird zum Faktor.`,
        },
        {
          kind: "choice",
          prompt: md`$\log_2(-4) = -2$`,
          options: RF,
          answer: 1,
          explain: md`Falsch: $2^x$ ist immer positiv, deshalb gibt es keinen Logarithmus von negativen Zahlen.`,
        },
        {
          kind: "choice",
          prompt: md`$\frac{\ln(8)}{\ln(2)} = 3$`,
          options: RF,
          answer: 0,
          explain: md`Richtig: Basiswechsel, $\frac{\ln 8}{\ln 2} = \log_2(8) = 3$.`,
        },
        {
          kind: "choice",
          prompt: md`$e^{\ln(7)} = 7$`,
          options: RF,
          answer: 0,
          explain: md`Richtig: e-Funktion und ln heben sich auf.`,
        },
      ],
      hints: [
        "Testen Sie die Aussage mit konkreten Zahlen im Taschenrechner.",
        "Die drei Gesetze gelten für Produkt, Quotient und Potenz – nicht für Summen.",
        "aˣ ist immer positiv – welche Zahlen können dann als Ergebnis vorkommen?",
      ],
    },
    {
      order: 7,
      title: "Logarithmusgraph zeichnen",
      difficulty: "medium",
      topics: ["Graph zeichnen", "Logarithmusfunktion"],
      intro: md`Die Funktion $f(x) = \log_2(x)$ beantwortet für jedes $x$: „2 hoch wie viel ist $x$?“`,
      parts: [
        {
          kind: "points",
          prompt: md`Setzen Sie die Punkte des Graphen bei $x = 0{,}5;\ 1;\ 2;\ 4$.`,
          fn: "log_2(x)",
          xs: [0.5, 1, 2, 4],
          snap: [0.5, 0.5],
          view: { x: [-1, 5], y: [-3, 3] },
          explain: md`$$\log_2(0{,}5) = -1 \ (2^{-1} = 0{,}5), \quad \log_2(1) = 0, \quad \log_2(2) = 1, \quad \log_2(4) = 2$$
Verdoppelt sich $x$, steigt der Graph nur um 1 – deshalb wird er so flach.`,
        },
        {
          kind: "number",
          prompt: md`An welcher Stelle schneidet der Graph die x-Achse?`,
          answer: 1,
          solution: "1",
          explain: md`$\log_2(x) = 0$ heißt $2^0 = x$, also $x = 1$. Jede Logarithmusfunktion geht durch $(1 \mid 0)$.`,
        },
      ],
      hints: [
        "Fragen Sie sich bei jedem x: 2 hoch wie viel ergibt x?",
        "0,5 = 1/2 = 2^(−1).",
        "Die Werte sind −1, 0, 1, 2.",
      ],
    },
  ]),
};
