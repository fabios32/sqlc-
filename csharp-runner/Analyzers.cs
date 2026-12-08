using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.CSharp;
using Microsoft.CodeAnalysis.CSharp.Syntax;

namespace CSharpRunner;

/// <summary>
/// Zusätzliche Hinweise auf Code, der zwar übersetzt wird, aber keinen Sinn ergibt –
/// typische Fehler beim Lernen von Eigenschaften, Konstruktoren und Methoden.
/// </summary>
public static class Analyzers
{
    public static IEnumerable<Diag> Check(SyntaxTree tree, SemanticModel model)
    {
        var root = tree.GetRoot();

        foreach (var prop in root.DescendantNodes().OfType<PropertyDeclarationSyntax>())
        {
            if (model.GetDeclaredSymbol(prop) is not IPropertySymbol symbol) continue;

            // 1. Eigenschaft verwendet sich selbst → Endlosrekursion (StackOverflow)
            var bodies = new List<SyntaxNode>();
            if (prop.ExpressionBody != null) bodies.Add(prop.ExpressionBody);
            if (prop.AccessorList != null) bodies.AddRange(prop.AccessorList.Accessors);
            foreach (var body in bodies)
            {
                foreach (var name in body.DescendantNodes().OfType<IdentifierNameSyntax>())
                {
                    if (name.Identifier.ValueText != symbol.Name) continue;
                    if (!SymbolEqualityComparer.Default.Equals(model.GetSymbolInfo(name).Symbol, symbol)) continue;
                    // nameof(Stunde) ist nur der Name als Text, kein Aufruf
                    if (name.Ancestors().OfType<InvocationExpressionSyntax>().Any(inv => inv.Expression is IdentifierNameSyntax { Identifier.ValueText: "nameof" }))
                        continue;
                    // Zugriff auf ein anderes Objekt (anderes.Breite) ist in Ordnung
                    if (name.Parent is MemberAccessExpressionSyntax ma && ma.Name == name && ma.Expression is not ThisExpressionSyntax)
                        continue;
                    var field = "dem privaten Attribut" + (char.IsUpper(symbol.Name[0]) ? $" ({char.ToLower(symbol.Name[0])}{symbol.Name[1..]})" : "");
                    yield return Compiler.At(name, "error", "UEBUNG10",
                        $"Die Eigenschaft {symbol.Name} ruft sich hier selbst auf. Das führt zu einer Endlosrekursion " +
                        $"(StackOverflowException). Arbeiten Sie innerhalb von get/set mit {field}.");
                }
            }

            // 2. set-Block, der value nie verwendet → zugewiesene Werte gehen verloren
            var setter = prop.AccessorList?.Accessors.FirstOrDefault(a => a.IsKind(SyntaxKind.SetAccessorDeclaration));
            if (setter != null && (setter.Body != null || setter.ExpressionBody != null))
            {
                var usesValue = setter.DescendantNodes().OfType<IdentifierNameSyntax>().Any(i => i.Identifier.ValueText == "value");
                if (!usesValue)
                    yield return Compiler.AtSpan(setter.Keyword.GetLocation(), "warning", "UEBUNG11",
                        $"Der set-Block von {symbol.Name} verwendet value nicht – der zugewiesene Wert geht verloren.");
            }
        }

        // 3. Konstruktor-/Methodenparameter wird sich selbst zugewiesen statt dem Attribut (name = name;)
        //    (CS1717 meldet das als Warnung; hier ein konkreter Lösungshinweis mit this.)
        foreach (var assign in root.DescendantNodes().OfType<AssignmentExpressionSyntax>())
        {
            if (!assign.IsKind(SyntaxKind.SimpleAssignmentExpression)) continue;
            if (assign.Left is not IdentifierNameSyntax l || assign.Right is not IdentifierNameSyntax r) continue;
            if (l.Identifier.ValueText != r.Identifier.ValueText) continue;
            if (model.GetSymbolInfo(l).Symbol is not IParameterSymbol p) continue;
            var containing = p.ContainingSymbol.ContainingType;
            var hasField = containing?.GetMembers(p.Name).OfType<IFieldSymbol>().Any() == true;
            if (hasField)
                yield return Compiler.At(assign, "warning", "UEBUNG12",
                    $"{p.Name} = {p.Name}; weist den Parameter sich selbst zu – das Attribut {p.Name} bleibt unverändert. " +
                    $"Schreiben Sie this.{p.Name} = {p.Name};");
        }
    }
}
