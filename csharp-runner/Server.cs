using System.Diagnostics;
using System.Text;
using System.Text.Json;
using System.Text.Json.Nodes;

namespace CSharpRunner;

/// <summary>
/// Dauerhafter Dienst für den Next.js-Server. Protokoll: je Zeile ein JSON-Objekt.
///   Anfrage:  {"id":1,"op":"diagnose"|"run"|"check","code":"…","harness":"…"}
///   Antwort:  {"id":1, …Ergebnis…}
/// Übersetzen geschieht im Dienst (Roslyn bleibt warm), Ausführen immer in einem neuen Kindprozess
/// mit Zeitlimit, Speicherlimit und begrenzter Ausgabe.
/// </summary>
public static class Server
{
    public const int TimeoutMs = 5000;
    static readonly SemaphoreSlim Exec = new(Math.Max(2, Environment.ProcessorCount / 2));
    static readonly object WriteLock = new();
    static readonly string WorkDir = Path.Combine(Path.GetTempPath(), "sqltrainer-csharp");

    static readonly JsonSerializerOptions Json = new() { PropertyNamingPolicy = JsonNamingPolicy.CamelCase };

    public static async Task ServeAsync()
    {
        // Roslyn vorwärmen, damit die erste echte Anfrage schnell ist
        Prepare();

        var stdout = new StreamWriter(Console.OpenStandardOutput(), new UTF8Encoding(false)) { AutoFlush = true };
        using var stdin = new StreamReader(Console.OpenStandardInput(), Encoding.UTF8);
        Console.SetOut(TextWriter.Null); // nichts darf das Protokoll stören

        stdout.WriteLine("{\"ready\":true}");
        string? line;
        while ((line = await stdin.ReadLineAsync()) != null)
        {
            var request = line;
            _ = Task.Run(async () =>
            {
                JsonNode response;
                long id = 0;
                try
                {
                    var req = JsonNode.Parse(request)!.AsObject();
                    id = req["id"]!.GetValue<long>();
                    var op = req["op"]!.GetValue<string>();
                    var code = req["code"]?.GetValue<string>() ?? "";
                    var harness = req["harness"]?.GetValue<string>();
                    response = await HandleAsync(op, code, harness);
                }
                catch (Exception e)
                {
                    response = new JsonObject { ["status"] = "error", ["message"] = e.Message };
                }
                response["id"] = id;
                var text = response.ToJsonString();
                lock (WriteLock) stdout.WriteLine(text);
            });
        }
    }

    /// <summary>Gemeinsame Verarbeitung für stdin- und HTTP-Modus.</summary>
    public static async Task<JsonObject> HandleAsync(string op, string code, string? harness) => op switch
    {
        "diagnose" => Diagnose(code),
        "run" => await RunAsync(code, null),
        "check" => await RunAsync(code, harness ?? ""),
        _ => new JsonObject { ["status"] = "error", ["message"] = $"Unbekannte Operation {op}" },
    };

    /// <summary>Arbeitsordner anlegen, alte Dateien entfernen, Roslyn vorwärmen.</summary>
    public static void Prepare()
    {
        Directory.CreateDirectory(WorkDir);
        CleanupOldFiles();
        _ = Task.Run(() => Compiler.Build("class A { static void Main() { System.Console.WriteLine(1); } }", null));
    }

    static JsonNode ToNode(object o) => JsonSerializer.SerializeToNode(o, Json)!;

    static JsonObject Diagnose(string code)
    {
        var build = Compiler.Build(code, null);
        return new JsonObject { ["status"] = "ok", ["diagnostics"] = ToNode(build.UserDiagnostics), ["hasMain"] = build.HasMain };
    }

    public static async Task<JsonObject> RunAsync(string code, string? harness)
    {
        var build = Compiler.Build(code, harness);
        var diags = ToNode(build.UserDiagnostics);
        if (build.HasUserErrors)
        {
            var blocked = build.UserDiagnostics.Any(d => d.Severity == "error" && d.Code.StartsWith("UEBUNG"));
            return new JsonObject { ["status"] = blocked ? "blocked" : "compile_error", ["diagnostics"] = diags };
        }
        if (harness == null && !build.HasMain)
            return new JsonObject { ["status"] = "no_main", ["diagnostics"] = diags };
        if (build.HarnessErrors.Count > 0)
            return new JsonObject { ["status"] = "structure_error", ["messages"] = ToNode(build.HarnessErrors), ["diagnostics"] = diags };

        var (ok, dll, emitErrors) = Compiler.Emit(build.Compilation, WorkDir);
        if (!ok) return new JsonObject { ["status"] = "compile_error", ["diagnostics"] = diags, ["messages"] = ToNode(emitErrors) };

        await Exec.WaitAsync();
        try
        {
            var result = await RunChildAsync(dll!, harness == null ? "run" : "check");
            result["diagnostics"] = diags;
            return result;
        }
        finally
        {
            Exec.Release();
            TryDelete(dll!);
        }
    }

    static async Task<JsonObject> RunChildAsync(string dll, string mode)
    {
        var self = typeof(Server).Assembly.Location;
        var host = Environment.ProcessPath!;
        var psi = new ProcessStartInfo
        {
            FileName = host,
            RedirectStandardOutput = true,
            RedirectStandardError = true,
            RedirectStandardInput = true,
            UseShellExecute = false,
            CreateNoWindow = true,
            WorkingDirectory = WorkDir,
            StandardOutputEncoding = Encoding.UTF8,
            StandardErrorEncoding = Encoding.UTF8,
        };
        // Über "dotnet CSharpRunner.dll" gestartet → Host ist dotnet; sonst die eigene .exe
        if (!Path.GetFileNameWithoutExtension(host).Equals("CSharpRunner", StringComparison.OrdinalIgnoreCase))
            psi.ArgumentList.Add(self);
        psi.ArgumentList.Add("exec");
        psi.ArgumentList.Add(dll);
        psi.ArgumentList.Add(mode);
        psi.Environment["DOTNET_GCHeapHardLimit"] = "0x10000000"; // 256 MB
        psi.Environment["DOTNET_TieredCompilation"] = "1";
        psi.Environment["DOTNET_CLI_TELEMETRY_OPTOUT"] = "1";
        // Zugangsdaten des Dienstes gehören nicht in die Umgebung des Schülerprogramms
        psi.Environment.Remove("RUNNER_TOKEN");

        var sw = Stopwatch.StartNew();
        using var proc = Process.Start(psi)!;
        proc.StandardInput.Close();
        var stdoutTask = ReadCappedAsync(proc.StandardOutput, 200_000);
        var stderrTask = ReadCappedAsync(proc.StandardError, 20_000);
        using var cts = new CancellationTokenSource(TimeoutMs);
        var timedOut = false;
        try
        {
            await proc.WaitForExitAsync(cts.Token);
        }
        catch (OperationCanceledException)
        {
            timedOut = true;
            try { proc.Kill(entireProcessTree: true); } catch { /* schon beendet */ }
            await proc.WaitForExitAsync();
        }
        var stdout = await stdoutTask;
        var stderr = await stderrTask;
        var elapsed = Math.Round(sw.Elapsed.TotalMilliseconds, 1);

        if (timedOut)
            return new JsonObject
            {
                ["status"] = "timeout",
                ["output"] = "",
                ["durationMs"] = elapsed,
                ["message"] = $"Das Programm lief länger als {TimeoutMs / 1000} Sekunden und wurde abgebrochen. Enthält es eine Endlosschleife?",
            };

        var idx = stdout.LastIndexOf(Executor.ResultMarker, StringComparison.Ordinal);
        if (idx < 0)
        {
            var overflow = stderr.Contains("Stack overflow", StringComparison.OrdinalIgnoreCase) || proc.ExitCode == unchecked((int)0xC00000FD);
            var oom = stderr.Contains("OutOfMemory", StringComparison.OrdinalIgnoreCase);
            return new JsonObject
            {
                ["status"] = "crash",
                ["output"] = "",
                ["durationMs"] = elapsed,
                ["message"] = overflow
                    ? "Stapelüberlauf (StackOverflowException): Eine Methode oder Eigenschaft ruft sich vermutlich endlos selbst auf."
                    : oom
                        ? "Das Programm hat zu viel Speicher belegt und wurde beendet."
                        : $"Das Programm wurde unerwartet beendet (Code {proc.ExitCode}).",
            };
        }
        var json = stdout[(idx + Executor.ResultMarker.Length)..].Trim();
        var result = JsonNode.Parse(json)!.AsObject();
        return result;
    }

    static async Task<string> ReadCappedAsync(StreamReader reader, int max)
    {
        var sb = new StringBuilder();
        var buf = new char[4096];
        int n;
        while ((n = await reader.ReadAsync(buf, 0, buf.Length)) > 0)
        {
            if (sb.Length < max) sb.Append(buf, 0, Math.Min(n, max - sb.Length));
        }
        return sb.ToString();
    }

    static void TryDelete(string path)
    {
        try { File.Delete(path); } catch { /* evtl. noch gesperrt – wird beim nächsten Start aufgeräumt */ }
    }

    static void CleanupOldFiles()
    {
        foreach (var f in Directory.EnumerateFiles(WorkDir, "*.dll"))
        {
            try
            {
                if (File.GetLastWriteTimeUtc(f) < DateTime.UtcNow.AddMinutes(-10)) File.Delete(f);
            }
            catch { /* ignorieren */ }
        }
    }
}
