/* ---------------------------------------------------------------- */
/* Zusätzliche Prüfdaten für Busunternehmen_Pruef (verborgen).        */
/* Wird NACH busunternehmen.sql ausgeführt. Fängt typische Fehler:    */
/* fest eingetragene Werte, fehlendes DISTINCT, Datumsgrenzen,        */
/* LIKE '%SU%', LIMIT 1 bei Gleichstand, NULL-Werte.                  */
/* ---------------------------------------------------------------- */

INSERT INTO fahrer VALUES
    (12, 'Neumann', 'Lea', '53721', 'Siegburg', 'Kaiserstraße 12', 2400, NULL),
    (13, 'Yilmaz', 'Deniz', '50667', 'Köln', 'Hohe Straße 3', 1900, '0151-4455667'),
    (14, 'Becker', 'Jonas', '53111', 'Bonn', 'Rheingasse 9', 3100, '0160-9988776');

INSERT INTO bus VALUES
    ('K-AB-6000', 389000, '2011-02-01', 'Setra', 60),
    ('SU-KL-1234', 198000, '2000-06-15', 'MAN', 30),
    ('K-SU-4711', 205000, '2002-09-30', 'Setra', 30);

INSERT INTO fahrt VALUES
    (734, '2011-04-19 08:00:00', 25, 'SU-KL-1234', 12, 4),
    (735, '2011-04-19 23:30:00', 28, 'K-AB-6000', 12, 4),
    (736, '2011-04-20 06:00:00', 40, 'K-KL-7771', 9, 4),
    (737, '2011-04-23 09:00:00', 30, 'K-SU-4711', 13, 8),
    (738, '2011-04-20 00:00:00', 45, 'K-AB-6000', 13, 2);

INSERT INTO wartung VALUES
    ('K-SU-4711', '2012-03-01', 'Meier', 'Bremsen defekt', 750),
    ('K-AB-6000', '2013-06-15', 'Heiler', 'Achse kaputt', 1200);
