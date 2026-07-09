import "server-only";

export type AutopilotScope = "all" | "whitelist";

export type RuntimeConfig = {
  dataSource: "mock" | "evolution";
  autopilot: boolean;
  /** "all" = responde a todos; "whitelist" = solo números autorizados. */
  scope: AutopilotScope;
  whitelist: string[];
  /** Epoch (segundos) del último encendido del autopiloto. */
  autopilotSince: number;
};

function digits(s: string): string {
  return s.replace(/\D/g, "");
}

function nowSec(): number {
  return Math.floor(Date.now() / 1000);
}

// La config vive en globalThis para que la comparta TODO el proceso:
// las rutas API y el bucle de autopiloto (arrancado por instrumentation),
// que en Next pueden tener instancias de módulo separadas. También
// sobrevive a los reloads de HMR en desarrollo.
const gc = globalThis as unknown as { __runtimeConfig?: RuntimeConfig };
if (!gc.__runtimeConfig) {
  gc.__runtimeConfig = {
    dataSource:
      process.env.NEXT_PUBLIC_DATA_SOURCE === "evolution" ? "evolution" : "mock",
    autopilot: (process.env.AI_AUTOPILOT ?? "off").toLowerCase() === "on",
    scope: (process.env.AI_SCOPE ?? "all") === "whitelist" ? "whitelist" : "all",
    whitelist: (process.env.AI_WHITELIST ?? "")
      .split(",")
      .map(digits)
      .filter(Boolean),
    autopilotSince: nowSec(),
  };
}
const cfg: RuntimeConfig = gc.__runtimeConfig;

export function getConfig(): RuntimeConfig {
  return cfg;
}

export function setConfig(patch: Partial<RuntimeConfig>): RuntimeConfig {
  if (patch.dataSource) cfg.dataSource = patch.dataSource;
  if (typeof patch.autopilot === "boolean") {
    // Al ENCENDER: baseline = ahora, para no responder al histórico.
    if (patch.autopilot && !cfg.autopilot) cfg.autopilotSince = nowSec();
    cfg.autopilot = patch.autopilot;
  }
  if (patch.scope) {
    // Al AMPLIAR el alcance a "todos", reinicia el baseline para no
    // responder de golpe al backlog de mensajes ya existentes.
    if (patch.scope === "all" && cfg.scope !== "all") cfg.autopilotSince = nowSec();
    cfg.scope = patch.scope;
  }
  if (patch.whitelist) cfg.whitelist = patch.whitelist.map(digits).filter(Boolean);
  if (typeof patch.autopilotSince === "number") cfg.autopilotSince = patch.autopilotSince;
  return cfg;
}

export function maxAutoReplies(): number {
  return Number(process.env.AI_MAX_AUTO_REPLIES ?? 30);
}

export function normalizeNumber(n: string): string {
  return digits(n);
}
