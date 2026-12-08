/* ---------------------------------------------------------------- */
/* Zusätzliche Prüfdaten für die versteckte Prüfdatenbank            */
/* (ByceDB_Pruef). Wird NACH byce_komplett.sql ausgeführt.            */
/*                                                                    */
/* Zweck: Eine Abfrage, die nur "zufällig" mit den Beispieldaten      */
/* übereinstimmt (z. B. fest eingetragene Nummern, vergessene         */
/* Bedingungen, falsch behandelte NULL-Werte), liefert hier ein       */
/* anderes Ergebnis als die Musterlösung und wird nicht akzeptiert.   */
/* Die Lernenden sehen diese Datenbank nie.                           */
/* ---------------------------------------------------------------- */

INSERT INTO Abteilungen (Abt_Nr, Name, Ort, Leiter) VALUES
(7, 'Kundendienst', 'Dortmund', NULL);

INSERT INTO Angestellte (Ang_Nr, Abt_Nr, Beruf, Nachname, Vorname, Geschlecht, Eintrittsdatum, Gehalt, Abzuege, Ort, Strasse) VALUES
(26, 6,    'Informatiker', 'Sommer', 'Lena', 'w', '2011-04-15', 5400.00, 1800.00, 'Köln',    'Ringstr.'),
(27, NULL, 'Kaufmann',     'Stein',  'Karl', 'm', '1999-11-01', 9800.00, 3300.00, 'Bonn',    'Rheinweg'),
(28, 2,    'Monteur',      'Engel',  'Mia',  'w', '2015-12-31', 3300.00, 1000.00, 'Lindlar', 'Hauptstr.'),
(29, 5,    'Organisator',  'Roth',   'Jana', 'w', '2009-12-31', 6700.00, 2200.00, 'Leverkusen', 'Kirchweg');

INSERT INTO Kunden (Kun_Nr, Nachname, Vorname, Geschlecht, Ort, Strasse, TelefonNr) VALUES
(9,  'Fuchs',  'Klara', 'w', 'Köln',        'Domstr.', NULL),
(10, 'Berger', 'Jan',   'm', 'Gummersbach', 'Talweg',  '02261/9911'),
(11, 'Ahrens', 'Uwe',   'm', 'Bonn',        'Marktpl.', '0228/112233');

INSERT INTO Artikel (Art_Nr, Bezeichnung, Artikel_Typ, Verkaufspreis) VALUES
(11, 'Brompton C Line', 'Klapprad',     1450.00),
(12, 'Cube Stereo',     'Mountainbike', 2999.00),
(13, 'Kalkhoff Image',  'E-Bike',       3299.00);

INSERT INTO Auftraege (AuftragsNr, Auftrags_Typ, Kun_Nr, Ang_Nr, Bestelldatum, Lieferdatum) VALUES
(10, 'Auftrag', 9,  14, '2025-02-20', '2025-03-06'),
(11, 'Auftrag', 10, 13, '2026-06-20', NULL),
(12, 'Angebot', 11, 25, '2026-03-30', NULL);

INSERT INTO Auftragspositionen (AuftragsNr, Art_Nr, Menge) VALUES
(10, 12, 2),
(11, 11, 1), (11, 4, 1),
(12, 12, 4);

INSERT INTO Lager (LaNr, Bezeichnung, Ort, Strasse) VALUES
(4, 'Außenlager', 'Lindlar', 'Industriestr.');

INSERT INTO Lagerbestand (LaNr, Art_Nr, Bestand) VALUES
(4, 12, 150), (4, 11, 40), (2, 12, 75), (3, 13, 64);

INSERT INTO Lieferanten (Lief_Nr, Name, Ort, Strasse, TelefonNr) VALUES
(5, 'Radteile Kurz', 'Bonn', 'Bahnweg', NULL);

INSERT INTO Teile (TNr, Bezeichnung, Mengeneinheit) VALUES
(16, 'Kette KMC X11',             'Stück'),
(17, 'Schlauch Schwalbe',         'Stück'),
(18, 'Laufradsatz MAVIC Ksyrium', 'Stück'),
(19, 'Lackhärter',                'l');

INSERT INTO Lieferprogramme (Lief_Nr, TNr, Einkaufspreis) VALUES
(5, 17,  4.90),
(4, 14, 31.50),
(2, 13, 21.50),
(1, 3,   7.95);

/* Ergänzungen für Lektion 5 (Outer Joins) */
INSERT INTO Artikel (Art_Nr, Bezeichnung, Artikel_Typ, Verkaufspreis) VALUES
(14, 'Gazelle Orange C7', 'Trekkingrad', 1199.00);   -- in keinem Lager, nie bestellt

INSERT INTO Angestellte (Ang_Nr, Abt_Nr, Beruf, Nachname, Vorname, Geschlecht, Eintrittsdatum, Gehalt, Abzuege, Ort, Strasse) VALUES
(30, NULL, 'Monteur', 'Kern', 'Tim', 'm', '2020-05-04', 3100.00, 950.00, 'Gladbeck', 'Bahnstr.');
