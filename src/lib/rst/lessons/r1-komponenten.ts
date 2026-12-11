import { defineMathTasks, type MathLesson } from "@/lib/math/types";

const md = String.raw;

const BAUTEILE = ["Prozessor (CPU)", "Mainboard", "Arbeitsspeicher (RAM)", "Grafikkarte (GPU)", "SSD", "Netzteil (PSU)"];
const EVA = ["Eingabe", "Verarbeitung", "Speicher", "Ausgabe"];

export const r1: MathLesson = {
  id: "r1",
  order: 1,
  label: "R1",
  title: "PC-Komponenten",
  subtitle: "Was steckt im PC, was macht jedes Bauteil – und das EVA-Prinzip",
  theory: [
    {
      kind: "idea",
      title: "Ein PC ist wie ein Körper",
      md: md`Ein PC nimmt etwas auf, denkt darüber nach, merkt es sich und gibt etwas aus – genau wie wir:

- **Eingabe** – Ohren, Augen, Nase ↔ Tastatur, Maus, Mikrofon, Webcam
- **Verarbeitung** – Gehirn und Nerven ↔ CPU, Grafikkarte, Mainboard, RAM
- **Speicher** – Gedächtnis ↔ SSD, Festplatte (und kurzzeitig RAM)
- **Ausgabe** – Mund, Muskeln ↔ Monitor, Lautsprecher, Kopfhörer

Das nennt man das **EVA-Prinzip** (Eingabe → Verarbeitung → Ausgabe). Im Gehäuse arbeiten dafür etwa zehn Bauteile zusammen. Wer weiß, was jedes davon tut, kann auch erklären, warum ein PC nicht startet oder nicht zusammenpasst.`,
    },
    { kind: "figure", figure: { name: "eva", caption: "EVA-Prinzip: Eingabe → Verarbeitung → Ausgabe, dazu der Speicher." } },
    { kind: "figure", figure: { name: "pc-aufbau", caption: "Wo sitzt was im Gehäuse? (vereinfacht)" } },
    {
      kind: "rule",
      title: "Die Komponenten im Überblick",
      md: md`| Bauteil | Was ist das? | Wozu? | Wichtige Kennwerte |
|---|---|---|---|
| **Prozessor (CPU)** | das „Gehirn“ | führt alle Berechnungen und Befehle aus | Sockel (z. B. AM5), Kerne, Takt, Speichertyp |
| **Mainboard** | die Hauptplatine | verbindet alle Teile, verteilt Strom und Daten | Sockel, Formfaktor (ATX, Micro-ATX), RAM-Typ, M.2-Plätze |
| **Arbeitsspeicher (RAM)** | Kurzzeitgedächtnis | hält laufende Programme bereit – schnell, aber **flüchtig** (ohne Strom leer) | DDR4/DDR5, Größe in GB, Bauform DIMM/SO-DIMM |
| **Grafikkarte (GPU)** | Spezialprozessor für Bilder | berechnet 2D/3D-Grafik für Spiele, Videos, Design | Länge in mm, Stromstecker (8-Pin), empfohlenes Netzteil |
| **SSD** | schneller Datenspeicher | Betriebssystem, Programme, Dateien – Flash-Speicher, keine beweglichen Teile | M.2/SATA, PCIe-Generation, Größe in TB |
| **Festplatte (HDD)** | klassischer Datenspeicher | große Datenmengen günstig – magnetische Scheiben, langsamer | Größe in TB, Drehzahl |
| **Netzteil (PSU)** | Stromversorgung | wandelt 230 V Wechselspannung in die Gleichspannungen für den PC | Leistung in W, Anschlüsse, Länge |
| **CPU-Kühler** | Kühlkörper + Lüfter | führt die Wärme des Prozessors ab | Höhe in mm, passender Sockel |
| **Gehäuselüfter** | zusätzliche Lüfter | Luftstrom: vorne kalt rein, hinten/oben warm raus | Größe 120/140 mm, Anschluss 4-Pin |
| **Gehäuse** | das „Haus“ | schützt die Bauteile, sorgt für Luftstrom | Formfaktor, max. Länge GPU, max. Höhe Kühler, max. Länge Netzteil |
| **Betriebssystem** | Software, z. B. Windows, Linux | verwaltet die Hardware, startet Programme | – |`,
    },
    {
      kind: "rule",
      title: "RAM oder SSD? – Kurzzeit- und Langzeitgedächtnis",
      md: md`- **RAM** ist sehr schnell, aber **flüchtig**: Beim Ausschalten ist alles weg. Mehr RAM → mehr Programme gleichzeitig ohne Ruckeln.
- **SSD/HDD** sind langsamer, aber **dauerhaft**: Die Daten bleiben ohne Strom erhalten.
- **SSD** (Flash, keine Mechanik) ist viel schneller und robuster als eine **HDD** (rotierende Magnetscheiben), dafür pro TB teurer.`,
    },
    {
      kind: "rule",
      title: "Tipps für die Zusammenstellung",
      md: md`- **Kompatibilität prüfen:** CPU, Mainboard, RAM, Grafikkarte und Netzteil müssen zusammenpassen (mehr in R2).
- **Preise vergleichen** und auf Angebote achten.
- **Ausreichende Kühlung** – gute Kühlung heißt stabile Leistung und längere Lebensdauer.
- **Qualität statt nur Preis** – gerade beim Netzteil nicht sparen.
- **Zukunftssicherheit** – Mainboard und Netzteil mit Reserve wählen, dann sind spätere Upgrades möglich.`,
    },
    {
      kind: "pitfall",
      title: "Typische Verwechslungen",
      md: md`- Der **Arbeitsspeicher** (RAM) ist **kein** Speicher für Dateien – das sind SSD und HDD.
- Das **Mainboard** rechnet nicht selbst – es **verbindet**. Rechnen tun CPU und GPU.
- Das **Netzteil** „erzeugt“ keinen Strom, es **wandelt** die Netzspannung um.
- Der **Monitor** gehört zur **Ausgabe**, der **Touchscreen** zur Eingabe **und** Ausgabe.`,
    },
  ],
  tasks: defineMathTasks("r1", [
    {
      order: 1,
      title: "Welches Bauteil ist gemeint?",
      difficulty: "easy",
      topics: ["Komponenten", "Funktion"],
      intro: md`Ein Kunde beschreibt, was er sucht. Welches Bauteil ist gemeint?`,
      parts: [
        { kind: "choice", prompt: "„Das Teil, das alle Befehle ausführt – das Gehirn des PCs.“", options: BAUTEILE, answer: 0, explain: "Der **Prozessor (CPU)** führt Berechnungen und Befehle aus." },
        { kind: "choice", prompt: "„Die Platine, auf der alles steckt und die alles verbindet.“", options: BAUTEILE, answer: 1, explain: "Das **Mainboard** verbindet CPU, RAM, Grafikkarte, SSD und Netzteil." },
        { kind: "choice", prompt: "„Hier liegen die Programme, die gerade laufen. Nach dem Ausschalten ist er leer.“", options: BAUTEILE, answer: 2, explain: "Der **Arbeitsspeicher (RAM)** ist flüchtig." },
        { kind: "choice", prompt: "„Wandelt die 230 V aus der Steckdose für die Bauteile um.“", options: BAUTEILE, answer: 5, explain: "Das **Netzteil (PSU)** wandelt Wechselspannung in die nötigen Gleichspannungen um." },
      ],
      hints: ["Denk an den Körper: Gehirn, Nervensystem, Kurzzeitgedächtnis, Herz/Kreislauf.", "Flüchtig = ohne Strom leer. Das gilt nur für eines der Bauteile.", "CPU – Mainboard – RAM – Netzteil."],
    },
    {
      order: 2,
      title: "EVA-Prinzip",
      difficulty: "easy",
      topics: ["EVA-Prinzip"],
      intro: md`Ordnen Sie die Geräte dem EVA-Prinzip zu.`,
      parts: [
        { kind: "choice", prompt: "Webcam", options: EVA, answer: 0, explain: "Die Webcam nimmt Bilder auf → **Eingabe**." },
        { kind: "choice", prompt: "Grafikkarte", options: EVA, answer: 1, explain: "Die GPU berechnet Bilder → **Verarbeitung**." },
        { kind: "choice", prompt: "SSD", options: EVA, answer: 2, explain: "Die SSD bewahrt Daten dauerhaft auf → **Speicher**." },
        { kind: "choice", prompt: "Kopfhörer", options: EVA, answer: 3, explain: "Kopfhörer geben Ton aus → **Ausgabe**." },
      ],
      hints: ["Frag dich: Kommt etwas in den PC hinein, wird etwas berechnet, aufbewahrt oder herausgegeben?", "Körper-Vergleich: Augen = Eingabe, Gehirn = Verarbeitung, Gedächtnis = Speicher, Mund = Ausgabe.", "Webcam E, Grafikkarte V, SSD S, Kopfhörer A."],
    },
    {
      order: 3,
      title: "RAM, SSD oder HDD?",
      difficulty: "medium",
      topics: ["Speicher", "RAM", "SSD", "HDD"],
      intro: md`Entscheiden Sie, welcher Speicher passt.`,
      parts: [
        {
          kind: "choice",
          prompt: "Ein Spiel ruckelt, weil neben dem Spiel noch Browser und Discord laufen. Was hilft am ehesten?",
          options: ["mehr Arbeitsspeicher (RAM)", "eine größere HDD", "ein stärkeres Netzteil"],
          answer: 0,
          explain: "Laufende Programme liegen im **RAM**. Ist er voll, muss der PC auslagern – das ruckelt.",
        },
        {
          kind: "choice",
          prompt: "Ein Fotograf braucht 8 TB Platz für alte Fotos, Geschwindigkeit ist egal, Preis zählt.",
          options: ["HDD", "SSD", "RAM"],
          answer: 0,
          explain: "Für **viel Platz zu geringem Preis** ist die **HDD** die günstigste Lösung.",
        },
        {
          kind: "choice",
          prompt: "Windows soll in wenigen Sekunden starten.",
          options: ["SSD", "HDD", "Gehäuselüfter"],
          answer: 0,
          explain: "Das Betriebssystem gehört auf eine **SSD** – sie hat keine Mechanik und ist viel schneller.",
        },
      ],
      hints: ["RAM = gerade laufende Programme, SSD/HDD = dauerhaft gespeicherte Daten.", "SSD = schnell, HDD = viel Platz für wenig Geld.", "RAM – HDD – SSD."],
    },
  ]),
};
