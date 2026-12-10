import { defineMathTasks, type MathLesson } from "../types";

const md = String.raw;
const ln = Math.log;
const RF = ["richtig", "falsch"];

export const m7: MathLesson = {
  id: "m7",
  order: 7,
  label: "M7",
  title: "Wachstum und Zerfall",
  subtitle: "Zinsen, Bestände, Verdopplungs- und Halbwertszeit, e-Form",
  theory: [
    {
      kind: "idea",
      title: "Jede Textaufgabe in 3 Schritten",
      md: md`Fast alle Anwendungsaufgaben laufen gleich ab:
1. **Übersetzen:** Startwert $a$ und Faktor $q$ aus dem Text holen. „wächst um 4 %“ → $q = 1{,}04$; „nimmt um 4 % ab“ → $q = 0{,}96$; „verdoppelt sich“ → $q = 2$.
2. **Aufschreiben:** $f(t) = a \cdot q^t$.
3. **Frage erkennen:**
   - Gefragt ist ein **Wert** („Wie viel nach 5 Jahren?“) → $t$ **einsetzen**.
   - Gefragt ist eine **Zeit** („Wann sind es 1000?“) → **Gleichung lösen** wie in M6, mit Logarithmus.

**Warum ist die Halbwertszeit immer gleich?** Weil in jedem Zeitschritt mit demselben $q$ multipliziert wird. Ob 100 g oder 2 g: Bis zur Hälfte braucht es gleich viele Schritte.`,
    },
    {
      kind: "explore",
      title: "Startwert und Prozentsatz",
      md: md`$a$ ist der Bestand zu Beginn, $p$ die prozentuale Änderung pro Zeiteinheit (negativ = Abnahme). Fahren Sie mit der Maus über die Kurve, um Werte abzulesen.`,
      fns: [{ expr: "a*(1+p/100)^t", label: "f(t) =" }],
      params: { a: { min: 10, max: 100, step: 10, value: 50 }, p: { min: -30, max: 30, step: 1, value: 10 } },
      view: { x: [-1, 15], y: [-10, 200] },
    },
    {
      kind: "rule",
      title: "Das Modell",
      md: md`Exponentielles Wachstum oder exponentielle Abnahme beschreibt man mit
$$f(t) = a \cdot q^t$$
- $a$ = Bestand zu Beginn ($t = 0$)
- $q = 1 + \frac{p}{100}$ bei Zunahme um $p\,\%$, $q = 1 - \frac{p}{100}$ bei Abnahme
- $t$ = Zeit in der gewählten Einheit (Jahre, Tage, Stunden …)`,
    },
    {
      kind: "example",
      title: "Sparbuch: Wert und Zeitpunkt berechnen",
      md: md`4000 € werden mit 3 % jährlich verzinst.
- Funktion: $K(t) = 4000 \cdot 1{,}03^t$
- **Wert nach 10 Jahren:** einsetzen: $K(10) = 4000 \cdot 1{,}03^{10} \approx 5375{,}67$ €
- **Wann sind es 6000 €?** Gleichung lösen:
$$4000 \cdot 1{,}03^t = 6000 \ \Rightarrow\ 1{,}03^t = 1{,}5 \ \Rightarrow\ t = \frac{\ln 1{,}5}{\ln 1{,}03} \approx 13{,}72$$
Da Zinsen nur am Jahresende gutgeschrieben werden: erstmals nach **14 Jahren**.`,
    },
    {
      kind: "rule",
      title: "Verdopplungszeit und Halbwertszeit",
      md: md`Die Zeit, in der sich ein Bestand verdoppelt bzw. halbiert, hängt **nur von $q$** ab, nicht vom Startwert:
$$T_2 = \frac{\ln 2}{\ln q} \quad (q > 1) \qquad\qquad T_{1/2} = \frac{\ln 0{,}5}{\ln q} \quad (0 < q < 1)$$
Herleitung: $a \cdot q^T = 2a \Rightarrow q^T = 2 \Rightarrow T = \frac{\ln 2}{\ln q}$.

Umgekehrt: Ist die Halbwertszeit $T$ bekannt, gilt $q = 0{,}5^{1/T}$ und $f(t) = a \cdot 0{,}5^{t/T}$.`,
    },
    {
      kind: "rule",
      title: "Die e-Form: Wachstumskonstante k",
      md: md`Jede Funktion $a \cdot q^t$ lässt sich mit der e-Funktion schreiben:
$$f(t) = a \cdot e^{k t} \qquad \text{mit } k = \ln(q)$$
- $k > 0$ (also $q > 1$): **Wachstumskonstante**
- $k < 0$ (also $0 < q < 1$): **Zerfallskonstante**

Beispiel: $f(t) = 4 \cdot 1{,}3^t$ → $k = \ln(1{,}3) \approx 0{,}262$ → $f(t) = 4 \cdot e^{0{,}262 t}$.
Mit $k$ wird die Verdopplungszeit $T_2 = \frac{\ln 2}{k}$.`,
    },
    {
      kind: "plot",
      plot: {
        x: [0, 20],
        y: [0, 120],
        step: [2, 20],
        axes: ["t", "f(t)"],
        fns: [{ expr: "100*0,9^t", label: "f(t) = 100 · 0,9^t" }],
        points: [{ x: ln(0.5) / ln(0.9), y: 50, label: "Halbwertszeit ≈ 6,6" }],
        caption: "Nach jeder Halbwertszeit ist nur noch die Hälfte übrig: 100 → 50 → 25 …",
      },
    },
    {
      kind: "pitfall",
      title: "Typische Fehler",
      md: md`- Einheiten beachten: „3 Wochen“ bei täglicher Abnahme heißt $t = 21$.
- Negative Zeiten sind erlaubt: $f(-1)$ ist der Bestand **eine Zeiteinheit vor** Beobachtungsbeginn.
- „Nach wie vielen Jahren erstmals …“ verlangt oft eine **ganze Zahl** – aufrunden, nicht mathematisch runden.`,
    },
  ],
  tasks: defineMathTasks("m7", [
    {
      order: 1,
      title: "Sparkonto",
      difficulty: "medium",
      topics: ["Zinsen", "Exponentialgleichung"],
      intro: md`Frau Yilmaz legt 2500 € zu einem Zinssatz von 2,5 % pro Jahr an. Die Zinsen werden jährlich dem Kapital zugeschlagen.`,
      parts: [
        {
          kind: "expr",
          prompt: md`Kapital nach $t$ Jahren: $K(t) = \ ?$`,
          answer: "2500*1,025^t",
          variable: "t",
          solution: "2500 * 1,025^t",
          mistakes: [{ value: "2500*0,025^t", message: "0,025 sind nur die Zinsen. Der Faktor ist 1 + 0,025 = 1,025." }, { value: "2500*2,5^t", message: "2,5 % = 0,025. Der Faktor ist 1,025." }],
          explain: md`$q = 1 + \frac{2{,}5}{100} = 1{,}025$ → $K(t) = 2500 \cdot 1{,}025^t$`,
        },
        {
          kind: "number",
          prompt: md`Kapital nach 6 Jahren (in €, auf Cent gerundet)`,
          answer: 2500 * 1.025 ** 6,
          digits: 2,
          unit: "€",
          solution: "2899,23",
          mistakes: [{ value: 2500 + 6 * 62.5, message: "Das wären einfache Zinsen. Mit Zinseszins wird jedes Jahr mit 1,025 multipliziert." }],
          explain: md`$K(6) = 2500 \cdot 1{,}025^6 \approx 2899{,}23$ €`,
        },
        {
          kind: "number",
          prompt: md`Nach wie vielen Jahren wären es rechnerisch genau 4000 €? (eine Nachkommastelle)`,
          answer: ln(1.6) / ln(1.025),
          digits: 1,
          unit: "Jahre",
          solution: "19,0",
          explain: md`$2500 \cdot 1{,}025^t = 4000 \Rightarrow 1{,}025^t = 1{,}6 \Rightarrow t = \frac{\ln 1{,}6}{\ln 1{,}025} \approx 19{,}0$`,
        },
        {
          kind: "number",
          prompt: md`Nach wie vielen vollen Jahren liegt das Kapital erstmals über 4000 €?`,
          answer: Math.ceil(ln(1.6) / ln(1.025)),
          unit: "Jahre",
          solution: String(Math.ceil(ln(1.6) / ln(1.025))),
          explain: md`$t \approx 19{,}03$ → nach 19 Jahren sind es knapp $3997$ €, erst nach **20 Jahren** über 4000 €. Probe: $K(19) \approx 3996{,}63$, $K(20) \approx 4096{,}54$.`,
        },
      ],
      hints: [
        "Zinssatz in Wachstumsfaktor umrechnen: q = 1 + p/100.",
        "„Wert nach … Jahren“: einsetzen. „Wann …?“: Gleichung K(t) = 4000 mit dem Logarithmus lösen.",
        "1,025ᵗ = 1,6 ⇒ t = ln(1,6) / ln(1,025).",
      ],
    },
    {
      order: 2,
      title: "Fischbestand im Teich",
      difficulty: "medium",
      topics: ["Abnahme", "Halbierungszeit"],
      intro: md`In einem Teich leben 8000 Fische. Durch eine Krankheit nimmt der Bestand täglich um 4 % ab.`,
      parts: [
        {
          kind: "expr",
          prompt: md`Bestand nach $t$ Tagen: $f(t) = \ ?$`,
          answer: "8000*0,96^t",
          variable: "t",
          solution: "8000 * 0,96^t",
          mistakes: [{ value: "8000*0,04^t", message: "0,04 ist der Verlust. Übrig bleiben 96 %." }, { value: "8000*1,04^t", message: "Der Bestand nimmt ab – der Faktor muss kleiner als 1 sein." }],
          explain: md`$q = 1 - 0{,}04 = 0{,}96$ → $f(t) = 8000 \cdot 0{,}96^t$`,
        },
        {
          kind: "number",
          prompt: md`Bestand nach 3 Wochen (ganze Fische)`,
          answer: Math.round(8000 * 0.96 ** 21),
          digits: 0,
          solution: String(Math.round(8000 * 0.96 ** 21)),
          mistakes: [{ value: Math.round(8000 * 0.96 ** 3), message: "3 Wochen sind 21 Tage – die Zeiteinheit ist Tage." }],
          explain: md`3 Wochen = 21 Tage: $f(21) = 8000 \cdot 0{,}96^{21} \approx 3395$ Fische.`,
        },
        {
          kind: "number",
          prompt: md`Nach wie vielen Tagen hat sich der Bestand halbiert? (eine Nachkommastelle)`,
          answer: ln(0.5) / ln(0.96),
          digits: 1,
          unit: "Tage",
          solution: "17,0",
          mistakes: [{ value: 12.5, message: "50 % : 4 % = 12,5 wäre linear gedacht. Der Verlust wird aber jeden Tag kleiner." }],
          explain: md`$0{,}96^t = 0{,}5 \Rightarrow t = \frac{\ln 0{,}5}{\ln 0{,}96} \approx 17{,}0$ Tage.`,
        },
      ],
      hints: [
        "Abnahme um 4 % → q = 0,96. Achten Sie auf die Zeiteinheit (Tage).",
        "Halbierung: 8000 · 0,96ᵗ = 4000, also 0,96ᵗ = 0,5.",
        "t = ln(0,5) / ln(0,96).",
      ],
    },
    {
      order: 3,
      title: "Bakterienkultur",
      difficulty: "medium",
      topics: ["Wachstum", "Verdopplungszeit", "negative Zeit"],
      intro: md`Eine Bakterienkultur wird durch $f(t) = 12\,000 \cdot 1{,}4^t$ beschrieben ($t$ in Stunden seit Beobachtungsbeginn).`,
      parts: [
        {
          kind: "number",
          prompt: md`Anzahl nach 10 Stunden (ganze Zahl)`,
          answer: Math.round(12000 * 1.4 ** 10),
          digits: 0,
          solution: String(Math.round(12000 * 1.4 ** 10)),
          explain: md`$f(10) = 12\,000 \cdot 1{,}4^{10} \approx 347\,106$`,
        },
        {
          kind: "number",
          prompt: md`Nach wie vielen Stunden sind es 500 000 Bakterien? (eine Nachkommastelle)`,
          answer: ln(500000 / 12000) / ln(1.4),
          digits: 1,
          unit: "h",
          solution: "11,1",
          explain: md`$1{,}4^t = \frac{500\,000}{12\,000} \approx 41{,}67 \Rightarrow t = \frac{\ln 41{,}67}{\ln 1{,}4} \approx 11{,}1$ h`,
        },
        {
          kind: "number",
          prompt: md`Verdopplungszeit (2 Nachkommastellen)`,
          answer: ln(2) / ln(1.4),
          digits: 2,
          unit: "h",
          solution: "2,06",
          explain: md`$T_2 = \frac{\ln 2}{\ln 1{,}4} \approx 2{,}06$ h – unabhängig vom Startwert 12 000.`,
        },
        {
          kind: "number",
          prompt: md`Berechnen Sie $f(-1)$ (ganze Zahl).`,
          answer: Math.round(12000 / 1.4),
          digits: 0,
          solution: String(Math.round(12000 / 1.4)),
          explain: md`$f(-1) = 12\,000 \cdot 1{,}4^{-1} = \frac{12\,000}{1{,}4} \approx 8571$`,
        },
        {
          kind: "choice",
          prompt: md`Was bedeutet $f(-1)$?`,
          options: ["Die Kultur verliert eine Stunde lang Bakterien.", "So viele Bakterien gab es eine Stunde vor Beobachtungsbeginn.", "f(−1) hat keine Bedeutung, Zeiten sind immer positiv."],
          answer: 1,
          explain: md`$t = -1$ liegt eine Stunde **vor** dem Start ($t = 0$). Damals gab es (wenn das Modell gilt) etwa 8571 Bakterien.`,
        },
      ],
      hints: [
        "Werte berechnen: einsetzen. Zeitpunkte berechnen: Gleichung mit ln lösen.",
        "Verdopplungszeit: 1,4ᵗ = 2.",
        "Ein negativer Exponent bedeutet: durch q teilen.",
      ],
    },
    {
      order: 4,
      title: "Algenteppich und Wachstumskonstante",
      difficulty: "hard",
      topics: ["e-Form", "Wachstumskonstante"],
      intro: md`Ein Algenteppich bedeckt anfangs 0,4 m² und wächst täglich um 30 %.`,
      parts: [
        {
          kind: "expr",
          prompt: md`Fläche nach $t$ Tagen in der Form $a \cdot q^t$: $A(t) = \ ?$`,
          answer: "0,4*1,3^t",
          variable: "t",
          solution: "0,4 * 1,3^t",
          explain: md`$A(t) = 0{,}4 \cdot 1{,}3^t$`,
        },
        {
          kind: "number",
          prompt: md`Wachstumskonstante $k$ (3 Nachkommastellen)`,
          answer: ln(1.3),
          digits: 3,
          solution: "ln(1,3)",
          mistakes: [{ value: 0.3, message: "k ist nicht der Prozentsatz, sondern ln(q) = ln(1,3)." }, { value: 1.3, message: "1,3 ist q. Die Wachstumskonstante ist k = ln(q)." }],
          explain: md`$k = \ln(1{,}3) \approx 0{,}262$`,
        },
        {
          kind: "expr",
          prompt: md`Dieselbe Funktion in der Form $a \cdot e^{kt}$: $A(t) = \ ?$`,
          answer: "0,4*e^(ln(1,3)*t)",
          variable: "t",
          rel: 0.003,
          solution: "0,4 * e^(0,262t)",
          explain: md`$A(t) = 0{,}4 \cdot e^{0{,}262 t}$ – beide Formen liefern dieselben Werte.`,
        },
        {
          kind: "number",
          prompt: md`Fläche nach einer Woche (m², 2 Nachkommastellen)`,
          answer: 0.4 * 1.3 ** 7,
          digits: 2,
          unit: "m²",
          solution: "2,51",
          explain: md`$A(7) = 0{,}4 \cdot 1{,}3^7 \approx 2{,}51$ m²`,
        },
        {
          kind: "number",
          prompt: md`Wie ändert sich $k$, wenn man die Zeit in Stunden statt Tagen misst? Neues $k$ (5 Nachkommastellen):`,
          answer: ln(1.3) / 24,
          digits: 5,
          solution: "ln(1,3)/24",
          explain: md`Ein Tag sind 24 Stunden: $e^{k \cdot t_{\text{Tag}}} = e^{k \cdot \frac{t_{\text{h}}}{24}}$, also $k_{\text{h}} = \frac{0{,}262}{24} \approx 0{,}01093$. Der Faktor pro Stunde ist $e^{0{,}01093} \approx 1{,}011$.`,
        },
      ],
      hints: [
        "Zunahme um 30 % → q = 1,3. Die Wachstumskonstante ist k = ln(q).",
        "a · qᵗ = a · e^(kt) mit k = ln(q).",
        "Pro Stunde: Die Zeit in Tagen ist t/24. Setzen Sie das in e^(k·t) ein.",
      ],
    },
    {
      order: 5,
      title: "Tee kühlt ab",
      difficulty: "hard",
      topics: ["Zerfall", "zwei Werte", "Zerfallskonstante"],
      intro: md`Eine Tasse Tee hat 90 °C. Vereinfacht nehmen wir an, dass die Temperatur exponentiell abnimmt. Nach 10 Minuten misst man 60 °C.`,
      parts: [
        {
          kind: "number",
          prompt: md`Abnahmefaktor $q$ pro Minute (4 Nachkommastellen)`,
          answer: (2 / 3) ** 0.1,
          digits: 4,
          solution: "(60/90)^(1/10)",
          mistakes: [{ value: 2 / 3, message: "2/3 ist der Faktor für 10 Minuten. Pro Minute: 10. Wurzel ziehen." }],
          explain: md`$90 \cdot q^{10} = 60 \Rightarrow q^{10} = \frac{2}{3} \Rightarrow q = \left(\frac{2}{3}\right)^{0{,}1} \approx 0{,}9603$`,
        },
        {
          kind: "number",
          prompt: md`Zerfallskonstante $k = \ln(q)$ (4 Nachkommastellen)`,
          answer: ln(2 / 3) / 10,
          digits: 4,
          solution: "ln(2/3)/10",
          explain: md`$k = \ln(0{,}9603) \approx -0{,}0405$ – negativ, weil es eine Abnahme ist.`,
        },
        {
          kind: "number",
          prompt: md`Temperatur nach 30 Minuten (°C, eine Nachkommastelle)`,
          answer: 90 * (2 / 3) ** 3,
          digits: 1,
          unit: "°C",
          solution: "26,7",
          mistakes: [{ value: 0, message: "Linear gedacht (−30 °C je 10 min). Exponentiell: alle 10 Minuten mal 2/3." }],
          explain: md`30 Minuten sind dreimal 10 Minuten: $90 \cdot \left(\frac{2}{3}\right)^3 \approx 26{,}7$ °C.`,
        },
        {
          kind: "number",
          prompt: md`Nach wie vielen Minuten hat der Tee 40 °C? (eine Nachkommastelle)`,
          answer: (10 * ln(4 / 9)) / ln(2 / 3),
          digits: 1,
          unit: "min",
          solution: "20,0",
          explain: md`$90 \cdot q^t = 40 \Rightarrow q^t = \frac{4}{9} \Rightarrow t = \frac{\ln(4/9)}{\ln q} \approx 20{,}0$ min. (Schön: $\frac{4}{9} = \left(\frac{2}{3}\right)^2$, also genau zweimal 10 Minuten.)`,
        },
      ],
      hints: [
        "Setzen Sie den Messwert ein: 90 · q¹⁰ = 60.",
        "q¹⁰ = 2/3 ⇒ q = (2/3)^(1/10). Für die Zeitfrage: 90 · qᵗ = 40 mit ln lösen.",
        "30 Minuten = 3 · 10 Minuten: dreimal mit 2/3 multiplizieren.",
      ],
    },
    {
      order: 6,
      title: "Radioaktives Iod",
      difficulty: "hard",
      topics: ["Halbwertszeit"],
      intro: md`Iod-131 hat eine Halbwertszeit von 8 Tagen. Ein Labor erhält 200 mg.`,
      parts: [
        {
          kind: "expr",
          prompt: md`Menge nach $t$ Tagen: $m(t) = \ ?$ (z. B. mit 0,5^(t/8))`,
          answer: "200*0,5^(t/8)",
          variable: "t",
          rel: 0.002,
          samples: [0, 1, 4, 8, 16, 24],
          solution: "200 * 0,5^(t/8)",
          mistakes: [{ value: "200*0,5^t", message: "Die Menge halbiert sich nicht täglich, sondern alle 8 Tage: Exponent t/8." }],
          explain: md`Alle 8 Tage halbiert: $m(t) = 200 \cdot 0{,}5^{t/8}$. Gleichwertig: $q = 0{,}5^{1/8} \approx 0{,}917$, also $200 \cdot 0{,}917^t$.`,
        },
        {
          kind: "number",
          prompt: md`Menge nach 20 Tagen (mg, eine Nachkommastelle)`,
          answer: 200 * 0.5 ** 2.5,
          digits: 1,
          unit: "mg",
          solution: "35,4",
          explain: md`$m(20) = 200 \cdot 0{,}5^{20/8} = 200 \cdot 0{,}5^{2{,}5} \approx 35{,}4$ mg`,
        },
        {
          kind: "number",
          prompt: md`Nach wie vielen Tagen sind nur noch 10 mg übrig? (eine Nachkommastelle)`,
          answer: (8 * ln(20)) / ln(2),
          digits: 1,
          unit: "Tage",
          solution: "34,6",
          explain: md`$0{,}5^{t/8} = \frac{10}{200} = 0{,}05 \Rightarrow \frac{t}{8} = \frac{\ln 0{,}05}{\ln 0{,}5} \approx 4{,}32 \Rightarrow t \approx 34{,}6$ Tage.`,
        },
      ],
      hints: [
        "Nach jeder Halbwertszeit T bleibt die Hälfte: m(t) = m₀ · 0,5^(t/T).",
        "Setzen Sie t = 20 ein: Der Exponent ist 20/8 = 2,5.",
        "Für 10 mg: 0,5^(t/8) = 0,05 mit ln lösen und mit 8 multiplizieren.",
      ],
    },
    {
      order: 7,
      title: "Aussagen prüfen",
      difficulty: "medium",
      topics: ["Interpretation"],
      intro: md`Richtig oder falsch?`,
      parts: [
        {
          kind: "choice",
          prompt: md`$f(t) = 500 \cdot 0{,}8^t$ beschreibt eine Abnahme um 20 % pro Zeiteinheit.`,
          options: RF,
          answer: 0,
          explain: md`Richtig: $q = 0{,}8 = 1 - 0{,}2$.`,
        },
        {
          kind: "choice",
          prompt: md`$f(t) = 300 \cdot 0{,}2^t$ beschreibt ein Wachstum um 20 % pro Zeiteinheit.`,
          options: RF,
          answer: 1,
          explain: md`Falsch: $q = 0{,}2 < 1$ ist eine Abnahme um 80 %. 20 % Wachstum wäre $q = 1{,}2$.`,
        },
        {
          kind: "choice",
          prompt: md`Die Verdopplungszeit hängt vom Startwert ab.`,
          options: RF,
          answer: 1,
          explain: md`Falsch: $T_2 = \frac{\ln 2}{\ln q}$ – darin kommt $a$ nicht vor.`,
        },
        {
          kind: "choice",
          prompt: md`Alle Graphen von $f(x) = b \cdot a^x$ gehen durch $P(0 \mid 1)$.`,
          options: RF,
          answer: 1,
          explain: md`Falsch: $f(0) = b \cdot a^0 = b$. Sie gehen durch $P(0 \mid b)$.`,
        },
        {
          kind: "choice",
          prompt: md`$f(t) = 50 \cdot e^{-0{,}1t}$ beschreibt einen Zerfall.`,
          options: RF,
          answer: 0,
          explain: md`Richtig: $k = -0{,}1 < 0$, also $q = e^{-0{,}1} \approx 0{,}905 < 1$.`,
        },
      ],
      hints: [
        "Bestimmen Sie jeweils q (bzw. k) und den Startwert.",
        "q > 1 bzw. k > 0: Wachstum. 0 < q < 1 bzw. k < 0: Abnahme.",
        "Der Startwert ist f(0).",
      ],
    },
  ]),
};
