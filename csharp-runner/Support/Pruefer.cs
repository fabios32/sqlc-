// Wird zusammen mit der verborgenen Prüfung einer Aufgabe übersetzt (nicht Teil des Runners selbst).
// Die Lernenden sehen diesen Code nie.
using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Reflection;
using System.Text;

public sealed class __Pruefer
{
    private readonly List<(string Titel, bool Ok, string Meldung)> ergebnisse = new();
    private const BindingFlags Alle = BindingFlags.Instance | BindingFlags.Static | BindingFlags.Public | BindingFlags.NonPublic | BindingFlags.DeclaredOnly;

    // ---------------------------------------------------------------- Verhalten

    public void Pruefe(string titel, Func<bool> bedingung, string fehlermeldung)
    {
        try
        {
            Ergebnis(titel, bedingung(), fehlermeldung);
        }
        catch (Exception e)
        {
            Ergebnis(titel, false, Unerwartet(e));
        }
    }

    public void Gleich<T>(string titel, T erwartet, Func<T> ist)
    {
        try
        {
            var wert = ist();
            Ergebnis(titel, Gleichwertig(erwartet, wert), $"Erwartet: {Zeige(erwartet)} – erhalten: {Zeige(wert)}.");
        }
        catch (Exception e)
        {
            Ergebnis(titel, false, Unerwartet(e));
        }
    }

    /// <summary>Erwartet eine Ausnahme vom Typ TEx (oder einem davon abgeleiteten Typ).</summary>
    public void Wirft<TEx>(string titel, Action aktion) where TEx : Exception
    {
        try
        {
            aktion();
            Ergebnis(titel, false, $"Erwartet wurde eine Ausnahme ({typeof(TEx).Name}), es wurde aber keine ausgelöst.");
        }
        catch (TEx)
        {
            Ergebnis(titel, true, "");
        }
        catch (Exception e)
        {
            Ergebnis(titel, false, $"Erwartet wurde {typeof(TEx).Name}, ausgelöst wurde {e.GetType().Name}.");
        }
    }

    public void WirftNicht(string titel, Action aktion)
    {
        try
        {
            aktion();
            Ergebnis(titel, true, "");
        }
        catch (Exception e)
        {
            Ergebnis(titel, false, Unerwartet(e));
        }
    }

    /// <summary>Fängt die Konsolenausgabe während der Aktion ab.</summary>
    public string Ausgabe(Action aktion)
    {
        var alt = Console.Out;
        var sw = new StringWriter(CultureInfo.GetCultureInfo("de-DE"));
        Console.SetOut(sw);
        try
        {
            aktion();
        }
        finally
        {
            Console.SetOut(alt);
        }
        return sw.ToString();
    }

    /// <summary>Führt das Hauptprogramm (Main) aus und liefert die Ausgabe.</summary>
    public string Hauptprogramm()
    {
        var ep = typeof(__Pruefer).Assembly.EntryPoint;
        if (ep == null || ep.DeclaringType?.Name == "__Einstieg")
            throw new __PruefFehler("Es gibt kein Hauptprogramm (static void Main).");
        return Ausgabe(() =>
        {
            try
            {
                ep.Invoke(null, ep.GetParameters().Length == 0 ? null : new object[] { Array.Empty<string>() });
            }
            catch (TargetInvocationException tie) when (tie.InnerException != null)
            {
                System.Runtime.ExceptionServices.ExceptionDispatchInfo.Capture(tie.InnerException).Throw();
            }
        });
    }

    /// <summary>Zerlegt eine Ausgabe in nicht leere, an den Rändern bereinigte Zeilen.</summary>
    public static string[] Zeilen(string ausgabe) =>
        ausgabe.Replace("\r", "").Split('\n').Select(z => z.Trim()).Where(z => z.Length > 0).ToArray();

    // ---------------------------------------------------------------- Struktur (Reflection)

    public static Type Klasse(string name)
    {
        var t = typeof(__Pruefer).Assembly.GetTypes().FirstOrDefault(x => x.Name == name && !x.Name.StartsWith("__"));
        return t ?? throw new __PruefFehler($"Die Klasse {name} wurde nicht gefunden.");
    }

    public void KlasseVorhanden(string name)
    {
        var t = typeof(__Pruefer).Assembly.GetTypes().FirstOrDefault(x => x.Name == name);
        Ergebnis($"Klasse {name} vorhanden", t != null && t.IsClass,
            t == null ? $"Es gibt keine Klasse {name}. Achten Sie auf die genaue Schreibweise." : $"{name} ist keine Klasse.");
    }

    /// <summary>Alle Attribute (Felder) der Klasse sind private.</summary>
    public void AttributePrivat(string klasse)
    {
        Pruefe($"Alle Attribute von {klasse} sind private", () =>
        {
            var offen = Felder(klasse).Where(f => !f.IsPrivate).Select(f => f.Name).ToArray();
            if (offen.Length > 0) throw new __PruefFehler($"Nicht private Attribute: {string.Join(", ", offen)}. Kapseln Sie sie mit private und greifen Sie über Eigenschaften zu.");
            return true;
        }, "");
    }

    public void Attribut(string klasse, string name, Type typ, bool oeffentlich)
    {
        Pruefe($"Attribut {name} ({Typname(typ)}, {(oeffentlich ? "public" : "private")})", () =>
        {
            var f = Felder(klasse).FirstOrDefault(x => x.Name == name);
            if (f == null)
            {
                var aehnlich = Felder(klasse).FirstOrDefault(x => string.Equals(x.Name, name, StringComparison.OrdinalIgnoreCase));
                if (aehnlich == null && Klasse(klasse).GetProperty(name, BindingFlags.Instance | BindingFlags.Public | BindingFlags.NonPublic) != null)
                    throw new __PruefFehler($"{name} ist eine Eigenschaft (get/set). Gefragt ist hier ein Attribut: {(oeffentlich ? "public" : "private")} {Typname(typ)} {name};");
                throw new __PruefFehler(aehnlich != null
                    ? $"Das Attribut heißt {aehnlich.Name}, erwartet wird {name} (Groß-/Kleinschreibung beachten)."
                    : $"Die Klasse {klasse} hat kein Attribut {name}.");
            }
            if (f.FieldType != typ) throw new __PruefFehler($"{name} hat den Datentyp {Typname(f.FieldType)}, erwartet wird {Typname(typ)}.");
            if (oeffentlich && !f.IsPublic) throw new __PruefFehler($"{name} muss public sein.");
            if (!oeffentlich && !f.IsPrivate) throw new __PruefFehler($"{name} muss private sein.");
            return true;
        }, "");
    }

    /// <summary>Die Klasse speichert keinen Wert unter diesem Namen (z. B. berechnete Fläche).</summary>
    public void KeinAttribut(string klasse, string name, string begruendung)
    {
        Pruefe($"Kein eigenes Attribut für {name}", () =>
        {
            var f = Felder(klasse).FirstOrDefault(x => string.Equals(x.Name, name, StringComparison.OrdinalIgnoreCase));
            if (f != null) throw new __PruefFehler($"Die Klasse speichert {f.Name} in einem eigenen Attribut. {begruendung}");
            return true;
        }, "");
    }

    /// <param name="schreibbar">true: öffentlicher set-Block nötig; false: darf keinen öffentlichen set-Block haben; null: egal.</param>
    public void Eigenschaft(string klasse, string name, Type typ, bool? schreibbar)
    {
        var art = schreibbar == true ? "lesen und schreiben" : schreibbar == false ? "nur lesen" : "lesen";
        Pruefe($"Eigenschaft {name} ({Typname(typ)}, {art})", () =>
        {
            var t = Klasse(klasse);
            var p = t.GetProperty(name, BindingFlags.Instance | BindingFlags.Public);
            if (p == null)
            {
                var feld = t.GetField(name, BindingFlags.Instance | BindingFlags.Public);
                throw new __PruefFehler(feld != null
                    ? $"{name} ist ein öffentliches Attribut, erwartet wird eine Eigenschaft mit get/set und einem privaten Attribut."
                    : $"Die Klasse {klasse} hat keine öffentliche Eigenschaft {name}.");
            }
            if (p.PropertyType != typ) throw new __PruefFehler($"{name} hat den Datentyp {Typname(p.PropertyType)}, erwartet wird {Typname(typ)}.");
            if (p.GetGetMethod() == null) throw new __PruefFehler($"{name} braucht einen öffentlichen get-Block.");
            var set = p.GetSetMethod();
            if (schreibbar == true && set == null) throw new __PruefFehler($"{name} braucht einen öffentlichen set-Block.");
            if (schreibbar == false && set != null) throw new __PruefFehler($"{name} soll schreibgeschützt sein – entfernen Sie den set-Block.");
            return true;
        }, "");
    }

    public void Konstruktor(string klasse, params Type[] parameter)
    {
        var sig = string.Join(", ", parameter.Select(Typname));
        Pruefe($"Konstruktor {klasse}({sig})", () =>
        {
            var c = Klasse(klasse).GetConstructor(BindingFlags.Instance | BindingFlags.Public, null, parameter, null);
            if (c == null) throw new __PruefFehler($"Es gibt keinen öffentlichen Konstruktor {klasse}({sig}).");
            return true;
        }, "");
    }

    public void KeinStandardkonstruktor(string klasse)
    {
        Pruefe($"Kein Konstruktor ohne Parameter", () =>
        {
            var c = Klasse(klasse).GetConstructor(BindingFlags.Instance | BindingFlags.Public, null, Type.EmptyTypes, null);
            if (c != null) throw new __PruefFehler($"{klasse} lässt sich ohne Werte erzeugen (new {klasse}()). Das soll nicht möglich sein.");
            return true;
        }, "");
    }

    public void Methode(string klasse, string name, Type rueckgabe, params Type[] parameter)
    {
        var sig = $"{Typname(rueckgabe)} {name}({string.Join(", ", parameter.Select(Typname))})";
        Pruefe($"Methode {sig}", () =>
        {
            var m = Klasse(klasse).GetMethod(name, BindingFlags.Instance | BindingFlags.Public, null, parameter, null);
            if (m == null)
            {
                var gleicherName = Klasse(klasse).GetMethods(BindingFlags.Instance | BindingFlags.Public).FirstOrDefault(x => x.Name == name);
                throw new __PruefFehler(gleicherName != null
                    ? $"Die Methode {name} hat nicht die erwarteten Parameter ({string.Join(", ", parameter.Select(Typname))})."
                    : $"Die Klasse {klasse} hat keine öffentliche Methode {name}.");
            }
            if (m.ReturnType != rueckgabe) throw new __PruefFehler($"{name} liefert {Typname(m.ReturnType)}, erwartet wird {Typname(rueckgabe)}.");
            return true;
        }, "");
    }

    /// <summary>Liest ein (privates) Attribut eines Objekts – nur für Prüfungen des inneren Zustands.</summary>
    public static T Feld<T>(object obj, string name)
    {
        var f = obj.GetType().GetField(name, BindingFlags.Instance | BindingFlags.Public | BindingFlags.NonPublic)
            ?? throw new __PruefFehler($"Das Attribut {name} wurde nicht gefunden.");
        return (T)f.GetValue(obj)!;
    }

    // ---------------------------------------------------------------- intern

    private static IEnumerable<FieldInfo> Felder(string klasse) =>
        Klasse(klasse).GetFields(Alle).Where(f => !f.IsStatic && !f.Name.Contains('<')); // ohne automatisch erzeugte Felder

    private void Ergebnis(string titel, bool ok, string meldung) => ergebnisse.Add((titel, ok, ok ? "" : meldung));

    private static string Unerwartet(Exception e)
    {
        if (e is TargetInvocationException { InnerException: not null } tie) e = tie.InnerException;
        if (e is __PruefFehler) return e.Message;
        var zeile = Zeile(e);
        return $"Unerwartete Ausnahme {e.GetType().Name}: {e.Message}{zeile}";
    }

    public static string Zeile(Exception e)
    {
        var frame = new System.Diagnostics.StackTrace(e, true).GetFrames()
            .FirstOrDefault(f => f.GetFileName() == "Programm.cs");
        return frame != null ? $" (Zeile {frame.GetFileLineNumber()})" : "";
    }

    private static bool Gleichwertig<T>(T a, T b)
    {
        if (a is double da && b is double db) return Math.Abs(da - db) < 1e-6;
        if (a is decimal ma && b is decimal mb) return ma == mb;
        return EqualityComparer<T>.Default.Equals(a, b);
    }

    private static string Zeige(object? o) => o switch
    {
        null => "null",
        string s => $"\"{s}\"",
        bool b => b ? "true" : "false",
        double d => d.ToString("0.######", CultureInfo.GetCultureInfo("de-DE")),
        _ => Convert.ToString(o, CultureInfo.GetCultureInfo("de-DE")) ?? "",
    };

    private static string Typname(Type t) => t == typeof(int) ? "int" : t == typeof(double) ? "double" : t == typeof(string) ? "string"
        : t == typeof(bool) ? "bool" : t == typeof(void) ? "void" : t == typeof(decimal) ? "decimal" : t.Name;

    public void Abbruch(Exception e) => Ergebnis("Prüfung", false, Unerwartet(e));

    public string AlsJson()
    {
        var sb = new StringBuilder("[");
        for (var i = 0; i < ergebnisse.Count; i++)
        {
            var (t, ok, m) = ergebnisse[i];
            if (i > 0) sb.Append(',');
            sb.Append("{\"title\":").Append(Json(t)).Append(",\"ok\":").Append(ok ? "true" : "false")
              .Append(",\"message\":").Append(Json(m)).Append('}');
        }
        return sb.Append(']').ToString();
    }

    private static string Json(string s)
    {
        var sb = new StringBuilder("\"");
        foreach (var c in s)
        {
            switch (c)
            {
                case '"': sb.Append("\\\""); break;
                case '\\': sb.Append("\\\\"); break;
                case '\n': sb.Append("\\n"); break;
                case '\r': break;
                case '\t': sb.Append("\\t"); break;
                default:
                    if (c < 0x20) sb.Append("\\u").Append(((int)c).ToString("x4"));
                    else sb.Append(c);
                    break;
            }
        }
        return sb.Append('"').ToString();
    }
}

public sealed class __PruefFehler : Exception
{
    public __PruefFehler(string meldung) : base(meldung) { }
}
