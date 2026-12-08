using System.Diagnostics;
using System.Reflection;
using System.Text;
using System.Text.Json;

namespace CSharpRunner;

/// <summary>
/// Läuft im Kindprozess: lädt die übersetzte Assembly und führt Main (run) oder die verborgene Prüfung (check) aus.
/// Die Ausgabe der Lernenden wird begrenzt mitgeschnitten; das Ergebnis geht als eine JSON-Zeile mit
/// Markierung an den Elternprozess.
/// </summary>
public static class Executor
{
    public const string ResultMarker = "@@UEBUNG-ERGEBNIS@@";
    public const int MaxOutputChars = 20_000;

    public static int Exec(string dll, string mode)
    {
        var realOut = new StreamWriter(Console.OpenStandardOutput(), new UTF8Encoding(false)) { AutoFlush = true };
        var captured = new CappedWriter(MaxOutputChars);
        Console.SetOut(captured);
        Console.SetError(captured);
        Console.SetIn(TextReader.Null);

        var sw = Stopwatch.StartNew();
        var result = new Dictionary<string, object?>();
        try
        {
            var asm = Assembly.LoadFrom(dll);
            if (mode == "run")
            {
                var ep = asm.EntryPoint ?? throw new InvalidOperationException("Kein Einstiegspunkt");
                var ret = ep.Invoke(null, ep.GetParameters().Length == 0 ? null : [Array.Empty<string>()]);
                if (ret is Task t) t.GetAwaiter().GetResult();
                result["status"] = "ok";
            }
            else
            {
                var json = (string)asm.GetType("__Pruefung")!.GetMethod("Ausfuehren")!.Invoke(null, null)!;
                result["status"] = "ok";
                result["results"] = JsonDocument.Parse(json).RootElement.Clone();
            }
        }
        catch (TargetInvocationException tie) when (tie.InnerException != null)
        {
            result["status"] = "runtime_error";
            result["error"] = Describe(tie.InnerException);
        }
        catch (Exception e)
        {
            result["status"] = "runtime_error";
            result["error"] = Describe(e);
        }
        result["output"] = captured.ToString();
        result["truncated"] = captured.Truncated;
        result["durationMs"] = Math.Round(sw.Elapsed.TotalMilliseconds, 1);
        realOut.WriteLine(ResultMarker + JsonSerializer.Serialize(result));
        return 0;
    }

    static Dictionary<string, object?> Describe(Exception e)
    {
        var frame = new StackTrace(e, true).GetFrames().FirstOrDefault(f => f.GetFileName() == Compiler.UserFile);
        return new()
        {
            ["type"] = e.GetType().Name,
            ["message"] = e.Message,
            ["line"] = frame?.GetFileLineNumber() is > 0 and var l ? l : null,
            ["column"] = frame?.GetFileColumnNumber() is > 0 and var c ? c : null,
        };
    }
}

/// <summary>Schreibt höchstens <c>max</c> Zeichen mit; der Rest wird verworfen.</summary>
public sealed class CappedWriter(int max) : TextWriter
{
    readonly StringBuilder sb = new();
    public bool Truncated { get; private set; }
    public override Encoding Encoding => Encoding.UTF8;
    public override IFormatProvider FormatProvider => System.Globalization.CultureInfo.CurrentCulture;

    public override void Write(char value)
    {
        if (sb.Length < max) sb.Append(value);
        else Truncated = true;
    }

    public override void Write(string? value)
    {
        if (value == null) return;
        var room = max - sb.Length;
        if (room <= 0)
        {
            if (value.Length > 0) Truncated = true;
            return;
        }
        if (value.Length > room)
        {
            sb.Append(value, 0, room);
            Truncated = true;
        }
        else sb.Append(value);
    }

    public override string ToString() => sb.ToString();
}
