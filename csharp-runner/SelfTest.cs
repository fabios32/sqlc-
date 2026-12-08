namespace CSharpRunner;

/// <summary>Schneller Funktionstest: dotnet run -- selftest</summary>
public static class SelfTest
{
    public static async Task<int> RunAsync()
    {
        const string code = """
            using System;
            public class Program
            {
                public static void Main()
                {
                    Rechteck r = new Rechteck();
                    r.Breite = 4;
                    Console.WriteLine("Fläche: " + r.Breite * 2);
                }
            }
            class Rechteck
            {
                private int breite;
                public int Breite { get { return breite; } set { if (value > 0) breite = value; } }
            }
            """;
        Console.WriteLine((await Server.RunAsync(code, null)).ToJsonString());
        Console.WriteLine((await Server.RunAsync(code, """p.Gleich("Breite", 4, () => { var r = new Rechteck(); r.Breite = 4; return r.Breite; });""")).ToJsonString());
        Console.WriteLine((await Server.RunAsync("class X { int Y { get { return Y; } } static void Main() { System.IO.File.Delete(\"x\"); } }", null)).ToJsonString());
        Console.WriteLine((await Server.RunAsync("class X { static void Main() { while (true) { } } }", null)).ToJsonString());
        return 0;
    }
}
