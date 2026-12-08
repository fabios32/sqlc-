using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.CSharp;
using Microsoft.CodeAnalysis.CSharp.Syntax;

namespace CSharpRunner;

/// <summary>
/// Erlaubt im Code der Lernenden nur, was für die Übungen nötig ist (Konsole, Mathematik, Zeichenketten,
/// Listen, LINQ, Ausnahmen). Zugriffe auf Dateien, Netzwerk, Prozesse, Reflection, Threads usw. werden
/// als Fehler markiert und nicht ausgeführt.
/// </summary>
public static class Security
{
    static readonly HashSet<string> AllowedNamespaces =
    [
        "", // eigene Klassen der Lernenden
        "System",
        "System.Collections",
        "System.Collections.Generic",
        "System.Linq",
        "System.Text",
        "System.Globalization",
    ];

    /// <summary>Typen im Namespace System, die trotzdem nicht erlaubt sind.</summary>
    static readonly HashSet<string> BlockedSystemTypes =
    [
        "Environment", "AppDomain", "AppContext", "Activator", "Type", "GC", "Buffer",
        "RuntimeTypeHandle", "RuntimeMethodHandle", "RuntimeFieldHandle", "TypedReference", "ArgIterator",
        "MarshalByRefObject", "WeakReference", "IntPtr", "UIntPtr",
    ];

    static readonly HashSet<string> BlockedConsoleMembers =
    [
        "SetOut", "SetError", "SetIn", "OpenStandardInput", "OpenStandardOutput", "OpenStandardError",
        "Beep", "Clear", "SetWindowSize", "SetBufferSize", "SetCursorPosition", "MoveBufferArea",
        "Title", "TreatControlCAsBreak", "CancelKeyPress",
    ];

    const string Code = "UEBUNG01";

    public static IEnumerable<Diag> Check(SyntaxTree tree, SemanticModel model)
    {
        var treeRoot = tree.GetRoot();
        var reported = new HashSet<int>();

        foreach (var token in treeRoot.DescendantTokens())
        {
            // Namen der internen Prüfung dürfen nicht verwendet werden
            if (token.IsKind(SyntaxKind.IdentifierToken) && token.ValueText.StartsWith("__"))
                yield return Compiler.AtSpan(token.GetLocation(), "error", Code,
                    "Bezeichner, die mit __ beginnen, sind in den Übungen reserviert.");
        }

        foreach (var node in treeRoot.DescendantNodes())
        {
            if (node.Ancestors().Any(a => a is UsingDirectiveSyntax)) continue;

            switch (node)
            {
                case UnsafeStatementSyntax or FixedStatementSyntax or StackAllocArrayCreationExpressionSyntax
                    or PointerTypeSyntax or FunctionPointerTypeSyntax:
                    yield return Compiler.At(node, "error", Code, "Unsicherer Code (unsafe, Zeiger) ist in den Übungen nicht erlaubt.");
                    continue;
                case MethodDeclarationSyntax m when m.Modifiers.Any(SyntaxKind.ExternKeyword):
                    yield return Compiler.AtSpan(m.Identifier.GetLocation(), "error", Code, "extern-Methoden sind in den Übungen nicht erlaubt.");
                    continue;
                case IdentifierNameSyntax id when id.Identifier.ValueText == "dynamic" && model.GetTypeInfo(id).Type?.TypeKind == TypeKind.Dynamic:
                    yield return Compiler.At(node, "error", Code, "dynamic ist in den Übungen nicht erlaubt.");
                    continue;
            }

            if (node is not (SimpleNameSyntax or QualifiedNameSyntax or ObjectCreationExpressionSyntax
                or ImplicitObjectCreationExpressionSyntax or InvocationExpressionSyntax or ElementAccessExpressionSyntax
                or TypeOfExpressionSyntax))
                continue;
            if (node is TypeOfExpressionSyntax)
            {
                yield return Compiler.At(node, "error", Code, "typeof (Reflection) ist in den Übungen nicht erlaubt.");
                continue;
            }

            var symbol = model.GetSymbolInfo(node).Symbol ?? model.GetSymbolInfo(node).CandidateSymbols.FirstOrDefault();
            if (symbol == null) continue;
            var problem = Explain(symbol);
            if (problem == null) continue;

            // Je Ausdruck nur einmal melden (System.IO.File.Delete(…) → eine Meldung über den ganzen Namen)
            var root = node.AncestorsAndSelf().TakeWhile(a => a is ExpressionSyntax or QualifiedNameSyntax).LastOrDefault() ?? node;
            if (!reported.Add(root.SpanStart)) continue;
            var target = node is InvocationExpressionSyntax inv ? inv.Expression : node;
            yield return Compiler.At(target, "error", Code, problem);
        }
    }

    static string? Explain(ISymbol symbol)
    {
        if (symbol is INamespaceSymbol ns)
        {
            var name = ns.ToDisplayString();
            if (ns.IsGlobalNamespace || AllowedNamespaces.Contains(name) || AllowedNamespaces.Any(a => a.StartsWith(name + ".")))
                return null;
            return $"Der Namespace {name} ist in den Übungen nicht erlaubt.";
        }

        var type = symbol as ITypeSymbol ?? symbol.ContainingType;
        while (type is IArrayTypeSymbol arr) type = arr.ElementType;
        if (type is IPointerTypeSymbol or IFunctionPointerTypeSymbol)
            return "Zeiger sind in den Übungen nicht erlaubt.";
        if (type is INamedTypeSymbol named)
        {
            // Bei geschachtelten Typen zählt der äußerste
            var outer = named;
            while (outer.ContainingType != null) outer = outer.ContainingType;
            var nsName = outer.ContainingNamespace?.IsGlobalNamespace != false ? "" : outer.ContainingNamespace.ToDisplayString();
            if (!AllowedNamespaces.Contains(nsName))
                return $"{outer.Name} ({nsName}) ist in den Übungen nicht erlaubt. Erlaubt sind Konsole, Mathematik, Zeichenketten, Listen und Ausnahmen.";
            if (nsName == "System" && BlockedSystemTypes.Contains(outer.Name))
                return $"{outer.Name} ist in den Übungen nicht erlaubt.";
            if (nsName == "System" && outer.Name == "Console" && BlockedConsoleMembers.Contains(symbol.Name))
                return $"Console.{symbol.Name} ist in den Übungen nicht erlaubt.";
            if (symbol.Name is "GetType" && symbol.ContainingType?.SpecialType == SpecialType.System_Object)
                return "GetType() (Reflection) ist in den Übungen nicht erlaubt.";
        }
        return null;
    }
}
