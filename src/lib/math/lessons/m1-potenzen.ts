import { defineMathTasks, type MathLesson } from "../types";

const md = String.raw;
const RF = ["richtig", "falsch"];

export const m1: MathLesson = {
  id: "m1",
  order: 1,
  label: "M1",
  title: "Potenzen und Wurzeln",
  subtitle: "Potenzgesetze, negative und rationale Exponenten",
  theory: [
    {
      kind: "idea",
      title: "Worum geht es?",
      md: md`Eine Potenz ist nur eine **Abkürzung**. Statt $2 \cdot 2 \cdot 2 \cdot 2 \cdot 2$ schreibt man $2^5$: „2 fünfmal mit sich selbst malnehmen“.

Fast alle Regeln versteht man, wenn man einfach **die Faktoren zählt**:
$$2^3 \cdot 2^4 = \underbrace{(2 \cdot 2 \cdot 2)}_{3} \cdot \underbrace{(2 \cdot 2 \cdot 2 \cdot 2)}_{4} = 2^7$$
3 Faktoren und 4 Faktoren sind zusammen 7 Faktoren – deshalb werden die Exponenten **addiert**.

**Warum ist $2^0 = 1$ und $2^{-1} = \frac{1}{2}$?** Geht man in der Hochzahl einen Schritt nach unten, teilt man durch 2:
$$2^3 = 8 \ \xrightarrow{:2}\ 2^2 = 4 \ \xrightarrow{:2}\ 2^1 = 2 \ \xrightarrow{:2}\ 2^0 = 1 \ \xrightarrow{:2}\ 2^{-1} = \tfrac{1}{2} \ \xrightarrow{:2}\ 2^{-2} = \tfrac{1}{4}$$
Ein Minus in der Hochzahl heißt also nicht „negativ“, sondern „**so oft durch die Zahl teilen**“.

**Wozu braucht man das?** Für sehr große und sehr kleine Zahlen ($10^9$ Byte, $10^{-6}$ Meter) und vor allem für Wachstum: Alles, was sich immer wieder vervielfacht, wird mit Potenzen beschrieben.`,
    },
    {
      kind: "text",
      md: md`Eine **Potenz** ist eine Kurzschreibweise für ein Produkt aus gleichen Faktoren:
$$a^n = \underbrace{a \cdot a \cdot \ldots \cdot a}_{n \text{ Faktoren}} \qquad 3^4 = 3 \cdot 3 \cdot 3 \cdot 3 = 81$$
Die Zahl unten heißt **Basis** (Grundzahl), die hochgestellte Zahl **Exponent** (Hochzahl).`,
    },
    {
      kind: "rule",
      title: "Exponent 0 und negative Exponenten",
      md: md`$$a^0 = 1 \qquad a^{-n} = \frac{1}{a^n} \qquad (a \neq 0)$$
Ein Minus im Exponenten bedeutet also: **Kehrwert bilden**. Das Ergebnis wird dadurch nicht negativ!`,
    },
    {
      kind: "example",
      title: "Negative Exponenten",
      md: md`- $2^{-3} = \frac{1}{2^3} = \frac{1}{8}$
- $10^{-2} = \frac{1}{100} = 0{,}01$
- $0{,}5^{-2} = \left(\frac{1}{2}\right)^{-2} = 2^2 = 4$ – bei einem Bruch dreht das Minus den Bruch einfach um.
- $\left(\frac{2}{3}\right)^{-1} = \frac{3}{2}$`,
    },
    {
      kind: "rule",
      title: "Die fünf Potenzgesetze",
      md: md`$$\begin{aligned}
a^m \cdot a^n &= a^{m+n} && \text{gleiche Basis: Exponenten addieren}\\
\frac{a^m}{a^n} &= a^{m-n} && \text{gleiche Basis: Exponenten subtrahieren}\\
a^m \cdot b^m &= (a \cdot b)^m && \text{gleicher Exponent: Basen multiplizieren}\\
\frac{a^m}{b^m} &= \left(\frac{a}{b}\right)^m && \text{gleicher Exponent: Basen dividieren}\\
\left(a^m\right)^n &= a^{m \cdot n} && \text{Potenz potenzieren: Exponenten multiplizieren}
\end{aligned}$$`,
    },
    {
      kind: "example",
      title: "Potenzgesetze anwenden",
      md: md`- $4^3 \cdot 4^2 = 4^{3+2} = 4^5 = 1024$
- $2^4 \cdot 5^4 = (2 \cdot 5)^4 = 10^4 = 10\,000$
- $\frac{6^5}{6^3} = 6^{5-3} = 6^2 = 36$
- $\frac{12^3}{4^3} = \left(\frac{12}{4}\right)^3 = 3^3 = 27$
- $\left(3^2\right)^3 = 3^{2 \cdot 3} = 3^6 = 729$`,
    },
    {
      kind: "rule",
      title: "Rationale Exponenten = Wurzeln",
      md: md`Für $a > 0$ gilt:
$$a^{\frac{1}{n}} = \sqrt[n]{a} \qquad a^{\frac{p}{q}} = \sqrt[q]{a^p} = \left(\sqrt[q]{a}\right)^p$$
Der **Nenner** des Exponenten ist die Wurzel, der **Zähler** die Potenz. Am einfachsten zieht man zuerst die Wurzel.`,
    },
    {
      kind: "example",
      title: "Rationale Exponenten",
      md: md`- $25^{\frac{1}{2}} = \sqrt{25} = 5$
- $8^{\frac{2}{3}} = \left(\sqrt[3]{8}\right)^2 = 2^2 = 4$
- $16^{-\frac{3}{4}} = \frac{1}{16^{3/4}} = \frac{1}{\left(\sqrt[4]{16}\right)^3} = \frac{1}{2^3} = \frac{1}{8}$
- $\sqrt[3]{x} \cdot \sqrt{x} = x^{\frac{1}{3}} \cdot x^{\frac{1}{2}} = x^{\frac{1}{3}+\frac{1}{2}} = x^{\frac{5}{6}}$`,
    },
    {
      kind: "pitfall",
      title: "Typische Fehler",
      md: md`- $2^3 \cdot 2^4 \neq 2^{12}$ – beim Multiplizieren werden die Exponenten **addiert**: $2^7$.
- $(2 + 3)^2 \neq 2^2 + 3^2$ – für Summen gibt es kein Potenzgesetz: $(2+3)^2 = 25$, aber $2^2 + 3^2 = 13$.
- $-2^2 = -4$, aber $(-2)^2 = 4$ – die Potenz gilt nur für das, was direkt davor steht.
- $2^3 \cdot 3^2$ lässt sich nicht zusammenfassen: weder Basis noch Exponent sind gleich.

**Eingabe in der App:** Potenzen mit ^, z. B. 2^-3 oder 8^(2/3); Wurzeln mit sqrt(…) oder root(3; 8). Dezimalzahlen mit Komma.`,
    },
  ],
  tasks: defineMathTasks("m1", [
    {
      order: 1,
      title: "Negative Exponenten",
      difficulty: "easy",
      topics: ["Kehrwert", "a⁻ⁿ"],
      intro: md`Berechnen Sie ohne Taschenrechner. Sie dürfen als Bruch (z. B. 1/8) oder als Dezimalzahl antworten.`,
      parts: [
        {
          kind: "number",
          prompt: md`$2^{-4}$`,
          answer: 1 / 16,
          solution: "1/16",
          mistakes: [{ value: -16, message: "Ein negativer Exponent macht das Ergebnis nicht negativ – er bedeutet Kehrwert." }, { value: -8, message: "2⁻⁴ ist nicht −2 · 4. Bilden Sie den Kehrwert von 2⁴." }],
          explain: md`$2^{-4} = \frac{1}{2^4} = \frac{1}{16} = 0{,}0625$`,
        },
        {
          kind: "number",
          prompt: md`$5^{-2}$`,
          answer: 1 / 25,
          solution: "1/25",
          mistakes: [{ value: -25, message: "Ein negativer Exponent macht das Ergebnis nicht negativ – er bedeutet Kehrwert." }],
          explain: md`$5^{-2} = \frac{1}{5^2} = \frac{1}{25} = 0{,}04$`,
        },
        {
          kind: "number",
          prompt: md`$10^{-3}$`,
          answer: 0.001,
          solution: "0,001",
          explain: md`$10^{-3} = \frac{1}{10^3} = \frac{1}{1000} = 0{,}001$ – bei Zehnerpotenzen gibt der negative Exponent die Stelle hinter dem Komma an.`,
        },
        {
          kind: "number",
          prompt: md`$0{,}5^{-3}$`,
          answer: 8,
          solution: "8",
          mistakes: [{ value: 0.125, message: "Das ist 0,5³. Das Minus im Exponenten heißt: Kehrwert – und der Kehrwert von 0,5 ist 2." }],
          explain: md`$0{,}5 = \frac{1}{2}$, also $0{,}5^{-3} = \left(\frac{1}{2}\right)^{-3} = 2^3 = 8$.`,
        },
        {
          kind: "number",
          prompt: md`$\left(\frac{2}{3}\right)^{-2}$`,
          answer: 9 / 4,
          solution: "9/4",
          explain: md`Kehrwert bilden und quadrieren: $\left(\frac{2}{3}\right)^{-2} = \left(\frac{3}{2}\right)^2 = \frac{9}{4} = 2{,}25$.`,
        },
      ],
      hints: [
        "Ein Minus im Exponenten bedeutet: Kehrwert. Das Ergebnis bleibt positiv.",
        "a⁻ⁿ = 1 / aⁿ. Bei Brüchen wird der Bruch einfach umgedreht: (a/b)⁻ⁿ = (b/a)ⁿ.",
        "Beispiel: 3⁻² = 1/3² = 1/9.",
      ],
    },
    {
      order: 2,
      title: "Potenzgesetze anwenden",
      difficulty: "easy",
      topics: ["Potenzgesetze"],
      intro: md`Fassen Sie zuerst mit einem Potenzgesetz zusammen und berechnen Sie dann ohne Taschenrechner.`,
      parts: [
        {
          kind: "number",
          prompt: md`$3^4 \cdot 3^{-2}$`,
          answer: 9,
          solution: "9",
          mistakes: [{ value: 1 / 81, message: "Gleiche Basis: Exponenten addieren, nicht multiplizieren – 4 + (−2) = 2." }],
          explain: md`Gleiche Basis → Exponenten addieren: $3^{4+(-2)} = 3^2 = 9$.`,
        },
        {
          kind: "number",
          prompt: md`$6^{-3} : 6^{-5}$`,
          answer: 36,
          solution: "36",
          mistakes: [{ value: 1 / 36, message: "Achtung bei der Subtraktion: −3 − (−5) = −3 + 5 = +2." }],
          explain: md`Gleiche Basis → Exponenten subtrahieren: $6^{-3-(-5)} = 6^{2} = 36$.`,
        },
        {
          kind: "number",
          prompt: md`$2^5 \cdot 0{,}5^5$`,
          answer: 1,
          solution: "1",
          explain: md`Gleicher Exponent → Basen multiplizieren: $(2 \cdot 0{,}5)^5 = 1^5 = 1$.`,
        },
        {
          kind: "number",
          prompt: md`$\left(2^{-1}\right)^3$`,
          answer: 1 / 8,
          solution: "1/8",
          explain: md`Potenz potenzieren → Exponenten multiplizieren: $2^{-1 \cdot 3} = 2^{-3} = \frac{1}{8}$.`,
        },
        {
          kind: "number",
          prompt: md`$\frac{15^3}{5^3}$`,
          answer: 27,
          solution: "27",
          explain: md`Gleicher Exponent → Basen dividieren: $\left(\frac{15}{5}\right)^3 = 3^3 = 27$.`,
        },
      ],
      hints: [
        "Prüfen Sie zuerst: Ist die Basis gleich oder der Exponent gleich?",
        "Gleiche Basis: Exponenten addieren (·) bzw. subtrahieren (:). Gleicher Exponent: Basen multiplizieren bzw. dividieren.",
        "Beispiel: 2³ · 2⁻¹ = 2³⁺⁽⁻¹⁾ = 2² = 4.",
      ],
    },
    {
      order: 3,
      title: "Rationale Exponenten",
      difficulty: "medium",
      topics: ["Wurzel", "a^(p/q)"],
      intro: md`Schreiben Sie in Gedanken als Wurzel und berechnen Sie ohne Taschenrechner.`,
      parts: [
        {
          kind: "number",
          prompt: md`$81^{\frac{1}{4}}$`,
          answer: 3,
          solution: "3",
          explain: md`$81^{\frac{1}{4}} = \sqrt[4]{81} = 3$, denn $3^4 = 81$.`,
        },
        {
          kind: "number",
          prompt: md`$27^{\frac{2}{3}}$`,
          answer: 9,
          solution: "9",
          mistakes: [{ value: 18, message: "27^(2/3) ist nicht 27 · 2/3. Ziehen Sie zuerst die dritte Wurzel und quadrieren Sie dann." }],
          explain: md`$27^{\frac{2}{3}} = \left(\sqrt[3]{27}\right)^2 = 3^2 = 9$`,
        },
        {
          kind: "number",
          prompt: md`$32^{\frac{3}{5}}$`,
          answer: 8,
          solution: "8",
          explain: md`$32^{\frac{3}{5}} = \left(\sqrt[5]{32}\right)^3 = 2^3 = 8$`,
        },
        {
          kind: "number",
          prompt: md`$125^{-\frac{1}{3}}$`,
          answer: 1 / 5,
          solution: "1/5",
          mistakes: [{ value: -5, message: "Das Minus bedeutet Kehrwert, nicht negatives Ergebnis." }],
          explain: md`$125^{-\frac{1}{3}} = \frac{1}{\sqrt[3]{125}} = \frac{1}{5} = 0{,}2$`,
        },
        {
          kind: "number",
          prompt: md`$1{,}44^{\frac{1}{2}}$`,
          answer: 1.2,
          solution: "1,2",
          explain: md`$1{,}44^{\frac{1}{2}} = \sqrt{1{,}44} = 1{,}2$, denn $12^2 = 144$.`,
        },
      ],
      hints: [
        "Der Nenner des Exponenten gibt die Wurzel an: a^(1/n) = n-te Wurzel aus a.",
        "Bei a^(p/q): erst die q-te Wurzel ziehen, dann hoch p. Ein Minus im Exponenten heißt zusätzlich Kehrwert.",
        "Nützlich: 2⁵ = 32, 3³ = 27, 3⁴ = 81, 5³ = 125.",
      ],
    },
    {
      order: 4,
      title: "Größer oder kleiner als 1?",
      difficulty: "medium",
      topics: ["Abschätzen"],
      intro: md`Entscheiden Sie **ohne Rechnen**, ob der Wert der Potenz größer oder kleiner als 1 ist.

Merkregel: Bei einer Basis **größer als 1** wird die Potenz mit positivem Exponenten größer als 1, mit negativem kleiner. Bei einer Basis **zwischen 0 und 1** ist es genau umgekehrt.`,
      parts: [
        {
          kind: "choice",
          prompt: md`$7^{-2}$`,
          options: ["größer als 1", "kleiner als 1"],
          answer: 1,
          explain: md`Basis $7 > 1$, Exponent negativ → $7^{-2} = \frac{1}{49} < 1$.`,
        },
        {
          kind: "choice",
          prompt: md`$0{,}4^{-3}$`,
          options: ["größer als 1", "kleiner als 1"],
          answer: 0,
          explain: md`Basis zwischen 0 und 1, Exponent negativ → Kehrwert $2{,}5^3 = 15{,}625 > 1$.`,
        },
        {
          kind: "choice",
          prompt: md`$1{,}5^{0{,}8}$`,
          options: ["größer als 1", "kleiner als 1"],
          answer: 0,
          explain: md`Basis $> 1$, Exponent positiv → größer als 1 (etwa 1,38).`,
        },
        {
          kind: "choice",
          prompt: md`$0{,}7^{2{,}5}$`,
          options: ["größer als 1", "kleiner als 1"],
          answer: 1,
          explain: md`Basis zwischen 0 und 1, Exponent positiv → kleiner als 1 (etwa 0,41). Je öfter man eine Zahl unter 1 mit sich selbst multipliziert, desto kleiner wird sie.`,
        },
        {
          kind: "choice",
          prompt: md`$3^{-0{,}5}$`,
          options: ["größer als 1", "kleiner als 1"],
          answer: 1,
          explain: md`Basis $> 1$, Exponent negativ → $\frac{1}{\sqrt{3}} \approx 0{,}58 < 1$.`,
        },
      ],
      hints: [
        "Es kommt nur auf zwei Fragen an: Ist die Basis größer oder kleiner als 1? Ist der Exponent positiv oder negativ?",
        "Basis > 1 und Exponent > 0 → größer als 1. Ein negativer Exponent dreht das Ergebnis um (Kehrwert).",
        "Basis zwischen 0 und 1 und Exponent > 0 → kleiner als 1; mit negativem Exponenten → größer als 1.",
      ],
    },
    {
      order: 5,
      title: "Terme als eine Potenz schreiben",
      difficulty: "hard",
      topics: ["Vereinfachen", "Potenzgesetze"],
      intro: md`Jeder Term lässt sich als **eine** Potenz $x^r$ schreiben ($x > 0$). Geben Sie jeweils den Exponenten $r$ an (Bruch erlaubt, z. B. 5/6).`,
      parts: [
        {
          kind: "number",
          prompt: md`$x^3 \cdot x^{-5} \cdot x^4 = x^r$`,
          answer: 2,
          solution: "2",
          explain: md`Exponenten addieren: $3 + (-5) + 4 = 2$, also $x^2$.`,
        },
        {
          kind: "number",
          prompt: md`$\frac{x^{-2} \cdot x^7}{x^3} = x^r$`,
          answer: 2,
          solution: "2",
          explain: md`Zähler: $x^{-2+7} = x^5$. Dann teilen: $x^{5-3} = x^2$.`,
        },
        {
          kind: "number",
          prompt: md`$\left(x^{2}\right)^{-3} \cdot x^{4} = x^r$`,
          answer: -2,
          solution: "-2",
          explain: md`$\left(x^2\right)^{-3} = x^{-6}$, dann $x^{-6} \cdot x^4 = x^{-2}$.`,
        },
        {
          kind: "number",
          prompt: md`$\sqrt[3]{x} \cdot \sqrt{x} = x^r$`,
          answer: 5 / 6,
          solution: "5/6",
          mistakes: [{ value: 1 / 6, message: "Beim Multiplizieren werden die Exponenten addiert: 1/3 + 1/2." }],
          explain: md`$x^{\frac{1}{3}} \cdot x^{\frac{1}{2}} = x^{\frac{2}{6}+\frac{3}{6}} = x^{\frac{5}{6}}$`,
        },
        {
          kind: "number",
          prompt: md`$\frac{1}{\sqrt{x^3}} = x^r$`,
          answer: -1.5,
          solution: "-3/2",
          explain: md`$\sqrt{x^3} = x^{\frac{3}{2}}$ und der Kehrwert gibt ein Minus: $x^{-\frac{3}{2}}$.`,
        },
      ],
      hints: [
        "Schreiben Sie Wurzeln zuerst als Potenzen: n-te Wurzel aus x hoch p = x^(p/n).",
        "Ein Bruch 1/x^a wird zu x^(−a). Danach gilt: multiplizieren → Exponenten addieren, dividieren → subtrahieren.",
        "Beispiel: √x · x² = x^(1/2) · x² = x^(5/2), also r = 5/2.",
      ],
    },
    {
      order: 6,
      title: "Richtig gerechnet?",
      difficulty: "easy",
      topics: ["Fehler finden"],
      intro: md`Prüfen Sie jede Umformung. Ist sie richtig oder falsch?`,
      parts: [
        {
          kind: "choice",
          prompt: md`$3^2 \cdot 3^5 = 3^7$`,
          options: RF,
          answer: 0,
          explain: md`Richtig: gleiche Basis, Exponenten addieren ($2 + 5 = 7$).`,
        },
        {
          kind: "choice",
          prompt: md`$4^6 : 4^2 = 4^3$`,
          options: RF,
          answer: 1,
          explain: md`Falsch: Beim Dividieren werden die Exponenten **subtrahiert**, nicht geteilt: $4^{6-2} = 4^4$.`,
        },
        {
          kind: "choice",
          prompt: md`$2^3 \cdot 5^3 = 10^3$`,
          options: RF,
          answer: 0,
          explain: md`Richtig: gleicher Exponent, Basen multiplizieren: $(2 \cdot 5)^3 = 10^3 = 1000$.`,
        },
        {
          kind: "choice",
          prompt: md`$(2 + 3)^2 = 2^2 + 3^2$`,
          options: RF,
          answer: 1,
          explain: md`Falsch: $(2+3)^2 = 25$, aber $2^2 + 3^2 = 13$. Für Summen gibt es kein Potenzgesetz (binomische Formel!).`,
        },
        {
          kind: "choice",
          prompt: md`$\left(5^2\right)^3 = 5^5$`,
          options: RF,
          answer: 1,
          explain: md`Falsch: Beim Potenzieren werden die Exponenten **multipliziert**: $5^{2 \cdot 3} = 5^6$.`,
        },
      ],
      hints: [
        "Vergleichen Sie jede Zeile mit den fünf Potenzgesetzen aus der Erklärung.",
        "Multiplizieren → addieren, Dividieren → subtrahieren, Potenzieren → multiplizieren (immer die Exponenten).",
        "Für eine Summe in der Klammer gibt es kein Potenzgesetz – rechnen Sie im Zweifel beide Seiten aus.",
      ],
    },
  ]),
};
