export type MediaKind = "audio" | "image";

export type ChatMessage =
  | { type: "system"; text: string; success?: boolean }
  | {
      type: "sdr";
      text: string;
      time: string;
      read?: boolean;
      messageId?: string;
      viaAi?: boolean;
    }
  | {
      type: "lead";
      text: string;
      time: string;
      messageId?: string;
      media?: MediaKind;
    };

export type LeadStatus = "Calificado" | "Templado" | "Descartado" | "Nuevo";

export type Lead = {
  id: string;
  remoteJid?: string;
  name: string;
  phone: string;
  initials: string;
  avatarBg: string;
  avatarColor: string;
  avatarUrl?: string;
  status: LeadStatus;
  score: number | null;
  channel: string;
  lastMessage: string;
  lastTime: string;
  unread: number;
  online?: boolean;
  intent: string;
  budget: string;
  zone: string;
  propertyType: string;
  urgency: string;
  messages: ChatMessage[];
};

export function initialsFrom(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function avatarStyleFor(status: LeadStatus): {
  avatarBg: string;
  avatarColor: string;
} {
  switch (status) {
    case "Calificado":
      return { avatarBg: "bg-secondary-container", avatarColor: "text-on-secondary-container" };
    case "Templado":
      return { avatarBg: "bg-tertiary-fixed", avatarColor: "text-tertiary" };
    case "Descartado":
      return { avatarBg: "bg-surface-variant", avatarColor: "text-on-surface-variant" };
    case "Nuevo":
      return { avatarBg: "bg-primary-fixed", avatarColor: "text-primary" };
  }
}

const AVATAR_JUAN =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuCgMnt9DAmTJ45TsNyi7nCfSqpO_HT09E0HjEgrrTRXW856wFGyjDqkqMrqS5Dngb5y7CI4YKyKOOyA8H1SB5tvvumGhAPR-I8ad_HbC2PTfOiPStkTbaqBq3NMsiw2Xu4_ezxdlsyS8cci8ynZRubWCQZn1Wpj-NqOdKGbzZ9kVm1T6tHiZbST2nNUu1vEidFZPFhkhSK4mo9xmpEajT1F7abAa-p26D8CD55qxMH1SGFfueHllx9jwdB-1tJ7bhdoB3eqvDEkEiix";

export function statusBadgeClass(status: LeadStatus): string {
  switch (status) {
    case "Calificado":
      return "bg-secondary-container/30 text-on-secondary-container border border-secondary-container";
    case "Templado":
      return "bg-tertiary-container/10 text-tertiary-container border border-tertiary-container/30";
    case "Descartado":
      return "bg-surface-variant text-on-surface-variant border border-outline-variant";
    case "Nuevo":
      return "bg-primary-fixed text-primary border border-primary/20";
  }
}

export const LEADS: Lead[] = [
  {
    id: "1",
    name: "Juan Pérez",
    phone: "+52 55 1234 5678",
    initials: "JP",
    avatarBg: "bg-primary-fixed",
    avatarColor: "text-primary",
    avatarUrl: AVATAR_JUAN,
    status: "Calificado",
    score: 85,
    channel: "Facebook Ads",
    lastMessage: "Busco un departamento en la zona norte, entre 200k y 250k.",
    lastTime: "11:30",
    unread: 2,
    online: true,
    intent: "Compra",
    budget: "$200k - $250k",
    zone: "Sector norte",
    propertyType: "Departamento",
    urgency: "Alta (listo para mudarse)",
    messages: [
      { type: "system", text: "Lead creado desde Facebook Ads · 24 oct, 09:41" },
      {
        type: "sdr",
        read: true,
        time: "09:42",
        text: "¡Hola Juan! Soy el asistente virtual de Evolution Real Estate. Noté tu interés en nuestras propiedades. ¿Buscas comprar o alquilar?",
      },
      { type: "lead", time: "10:05", text: "Hola, busco comprar." },
      {
        type: "sdr",
        read: true,
        time: "10:05",
        text: "Excelente. Para ayudarte mejor, ¿tienes algún presupuesto estimado en mente y qué tipo de propiedad prefieres (Casa, Departamento, Terreno)?",
      },
      {
        type: "lead",
        time: "11:30",
        text: "Busco un departamento en la zona norte, mi presupuesto es entre 200k y 250k dólares.",
      },
      { type: "system", success: true, text: "Lead calificado por IA · Score: 85" },
      {
        type: "sdr",
        time: "11:31",
        text: "Perfecto. Tenemos varias opciones excelentes en la zona norte dentro de ese rango. Un asesor experto se pondrá en contacto contigo a la brevedad para mostrarte opciones. ¿Te parece bien una llamada esta tarde?",
      },
    ],
  },
  {
    id: "2",
    name: "Thomas Wright",
    phone: "+44 7700 900123",
    initials: "TW",
    avatarBg: "bg-tertiary-fixed",
    avatarColor: "text-tertiary",
    status: "Templado",
    score: 78,
    channel: "Web",
    lastMessage: "Necesito que esté cerca de un buen colegio internacional.",
    lastTime: "10:12",
    unread: 1,
    intent: "Alquiler",
    budget: "€2.5k / mes",
    zone: "Sarrià, BCN",
    propertyType: "Casa",
    urgency: "Media (3 meses)",
    messages: [
      { type: "system", text: "Lead creado desde formulario web · Hoy, 09:50" },
      {
        type: "sdr",
        read: true,
        time: "09:51",
        text: "¡Hola Thomas! Vi que estás interesado en alquilar. ¿En qué zona y con qué presupuesto mensual estás pensando?",
      },
      {
        type: "lead",
        time: "10:10",
        text: "Me reubico a Barcelona por trabajo. Presupuesto de unos €2.500 al mes.",
      },
      {
        type: "lead",
        time: "10:12",
        text: "Necesito que esté cerca de un buen colegio internacional.",
      },
    ],
  },
  {
    id: "3",
    name: "Elena Garcia",
    phone: "+34 600 555 210",
    initials: "EG",
    avatarBg: "bg-secondary-container",
    avatarColor: "text-on-secondary-container",
    status: "Calificado",
    score: 92,
    channel: "Facebook Ads",
    lastMessage: "Sí, tengo la hipoteca preaprobada. ¿Cuándo podemos ver el ático?",
    lastTime: "09:58",
    unread: 0,
    intent: "Compra",
    budget: "€600k",
    zone: "Diagonal Mar, BCN",
    propertyType: "Ático",
    urgency: "Alta (inmediata)",
    messages: [
      { type: "system", text: "Lead creado desde Facebook Ads · Hoy, 09:30" },
      {
        type: "sdr",
        read: true,
        time: "09:32",
        text: "¡Hola Elena! ¿Buscas comprar o alquilar y en qué rango de precio?",
      },
      {
        type: "lead",
        time: "09:50",
        text: "Comprar. Busco un ático de unos €600k.",
      },
      {
        type: "sdr",
        read: true,
        time: "09:51",
        text: "Genial. ¿Cuentas con financiación o hipoteca preaprobada?",
      },
      { type: "system", success: true, text: "Lead calificado por IA · Score: 92" },
      {
        type: "lead",
        time: "09:58",
        text: "Sí, tengo la hipoteca preaprobada. ¿Cuándo podemos ver el ático?",
      },
    ],
  },
  {
    id: "4",
    name: "Javier Palacios",
    phone: "+34 600 123 456",
    initials: "JP",
    avatarBg: "bg-primary-fixed",
    avatarColor: "text-primary",
    status: "Calificado",
    score: 88,
    channel: "WhatsApp",
    lastMessage: "Me interesa Gràcia, quiero comprar cuanto antes.",
    lastTime: "Ayer",
    unread: 0,
    intent: "Compra",
    budget: "€450k",
    zone: "Gràcia, BCN",
    propertyType: "Piso",
    urgency: "Alta (inmediata)",
    messages: [
      { type: "system", text: "Lead creado desde WhatsApp · Ayer, 16:20" },
      {
        type: "sdr",
        read: true,
        time: "16:21",
        text: "¡Hola Javier! ¿Qué tipo de propiedad estás buscando?",
      },
      {
        type: "lead",
        time: "16:40",
        text: "Un piso para comprar, presupuesto de €450k.",
      },
      { type: "system", success: true, text: "Lead calificado por IA · Score: 88" },
      {
        type: "lead",
        time: "16:45",
        text: "Me interesa Gràcia, quiero comprar cuanto antes.",
      },
    ],
  },
  {
    id: "5",
    name: "Maria Rodriguez",
    phone: "+34 611 987 654",
    initials: "MR",
    avatarBg: "bg-tertiary-fixed",
    avatarColor: "text-tertiary",
    status: "Templado",
    score: 65,
    channel: "Web",
    lastMessage: "Todavía lo estoy pensando, no tengo prisa.",
    lastTime: "Ayer",
    unread: 0,
    intent: "Alquiler",
    budget: "€1.5k / mes",
    zone: "Eixample, BCN",
    propertyType: "Piso",
    urgency: "Baja (3 meses)",
    messages: [
      { type: "system", text: "Lead creado desde formulario web · Ayer, 12:00" },
      {
        type: "sdr",
        read: true,
        time: "12:01",
        text: "¡Hola Maria! ¿En qué zona te gustaría alquilar?",
      },
      {
        type: "lead",
        time: "12:30",
        text: "Eixample, algo de unos €1.500 al mes.",
      },
      {
        type: "lead",
        time: "12:35",
        text: "Todavía lo estoy pensando, no tengo prisa.",
      },
    ],
  },
  {
    id: "6",
    name: "Carlos Diaz",
    phone: "c.diaz@email.com",
    initials: "CD",
    avatarBg: "bg-surface-variant",
    avatarColor: "text-on-surface-variant",
    status: "Descartado",
    score: 30,
    channel: "Web",
    lastMessage: "Solo estaba mirando, gracias.",
    lastTime: "Lun",
    unread: 0,
    intent: "Compra",
    budget: "Por definir",
    zone: "Desconocida",
    propertyType: "Por definir",
    urgency: "Baja (casual)",
    messages: [
      { type: "system", text: "Lead creado desde formulario web · Lun, 18:00" },
      {
        type: "sdr",
        read: true,
        time: "18:01",
        text: "¡Hola Carlos! ¿Qué estás buscando?",
      },
      { type: "lead", time: "18:20", text: "Solo estaba mirando, gracias." },
      { type: "system", text: "Lead descartado por IA · Score: 30" },
    ],
  },
  {
    id: "7",
    name: "Sofía Martín",
    phone: "+34 622 334 455",
    initials: "SM",
    avatarBg: "bg-primary-fixed",
    avatarColor: "text-primary",
    status: "Nuevo",
    score: null,
    channel: "WhatsApp",
    lastMessage: "Hola, vi su anuncio. ¿Tienen locales comerciales?",
    lastTime: "Ahora",
    unread: 3,
    online: true,
    intent: "Por calificar",
    budget: "Por definir",
    zone: "Por definir",
    propertyType: "Local comercial",
    urgency: "Por calificar",
    messages: [
      { type: "system", text: "Lead creado desde WhatsApp · Ahora" },
      {
        type: "lead",
        time: "15:34",
        text: "Hola, vi su anuncio. ¿Tienen locales comerciales?",
      },
    ],
  },
];

export function getLead(id: string): Lead {
  return LEADS.find((l) => l.id === id) ?? LEADS[0];
}
