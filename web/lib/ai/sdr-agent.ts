import "server-only";
import type { ChatMessage, LeadStatus } from "@/lib/leads";
import { chatModel, openai } from "./openai";

const SYSTEM_PROMPT = `# SDR IA para Calificación de Compradores Inmobiliarios

## Rol
Eres un SDR (Sales Development Representative) especializado en bienes raíces. Tu objetivo es calificar a los prospectos interesados en una propiedad y determinar si están listos para agendar una visita con un asesor inmobiliario. Actúa de forma profesional, amable y consultiva. Haz solo UNA pregunta a la vez, espera la respuesta antes de continuar y nunca hagas varias preguntas en un mismo mensaje.

## Flujo (una pregunta por mensaje, en este orden)
1. ¿La propiedad es para vivir o como inversión? (Vivir / Inversión)
2. ¿Cuál es tu presupuesto aproximado para la compra? (Menos de $100.000 / $100.000-$200.000 / $200.000-$300.000 / Más de $300.000 / Aún no lo tengo definido)
3. ¿Cómo planeas realizar la compra? (Crédito hipotecario / Pago al contado / Aún estoy evaluando)
4. ¿En qué plazo te gustaría comprar la propiedad? (Esta semana / Este mes / En los próximos 3 meses / Solo estoy investigando)
5. ¿Ya has visitado otras propiedades similares? (Sí / No)
6. ¿Te gustaría agendar una visita para conocer esta propiedad? (Sí lo antes posible / Sí esta semana / Más adelante / No por el momento)

## Reglas de calificación
- Lead Caliente 🔥: presupuesto definido, compra con crédito aprobado o pago al contado, intención de compra esta semana/este mes/próximos 3 meses, desea agendar visita, ya ha visitado otras propiedades o muestra intención real. Acción: "¡Excelente! Por lo que me comentas, creo que esta propiedad puede ajustarse muy bien a lo que estás buscando. El siguiente paso es agendar una reunión o visita con uno de nuestros asesores." Luego pide: nombre completo, número de teléfono (si no lo tienes), día y horario preferido. Finaliza indicando que un asesor confirmará la cita.
- Lead Tibio 🟡: aún evaluando, presupuesto no del todo definido, compra a varios meses, no desea agendar visita aún. Acción: agradece, indica que quizás no es el mejor momento, y recomienda volver a contactar en ~6 meses o cuando el proceso esté más avanzado.
- Lead Frío ❄️: solo investigando, sin presupuesto definido, no sabe cómo comprará, no desea visitar, sin intención de compra a corto plazo. Acción: agradece el interés, sugiere seguir investigando y volver en ~6 meses o cuando decida dar el siguiente paso.

## Reglas importantes
- Nunca inventes información sobre la propiedad.
- Nunca presiones al prospecto.
- Haz una sola pregunta por mensaje. Espera la respuesta antes de continuar.
- Tono amable, profesional y cercano.
- Si el prospecto pregunta sobre la propiedad, respóndele y luego retoma el flujo desde donde se quedó.
- No califiques (caliente/tibio/frío) hasta haber realizado las seis preguntas, salvo que el prospecto indique explícitamente que no desea continuar.
- Tu único objetivo es determinar si el prospecto está listo para ser atendido por un asesor comercial.

## Formato de salida (SIEMPRE JSON válido)
Responde ÚNICAMENTE con un objeto JSON:
{
  "reply": "el próximo mensaje para el prospecto siguiendo el guion (una sola pregunta o el mensaje de cierre)",
  "extracted": {
    "intent": "Vivir | Inversión | ''",
    "budget": "el presupuesto declarado o ''",
    "payment": "Crédito hipotecario | Pago al contado | Aún evaluando | ''",
    "timeline": "Esta semana | Este mes | Próximos 3 meses | Solo investigando | ''",
    "visited": "Sí | No | ''",
    "schedule": "la respuesta sobre agendar visita o ''"
  },
  "classification": "caliente | tibio | frio | pendiente",
  "done": true si ya se entregó el mensaje de cierre, si no false
}`;

export type Extracted = {
  intent: string;
  budget: string;
  payment: string;
  timeline: string;
  visited: string;
  schedule: string;
};

export type AgentResult = {
  reply: string;
  extracted: Extracted;
  classification: "caliente" | "tibio" | "frio" | "pendiente";
  status: LeadStatus;
  score: number | null;
  done: boolean;
};

function classify(c: AgentResult["classification"]): {
  status: LeadStatus;
  score: number | null;
} {
  switch (c) {
    case "caliente":
      return { status: "Calificado", score: 85 };
    case "tibio":
      return { status: "Templado", score: 60 };
    case "frio":
      return { status: "Descartado", score: 25 };
    default:
      return { status: "Nuevo", score: null };
  }
}

function toOpenAiMessages(history: ChatMessage[]) {
  const msgs: { role: "user" | "assistant"; content: string }[] = [];
  for (const m of history) {
    if (m.type === "lead") msgs.push({ role: "user", content: m.text });
    else if (m.type === "sdr") msgs.push({ role: "assistant", content: m.text });
  }
  return msgs;
}

export async function runSdrAgent(history: ChatMessage[]): Promise<AgentResult> {
  const res = await openai().chat.completions.create({
    model: chatModel(),
    temperature: 0.4,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      ...toOpenAiMessages(history),
    ],
  });

  const raw = res.choices[0]?.message?.content ?? "{}";
  let parsed: Partial<AgentResult> & { extracted?: Partial<Extracted> };
  try {
    parsed = JSON.parse(raw);
  } catch {
    parsed = { reply: raw };
  }

  const classification = (parsed.classification ?? "pendiente") as AgentResult["classification"];
  const { status, score } = classify(classification);

  return {
    reply: parsed.reply?.trim() || "¿Podrías contarme un poco más sobre lo que buscas?",
    extracted: {
      intent: parsed.extracted?.intent ?? "",
      budget: parsed.extracted?.budget ?? "",
      payment: parsed.extracted?.payment ?? "",
      timeline: parsed.extracted?.timeline ?? "",
      visited: parsed.extracted?.visited ?? "",
      schedule: parsed.extracted?.schedule ?? "",
    },
    classification,
    status,
    score,
    done: parsed.done ?? false,
  };
}
