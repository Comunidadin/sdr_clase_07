import "server-only";
import OpenAI, { toFile } from "openai";

let client: OpenAI | null = null;

export function openai(): OpenAI {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("Falta OPENAI_API_KEY en .env.local");
  }
  if (!client) client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  return client;
}

export function chatModel(): string {
  return process.env.OPENAI_MODEL ?? "gpt-4o-mini";
}

export function visionModel(): string {
  return process.env.OPENAI_VISION_MODEL ?? "gpt-4o";
}

function extFromMime(mime: string): string {
  if (mime.includes("ogg")) return "ogg";
  if (mime.includes("mpeg") || mime.includes("mp3")) return "mp3";
  if (mime.includes("mp4") || mime.includes("m4a")) return "m4a";
  if (mime.includes("wav")) return "wav";
  return "ogg";
}

export async function transcribeAudio(
  base64: string,
  mime: string,
): Promise<string> {
  const buffer = Buffer.from(base64, "base64");
  const file = await toFile(buffer, `audio.${extFromMime(mime)}`, {
    type: mime || "audio/ogg",
  });
  const res = await openai().audio.transcriptions.create({
    file,
    model: "whisper-1",
  });
  return res.text?.trim() ?? "";
}

export async function describeImage(
  base64: string,
  mime: string,
): Promise<string> {
  const res = await openai().chat.completions.create({
    model: visionModel(),
    max_tokens: 200,
    messages: [
      {
        role: "user",
        content: [
          {
            type: "text",
            text: "Describe brevemente en español qué muestra esta imagen enviada por un lead inmobiliario (máx 2 frases).",
          },
          {
            type: "image_url",
            image_url: { url: `data:${mime || "image/jpeg"};base64,${base64}` },
          },
        ],
      },
    ],
  });
  return res.choices[0]?.message?.content?.trim() ?? "";
}
