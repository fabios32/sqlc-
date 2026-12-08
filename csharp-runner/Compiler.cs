using System.Collections.Immutable;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Text;
using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.CSharp;
using Microsoft.CodeAnalysis.CSharp.Syntax;
using Microsoft.CodeAnalysis.Emit;

namespace CSharpRunner;

public sealed record Diag(
    string Severity, // "error" | "warning" | "info"
    string Code,
    string Message,
    int StartLine,
    int StartColumn,
    int EndLine,
    int EndColumn);

public sealed class BuildResult
{
    public required CSharpCompilation Compilation { get; init; }
    public required SyntaxTree UserTree { get; init; }
    public required bool HasMain { get; init; }
    /// <summary>Fehler, Warnungen und Sicherheitsverstöße im Code der Lernenden.</summary>
    public required List<Diag> UserDiagnostics { get; init; }
    /// <summary>Fehler außerhalb des Codes der Lernenden (z. B. die Prüfung findet eine erwartete Klasse nicht).</summary>
    public required List<string> HarnessErrors { get; init; }
    public bool HasUserErrors => UserDiagnostics.Any(d => d.Severity == "error");
}

public static class Compiler
{
    public const string UserFile = "Programm.cs";
    public const string HarnessFile = "Pruefung.cs";

    static readonly CSharpParseOptions ParseOptions = new(LanguageVersion.Latest);

    /// <summary>Wie ImplicitUsings in neuen Visual-Studio-Projekten – aber ohne Datei-, Netz- und Thread-Namespaces.</summary>
    const string GlobalUsings = "global using System;\nglobal using System.Collections.Generic;\nglobal using System.Linq;\n";

    static readonly Lazy<ImmutableArray<MetadataReference>> References = new(LoadReferences);
    static readonly Lazy<string> SupportSource = new(() =>
    {
        using var s = typeof(Compiler).Assembly.GetManifestResourceStream("Pruefer.cs")
            ?? throw new InvalidOperationException("Ressource Pruefer.cs fehlt");
        using var r = new StreamReader(s);
        return r.ReadToEnd();
    });

    /// <summary>
    /// Verweise auf die Referenz-Assemblies von .NET (Microsoft.NETCore.App.Ref). Alle Namespaces sind bekannt,
    /// damit z. B. „using System.IO“ nicht als „unbekannt“, sondern als „nicht erlaubt“ gemeldet wird.
    /// Ob etwas verwendet werden darf, entscheidet <see cref="Security"/>.
    /// </summary>
    static ImmutableArray<MetadataReference> LoadReferences()
    {
        var runtimeDir = RuntimeEnvironment.GetRuntimeDirectory().TrimEnd('\\', '/');
        var version = new DirectoryInfo(runtimeDir).Name; // z. B. 10.0.12
        var dotnetRoot = Path.GetFullPath(Path.Combine(runtimeDir, "..", "..", ".."));
        var refRoot = Path.Combine(dotnetRoot, "packs", "Microsoft.NETCore.App.Ref");
        string? refDir = null;
        if (Directory.Exists(refRoot))
        {
            var major = version.Split('.')[0];
            refDir = Directory.GetDirectories(refRoot)
                .Where(d => Path.GetFileName(d).StartsWith(major + "."))
                .OrderByDescending(d => Version.TryParse(Path.GetFileName(d).Split('-')[0], out var v) ? v : new Version())
                .Select(d => Directory.GetDirectories(Path.Combine(d, "ref")).FirstOrDefault())
                .FirstOrDefault(d => d != null);
        }
        var dir = refDir ?? runtimeDir;
        var files = Directory.GetFiles(dir, "*.dll")
            .Where(f => refDir != null || IsManaged(f));
        return [.. files.Select(f => (MetadataReference)MetadataReference.CreateFromFile(f))];
    }

    static bool IsManaged(string path)
    {
        try
        {
            AssemblyName.GetAssemblyName(path);
            return true;
        }
        catch
        {
            return false;
        }
    }

    static SyntaxTree Parse(string code, string path) =>
        CSharpSyntaxTree.ParseText(code, ParseOptions, path: path, encoding: Encoding.UTF8);

    /// <summary>Hat der Code ein Hauptprogramm (Main oder Anweisungen auf oberster Ebene)?</summary>
    static bool HasEntryPoint(SyntaxTree tree)
    {
        var root = tree.GetCompilationUnitRoot();
        if (root.Members.OfType<GlobalStatementSyntax>().Any()) return true;
        return root.DescendantNodes().OfType<MethodDeclarationSyntax>()
            .Any(m => m.Identifier.Text == "Main" && m.Modifiers.Any(SyntaxKind.StaticKeyword));
    }

    static bool HasTopLevelClass(SyntaxTree tree, string name) =>
        tree.GetCompilationUnitRoot().Members.OfType<ClassDeclarationSyntax>().Any(c => c.Identifier.Text == name);

    /// <param name="harnessBody">C#-Anweisungen der verborgenen Prüfung (Variable <c>p</c> ist der Prüfer) oder null.</param>
    public static BuildResult Build(string userCode, string? harnessBody)
    {
        var user = Parse(userCode, UserFile);
        var hasMain = HasEntryPoint(user);
        var trees = new List<SyntaxTree> { user, Parse(GlobalUsings, "GlobalUsings.cs") };
        if (!hasMain) trees.Add(Parse("internal static class __Einstieg { private static void Main() { } }", "Einstieg.cs"));
        if (harnessBody != null)
        {
            // Klassen, die (wie in manchen Unterrichtsbeispielen) innerhalb von Program stehen, sind so ebenfalls erreichbar.
            var usingStatic = HasTopLevelClass(user, "Program") ? "using static Program;\n" : "";
            var harness = usingStatic + SupportSource.Value + "\n" +
                "public static class __Pruefung\n{\n" +
                "    public static string Ausfuehren()\n    {\n" +
                "        var p = new __Pruefer();\n" +
                "        try { Tests(p); }\n" +
                "        catch (Exception e) { p.Abbruch(e); }\n" +
                "        return p.AlsJson();\n    }\n\n" +
                "    private static void Tests(__Pruefer p)\n    {\n" + harnessBody + "\n    }\n}\n";
            trees.Add(Parse(harness, HarnessFile));
        }

        var options = new CSharpCompilationOptions(
                OutputKind.ConsoleApplication,
                optimizationLevel: OptimizationLevel.Debug,
                allowUnsafe: false,
                nullableContextOptions: NullableContextOptions.Disable,
                concurrentBuild: false)
            .WithWarningLevel(4)
            .WithSpecificDiagnosticOptions(new Dictionary<string, ReportDiagnostic>
            {
                // Hinweise zu überflüssigen usings sind für Lernende nur Ablenkung.
                ["CS8019"] = ReportDiagnostic.Suppress,
                ["CS0105"] = ReportDiagnostic.Suppress,
            });

        var compilation = CSharpCompilation.Create(
            "Uebung_" + Guid.NewGuid().ToString("N"),
            trees,
            References.Value,
            options);

        var userDiags = new List<Diag>();
        var harnessErrors = new List<string>();
        foreach (var d in compilation.GetDiagnostics())
        {
            if (d.Severity is DiagnosticSeverity.Hidden) continue;
            var tree = d.Location.SourceTree;
            if (tree == user)
            {
                if (d.Severity == DiagnosticSeverity.Info) continue;
                userDiags.Add(ToDiag(d));
            }
            else if (d.Severity == DiagnosticSeverity.Error)
            {
                if (tree?.FilePath == HarnessFile) harnessErrors.Add(d.GetMessage());
                else if (tree == null) userDiags.Add(new Diag("error", d.Id, d.GetMessage(), 1, 1, 1, 2));
                else harnessErrors.Add(d.GetMessage());
            }
        }

        // Sicherheitsprüfung und zusätzliche Lernhinweise nur, wenn der Code syntaktisch in Ordnung ist
        var model = compilation.GetSemanticModel(user);
        userDiags.AddRange(Security.Check(user, model));
        userDiags.AddRange(Analyzers.Check(user, model));

        return new BuildResult
        {
            Compilation = compilation,
            UserTree = user,
            HasMain = hasMain,
            UserDiagnostics = Dedupe(userDiags),
            HarnessErrors = harnessErrors.Distinct().ToList(),
        };
    }

    static List<Diag> Dedupe(List<Diag> diags) =>
        diags.GroupBy(d => (d.Code, d.StartLine, d.StartColumn, d.EndLine, d.EndColumn))
            .Select(g => g.First())
            .OrderBy(d => d.StartLine).ThenBy(d => d.StartColumn)
            .ToList();

    public static Diag ToDiag(Diagnostic d)
    {
        var span = d.Location.GetLineSpan();
        var (sl, sc, el, ec) = (span.StartLinePosition.Line + 1, span.StartLinePosition.Character + 1,
            span.EndLinePosition.Line + 1, span.EndLinePosition.Character + 1);
        if (sl == el && ec <= sc) ec = sc + 1; // leere Bereiche (z. B. fehlendes ;) sichtbar machen
        return new Diag(
            d.Severity == DiagnosticSeverity.Error ? "error" : d.Severity == DiagnosticSeverity.Warning ? "warning" : "info",
            d.Id,
            d.GetMessage(),
            sl, sc, el, ec);
    }

    public static Diag At(SyntaxNode node, string severity, string code, string message) => AtSpan(node.GetLocation(), severity, code, message);

    public static Diag AtSpan(Location loc, string severity, string code, string message)
    {
        var span = loc.GetLineSpan();
        return new Diag(severity, code, message,
            span.StartLinePosition.Line + 1, span.StartLinePosition.Character + 1,
            span.EndLinePosition.Line + 1, span.EndLinePosition.Character + 1);
    }

    /// <summary>Übersetzt in eine DLL (mit eingebetteten Debug-Infos für Zeilennummern in Laufzeitfehlern).</summary>
    public static (bool ok, string? path, List<string> errors) Emit(CSharpCompilation compilation, string dir)
    {
        Directory.CreateDirectory(dir);
        var path = Path.Combine(dir, compilation.AssemblyName + ".dll");
        using var fs = File.Create(path);
        var res = compilation.Emit(fs, options: new EmitOptions(debugInformationFormat: DebugInformationFormat.Embedded));
        if (res.Success) return (true, path, []);
        return (false, null, res.Diagnostics.Where(d => d.Severity == DiagnosticSeverity.Error).Select(d => d.GetMessage()).ToList());
    }
}
