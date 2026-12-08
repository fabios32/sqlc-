using System.Net;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json.Nodes;

namespace CSharpRunner;

/// <summary>
/// HTTP-Modus für den Betrieb als eigener Dienst (z. B. Docker-Container auf Render),
/// wenn die Web-App auf einer Plattform ohne .NET läuft (Vercel).
///   GET  /health                       → {"ok":true}
///   POST /diagnose | /run | /check     → Body {"code":"…","harness":"…"}, Antwort wie im stdin-Modus
/// Jede POST-Anfrage braucht den Kopf „Authorization: Bearer &lt;RUNNER_TOKEN&gt;“.
/// </summary>
public static class HttpServer
{
    const int MaxBodyBytes = 200_000;

    public static async Task<int> ServeAsync(int port)
    {
        var token = Environment.GetEnvironmentVariable("RUNNER_TOKEN");
        if (string.IsNullOrWhiteSpace(token) || token.Length < 24)
        {
            Console.Error.WriteLine("RUNNER_TOKEN fehlt oder ist zu kurz (mindestens 24 Zeichen).");
            return 2;
        }
        var expected = Encoding.UTF8.GetBytes("Bearer " + token);

        Server.Prepare();
        using var listener = new HttpListener();
        // Unter Windows braucht "*" Adminrechte; im Linux-Container auf allen Adressen lauschen
        listener.Prefixes.Add(OperatingSystem.IsWindows() ? $"http://localhost:{port}/" : $"http://*:{port}/");
        listener.Start();
        Console.Error.WriteLine($"C#-Dienst lauscht auf Port {port}");

        while (true)
        {
            var ctx = await listener.GetContextAsync();
            _ = Task.Run(() => HandleAsync(ctx, expected));
        }
    }

    static async Task HandleAsync(HttpListenerContext ctx, byte[] expectedAuth)
    {
        var res = ctx.Response;
        try
        {
            var path = ctx.Request.Url?.AbsolutePath.TrimEnd('/') ?? "";
            if (ctx.Request.HttpMethod == "GET" && path == "/health")
            {
                await WriteAsync(res, 200, new JsonObject { ["ok"] = true });
                return;
            }
            var op = path.TrimStart('/');
            if (ctx.Request.HttpMethod != "POST" || op is not ("diagnose" or "run" or "check"))
            {
                await WriteAsync(res, 404, new JsonObject { ["status"] = "error", ["message"] = "Unbekannter Pfad." });
                return;
            }
            var auth = Encoding.UTF8.GetBytes(ctx.Request.Headers["Authorization"] ?? "");
            if (!CryptographicOperations.FixedTimeEquals(auth, expectedAuth))
            {
                await WriteAsync(res, 401, new JsonObject { ["status"] = "error", ["message"] = "Nicht berechtigt." });
                return;
            }
            if (ctx.Request.ContentLength64 > MaxBodyBytes)
            {
                await WriteAsync(res, 413, new JsonObject { ["status"] = "error", ["message"] = "Anfrage zu groß." });
                return;
            }
            using var reader = new StreamReader(ctx.Request.InputStream, Encoding.UTF8);
            var buffer = new char[MaxBodyBytes + 1];
            var read = await reader.ReadBlockAsync(buffer, 0, buffer.Length);
            if (read > MaxBodyBytes)
            {
                await WriteAsync(res, 413, new JsonObject { ["status"] = "error", ["message"] = "Anfrage zu groß." });
                return;
            }
            var body = JsonNode.Parse(new string(buffer, 0, read))?.AsObject();
            var code = body?["code"]?.GetValue<string>() ?? "";
            var harness = body?["harness"]?.GetValue<string>();
            await WriteAsync(res, 200, await Server.HandleAsync(op, code, harness));
        }
        catch (Exception e)
        {
            try { await WriteAsync(res, 500, new JsonObject { ["status"] = "error", ["message"] = e.Message }); }
            catch { /* Verbindung schon geschlossen */ }
        }
    }

    static async Task WriteAsync(HttpListenerResponse res, int status, JsonNode body)
    {
        var bytes = Encoding.UTF8.GetBytes(body.ToJsonString());
        res.StatusCode = status;
        res.ContentType = "application/json; charset=utf-8";
        res.ContentLength64 = bytes.Length;
        await res.OutputStream.WriteAsync(bytes);
        res.Close();
    }
}
