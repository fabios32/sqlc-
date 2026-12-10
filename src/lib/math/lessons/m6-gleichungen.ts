import { defineMathTasks, type MathLesson } from "../types";

const md = String.raw;
const ln = Math.log;

export const m6: MathLesson = {
  id: "m6",
  order: 6,
  label: "M6",
  title: "Exponentialgleichungen",
  subtitle: "Exponentenvergleich, Logarithmieren, Substitution",
  theory: [
    {
      kind: "idea",
      title: "Das x sitzt oben fest",
      md: md`Bei $3 \cdot 2^x + 4 = 28$ sitzt das $x$ **oben in der Hochzahl**. Mit Plus, Minus, Mal und Geteilt kommt man nicht heran. Der Plan ist deshalb immer derselbe:

1. **Aufräumen:** Alles, was nicht zur Potenz gehört, wegschaffen – genau wie bei normalen Gleichungen. Am Ende steht die Potenz **allein**: $2^x = 8$.
2. **Herunterholen:** Mit dem Logarithmus kommt $x$ aus dem Exponenten: $x = \log_2(8) = 3$.
3. **Probe:** Einsetzen. $3 \cdot 2^3 + 4 = 28$ ✓

**Warum erst aufräumen?** Der Logarithmus kann nur eine **reine Potenz** auflösen. $\ln(3 \cdot 2^x + 4)$ hilft nicht weiter – $\ln(2^x) = x \cdot \ln 2$ dagegen schon.

Manchmal geht es ohne Taschenrechner: Wenn beide Seiten Potenzen derselben Zahl sind ($2^x = 32 = 2^5$), liest man $x = 5$ direkt ab.`,
    },
    {
      kind: "text",
      md: md`Bei einer **Exponentialgleichung** steht die Unbekannte $x$ im Exponenten, z. B. $3 \cdot 2^x + 4 = 28$. Je nach Form gibt es drei Wege.`,
    },
    {
      kind: "rule",
      title: "Weg 1: Gleiche Basis → Exponenten vergleichen",
      md: md`Lassen sich beide Seiten als Potenz **derselben Basis** schreiben, müssen die Exponenten gleich sein:
$$2^{x+1} = 32 = 2^5 \ \Rightarrow\ x + 1 = 5 \ \Rightarrow\ x = 4$$
$$4^x = 8 \ \Leftrightarrow\ 2^{2x} = 2^3 \ \Rightarrow\ 2x = 3 \ \Rightarrow\ x = 1{,}5$$`,
    },
    {
      kind: "rule",
      title: "Weg 2: Potenz isolieren, dann logarithmieren",
      md: md`1. Die Potenz **allein** auf eine Seite bringen (Äquivalenzumformungen: $+$, $-$, $\cdot$, $:$).
2. Logarithmus anwenden: $a^x = b \ \Rightarrow\ x = \log_a(b) = \frac{\ln(b)}{\ln(a)}$
3. Probe durch Einsetzen.`,
    },
    {
      kind: "example",
      title: "Isolieren und logarithmieren",
      md: md`$$\begin{aligned}
5 \cdot 2^x - 3 &= 12 && \mid +3\\
5 \cdot 2^x &= 15 && \mid :5\\
2^x &= 3 && \mid \log_2\\
x &= \log_2(3) = \frac{\ln 3}{\ln 2} \approx 1{,}585
\end{aligned}$$`,
    },
    {
      kind: "example",
      title: "Mit der e-Funktion: ln anwenden",
      md: md`$$\begin{aligned}
3e^{-2x+1} &= 6 && \mid :3\\
e^{-2x+1} &= 2 && \mid \ln\\
-2x + 1 &= \ln(2) && \mid -1\\
-2x &= \ln(2) - 1 && \mid :(-2)\\
x &= \frac{1 - \ln(2)}{2} \approx 0{,}153
\end{aligned}$$`,
    },
    {
      kind: "rule",
      title: "Weg 3: Substitution",
      md: md`Kommen $a^{2x}$ und $a^x$ zusammen vor, setzt man $u = a^x$. Wegen $a^{2x} = (a^x)^2 = u^2$ entsteht eine **quadratische Gleichung**:
$$4^x - 6 \cdot 2^x + 8 = 0 \quad \xrightarrow{u = 2^x} \quad u^2 - 6u + 8 = 0$$
pq-Formel: $u_1 = 2$, $u_2 = 4$. Rücksubstitution: $2^x = 2 \Rightarrow x = 1$ und $2^x = 4 \Rightarrow x = 2$.

Wichtig: $u = a^x$ ist **immer positiv**. Ergibt sich ein $u \le 0$, gehört dazu keine Lösung.`,
    },
    {
      kind: "pitfall",
      title: "Typische Fehler",
      md: md`- Erst isolieren, dann logarithmieren: $\ln(5 \cdot 2^x - 3)$ lässt sich nicht vereinfachen.
- $3 \cdot 2^x = 24$ bedeutet nicht $6^x = 24$ – Punktrechnung vor der Potenz geht nicht: erst durch 3 teilen.
- $2^x = -4$ hat **keine** Lösung, weil $2^x > 0$ ist.

**Eingabe in der App:** exakte Lösungen wie ln(3)/ln(2) oder (1 - ln(2))/2 sind erlaubt; mehrere Lösungen mit Semikolon trennen: 1; 2. Ohne Lösung: keine.`,
    },
  ],
  tasks: defineMathTasks("m6", [
    {
      order: 1,
      title: "Gleiche Basis",
      difficulty: "easy",
      topics: ["Exponentenvergleich"],
      intro: md`Lösen Sie ohne Taschenrechner, indem Sie beide Seiten als Potenz derselben Basis schreiben.`,
      parts: [
        { kind: "number", prompt: md`$2^x = 64$`, answer: 6, solution: "6", explain: md`$64 = 2^6$ → $x = 6$` },
        {
          kind: "number",
          prompt: md`$3^{x-1} = 27$`,
          answer: 4,
          solution: "4",
          mistakes: [{ value: 3, message: "x − 1 = 3, also ist x noch eins größer." }],
          explain: md`$27 = 3^3$ → $x - 1 = 3$ → $x = 4$`,
        },
        {
          kind: "number",
          prompt: md`$5^{x+1} = 5^{2x}$`,
          answer: 1,
          solution: "1",
          explain: md`Exponenten gleichsetzen: $x + 1 = 2x$ → $x = 1$`,
        },
        {
          kind: "number",
          prompt: md`$4^x = 8$`,
          answer: 1.5,
          solution: "3/2",
          mistakes: [{ value: 2, message: "4² = 16, nicht 8. Schreiben Sie 4 = 2² und 8 = 2³." }],
          explain: md`$(2^2)^x = 2^3$ → $2x = 3$ → $x = 1{,}5$`,
        },
        {
          kind: "number",
          prompt: md`$9^x = \frac{1}{3}$`,
          answer: -0.5,
          solution: "-1/2",
          explain: md`$3^{2x} = 3^{-1}$ → $2x = -1$ → $x = -\frac{1}{2}$`,
        },
      ],
      hints: [
        "Schreiben Sie beide Seiten als Potenz derselben Basis, z. B. 64 = 2⁶ oder 8 = 2³.",
        "Bei gleicher Basis müssen die Exponenten gleich sein – das ergibt eine einfache Gleichung für x.",
        "1/3 = 3⁻¹ und 9 = 3².",
      ],
    },
    {
      order: 2,
      title: "Mit dem Logarithmus lösen",
      difficulty: "easy",
      topics: ["Logarithmieren"],
      intro: md`Lösen Sie mit dem Logarithmus. Exakte Eingabe (z. B. ln(10)/ln(3)) oder auf 2 Nachkommastellen gerundet.`,
      parts: [
        {
          kind: "number",
          prompt: md`$3^x = 10$`,
          answer: ln(10) / ln(3),
          digits: 2,
          solution: "ln(10)/ln(3)",
          mistakes: [{ value: 10 / 3, message: "Durch 3 teilen hilft nicht – x steht im Exponenten. Logarithmieren!" }],
          explain: md`$x = \log_3(10) = \frac{\ln 10}{\ln 3} \approx 2{,}10$`,
        },
        {
          kind: "number",
          prompt: md`$1{,}05^x = 2$`,
          answer: ln(2) / ln(1.05),
          digits: 2,
          solution: "ln(2)/ln(1,05)",
          explain: md`$x = \frac{\ln 2}{\ln 1{,}05} \approx 14{,}21$ – so lange dauert es bei 5 % Zinsen, bis sich ein Kapital verdoppelt.`,
        },
        {
          kind: "number",
          prompt: md`$0{,}8^x = 0{,}1$`,
          answer: ln(0.1) / ln(0.8),
          digits: 2,
          solution: "ln(0,1)/ln(0,8)",
          explain: md`$x = \frac{\ln 0{,}1}{\ln 0{,}8} \approx 10{,}32$`,
        },
        {
          kind: "number",
          prompt: md`$10^{2x-1} = 50$`,
          answer: (Math.log10(50) + 1) / 2,
          digits: 2,
          solution: "(lg(50)+1)/2",
          explain: md`$2x - 1 = \lg(50)$ → $x = \frac{\lg(50) + 1}{2} \approx 1{,}35$`,
        },
      ],
      hints: [
        "aˣ = b ⇒ x = log_a(b) = ln(b) / ln(a).",
        "Steht im Exponenten ein Term wie 2x − 1, erst logarithmieren, dann nach x auflösen.",
        "1,05ˣ = 2 ⇒ x = ln(2) / ln(1,05).",
      ],
    },
    {
      order: 3,
      title: "Erst umstellen, dann lösen",
      difficulty: "medium",
      topics: ["Äquivalenzumformung", "Logarithmieren"],
      intro: md`Isolieren Sie zuerst die Potenz. Exakte Eingabe oder auf 2 Nachkommastellen.`,
      parts: [
        {
          kind: "number",
          prompt: md`$4 + 3 \cdot 2^x = 28$`,
          answer: 3,
          solution: "3",
          mistakes: [{ value: Math.log(28 / 7) / Math.log(2), message: "Erst −4, dann :3 – nicht 4 + 3 = 7 zusammenfassen. Punkt vor Strich!" }],
          explain: md`$3 \cdot 2^x = 24 \mid :3$ → $2^x = 8$ → $x = 3$`,
        },
        {
          kind: "number",
          prompt: md`$2 \cdot 5^x - 7 = 43$`,
          answer: 2,
          solution: "2",
          explain: md`$2 \cdot 5^x = 50$ → $5^x = 25$ → $x = 2$`,
        },
        {
          kind: "number",
          prompt: md`$7 - 2 \cdot 3^x = 1$`,
          answer: 1,
          solution: "1",
          explain: md`$-2 \cdot 3^x = -6 \mid :(-2)$ → $3^x = 3$ → $x = 1$`,
        },
        {
          kind: "number",
          prompt: md`$5 \cdot 2^x - 3 = 12$`,
          answer: ln(3) / ln(2),
          digits: 2,
          solution: "ln(3)/ln(2)",
          explain: md`$5 \cdot 2^x = 15$ → $2^x = 3$ → $x = \frac{\ln 3}{\ln 2} \approx 1{,}58$`,
        },
      ],
      hints: [
        "Gehen Sie wie bei einer normalen Gleichung vor, nur ist 2ˣ der „Baustein“, den Sie freistellen.",
        "Zuerst Plus/Minus auf die andere Seite, dann durch den Faktor vor der Potenz teilen.",
        "4 + 3 · 2ˣ = 28 → 3 · 2ˣ = 24 → 2ˣ = 8.",
      ],
    },
    {
      order: 4,
      title: "Gleichungen mit e",
      difficulty: "medium",
      topics: ["ln", "e-Funktion"],
      intro: md`Lösen Sie mit dem natürlichen Logarithmus. Exakte Eingabe (z. B. 2 + ln(5)) oder auf 3 Nachkommastellen.`,
      parts: [
        {
          kind: "number",
          prompt: md`$e^x = 7$`,
          answer: ln(7),
          digits: 3,
          solution: "ln(7)",
          explain: md`$x = \ln(7) \approx 1{,}946$`,
        },
        {
          kind: "number",
          prompt: md`$e^{x-2} = 5$`,
          answer: 2 + ln(5),
          digits: 3,
          solution: "2 + ln(5)",
          mistakes: [{ value: ln(5) - 2, message: "x − 2 = ln(5) – also +2 auf die andere Seite." }],
          explain: md`$x - 2 = \ln(5)$ → $x = 2 + \ln(5) \approx 3{,}609$`,
        },
        {
          kind: "number",
          prompt: md`$4e^{0{,}5x} - 2 = 10$`,
          answer: 2 * ln(3),
          digits: 3,
          solution: "2*ln(3)",
          explain: md`$4e^{0{,}5x} = 12$ → $e^{0{,}5x} = 3$ → $0{,}5x = \ln 3$ → $x = 2\ln(3) \approx 2{,}197$`,
        },
        {
          kind: "number",
          prompt: md`$3e^{-2x+1} = 6$`,
          answer: (1 - ln(2)) / 2,
          digits: 3,
          solution: "(1 - ln(2))/2",
          explain: md`$e^{-2x+1} = 2$ → $-2x + 1 = \ln 2$ → $x = \frac{1 - \ln 2}{2} \approx 0{,}153$`,
        },
      ],
      hints: [
        "ln und e heben sich auf: e^(…) = b ⇒ (…) = ln(b).",
        "Zuerst die e-Potenz isolieren, dann ln anwenden, dann nach x auflösen.",
        "e^(x − 2) = 5 ⇒ x − 2 = ln(5).",
      ],
    },
    {
      order: 5,
      title: "Substitution",
      difficulty: "hard",
      topics: ["Substitution", "quadratische Gleichung"],
      intro: md`Lösen Sie mit der Substitution $u = a^x$. Geben Sie **alle** Lösungen an, getrennt durch Semikolon (z. B. 1; 2). Exakte Werte wie ln(2) sind erlaubt.`,
      parts: [
        {
          kind: "set",
          prompt: md`$4^x - 6 \cdot 2^x + 8 = 0$`,
          answer: [1, 2],
          solution: "1; 2",
          mistakes: [{ value: "2; 4", message: "Das sind die Werte von u. Rücksubstitution: 2ˣ = 2 und 2ˣ = 4." }],
          explain: md`$u = 2^x$: $u^2 - 6u + 8 = 0$ → $u_1 = 2$, $u_2 = 4$ → $2^x = 2 \Rightarrow x = 1$; $2^x = 4 \Rightarrow x = 2$.`,
        },
        {
          kind: "set",
          prompt: md`$e^{2x} - 5e^x + 6 = 0$`,
          answer: [ln(2), ln(3)],
          digits: 3,
          solution: "ln(2); ln(3)",
          explain: md`$u = e^x$: $u^2 - 5u + 6 = 0$ → $u_1 = 2$, $u_2 = 3$ → $x_1 = \ln 2 \approx 0{,}693$, $x_2 = \ln 3 \approx 1{,}099$.`,
        },
        {
          kind: "set",
          prompt: md`$4^x - 3 \cdot 2^x - 4 = 0$`,
          answer: [2],
          solution: "2",
          explain: md`$u^2 - 3u - 4 = 0$ → $u_1 = 4$, $u_2 = -1$. $2^x = 4 \Rightarrow x = 2$. $2^x = -1$ ist **unmöglich**, weil $2^x > 0$. Also nur $x = 2$.`,
        },
      ],
      hints: [
        "a^(2x) = (aˣ)². Mit u = aˣ wird daraus eine quadratische Gleichung in u.",
        "Lösen Sie u² + pu + q = 0 mit der pq-Formel und setzen Sie danach u = aˣ wieder ein.",
        "Werte u ≤ 0 liefern keine Lösung, denn aˣ ist immer positiv.",
      ],
    },
    {
      order: 6,
      title: "Lösbar oder nicht?",
      difficulty: "medium",
      topics: ["Lösungsmenge"],
      intro: md`Geben Sie die Lösung an – oder „keine“, wenn die Gleichung unlösbar ist.`,
      parts: [
        {
          kind: "set",
          prompt: md`$2^x = -4$`,
          answer: [],
          solution: "keine",
          explain: md`$2^x$ ist für jedes $x$ positiv – es gibt **keine** Lösung.`,
        },
        {
          kind: "set",
          prompt: md`$e^x + 3 = 1$`,
          answer: [],
          solution: "keine",
          explain: md`$e^x = -2$ – unmöglich, also **keine** Lösung.`,
        },
        {
          kind: "set",
          prompt: md`$7^x = 1$`,
          answer: [0],
          solution: "0",
          explain: md`$7^0 = 1$ → $x = 0$.`,
        },
        {
          kind: "set",
          prompt: md`$3 - e^{-x} = 1$`,
          answer: [-ln(2)],
          digits: 3,
          solution: "-ln(2)",
          explain: md`$e^{-x} = 2$ → $-x = \ln 2$ → $x = -\ln 2 \approx -0{,}693$ – das ist lösbar, weil 2 positiv ist.`,
        },
      ],
      hints: [
        "Isolieren Sie die Potenz. Ist die rechte Seite dann ≤ 0, gibt es keine Lösung.",
        "aˣ und eˣ sind immer positiv.",
        "Ist die rechte Seite positiv, logarithmieren Sie wie gewohnt.",
      ],
    },
  ]),
};
