/* ---------------------------------------------------------------- */
/* ByceDB (schlanke Fassung) - CREATE-Skript                         */
/* Hinweis: Wer auf dem Schulrechner arbeitet, ersetzt ByceDB        */
/* durch den eigenen Datenbanknamen (z. B. IAF51_ByceDB).            */
/* Benoetigt MySQL 8.0.16 oder neuer (sonst werden CHECKs ignoriert) */
/* ---------------------------------------------------------------- */
CREATE DATABASE IF NOT EXISTS ByceDB;
USE ByceDB;

/* Alte Tabellen entfernen (Fremdschluesselpruefung kurz abschalten,  */
/* da Abteilungen und Angestellte sich gegenseitig referenzieren)     */
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS Lieferprogramme;
DROP TABLE IF EXISTS Teile;
DROP TABLE IF EXISTS Lieferanten;
DROP TABLE IF EXISTS Lagerbestand;
DROP TABLE IF EXISTS Lager;
DROP TABLE IF EXISTS Auftragspositionen;
DROP TABLE IF EXISTS Auftraege;
DROP TABLE IF EXISTS Artikel;
DROP TABLE IF EXISTS Kunden;
DROP TABLE IF EXISTS Geh_Klassen;
DROP TABLE IF EXISTS Angestellte;
DROP TABLE IF EXISTS Abteilungen;
SET FOREIGN_KEY_CHECKS = 1;

/* ---------------- Personal ---------------- */

CREATE TABLE Abteilungen (
    Abt_Nr  INT         NOT NULL,
    Name    VARCHAR(50) NOT NULL,
    Ort     VARCHAR(50) NOT NULL,
    Leiter  INT         NULL,        -- NULL erlaubt: neue Abteilung ohne Leiter
    CONSTRAINT pk_abteilungen PRIMARY KEY (Abt_Nr)
);

CREATE TABLE Angestellte (
    Ang_Nr         INT           NOT NULL,
    Abt_Nr         INT           NULL,        -- NULL erlaubt: noch keiner Abteilung zugeordnet
    Beruf          VARCHAR(50)   NOT NULL,
    Nachname       VARCHAR(50)   NOT NULL,
    Vorname        VARCHAR(50)   NOT NULL,
    Geschlecht     CHAR(1)       NOT NULL,
    Eintrittsdatum DATE          NOT NULL,
    Gehalt         DECIMAL(9,2)  NOT NULL,   -- Monatsgehalt (brutto)
    Abzuege        DECIMAL(9,2)  NOT NULL DEFAULT 0,
    Ort            VARCHAR(50),
    Strasse        VARCHAR(50),
    CONSTRAINT pk_angestellte PRIMARY KEY (Ang_Nr),
    CONSTRAINT fk_ang_abt FOREIGN KEY (Abt_Nr) REFERENCES Abteilungen (Abt_Nr),
    CONSTRAINT chk_ang_geschlecht CHECK (Geschlecht IN ('w','m','d')),
    CONSTRAINT chk_ang_gehalt CHECK (Gehalt >= 0),
    CONSTRAINT chk_ang_abzuege CHECK (Abzuege >= 0 AND Abzuege <= Gehalt)
);

-- Beziehung "leitet" nachtraeglich, weil Angestellte erst jetzt existiert
ALTER TABLE Abteilungen
    ADD CONSTRAINT fk_abt_leiter FOREIGN KEY (Leiter) REFERENCES Angestellte (Ang_Nr);

CREATE TABLE Geh_Klassen (
    Geh_Klasse INT          NOT NULL,
    Min_Gehalt DECIMAL(9,2) NOT NULL,
    Max_Gehalt DECIMAL(9,2) NOT NULL,
    CONSTRAINT pk_geh_klassen PRIMARY KEY (Geh_Klasse),
    CONSTRAINT chk_geh_klassen CHECK (Min_Gehalt <= Max_Gehalt)
);

/* ---------------- Verkauf ---------------- */

CREATE TABLE Kunden (
    Kun_Nr     INT         NOT NULL,
    Nachname   VARCHAR(50) NOT NULL,
    Vorname    VARCHAR(50) NOT NULL,
    Geschlecht CHAR(1)     NOT NULL,
    Ort        VARCHAR(50),
    Strasse    VARCHAR(50),
    TelefonNr  VARCHAR(20),
    CONSTRAINT pk_kunden PRIMARY KEY (Kun_Nr),
    CONSTRAINT chk_kun_geschlecht CHECK (Geschlecht IN ('w','m','d'))
);

CREATE TABLE Artikel (
    Art_Nr        INT           NOT NULL,
    Bezeichnung   VARCHAR(60)   NOT NULL,
    Artikel_Typ   VARCHAR(30)   NOT NULL,
    Verkaufspreis DECIMAL(10,2) NOT NULL,
    CONSTRAINT pk_artikel PRIMARY KEY (Art_Nr),
    CONSTRAINT chk_art_preis CHECK (Verkaufspreis >= 0)
);

CREATE TABLE Auftraege (
    AuftragsNr   INT         NOT NULL,
    Auftrags_Typ VARCHAR(10) NOT NULL,        -- 'Auftrag' oder 'Angebot'
    Kun_Nr       INT         NOT NULL,
    Ang_Nr       INT         NULL,            -- bearbeitender Angestellter
    Bestelldatum DATE        NOT NULL,
    Lieferdatum  DATE        NULL,            -- bei Angeboten leer
    CONSTRAINT pk_auftraege PRIMARY KEY (AuftragsNr),
    CONSTRAINT fk_au_kun FOREIGN KEY (Kun_Nr) REFERENCES Kunden (Kun_Nr),
    CONSTRAINT fk_au_ang FOREIGN KEY (Ang_Nr) REFERENCES Angestellte (Ang_Nr),
    CONSTRAINT chk_au_typ CHECK (Auftrags_Typ IN ('Auftrag','Angebot')),
    CONSTRAINT chk_au_datum CHECK (Lieferdatum IS NULL OR Lieferdatum >= Bestelldatum)
);

CREATE TABLE Auftragspositionen (
    AuftragsNr INT NOT NULL,
    Art_Nr     INT NOT NULL,
    Menge      INT NOT NULL,
    CONSTRAINT pk_auftragspositionen PRIMARY KEY (AuftragsNr, Art_Nr),
    CONSTRAINT fk_ap_au  FOREIGN KEY (AuftragsNr) REFERENCES Auftraege (AuftragsNr),
    CONSTRAINT fk_ap_art FOREIGN KEY (Art_Nr)     REFERENCES Artikel (Art_Nr),
    CONSTRAINT chk_ap_menge CHECK (Menge > 0)
);

/* ---------------- Lager ---------------- */

CREATE TABLE Lager (
    LaNr        INT         NOT NULL,
    Bezeichnung VARCHAR(50) NOT NULL,
    Ort         VARCHAR(50),
    Strasse     VARCHAR(50),
    CONSTRAINT pk_lager PRIMARY KEY (LaNr)
);

CREATE TABLE Lagerbestand (
    LaNr    INT NOT NULL,
    Art_Nr  INT NOT NULL,
    Bestand INT NOT NULL,
    CONSTRAINT pk_lagerbestand PRIMARY KEY (LaNr, Art_Nr),
    CONSTRAINT fk_lb_lager   FOREIGN KEY (LaNr)   REFERENCES Lager (LaNr),
    CONSTRAINT fk_lb_artikel FOREIGN KEY (Art_Nr) REFERENCES Artikel (Art_Nr),
    CONSTRAINT chk_lb_bestand CHECK (Bestand >= 0)
);

/* ---------------- Einkauf ---------------- */

CREATE TABLE Lieferanten (
    Lief_Nr   INT         NOT NULL,
    Name      VARCHAR(50) NOT NULL,
    Ort       VARCHAR(50) NOT NULL,
    Strasse   VARCHAR(50) NOT NULL,
    TelefonNr VARCHAR(20),
    CONSTRAINT pk_lieferanten PRIMARY KEY (Lief_Nr)
);

CREATE TABLE Teile (
    TNr          INT         NOT NULL,
    Bezeichnung  VARCHAR(60) NOT NULL,
    Mengeneinheit VARCHAR(10) NOT NULL,
    CONSTRAINT pk_teile PRIMARY KEY (TNr)
);

CREATE TABLE Lieferprogramme (
    Lief_Nr       INT           NOT NULL,
    TNr           INT           NOT NULL,
    Einkaufspreis DECIMAL(10,2) NOT NULL,     -- Preis je Mengeneinheit
    CONSTRAINT pk_lieferprogramme PRIMARY KEY (Lief_Nr, TNr),
    CONSTRAINT fk_lp_lief  FOREIGN KEY (Lief_Nr) REFERENCES Lieferanten (Lief_Nr),
    CONSTRAINT fk_lp_teile FOREIGN KEY (TNr)     REFERENCES Teile (TNr),
    CONSTRAINT chk_lp_preis CHECK (Einkaufspreis >= 0)
);


/* ================================================================ */
/* TEIL 2: Daten einfuegen                                           */
/* ================================================================ */

/* ---------------------------------------------------------------- */
/* ByceDB (schlanke Fassung) - INSERT-Skript                         */
/* Vorher create_byce.sql ausfuehren. Das Skript kann beliebig oft   */
/* laufen: es leert zuerst alle Tabellen (Kinder vor Eltern).        */
/* Alle Datumswerte sind fest eingetragen (keine CURRENT_TIMESTAMP). */
/* ---------------------------------------------------------------- */
USE ByceDB;
SET SQL_SAFE_UPDATES = 0;

/* ---------- Aufraeumen: erst die Tabellen, die auf andere verweisen ---------- */
DELETE FROM Lieferprogramme;
DELETE FROM Lagerbestand;
DELETE FROM Auftragspositionen;
DELETE FROM Auftraege;
UPDATE Abteilungen SET Leiter = NULL;      -- Zirkel Abteilung <-> Angestellter aufloesen
DELETE FROM Angestellte;
DELETE FROM Abteilungen;
DELETE FROM Geh_Klassen;
DELETE FROM Kunden;
DELETE FROM Artikel;
DELETE FROM Lager;
DELETE FROM Lieferanten;
DELETE FROM Teile;

/* ---------- Gehaltsklassen (lueckenlos, ohne Ueberlappung) ---------- */
INSERT INTO Geh_Klassen (Geh_Klasse, Min_Gehalt, Max_Gehalt) VALUES
(1, 8000.00, 99999.99),
(2, 6000.00,  7999.99),
(3, 5000.00,  5999.99),
(4, 4000.00,  4999.99),
(5, 2000.00,  3999.99),
(6,    0.00,  1999.99);

/* ---------- Abteilungen (Leiter folgt, sobald die Angestellten existieren) ---------- */
INSERT INTO Abteilungen (Abt_Nr, Name, Ort, Leiter) VALUES
(1, 'Geschäftsführung',    'Köln',    NULL),
(2, 'Produktion',          'Lindlar', NULL),
(3, 'Vertrieb',            'Dortmund', NULL),
(4, 'Einkauf',             'Lindlar', NULL),
(5, 'Arbeitsvorbereitung', 'Lindlar', NULL),
(6, 'Datenverarbeitung',   'Köln',    NULL);

/* ---------- Angestellte ---------- */
INSERT INTO Angestellte (Ang_Nr, Abt_Nr, Beruf, Nachname, Vorname, Geschlecht, Eintrittsdatum, Gehalt, Abzuege, Ort, Strasse) VALUES
( 1, 1,    'Betriebswirt',  'Maurer',   'Josefine', 'w', '2001-02-01', 10000.00, 3400.00, 'Köln',              'Memelerstr.'),
( 2, 2,    'Mathematiker',  'Fama',     'Hans',     'm', '2003-05-07',  9000.00, 3150.00, 'Gummersbach',       'Inselweg'),
( 3, 3,    'Betriebswirt',  'Heck',     'Iris',     'w', '2005-07-08',  7500.00, 2550.00, 'Gummersbach',       'Kaiserstr.'),
( 4, 4,    'Kaufmann',      'Schmidt',  'Otto',     'm', '2012-07-01',  6500.00, 2100.00, 'Leverkusen',        'Netzestr.'),
( 5, 5,    'Informatiker',  'Weber',    'Anna',     'w', '2010-06-01',  6600.00, 2150.00, 'Leverkusen',        'Quarzstr.'),
( 6, 6,    'Informatiker',  'Frisch',   'Paul',     'm', '2015-06-01',  5000.00, 1650.00, 'Bergisch Gladbach', 'Grubenfeld'),
( 7, 6,    'Informatiker',  'Fischer',  'Paula',    'w', '2013-03-01',  5200.00, 1700.00, 'Bergisch Gladbach', 'Rosenweg'),
( 8, 2,    'Elektriker',    'Schneider','Ernst',    'm', '2012-06-01',  4000.00, 1250.00, 'Bergisch Gladbach', 'Falkenstr.'),
( 9, 2,    'Elektriker',    'Falser',   'Jonas',    'm', '2015-06-01',  3600.00, 1100.00, 'Bergisch Gladbach', 'Burgstr.'),
(10, 2,    'Schreibkraft',  'Wanne',    'Erna',     'w', '2000-06-01',  1800.00,  380.00, 'Bergisch Gladbach', 'Erntestr.'),
(11, 2,    'Elektriker',    'Brunn',    'Ilse',     'w', '2015-01-01',  3600.00, 1100.00, 'Bergisch Gladbach', 'Fichtenweg'),
(12, 2,    'Monteur',       'Schmidt',  'Hugo',     'm', '2008-01-01',  3500.00, 1100.00, 'Gladbeck',          'Roonstr.'),
(13, 3,    'Ingenieur',     'Brater',   'Willi',    'm', '2008-03-01',  4600.00, 1450.00, 'Dortmund',          'Bedastr.'),
(14, 3,    'Ingenieur',     'Baumann',  'Susanne',  'w', '2009-01-01',  4800.00, 1500.00, 'Dortmund',          'Prellerstr.'),
(15, 3,    'Schreibkraft',  'Bille',    'Max',      'm', '2019-01-01',   610.00,   30.00, 'Dortmund',          'Plutostr.'),
(16, 4,    'Kaufmann',      'Wahn',     'Thorsten', 'm', '2016-01-01',  3610.00, 1030.00, 'Gladbeck',          'Weserstr.'),
(17, 4,    'Kaufmann',      'Wuton',    'Petra',    'w', '2016-01-01',  4610.00, 1330.00, 'Gladbeck',          'Triebstr.'),
(18, 5,    'Organisator',   'Glatt',    'Lucas',    'm', '2014-01-01',  5200.00, 1750.00, 'Gladbeck',          'Alfredstr.'),
(19, 5,    'Organisator',   'Kall',     'Holger',   'm', '2014-01-01',  4500.00, 1500.00, 'Gladbeck',          'Talstr.'),
(20, 6,    'Informatiker',  'Kaiser',   'Franz',    'm', '2015-01-01',  4500.00, 1500.00, 'Gladbeck',          'Talstr.'),
(21, 6,    'Informatiker',  'Kussmann', 'Anna',     'w', '2018-01-01',  4500.00, 1500.00, 'Gladbeck',          'Unterhof'),
(22, 6,    'Informatiker',  'Bold',     'Leo',      'm', '2020-01-01',  3500.00, 1150.00, 'Gladbeck',          'Thomastr.'),
(23, 6,    'Programmierer', 'Butz',     'Max',      'm', '2021-01-01',  3500.00, 1150.00, 'Gladbeck',          'Unterhof'),
(24, NULL, 'Organisator',   'Gotte',    'Barbara',  'w', '2016-01-01',  5500.00, 1900.00, 'Gladbeck',          'Saarlandstr.'),
(25, NULL, 'Sekretär',      'Budar',    'Hermann',  'm', '1998-09-01',  2800.00,  780.00, 'Dortmund',          'Planckstr.');

/* Die Leiter der Abteilungen 1 bis 6 sind die Angestellten 1 bis 6 */
UPDATE Abteilungen SET Leiter = Abt_Nr;

/* ---------- Kunden ---------- */
INSERT INTO Kunden (Kun_Nr, Nachname, Vorname, Geschlecht, Ort, Strasse, TelefonNr) VALUES
(1, 'Tholler',  'Andreas',   'm', 'Köln',        'Belaweg',       '0221/956788'),
(2, 'Falk',     'Bernhardt', 'm', 'Köln',        'Auf dem Hügel', '0221/2345690'),
(3, 'Müller',   'Tobias',    'm', 'Köln',        'Bennstr.',      '0221/5566123'),
(4, 'Franz',    'Helga',     'w', 'Köln',        'Bahnhofstr.',   '0221/5566901'),
(5, 'Sündbald', 'Hannelore', 'w', 'Gummersbach', 'Luisenstr.',    '02261/4588'),
(6, 'Wal',      'Birgit',    'w', 'Gummersbach', 'Löh',           '02261/4471'),
(7, 'Tisch',    'Hartmut',   'm', 'Gladbeck',    'Agathastr.',    '02043/75613'),
(8, 'Kranz',    'Dieter',    'm', 'Dortmund',    'Hansastr.',     '0231/445566');

/* ---------- Artikel (fertige Fahrraeder) ---------- */
INSERT INTO Artikel (Art_Nr, Bezeichnung, Artikel_Typ, Verkaufspreis) VALUES
( 1, 'Rocky Mountain Element Race', 'Mountainbike', 3500.00),
( 2, 'GT LTS 18 Herrenrad',         'Trekkingrad',  1250.00),
( 3, 'Prompton P3',                 'Klapprad',     1600.00),
( 4, 'Cannondale FSL',              'Mountainbike', 3700.00),
( 5, 'Hercules Nepal',              'Trekkingrad',  2450.00),
( 6, 'Steppenwolf TAO',             'Mountainbike', 1900.00),
( 7, 'Switchback Agent',            'Jugendrad',     899.00),
( 8, 'Stevens R.P.R.2 RX100',       'Rennrad',      1800.00),
( 9, 'Scott Atacama Tour',          'Crossrad',     2399.00),
(10, 'Rotwild RCC-03',              'Mountainbike', 3499.00);

/* ---------- Aufträge und Angebote ---------- */
INSERT INTO Auftraege (AuftragsNr, Auftrags_Typ, Kun_Nr, Ang_Nr, Bestelldatum, Lieferdatum) VALUES
(1, 'Auftrag', 1, 13, '2026-01-12', '2026-01-26'),
(2, 'Auftrag', 2, 13, '2026-02-03', '2026-02-17'),
(3, 'Angebot', 5, 14, '2026-02-10', NULL),
(4, 'Auftrag', 2, 14, '2026-03-02', '2026-03-23'),
(5, 'Angebot', 3, 25, '2026-03-09', NULL),
(6, 'Auftrag', 2, 13, '2026-04-14', '2026-04-24'),
(7, 'Auftrag', 1, 14, '2026-05-05', '2026-05-19'),
(8, 'Auftrag', 8, 14, '2026-06-01', '2026-06-15'),
(9, 'Auftrag', 3, 13, '2026-06-08', '2026-06-22');

INSERT INTO Auftragspositionen (AuftragsNr, Art_Nr, Menge) VALUES
(1, 1,   1), (1, 2,   2),
(2, 2,   2), (2, 9,   1), (2, 6,  1),
(3, 2,  10), (3, 4,   1),
(4, 7,   1),
(5, 7,  18), (5, 5,   1), (5, 6, 12),
(6, 1, 120), (6, 2, 130),
(7, 3,   5),
(8, 4,   2), (8, 8,   1),
(9, 6,   3), (9, 3,   1), (9, 10,  2);

/* ---------- Lager ---------- */
INSERT INTO Lager (LaNr, Bezeichnung, Ort, Strasse) VALUES
(1, 'Hauptlager',   'Köln',        'Eibenweg'),
(2, 'Nebenlager',   'Gummersbach', 'Am Sandberg'),
(3, 'Verladelager', 'Dortmund',    'Hansastr.');

INSERT INTO Lagerbestand (LaNr, Art_Nr, Bestand) VALUES
(1, 1, 2000), (2, 1, 4000), (3, 1, 2000),
(1, 2, 2000), (3, 2, 2000),
(3, 3, 1000),
(2, 4, 2000),
(2, 5, 2000),
(1, 6, 1000),
(1, 7,  899), (2, 7, 899), (3, 7, 899),
(3, 9,  899),
(3, 10, 1000);

/* ---------- Einkauf: Lieferanten, Teile, Lieferprogramme ---------- */
INSERT INTO Lieferanten (Lief_Nr, Name, Ort, Strasse, TelefonNr) VALUES
(1, 'West-Ost-Handel', 'Köln',        'Eibenweg',     '0221/985688'),
(2, 'IMPORT-Wendel',   'Dortmund',    'Kölner Str.',  '0231/76499'),
(3, 'Quarks',          'Gummersbach', 'Mühle',        '02261/6711'),
(4, 'Wahle',           'Remscheid',   'Lenneper Str.', NULL);

INSERT INTO Teile (TNr, Bezeichnung, Mengeneinheit) VALUES
( 1, 'Silberfarbe',            'kg'),
( 2, 'Sintermetall',           'kg'),
( 3, 'Aluminium',              'kg'),
( 4, 'Gabel SID XC',           'Stück'),
( 5, 'Tretlager Race Face',    'Stück'),
( 6, 'Kurbelsatz Race Face',   'Stück'),
( 7, 'Schaltwerk XTR',         'Stück'),
( 8, 'Pedale Shimano 747',     'Stück'),
( 9, 'Schalthebel Grip Shift', 'Stück'),
(10, 'Naben Mavic Crossmax',   'Stück'),
(11, 'Felgen Mavic Crossmax',  'Stück'),
(12, 'Speichen Mavic Crossmax','Stück'),
(13, 'Bereifung Continental',  'Stück'),
(14, 'Sattel Selle Flite',     'Stück'),
(15, 'Bremsen Magura Race Line','Stück');

INSERT INTO Lieferprogramme (Lief_Nr, TNr, Einkaufspreis) VALUES
(1, 1,   2.40), (1, 2,   5.20), (1, 4, 689.00), (1, 5,  19.50), (1, 6,  18.90), (1, 7, 152.00),
(2, 1,   2.00), (2, 2,   5.00), (2, 3,   8.10), (2, 4, 640.00), (2, 8,   9.50), (2, 9,  79.00),
(3, 3,   8.80), (3, 10, 46.80), (3, 11, 39.90), (3, 12,  0.70), (3, 13, 22.00);

SET SQL_SAFE_UPDATES = 1;
