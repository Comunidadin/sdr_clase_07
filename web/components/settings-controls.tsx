"use client";

import { useEffect, useState } from "react";
import { Icon } from "./icon";

type Config = {
  dataSource: "mock" | "evolution";
  autopilot: boolean;
  scope: "all" | "whitelist";
  whitelist: string[];
};

type Status = {
  connected: boolean;
  state: string;
  instance: string;
  error?: string;
};

export function ConnectionCard() {
  const [status, setStatus] = useState<Status | null>(null);
  const [testing, setTesting] = useState(false);

  async function test() {
    setTesting(true);
    try {
      const res = await fetch("/api/instance/status", { cache: "no-store" });
      setStatus(await res.json());
    } finally {
      setTesting(false);
    }
  }

  useEffect(() => {
    test();
  }, []);

  const connected = status?.connected;

  return (
    <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-stack-lg shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-stack-md">
        <div>
          <h3 className="font-headline-sm text-headline-sm text-on-surface flex items-center gap-stack-sm">
            <Icon name="router" className="text-primary" />
            Estado de conexión
          </h3>
          <p className="font-body-md text-body-md text-on-surface-variant mt-unit">
            {status?.instance
              ? `Instancia "${status.instance}"`
              : "Evolution Engine"}
            {status?.error ? ` · ${status.error.slice(0, 60)}` : ""}
          </p>
        </div>
        <div className="flex items-center gap-stack-md">
          <span
            className={`inline-flex items-center gap-2 px-3 py-1 rounded-full font-label-md text-label-md border ${
              connected
                ? "bg-secondary-container/30 border-secondary/20 text-secondary"
                : "bg-error-container/40 border-error/20 text-error"
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${connected ? "bg-secondary" : "bg-error"}`}
            ></span>
            {connected ? "Conectado" : status ? "Desconectado" : "…"}
          </span>
          <button
            onClick={test}
            disabled={testing}
            className="px-4 py-2 border border-outline-variant text-on-surface-variant rounded-lg font-label-lg text-label-lg hover:bg-surface-container-low transition-colors flex items-center gap-2 disabled:opacity-60"
          >
            <Icon
              name={testing ? "progress_activity" : "wifi_protected_setup"}
              className={`text-[18px] ${testing ? "animate-spin" : ""}`}
            />
            Probar conexión
          </button>
        </div>
      </div>
    </div>
  );
}

export function AgentSafetyCard() {
  const [cfg, setCfg] = useState<Config | null>(null);
  const [whitelistText, setWhitelistText] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/config", { cache: "no-store" })
      .then((r) => r.json())
      .then((c: Config) => {
        setCfg(c);
        setWhitelistText(c.whitelist.join(", "));
      });
  }, []);

  const [resetMsg, setResetMsg] = useState<string | null>(null);

  async function update(patch: Partial<Config>) {
    setSaving(true);
    setSaved(false);
    const res = await fetch("/api/config", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const next: Config = await res.json();
    setCfg(next);
    setWhitelistText(next.whitelist.join(", "));
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  }

  async function resetTests() {
    setResetMsg(null);
    const res = await fetch("/api/reset", { method: "POST" });
    const data = await res.json();
    setResetMsg(
      data.ok
        ? "Pruebas reiniciadas: el agente puede volver a responder a leads ya trabajados."
        : "No se pudo reiniciar.",
    );
    setTimeout(() => setResetMsg(null), 4000);
  }

  if (!cfg) {
    return (
      <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-stack-lg shadow-sm text-body-sm text-outline">
        Cargando configuración…
      </div>
    );
  }

  return (
    <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-stack-lg shadow-sm flex flex-col gap-stack-md">
      <div className="flex items-center justify-between border-b border-outline-variant pb-stack-sm">
        <h3 className="font-headline-sm text-headline-sm text-on-surface flex items-center gap-stack-sm">
          <Icon name="smart_toy" className="text-primary" />
          Agente IA y seguridad
        </h3>
        {saving ? (
          <span className="text-label-sm text-outline">Guardando…</span>
        ) : saved ? (
          <span className="text-label-sm text-secondary flex items-center gap-1">
            <Icon name="check" className="text-[14px]" /> Guardado
          </span>
        ) : null}
      </div>

      {/* Fuente de datos */}
      <Row
        title="Fuente de datos"
        desc="Mock usa datos de ejemplo. Evolution usa tus chats reales de WhatsApp."
      >
        <div className="flex rounded-lg border border-outline-variant overflow-hidden">
          {(["mock", "evolution"] as const).map((s) => (
            <button
              key={s}
              onClick={() => update({ dataSource: s })}
              className={`px-3 py-1.5 text-label-md font-label-md transition-colors ${
                cfg.dataSource === s
                  ? "bg-primary text-on-primary"
                  : "bg-surface text-on-surface-variant hover:bg-surface-container"
              }`}
            >
              {s === "mock" ? "Mock" : "Evolution"}
            </button>
          ))}
        </div>
      </Row>

      {/* Autopiloto */}
      <Row
        title="Autopiloto"
        desc="ON = el agente responde y califica automáticamente los mensajes NUEVOS (posteriores al encendido). OFF = nada se envía solo; tú usas 'Responder con IA'."
      >
        <button
          onClick={() => update({ autopilot: !cfg.autopilot })}
          className="relative w-12 h-7"
          aria-label="Autopiloto"
        >
          <span
            className={`block w-12 h-7 rounded-full border transition-colors ${
              cfg.autopilot ? "bg-primary border-primary" : "bg-surface-variant border-outline-variant"
            }`}
          ></span>
          <span
            className={`absolute top-1 w-5 h-5 rounded-full transition-transform ${
              cfg.autopilot ? "translate-x-5 bg-white left-1" : "left-1 bg-outline"
            }`}
          ></span>
        </button>
      </Row>

      {cfg.autopilot && cfg.scope === "all" && (
        <div className="flex items-start gap-2 p-3 rounded-lg bg-error/10 border border-error/20">
          <Icon name="warning" className="text-error text-[18px] mt-0.5" />
          <p className="font-body-sm text-body-sm text-error">
            Autopiloto ACTIVO respondiendo a <strong>todos</strong>. El agente enviará
            mensajes reales de WhatsApp a cualquier persona que escriba. Usa
            &quot;Conversación humana&quot; en un chat para tomar el control.
          </p>
        </div>
      )}

      {/* Alcance */}
      <Row
        title="Responder a"
        desc="Todos = cualquiera que escriba. Solo lista blanca = únicamente los números indicados abajo (modo prueba)."
      >
        <div className="flex rounded-lg border border-outline-variant overflow-hidden">
          {(["all", "whitelist"] as const).map((s) => (
            <button
              key={s}
              onClick={() => update({ scope: s })}
              className={`px-3 py-1.5 text-label-md font-label-md transition-colors ${
                cfg.scope === s
                  ? "bg-primary text-on-primary"
                  : "bg-surface text-on-surface-variant hover:bg-surface-container"
              }`}
            >
              {s === "all" ? "Todos" : "Solo lista blanca"}
            </button>
          ))}
        </div>
      </Row>

      {/* Lista blanca (solo relevante en modo prueba) */}
      {cfg.scope === "whitelist" && (
        <div className="flex flex-col gap-2">
          <div>
            <p className="font-label-lg text-label-lg text-on-surface">Lista blanca de números</p>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              Solo estos reciben respuesta automática. Separa con comas. Para chats
              con dirección oculta (@lid) usa el identificador LID, no el teléfono.
            </p>
          </div>
          <div className="flex gap-2">
            <input
              value={whitelistText}
              onChange={(e) => setWhitelistText(e.target.value)}
              placeholder="593988576430, 142460474888312"
              className="flex-1 bg-surface border border-outline-variant rounded-lg p-inset-squish-md font-body-md text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none"
            />
            <button
              onClick={() =>
                update({
                  whitelist: whitelistText
                    .split(",")
                    .map((s) => s.replace(/\D/g, ""))
                    .filter(Boolean),
                })
              }
              className="bg-primary text-on-primary px-4 py-2 rounded-lg font-label-md text-label-md hover:bg-primary-container transition-colors"
            >
              Guardar
            </button>
          </div>
          {cfg.whitelist.length === 0 && (
            <p className="text-label-sm text-error flex items-center gap-1">
              <Icon name="shield" className="text-[14px]" /> Lista vacía: nadie recibe auto-respuesta.
            </p>
          )}
        </div>
      )}

      {/* Reiniciar pruebas */}
      <div className="flex items-center justify-between gap-4 border-t border-outline-variant pt-stack-md">
        <div>
          <p className="font-label-lg text-label-lg text-on-surface">Reiniciar pruebas</p>
          <p className="font-body-sm text-body-sm text-on-surface-variant max-w-sm">
            Olvida qué mensajes ya respondió y limpia el tope por chat, para
            volver a responder a leads ya calificados. No borra chats de WhatsApp.
          </p>
        </div>
        <button
          onClick={resetTests}
          className="shrink-0 flex items-center gap-2 px-4 py-2 border border-outline-variant rounded-lg font-label-md text-label-md text-on-surface hover:bg-surface-container-highest transition-colors"
        >
          <Icon name="restart_alt" className="text-[18px]" />
          Reiniciar
        </button>
      </div>
      {resetMsg && (
        <p className="text-label-sm text-secondary flex items-center gap-1">
          <Icon name="check_circle" className="text-[14px]" /> {resetMsg}
        </p>
      )}
    </div>
  );
}

function Row({
  title,
  desc,
  children,
}: {
  title: string;
  desc: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <p className="font-label-lg text-label-lg text-on-surface">{title}</p>
        <p className="font-body-sm text-body-sm text-on-surface-variant max-w-sm">{desc}</p>
      </div>
      {children}
    </div>
  );
}
