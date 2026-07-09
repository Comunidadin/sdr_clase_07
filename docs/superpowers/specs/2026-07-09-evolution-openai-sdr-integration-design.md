# Integración Evolution API + OpenAI — Agente SDR Inmobiliario

**Fecha:** 2026-07-09
**Proyecto:** LeadFlow Pro (`[PRUEBA CLASE-SDR]/web`)
**Estado:** Diseño aprobado — pendiente de plan de implementación

---

## 1. Objetivo

Conectar la interfaz existente (Next.js 16) a **WhatsApp vía Evolution API** y a **OpenAI**, para:

1. Ver los chats reales de WhatsApp en la Bandeja de leads.
2. Usar OpenAI para **transcribir audios**, **describir imágenes** y **entender el contexto** de cada conversación.
3. Ejecutar un **agente SDR inmobiliario** que responde y califica al prospecto siguiendo un guion fijo, con controles de seguridad para no escribir por error a toda la comunidad.

## 2. Decisiones tomadas (brainstorming)

| Tema | Decisión |
|------|----------|
| Rol de la IA | Comprensión (audio/imagen/contexto) **+ agente que responde y califica** |
| Persona del agente | **SDR inmobiliario** (Evolution Real Estate) — persona de demo, no coincide con la audiencia real |
| Seguridad de envío | **Lista blanca** de números. Autopiloto global **OFF por defecto**. Solo responde solo a números autorizados; para el resto genera borrador manual |
| Tiempo real | **Polling** (sondeo). Webhook queda como upgrade de producción |
| Persistencia | **En memoria** (sin base de datos en este MVP) |
| Arquitectura | **Enfoque A**: backend dentro de Next.js (Route Handlers), llaves solo en servidor |

## 3. Contexto verificado

- Instancia Evolution: **"SDR - CLASE"** (`connectionStatus: open`), owner `593988576430`, perfil "Comunidad Del Intercambio".
- Volumen: 902 chats, 1389 contactos, 10.379 mensajes. Muchos chats son **grupos** (`@g.us`) que deben excluirse.
- Evolution API **v2.3.7** (Baileys). Base URL: `https://evolution-evolution-api.vp3cwu.easypanel.host`.
- Los mensajes vienen tipados: `conversation` (texto), `audioMessage`, `imageMessage`, etc. El media se descarga aparte en base64.

## 4. Arquitectura (Enfoque A)

```
Navegador (UI React)
   │  fetch /api/*  (nunca ve las llaves)
   ▼
Next.js Route Handlers  (app/api/)
   ├── lib/data.ts        ← facade mock | evolution
   ├── lib/evolution/*    ← cliente Evolution (solo servidor)
   └── lib/ai/*           ← cliente OpenAI (solo servidor)
         │
         ├── Evolution API (WhatsApp)
         └── OpenAI API (Whisper + visión + chat)
```

**Principio:** `EVOLUTION_API_KEY` y `OPENAI_API_KEY` viven solo en el servidor. La UI habla únicamente con `/api/*`.

## 5. Componentes

### 5.1 Facade de datos — `lib/data.ts`
- Expone `listLeads()`, `getLead(id)`, `getMessages(id)`.
- Conmuta entre **mock** (los `LEADS` actuales de `lib/leads.ts`) y **evolution** (chats reales) según `NEXT_PUBLIC_DATA_SOURCE=mock|evolution`.
- Mapea cada chat de Evolution al mismo tipo `Lead` que ya consume la UI, para no romper el diseño.

### 5.2 Cliente Evolution — `lib/evolution/`
Solo servidor. Funciones:
- `getInstanceStatus()` → estado de conexión (para "Probar conexión" en Settings).
- `findChats()` → lista de chats. **Filtra**: solo `@s.whatsapp.net`; excluye `@g.us` y `status@broadcast`.
- `findMessages(remoteJid)` → historial del chat.
- `sendText(number, text)` → envía mensaje real.
- `getMediaBase64(messageId)` → descarga audio/imagen en base64.
- Mapper `chatToLead()` y `messageToChatMessage()` hacia los tipos de `lib/leads.ts`.

### 5.3 Cliente OpenAI — `lib/ai/`
Solo servidor. Funciones:
- `transcribeAudio(buffer)` → Whisper → texto. La UI lo muestra como "🎤 …".
- `describeImage(base64)` → visión (`gpt-4o`) → descripción. Se muestra como "🖼️ …".
- `runSdrAgent(history)` → aplica el **guion SDR** (sección 7). Devuelve `{ reply, nextQuestion, extracted, classification, done }`.
- **Enriquecimiento bajo demanda:** solo se procesa el chat abierto (activo). Resultados **cacheados en memoria** por `messageId` para no reprocesar ni gastar OpenAI en los 902 chats.
- Modelo por defecto: `gpt-4o-mini` (configurable con `OPENAI_MODEL`). Visión usa `gpt-4o`.

### 5.4 Route Handlers — `app/api/`
- `GET /api/leads` → lista (facade).
- `GET /api/leads/[id]` → detalle + mensajes (con audios transcritos e imágenes descritas).
- `POST /api/leads/[id]/reply` → genera borrador de IA **o** envía (según flags).
- `POST /api/leads/[id]/send` → envío manual de texto.
- `GET /api/instance/status` → estado de conexión.
- `GET /api/poll` (o polling directo a `/api/leads`) → detecta inbound nuevos y dispara el agente si corresponde.

### 5.5 Agente con seguridad
Al detectar un inbound nuevo:
```
¿número en LISTA BLANCA?  y  ¿AUTOPILOTO on?  y  ¿chat NO pausado?  y  ¿< tope auto-respuestas?
   sí  → runSdrAgent() → sendText()  (respuesta real)
   no  → runSdrAgent() → guardar como BORRADOR ("Responder con IA")
grupos → nunca responde
```
- Tope: **5 auto-respuestas por chat** (configurable).
- Autopiloto OFF por defecto; lista blanca vacía por defecto (nadie recibe auto-respuesta hasta que tú agregues números).

## 6. Cambios en la UI (mínimos)

- **Inbox:** la lista se llena con chats reales; al abrir un chat se ven mensajes reales, audios transcritos e imágenes descritas.
- **Chat:** botón **"Responder con IA"** (inserta el borrador en el input) + el toggle "Pausar automatización" existente. Indicador cuando la respuesta fue enviada por la IA vs manual.
- **Settings:** "Estado de conexión" real con "Probar conexión"; switch de **Autopiloto** (OFF por defecto); campo de **lista blanca** de números; datos extraídos reales por lead.

## 7. Guion del agente SDR (verbatim)

El agente sigue este flujo. **Una sola pregunta por mensaje**, espera respuesta antes de continuar, no presiona, y no califica hasta terminar las 6 preguntas (salvo que el prospecto indique que no desea continuar).

**Preguntas (en orden):**
1. ¿La propiedad es para **vivir o como inversión**? (Vivir / Inversión)
2. ¿Cuál es tu **presupuesto** aproximado? (< $100k / $100–200k / $200–300k / > $300k / Aún no definido)
3. ¿Cómo planeas realizar la **compra**? (Crédito hipotecario / Pago al contado / Aún evaluando)
4. ¿En qué **plazo** te gustaría comprar? (Esta semana / Este mes / Próximos 3 meses / Solo investigando)
5. ¿Ya has **visitado** otras propiedades similares? (Sí / No)
6. ¿Te gustaría **agendar una visita**? (Sí lo antes posible / Sí esta semana / Más adelante / No por el momento)

**Si el prospecto pregunta por la propiedad:** responder (sin inventar datos) y retomar el flujo donde se quedó.

### Reglas de calificación → mapeo a la UI

| Clasificación guion | Estado UI (`LeadStatus`) | Score aprox. | Acción de cierre |
|---------------------|--------------------------|--------------|------------------|
| **Lead Caliente 🔥** (presupuesto definido, crédito aprobado/contado, plazo ≤ 3 meses, quiere visita, ya visitó/intención real) | `Calificado` | ≥ 75 | Mensaje de cierre positivo + pedir nombre, teléfono, día/hora de visita; avisar que un asesor confirma |
| **Lead Tibio 🟡** (evaluando, presupuesto no definido, compra a varios meses, no quiere visita aún) | `Templado` | 40–74 | Mensaje "vuelve en ~6 meses / cuando avances" |
| **Lead Frío ❄️** (solo investiga, sin presupuesto, no sabe cómo comprará, no quiere visita, sin intención corto plazo) | `Descartado` | < 40 | Mensaje "sigue investigando / te esperamos en ~6 meses" |

**Datos extraídos** (panel de perfil) = las 6 respuestas: intención (vivir/inversión), presupuesto, forma de pago, plazo, ya visitó, agendar visita.

**Reglas duras:** nunca inventar info de la propiedad; nunca presionar; una pregunta por mensaje; tono amable/profesional/cercano; objetivo único = determinar si el prospecto está listo para un asesor.

## 8. Configuración (`web/.env.local`, gitignored)

```
EVOLUTION_API_URL=https://evolution-evolution-api.vp3cwu.easypanel.host
EVOLUTION_API_KEY=***          # rotar tras la demo
EVOLUTION_INSTANCE=SDR - CLASE
OPENAI_API_KEY=***             # rotar tras la demo
OPENAI_MODEL=gpt-4o-mini
OPENAI_VISION_MODEL=gpt-4o
AI_AUTOPILOT=off               # off por defecto
AI_WHITELIST=                  # vacío = nadie recibe auto-respuesta
AI_MAX_AUTO_REPLIES=5
NEXT_PUBLIC_DATA_SOURCE=mock   # cambiar a evolution para datos reales
```

## 9. Fuera de alcance (futuro)

- Webhook de Evolution con URL pública (tiempo real de producción).
- Base de datos para persistir calificaciones/cachés (ahora en memoria).
- QR de conexión desde la UI (la instancia ya está conectada).
- Multi-instancia / multi-agente.

## 10. Pruebas / verificación

- **Conexión:** `getInstanceStatus()` devuelve `open`; botón "Probar conexión" en Settings lo refleja.
- **Lectura:** con `NEXT_PUBLIC_DATA_SOURCE=evolution`, la Bandeja muestra chats individuales reales (sin grupos); abrir uno trae mensajes reales.
- **Media:** un chat con audio muestra "🎤 transcripción"; con imagen muestra "🖼️ descripción".
- **Agente seguro:** con tu número en `AI_WHITELIST` y `AI_AUTOPILOT=on`, escribir desde ese número dispara la respuesta del guion; un número fuera de la lista solo genera borrador. Verificar que grupos nunca reciben respuesta y que se respeta el tope de 5.

## 11. Riesgos

- **Envío a personas reales:** mitigado con lista blanca + autopiloto OFF + exclusión de grupos + tope por chat.
- **Costo OpenAI:** mitigado con enriquecimiento bajo demanda + caché en memoria.
- **Persona demo ≠ audiencia real:** el agente habla de inmobiliaria a una audiencia de clases/IA; aceptado por ser demo y contenido por la lista blanca.
- **Tokens expuestos en el chat:** rotar Evolution API key y OpenAI key tras la demo.
