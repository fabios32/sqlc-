import "server-only";
import { type ChildProcessWithoutNullStreams, spawn } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import readline from "node:readline";

/**
 * Verbindung zum C#-Hilfsprozess (csharp-runner). Der Prozess läuft dauerhaft, damit der
 * Roslyn-Compiler „warm“ bleibt; Programme der Lernenden führt er jeweils in einem eigenen,
 * zeitbegrenzten Kindprozess aus.
 */

export class RunnerUnavailableError extends Error {}

type Pending = { resolve: (v: Record<string, unknown>) => void; reject: (e: Error) => void; timer: NodeJS.Timeout };

export function runnerDllPath(): string {
  return (
    process.env.CSHARP_RUNNER_DLL ??
    path.join(process.cwd(), "csharp-runner", "bin", "Release", "net10.0", "CSharpRunner.dll")
  );
}

class RunnerClient {
  private proc: ChildProcessWithoutNullStreams | null = null;
  private ready: Promise<void> | null = null;
  private pending = new Map<number, Pending>();
  private nextId = 1;

  private start(): Promise<void> {
    const dll = runnerDllPath();
    if (!existsSync(dll)) {
      return Promise.reject(
        new RunnerUnavailableError(
          "Die C#-Umgebung ist noch nicht gebaut. Führen Sie im Projektordner „npm run csharp:build“ aus (benötigt das .NET-SDK).",
        ),
      );
    }
    const proc = spawn(process.env.DOTNET_PATH ?? "dotnet", [dll, "serve"], {
      env: { ...process.env, DOTNET_CLI_TELEMETRY_OPTOUT: "1", DOTNET_NOLOGO: "1" },
      windowsHide: true,
    });
    this.proc = proc;

    const ready = new Promise<void>((resolve, reject) => {
      const rl = readline.createInterface({ input: proc.stdout });
      let isReady = false;
      rl.on("line", (line) => {
        let msg: Record<string, unknown>;
        try {
          msg = JSON.parse(line);
        } catch {
          return;
        }
        if (msg.ready) {
          isReady = true;
          resolve();
          return;
        }
        const p = this.pending.get(Number(msg.id));
        if (!p) return;
        clearTimeout(p.timer);
        this.pending.delete(Number(msg.id));
        p.resolve(msg);
      });
      proc.on("error", (e) => {
        const err = new RunnerUnavailableError(
          `Der C#-Dienst konnte nicht gestartet werden (${e.message}). Ist das .NET-SDK installiert?`,
        );
        if (!isReady) reject(err);
        this.fail(err);
      });
      proc.on("exit", (code) => {
        const err = new RunnerUnavailableError(`Der C#-Dienst wurde beendet (Code ${code}).`);
        if (!isReady) reject(err);
        this.fail(err);
      });
    });
    proc.stderr.on("data", () => {
      /* Ausgaben des Dienstes ignorieren (keine Benutzerdaten) */
    });
    return ready;
  }

  private fail(err: Error) {
    for (const p of this.pending.values()) {
      clearTimeout(p.timer);
      p.reject(err);
    }
    this.pending.clear();
    this.proc = null;
    this.ready = null;
  }

  async request(op: "diagnose" | "run" | "check", payload: { code: string; harness?: string }, timeoutMs: number) {
    this.ready ??= this.start();
    try {
      await this.ready;
    } catch (e) {
      this.ready = null;
      throw e;
    }
    const proc = this.proc;
    if (!proc) throw new RunnerUnavailableError("Der C#-Dienst ist nicht verfügbar.");
    const id = this.nextId++;
    return new Promise<Record<string, unknown>>((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new RunnerUnavailableError("Der C#-Dienst antwortet nicht."));
      }, timeoutMs);
      this.pending.set(id, { resolve, reject, timer });
      proc.stdin.write(JSON.stringify({ id, op, ...payload }) + "\n");
    });
  }

  stop() {
    this.proc?.kill();
    this.proc = null;
    this.ready = null;
  }
}

/**
 * Entfernter C#-Dienst (HTTP-Modus, z. B. Docker-Container auf Render), wenn die Web-App selbst
 * kein .NET hat (Vercel). Aktiv, sobald CSHARP_RUNNER_URL gesetzt ist.
 */
class RemoteRunnerClient {
  constructor(
    private readonly baseUrl: string,
    private readonly token: string,
  ) {}

  async request(op: "diagnose" | "run" | "check", payload: { code: string; harness?: string }, timeoutMs: number) {
    let res: Response;
    try {
      res = await fetch(`${this.baseUrl.replace(/\/+$/, "")}/${op}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${this.token}` },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(timeoutMs),
        cache: "no-store",
      });
    } catch {
      throw new RunnerUnavailableError(
        "Der C#-Dienst ist gerade nicht erreichbar. Beim ersten Aufruf nach einer Pause kann der Start bis zu einer Minute dauern – bitte gleich noch einmal versuchen.",
      );
    }
    if (!res.ok) throw new RunnerUnavailableError(`Der C#-Dienst hat einen Fehler gemeldet (HTTP ${res.status}).`);
    return (await res.json()) as Record<string, unknown>;
  }

  stop() {}
}

type AnyRunner = Pick<RunnerClient, "request" | "stop">;
const g = globalThis as unknown as { __csharpRunner?: AnyRunner };

export function getRunner(): AnyRunner {
  if (!g.__csharpRunner) {
    const url = process.env.CSHARP_RUNNER_URL;
    g.__csharpRunner = url ? new RemoteRunnerClient(url, process.env.CSHARP_RUNNER_TOKEN ?? "") : new RunnerClient();
  }
  return g.__csharpRunner;
}

export function stopRunner() {
  g.__csharpRunner?.stop();
}
