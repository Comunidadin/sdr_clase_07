# LeadFlow Pro — Evolution Lead Manager

CRM de WhatsApp para SDRs inmobiliarios. Conecta **Evolution API** (WhatsApp) con **OpenAI** para leer chats reales, transcribir audios, describir imágenes y ejecutar un **agente SDR** que responde y califica leads automáticamente.

## Stack

- **Next.js 16** (App Router, Turbopack) + React 19 + TypeScript
- **Tailwind CSS v4** (tokens de diseño vía `@config`)
- **Evolution API** v2 (WhatsApp) · **OpenAI** (Whisper + visión + chat)
- Gestor de paquetes: **bun**

## Estructura

```
web/                      # App Next.js
  app/                    # Rutas (dashboard, leads, settings) + API routes
  components/             # Sidebar, TopNav, controles de Settings
  lib/
    evolution/            # Cliente Evolution + mappers
    ai/                   # OpenAI, agente SDR, enriquecimiento, autopiloto, seguridad
    data.ts               # Facade mock | evolution
    runtime-config.ts     # Config en runtime (autopilot, scope, whitelist)
docs/superpowers/         # Spec y plan de implementación
```

## Puesta en marcha

```bash
cd web
bun install
cp .env.example .env.local   # y rellena tus credenciales
bun run dev                  # http://localhost:3000
```

## Funcionalidades

- **Dashboard** con métricas y cola de prioridad.
- **Bandeja de leads** (inbox estilo WhatsApp) con chats reales de Evolution.
- **Agente SDR** con guion de 6 preguntas que califica Caliente 🔥 / Tibio 🟡 / Frío ❄️.
- **Autopiloto** con controles de seguridad (alcance Todos / Lista blanca, baseline anti-blast, tope por chat).
- Botón **"Conversación humana"** por chat para tomar el control manual.
- Transcripción de audios (Whisper) y descripción de imágenes (visión) bajo demanda.

## Seguridad

- Las llaves (`EVOLUTION_API_KEY`, `OPENAI_API_KEY`) viven solo en el servidor (`.env.local`, ignorado por git).
- Autopiloto **apagado por defecto**; envía mensajes reales solo cuando se activa.

> **Nota:** Prototipo. El estado (calificaciones, contadores, baseline) es en memoria y se reinicia al reiniciar el servidor.
