/* ---------------------------------------------------------------- */
/* Datenbank Busunternehmen (Probeklausur) – Struktur und Daten      */
/* Hinweis: Der Name Busunternehmen wird für die verborgene          */
/* Prüfdatenbank (Busunternehmen_Pruef) ersetzt.                      */
/* ---------------------------------------------------------------- */
CREATE DATABASE IF NOT EXISTS Busunternehmen;
USE Busunternehmen;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS wartung;
DROP TABLE IF EXISTS fahrt;
DROP TABLE IF EXISTS fahrtziel;
DROP TABLE IF EXISTS bus;
DROP TABLE IF EXISTS fahrer;
SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE fahrer (
    fahrerid   DECIMAL(3,0) PRIMARY KEY,
    name       VARCHAR(15),
    vorname    VARCHAR(10),
    plz        VARCHAR(6),
    wohnort    VARCHAR(15),
    strasse    VARCHAR(26),
    gehalt     DECIMAL(6,2),
    telefon    VARCHAR(15)
);

CREATE TABLE bus (
    kennzeichen        VARCHAR(15) PRIMARY KEY,
    anschaffungspreis  DECIMAL(8,0),
    erstzulassung      DATE,
    hersteller         VARCHAR(15),
    anz_plaetze        DECIMAL(5,0)
);

CREATE TABLE fahrtziel (
    zielid     DECIMAL(3,0) PRIMARY KEY,
    fahrtziel  VARCHAR(20),
    fahrtzeit  DECIMAL(4,2)
);

CREATE TABLE fahrt (
    fahrtid           DECIMAL(6,0) PRIMARY KEY,
    abfahrtszeit      DATETIME,
    gebuchte_plaetze  DECIMAL(3,0),
    kennzeichen       VARCHAR(15),
    fahrerid          DECIMAL(3,0) NULL,
    zielid            DECIMAL(3,0),
    FOREIGN KEY (kennzeichen) REFERENCES bus(kennzeichen),
    FOREIGN KEY (fahrerid) REFERENCES fahrer(fahrerid),
    FOREIGN KEY (zielid) REFERENCES fahrtziel(zielid)
);

CREATE TABLE wartung (
    kennzeichen   VARCHAR(15),
    gewartet_am   DATE,
    gewartet_von  VARCHAR(30),
    maengel       VARCHAR(30),
    kosten        DECIMAL(8,2),
    PRIMARY KEY (kennzeichen, gewartet_am),
    FOREIGN KEY (kennzeichen) REFERENCES bus(kennzeichen)
);

INSERT INTO fahrer VALUES
    (1, 'Brock', 'Claudia', '51145', 'Köln', 'Zündorfer Straße 24', 2030, '0157-89401284'),
    (2, 'Pilger', 'Josef', '50935', 'Köln', 'Mommsenstraße 158', 2170, '0157-2944355'),
    (3, 'Fulland', 'Martin', '51145', 'Köln', 'Heinrich-Lob-Weg 29', 1980, '0163-2360465'),
    (4, 'Fahle', 'Norbert', '53773', 'Hennef', 'Schubertstraße 2', 2170, '0171-9090425'),
    (5, 'Wersinski', 'Thomas', '53773', 'Hennef', 'Königsberger Weg 29', 2300, '0173-2027743'),
    (6, 'Kirste', 'Karl', '53639', 'Königswinter', 'Königswinterer Straße 7', 1890, '0175-7205221'),
    (7, 'Hohnwald', 'Stefanie', '53639', 'Königswinter', 'Paul-Lemmerz-Str. 8', 1750, NULL),
    (8, 'Fryc', 'Andreas', '53639', 'Königswinter', 'Drachenfelsstr. 53', 2560, '0176-61168967'),
    (9, 'Gollann', 'Alfred', '53567', 'Buchholz', 'Mendt 22', 2085, '0177-7050365'),
    (10, 'Swenshon', 'Raik', '53783', 'Eitorf', 'Talstraße 4 a', 1220, '0177-122254'),
    (11, 'Burkert', 'Otto', '53177', 'Bonn', 'Koblenzer Straße 113', 1965, NULL);

INSERT INTO bus VALUES
    ('K-HD-2831', 272000, '2004-08-07', 'MAN', 54),
    ('K-FG-9897', 317000, '2005-01-17', 'MAN', 52),
    ('BM-BT-2211', 292000, '2001-10-02', 'Volvo', 69),
    ('K-KL-7771', 262000, '1996-04-10', 'Neoplan', 56),
    ('SU-RE-5469', 212000, '1998-11-20', 'Scania', 42),
    ('K-BT-2327', 257000, '1999-02-20', 'Volvo', 48),
    ('SU-AB-4598', 268500, '2008-07-01', 'Volvo', 57),
    ('SU-FR-5667', 412000, '2009-03-12', 'Neoplan', 68),
    ('K-ZC-2471', 416000, '2010-05-09', 'Neoplan', 70);

INSERT INTO fahrtziel VALUES
    (1, 'Freiburg', 5),
    (2, 'Koblenz', 2),
    (3, 'Berlin', 6),
    (4, 'Aachen', 1),
    (5, 'Bregenz', 7),
    (6, 'Weimar', 5),
    (7, 'München', 7),
    (8, 'Maastricht', 2),
    (9, 'Lüttich', 2),
    (10, 'Paris', 6),
    (11, 'Bozen', 10);

INSERT INTO fahrt VALUES
    (721, '2011-04-16 07:30:00', 50, 'K-KL-7771', 9, 1),
    (722, '2011-04-16 08:00:00', 67, 'BM-BT-2211', 4, 3),
    (723, '2011-04-16 09:15:00', 51, 'K-FG-9897', 3, 2),
    (724, '2011-04-16 10:00:00', 68, 'BM-BT-2211', 2, 6),
    (725, '2011-04-17 06:45:00', 65, 'SU-FR-5667', 5, 7),
    (726, '2011-04-18 05:30:00', 70, 'K-ZC-2471', 8, 11),
    (727, '2011-04-18 08:30:00', 49, 'K-KL-7771', 7, 1),
    (728, '2011-04-18 09:00:00', 54, 'K-HD-2831', 6, 3),
    (729, '2011-04-19 07:00:00', 52, 'K-FG-9897', 9, 2),
    (730, '2011-04-19 11:30:00', 67, 'BM-BT-2211', 10, 9),
    (731, '2011-04-20 08:15:00', 67, 'SU-FR-5667', 11, 6),
    (732, '2011-04-21 07:45:00', 41, 'SU-RE-5469', 3, 1),
    (733, '2011-04-22 08:00:00', 30, 'SU-AB-4598', NULL, 4);

INSERT INTO wartung VALUES
    ('K-HD-2831', '2014-10-21', 'Borowski', 'Achse kaputt', 1000),
    ('SU-FR-5667', '2011-12-01', 'Heiler', 'Achse kaputt', 2000),
    ('K-FG-9897', '2012-05-10', 'Meier', 'Motorschaden', 3900),
    ('K-HD-2831', '2014-10-29', 'Gündem', 'Türschaden', 1000),
    ('K-BT-2327', '2014-04-21', 'Gündem', 'Achse kaputt', 1000);
