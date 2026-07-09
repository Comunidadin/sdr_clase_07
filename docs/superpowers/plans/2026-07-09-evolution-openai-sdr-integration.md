# Integración Evolution + OpenAI (Agente SDR) — Plan de Implementación

> **Para workers agénticos:** ejecutar tarea por tarea. Verificación contra la API real (no hay harness de tests unitarios; mockear Evolution/OpenAI no aporta en este MVP de demo).

**Goal:** Conectar la UI a WhatsApp (Evolution) y a OpenAI para leer chats reales, transcribir audios, describir imágenes y ejecutar un agente SDR inmobiliario que responde/califica con controles de seguridad.

**Architecture:** Backend dentro de Next.js (Route Handlers). Llaves solo en servidor. Facade mock/live. Polling. Estado en memoria.

**Tech Stack:** Next.js 16 (App Router), TypeScript, Evolution API v2.3.7, OpenAI (`openai` SDK), bun.

## Global Constraints
- Llaves (`EVOLUTION_API_KEY`, `OPENAI_API_KEY`) **solo servidor**; la UI habla con `/api/*`.
- `NEXT_PUBLIC_DATA_SOURCE=mock|evolution` conmuta datos sin romper la demo.
- Excluir grupos (`@g.us`) y `status@broadcast`.
- Autopiloto OFF por defecto; lista blanca vacía = nadie recibe auto-respuesta; tope 5/chat.
- Enriquecimiento OpenAI **bajo demanda** (chat activo) + **caché en memoria**.
- Instancia: `SDR - CLASE`. Base: `https://evolution-evolution-api.vp3cwu.easypanel.host`.

---

### Task 1: Config y dependencias
**Files:** Create `web/.env.local`; Modify `web/package.json` (dep `openai`).
- Escribir `.env.local` con todas las variables del spec §8.
- `cd web && bun add openai`.
- **Verificar:** `bun pm ls | grep openai` y que `.env.local` esté ignorado (`git check-ignore web/.env.local`).

### Task 2: Cliente Evolution (servidor) + tipos + mappers
**Files:** Create `web/lib/evolution/client.ts`, `web/lib/evolution/map.ts`.
- `client.ts`: `evoFetch()` (base+apikey desde env, `server-only`), `getInstanceStatus()`, `findChats()`, `findMessages(remoteJid)`, `sendText(number,text)`, `getMediaBase64(messageId)`.
- `map.ts`: `isIndividual(jid)`, `chatToLead(chat)`, `messageToChat(msg)` → tipos de `lib/leads.ts`. Extender `Lead`/`ChatMessage` con campos opcionales (`remoteJid`, `mediaType`, `mediaTranscript`).
- **Verificar:** script temporal que llama `findChats()` e imprime 3 leads individuales reales.

### Task 3: Facade de datos mock/live
**Files:** Create `web/lib/data.ts`; Modify `web/lib/leads.ts` (export tipos).
- `listLeads()`, `getLeadById(id)`, `getLeadMessages(id)` que leen de mock o evolution según `DATA_SOURCE` (server-side usa `process.env.NEXT_PUBLIC_DATA_SOURCE`).
- **Verificar:** import desde un route handler devuelve datos según env.

### Task 4: Route handlers de lectura
**Files:** Create `web/app/api/instance/status/route.ts`, `web/app/api/leads/route.ts`, `web/app/api/leads/[id]/route.ts`.
- `GET status` → estado conexión. `GET /leads` → lista. `GET /leads/[id]` → lead + mensajes.
- **Verificar:** `curl localhost:3000/api/instance/status` → `open`; `curl /api/leads` con `DATA_SOURCE=evolution` → chats reales.

### Task 5: Cliente OpenAI — transcripción y visión
**Files:** Create `web/lib/ai/openai.ts`, `web/lib/ai/cache.ts`.
- `transcribeAudio(base64,mime)` (Whisper `whisper-1`), `describeImage(base64,mime)` (`gpt-4o`). Caché en memoria por `messageId`.
- Integrar en `GET /leads/[id]`: audios → `🎤 texto`, imágenes → `🖼️ desc`.
- **Verificar:** abrir un chat real con audio/imagen y ver la transcripción/descripción.

### Task 6: Agente SDR + seguridad + reply endpoint
**Files:** Create `web/lib/ai/sdr-agent.ts`, `web/lib/ai/safety.ts`, `web/app/api/leads/[id]/reply/route.ts`, `web/app/api/leads/[id]/send/route.ts`.
- `sdr-agent.ts`: system prompt = guion §7 verbatim; `runSdrAgent(history)` → `{reply, extracted, classification, status, score, done}` (JSON mode).
- `safety.ts`: `canAutoReply(number, paused, count)` (whitelist + autopilot + tope + no grupos).
- `reply` → genera borrador o envía según flags; `send` → envío manual.
- **Verificar:** con tu número en whitelist + autopilot on, `reply` envía; fuera de lista, solo borrador.

### Task 7: Polling + trigger de auto-respuesta
**Files:** Create `web/app/api/poll/route.ts`; Modify inbox UI para sondear.
- `poll` detecta inbound nuevos (last message `fromMe:false` sin responder) y dispara el agente si `canAutoReply`.
- **Verificar:** enviar WhatsApp desde número en whitelist → llega respuesta del guion.

### Task 8: Wiring de UI
**Files:** Modify `web/app/leads/[id]/page.tsx` (client → fetch `/api/*`), `web/app/(shell)/settings/page.tsx` (test conexión, autopilot, whitelist), `web/components/*`.
- Inbox y chat desde datos reales; botón "Responder con IA" (inserta borrador); Settings con estado real + controles de seguridad.
- **Verificar:** capturas de inbox live, chat con media, y Settings conectado.

---

## Notas de ejecución
- Tras cada tarea, verificar contra la API real antes de seguir.
- No commitear (raíz git = home). El usuario rota tokens al final.
