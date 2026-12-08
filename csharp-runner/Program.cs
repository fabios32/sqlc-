using System.Globalization;
using CSharpRunner;

// Deutsche Compilermeldungen und deutsches Zahlenformat (wie in Visual Studio auf einem deutschen System)
var de = new CultureInfo("de-DE");
CultureInfo.DefaultThreadCurrentCulture = de;
CultureInfo.DefaultThreadCurrentUICulture = de;
CultureInfo.CurrentCulture = de;
CultureInfo.CurrentUICulture = de;

switch (args.FirstOrDefault())
{
    case "serve":
        // Dauerhafter Dienst: JSON-Zeilen über stdin/stdout (siehe Server.cs)
        await Server.ServeAsync();
        return 0;
    case "http":
        // HTTP-Dienst (Docker/Render): Port aus Argument oder PORT-Umgebungsvariable
        var port = int.TryParse(args.ElementAtOrDefault(1) ?? Environment.GetEnvironmentVariable("PORT"), out var p) ? p : 8080;
        return await HttpServer.ServeAsync(port);
    case "exec" when args.Length >= 3:
        // Kindprozess: führt eine bereits übersetzte Assembly aus (siehe Executor.cs)
        return Executor.Exec(args[1], args[2]);
    case "selftest":
        return await SelfTest.RunAsync();
    default:
        Console.Error.WriteLine("Aufruf: CSharpRunner serve | http [port] | exec <dll> <run|check> | selftest");
        return 2;
}
