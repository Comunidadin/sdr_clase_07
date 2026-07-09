"use client";

import { use, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/icon";
import {
  statusBadgeClass,
  type ChatMessage,
  type Lead,
} from "@/lib/leads";

type AgentDraft = {
  reply: string;
  extracted: {
    intent: string;
    budget: string;
    payment: string;
    timeline: string;
    visited: string;
    schedule: string;
  };
  status: Lead["status"];
  score: number | null;
};

export default function LeadInboxPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  const [leads, setLeads] = useState<Lead[]>([]);
  const [lead, setLead] = useState<Lead | null>(null);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState<AgentDraft | null>(null);
  const [humanMode, setHumanMode] = useState(false);

  const loadList = useCallback(async () => {
    const res = await fetch("/api/leads", { cache: "no-store" });
    const data = await res.json();
    setLeads(data.leads ?? []);
  }, []);

  const loadLead = useCallback(async () => {
    const res = await fetch(`/api/leads/${id}`, { cache: "no-store" });
    const data = await res.json();
    setLead(data.lead ?? null);
    setHumanMode(!!data.humanMode);
    setLoading(false);
  }, [id]);

  const toggleHuman = useCallback(async () => {
    const next = !humanMode;
    setHumanMode(next);
    await fetch(`/api/leads/${id}/mode`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ on: next }),
    });
  }, [humanMode, id]);

  useEffect(() => {
    setLoading(true);
    setDraft(null);
    loadList();
    loadLead();
  }, [loadList, loadLead]);

  // Polling: refresca lista y conversación activa.
  useEffect(() => {
    const t = setInterval(() => {
      loadList();
      loadLead();
    }, 8000);
    return () => clearInterval(t);
  }, [loadList, loadLead]);

  return (
    <div className="h-screen flex overflow-hidden bg-background text-on-background font-body-md">
      <ConversationList leads={leads} activeId={id} />
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        {loading && !lead ? (
          <LoadingState />
        ) : lead ? (
          <>
            <LeadHeader lead={lead} draft={draft} />
            <main className="flex-1 flex overflow-hidden">
              <ChatSection
                lead={lead}
                draft={draft}
                onDraftChange={setDraft}
                onSent={loadLead}
                humanMode={humanMode}
                onToggleHuman={toggleHuman}
              />
              <ProfileAside lead={lead} draft={draft} />
            </main>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-on-surface-variant">
            No se pudo cargar la conversación.
          </div>
        )}
      </div>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-3 text-on-surface-variant">
      <Icon name="progress_activity" className="animate-spin text-primary text-[32px]" />
      <p className="font-body-md text-body-md">Cargando conversación…</p>
    </div>
  );
}

/* ---------------- Lista de conversaciones ---------------- */

function ConversationList({ leads, activeId }: { leads: Lead[]; activeId: string }) {
  const totalUnread = leads.reduce((n, l) => n + l.unread, 0);

  return (
    <aside className="w-80 xl:w-96 shrink-0 bg-surface border-r border-outline-variant flex flex-col">
      <div className="px-stack-md pt-stack-md pb-stack-sm border-b border-outline-variant">
        <div className="flex items-center justify-between mb-stack-sm">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 text-on-surface hover:text-primary transition-colors"
          >
            <Icon name="inbox" className="text-primary" />
            <h2 className="font-headline-sm text-headline-sm">Bandeja de leads</h2>
          </Link>
          {totalUnread > 0 && (
            <span className="bg-primary text-on-primary text-label-sm px-2 py-0.5 rounded-full">
              {totalUnread} nuevos
            </span>
          )}
        </div>
        <div className="relative">
          <Icon
            name="search"
            className="absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[20px]"
          />
          <input
            className="w-full pl-10 pr-4 py-2 border border-outline-variant rounded-DEFAULT bg-surface-container-low text-on-surface focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent font-body-sm text-body-sm"
            placeholder="Buscar conversación..."
            type="text"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 px-stack-md py-2 border-b border-outline-variant overflow-x-auto">
        <FilterChip label="Todos" active />
        <FilterChip label="Sin leer" />
        <FilterChip label="Calificados" />
        <FilterChip label="Templados" />
      </div>

      <div className="flex-1 overflow-y-auto">
        {leads.length === 0 ? (
          <p className="p-stack-md text-body-sm text-outline">Sin conversaciones.</p>
        ) : (
          leads.map((lead) => (
            <ConversationItem key={lead.id} lead={lead} active={lead.id === activeId} />
          ))
        )}
      </div>
    </aside>
  );
}

function FilterChip({ label, active = false }: { label: string; active?: boolean }) {
  return (
    <button
      className={`shrink-0 px-3 py-1 rounded-full text-label-sm font-label-sm transition-colors ${
        active
          ? "bg-primary text-on-primary"
          : "bg-surface-container text-on-surface-variant hover:bg-surface-container-highest"
      }`}
    >
      {label}
    </button>
  );
}

function Avatar({
  lead,
  size = "w-11 h-11",
}: {
  lead: Lead;
  size?: string;
}) {
  return (
    <div
      className={`${size} rounded-full ${lead.avatarBg} ${lead.avatarColor} flex items-center justify-center font-bold text-label-lg overflow-hidden shrink-0`}
    >
      {lead.avatarUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={lead.avatarUrl} alt={lead.name} className="w-full h-full object-cover" />
      ) : (
        lead.initials
      )}
    </div>
  );
}

function ConversationItem({ lead, active }: { lead: Lead; active: boolean }) {
  return (
    <Link
      href={`/leads/${lead.id}`}
      className={`flex gap-3 px-stack-md py-3 border-b border-outline-variant/60 cursor-pointer transition-colors ${
        active
          ? "bg-surface-container-low border-l-4 border-l-primary"
          : "border-l-4 border-l-transparent hover:bg-surface-container-highest"
      }`}
    >
      <div className="relative shrink-0">
        <Avatar lead={lead} />
        {lead.online && (
          <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-secondary border-2 border-surface"></span>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <p className="font-label-lg text-label-lg text-on-surface truncate">
            {lead.name}
          </p>
          <span
            className={`shrink-0 text-label-sm font-label-sm ${
              lead.unread > 0 ? "text-primary font-bold" : "text-outline"
            }`}
          >
            {lead.lastTime}
          </span>
        </div>
        <div className="flex items-center justify-between gap-2 mt-0.5">
          <p
            className={`text-body-sm truncate ${
              lead.unread > 0 ? "text-on-surface font-medium" : "text-outline"
            }`}
          >
            {lead.lastMessage}
          </p>
          {lead.unread > 0 && (
            <span className="shrink-0 min-w-5 h-5 px-1.5 rounded-full bg-primary text-on-primary text-[11px] font-bold flex items-center justify-center">
              {lead.unread}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 mt-1.5">
          <span
            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${statusBadgeClass(
              lead.status,
            )}`}
          >
            {lead.status}
          </span>
          {lead.score !== null && (
            <span className="text-label-sm text-outline">Score {lead.score}</span>
          )}
        </div>
      </div>
    </Link>
  );
}

/* ---------------- Cabecera ---------------- */

function LeadHeader({ lead, draft }: { lead: Lead; draft: AgentDraft | null }) {
  const status = draft?.status ?? lead.status;
  return (
    <header className="flex justify-between items-center h-16 px-gutter border-b border-outline-variant bg-surface flex-shrink-0">
      <div className="flex items-center gap-3">
        <Avatar lead={lead} size="w-10 h-10" />
        <div>
          <h1 className="font-headline-sm text-headline-sm text-on-surface">{lead.name}</h1>
          <p className="font-body-sm text-body-sm text-on-surface-variant">{lead.phone}</p>
        </div>
        <span
          className={`ml-2 px-2 py-0.5 rounded-full font-label-sm text-label-sm ${statusBadgeClass(
            status,
          )}`}
        >
          {status}
        </span>
      </div>
      <div className="flex items-center gap-3">
        <button className="flex items-center gap-2 px-inset-squish-md py-2 border border-outline-variant rounded bg-surface hover:bg-surface-container-highest transition-colors text-on-surface font-label-md text-label-md shadow-sm">
          <Icon name="edit" className="text-[18px]" />
          Editar lead
        </button>
        <button className="flex items-center gap-2 px-inset-squish-md py-2 bg-primary text-on-primary rounded hover:bg-primary-container transition-colors font-label-md text-label-md shadow-sm">
          <Icon name="call" className="text-[18px]" />
          Llamar ahora
        </button>
      </div>
    </header>
  );
}

/* ---------------- Chat ---------------- */

function ChatSection({
  lead,
  draft,
  onDraftChange,
  onSent,
  humanMode,
  onToggleHuman,
}: {
  lead: Lead;
  draft: AgentDraft | null;
  onDraftChange: (d: AgentDraft | null) => void;
  onSent: () => void;
  humanMode: boolean;
  onToggleHuman: () => void;
}) {
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  async function generateAi() {
    setThinking(true);
    setNotice(null);
    try {
      const res = await fetch(`/api/leads/${lead.id}/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ send: false }),
      });
      const data = await res.json();
      if (data.draft) {
        onDraftChange(data.draft);
        setInput(data.draft.reply);
      } else {
        setNotice(data.error ?? "No se pudo generar la respuesta.");
      }
    } finally {
      setThinking(false);
    }
  }

  async function send() {
    if (!input.trim()) return;
    setSending(true);
    setNotice(null);
    try {
      const res = await fetch(`/api/leads/${lead.id}/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: input.trim() }),
      });
      const data = await res.json();
      if (data.ok) {
        setInput("");
        onDraftChange(null);
        onSent();
      } else {
        setNotice(data.error ?? "No se pudo enviar.");
      }
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="flex-1 flex flex-col bg-surface-container-low relative border-r border-outline-variant min-w-0">
      <div className="p-stack-md border-b border-outline-variant bg-surface flex justify-between items-center z-10 shadow-sm flex-shrink-0">
        <div className="flex items-center gap-2">
          <Icon
            name={humanMode ? "support_agent" : "smart_toy"}
            className={humanMode ? "text-error" : "text-primary"}
          />
          <span
            className={`font-label-lg text-label-lg ${
              humanMode ? "text-error" : "text-on-surface"
            }`}
          >
            {humanMode ? "Conversación humana" : "SDR digital activo (automático)"}
          </span>
        </div>
        <button
          onClick={onToggleHuman}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg font-label-md text-label-md transition-colors ${
            humanMode
              ? "bg-primary text-on-primary hover:bg-primary-container"
              : "border border-error text-error hover:bg-error/10"
          }`}
        >
          <Icon name={humanMode ? "smart_toy" : "support_agent"} className="text-[18px]" />
          {humanMode ? "Devolver al bot" : "Conversación humana"}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-stack-lg flex flex-col gap-stack-md bg-surface-container">
        {lead.messages.length === 0 ? (
          <p className="text-center text-body-sm text-outline mt-8">
            Sin mensajes en esta conversación.
          </p>
        ) : (
          lead.messages.map((m, i) => <MessageBubble key={i} message={m} />)
        )}
      </div>

      {notice && (
        <div className="px-stack-md py-2 bg-error-container/40 text-on-error-container text-body-sm border-t border-error/20">
          {notice}
        </div>
      )}

      <div className="p-stack-md bg-surface border-t border-outline-variant flex-shrink-0 flex gap-2 items-center">
        <button
          onClick={generateAi}
          disabled={thinking}
          className="flex items-center gap-1 px-3 py-2 rounded-lg border border-primary text-primary font-label-md text-label-md hover:bg-surface-container transition-colors disabled:opacity-60 shrink-0"
          title="Genera un borrador con el agente SDR"
        >
          <Icon name={thinking ? "progress_activity" : "auto_awesome"} className={`text-[18px] ${thinking ? "animate-spin" : ""}`} />
          {thinking ? "Pensando…" : "Responder con IA"}
        </button>
        <div className="flex-1 relative">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            className="w-full bg-surface-container-low border border-outline-variant rounded-lg py-2 pl-3 pr-3 font-body-md text-body-md text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
            placeholder="Escribe un mensaje o genera un borrador con IA…"
            type="text"
          />
        </div>
        <button
          onClick={send}
          disabled={sending || !input.trim()}
          className="p-2 rounded-full transition-colors bg-primary text-on-primary hover:bg-primary-container disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
        >
          <Icon name={sending ? "progress_activity" : "send"} fill className={sending ? "animate-spin" : ""} />
        </button>
      </div>
      {draft && (
        <div className="px-stack-md pb-2 bg-surface text-label-sm text-outline flex items-center gap-1">
          <Icon name="auto_awesome" className="text-[14px] text-primary" />
          Borrador de IA — revísalo y pulsa enviar. Clasificación:{" "}
          <span className="text-on-surface font-medium">{draft.status}</span>
          {draft.score !== null && <> · Score {draft.score}</>}
        </div>
      )}
    </section>
  );
}

function MessageBubble({ message }: { message: ChatMessage }) {
  if (message.type === "system") {
    return (
      <div className="flex justify-center my-2">
        <span
          className={`px-3 py-1 font-label-sm text-label-sm rounded-full text-center ${
            message.success
              ? "bg-secondary/10 text-secondary border border-secondary/20"
              : "bg-surface-variant text-on-surface-variant"
          }`}
        >
          {message.text}
        </span>
      </div>
    );
  }

  if (message.type === "lead") {
    return (
      <div className="flex justify-start max-w-[80%]">
        <div className="bg-surface border border-outline-variant text-on-surface p-inset-squish-md rounded-xl rounded-tl-none shadow-sm flex flex-col gap-1">
          <p className="font-body-md text-body-md whitespace-pre-wrap">{message.text}</p>
          <div className="flex justify-end items-center gap-1 opacity-70">
            <span className="font-label-sm text-label-sm text-on-surface-variant">
              {message.time}
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-end max-w-[80%] self-end">
      <div className="bg-[#EFF6FF] border border-primary/20 text-on-surface p-inset-squish-md rounded-xl rounded-tr-none shadow-sm flex flex-col gap-1">
        <p className="font-body-md text-body-md whitespace-pre-wrap">{message.text}</p>
        <div className="flex justify-end items-center gap-1 opacity-70">
          {message.viaAi && <Icon name="auto_awesome" className="text-[12px] text-primary" />}
          <span className="font-label-sm text-label-sm text-on-surface-variant">
            {message.time}
          </span>
          <Icon
            name={message.read ? "done_all" : "done"}
            className={`text-[14px] ${message.read ? "text-primary" : "text-outline"}`}
            fill
          />
        </div>
      </div>
    </div>
  );
}

/* ---------------- Panel de perfil ---------------- */

function ProfileAside({ lead, draft }: { lead: Lead; draft: AgentDraft | null }) {
  const score = draft?.score ?? lead.score;
  const scoreDash = score !== null ? `${score}, 100` : "0, 100";
  const ex = draft?.extracted;

  return (
    <aside className="w-80 lg:w-96 bg-surface flex-col overflow-y-auto shrink-0 z-20 shadow-[-1px_0_3px_rgba(0,0,0,0.05)] hidden xl:flex">
      <div className="p-stack-lg border-b border-outline-variant flex flex-col items-center">
        <div className="relative w-24 h-24 flex items-center justify-center mb-4">
          <svg className="w-full h-full transform -rotate-90 absolute inset-0" viewBox="0 0 36 36">
            <path
              className="text-surface-variant stroke-current"
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              fill="none"
              strokeWidth="3"
            />
            <path
              className="text-secondary stroke-current"
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              fill="none"
              strokeDasharray={scoreDash}
              strokeWidth="3"
            />
          </svg>
          <div className="flex flex-col items-center justify-center relative z-10 bg-surface rounded-full w-20 h-20 shadow-[inset_0_1px_3px_rgba(0,0,0,0.1)] border border-outline-variant/30">
            <span className="font-headline-lg text-headline-lg text-secondary leading-none">
              {score ?? "—"}
            </span>
            <span className="font-label-sm text-label-sm text-on-surface-variant">Score</span>
          </div>
        </div>
        <div className="w-full flex flex-col gap-2">
          <label className="font-label-md text-label-md text-on-surface-variant">Asignar agente</label>
          <div className="relative">
            <select className="w-full appearance-none bg-surface border border-outline-variant rounded p-2 pr-8 font-body-md text-body-md text-on-surface focus:ring-2 focus:ring-primary focus:border-primary shadow-sm cursor-pointer">
              <option>Sin asignar</option>
              <option>Maria Rodriguez (Top Performer)</option>
              <option>Carlos Silva</option>
              <option>Ana Gomez</option>
            </select>
            <Icon
              name="expand_more"
              className="absolute right-2 top-2.5 text-on-surface-variant pointer-events-none"
            />
          </div>
        </div>
      </div>

      <div className="p-stack-lg border-b border-outline-variant">
        <h3 className="font-headline-sm text-headline-sm text-on-surface mb-stack-md flex items-center gap-2">
          <Icon name="data_info_alert" className="text-primary" />
          Datos extraídos
        </h3>
        <div className="grid grid-cols-2 gap-3">
          <DataCard icon="real_estate_agent" label="Intención" value={ex?.intent || lead.intent} />
          <DataCard icon="payments" label="Presupuesto" value={ex?.budget || lead.budget} />
          <DataCard icon="account_balance" label="Forma de pago" value={ex?.payment || "Por definir"} />
          <DataCard icon="schedule" label="Plazo" value={ex?.timeline || "Por definir"} />
          <DataCard icon="visibility" label="Ya visitó" value={ex?.visited || "Por definir"} />
          <DataCard icon="event_available" label="Agendar visita" value={ex?.schedule || "Por definir"} />
        </div>
      </div>

      <div className="p-stack-lg flex-1">
        <h3 className="font-headline-sm text-headline-sm text-on-surface mb-stack-md flex items-center gap-2">
          <Icon name="history" className="text-primary" />
          Línea de actividad
        </h3>
        <div className="relative border-l border-outline-variant ml-3 pl-6 flex flex-col gap-6">
          <TimelineEvent
            icon={score !== null ? "check" : "hourglass_empty"}
            iconBg={score !== null ? "bg-secondary" : "bg-surface-variant"}
            iconColor={score !== null ? "text-on-primary" : "text-on-surface-variant"}
            title={score !== null ? `Calificado por IA (Score: ${score})` : "Pendiente de calificación"}
            time={lead.lastTime ? `Hoy, ${lead.lastTime}` : "Hoy"}
          />
          <TimelineEvent
            icon="chat"
            iconBg="bg-surface-variant"
            iconColor="text-on-surface-variant"
            title="Conversación en WhatsApp"
            time="Hoy"
          />
          <TimelineEvent
            icon="person_add"
            iconBg="bg-surface-variant"
            iconColor="text-on-surface-variant"
            title={`Lead capturado (${lead.channel})`}
            time="Hoy"
          />
        </div>
      </div>
    </aside>
  );
}

function DataCard({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <div className="bg-surface-container-low p-3 rounded-lg border border-outline-variant shadow-sm flex flex-col justify-center">
      <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider mb-1 flex items-center gap-1">
        <Icon name={icon} className="text-[14px]" /> {label}
      </span>
      <span className="font-label-lg text-label-lg text-on-surface">{value}</span>
    </div>
  );
}

function TimelineEvent({
  icon,
  iconBg,
  iconColor,
  title,
  time,
}: {
  icon: string;
  iconBg: string;
  iconColor: string;
  title: string;
  time: string;
}) {
  return (
    <div className="relative">
      <div
        className={`absolute -left-[31px] ${iconBg} ${iconColor} w-6 h-6 rounded-full flex items-center justify-center border-2 border-surface`}
      >
        <Icon name={icon} className="text-[12px]" />
      </div>
      <div className="flex flex-col">
        <span className="font-label-md text-label-md text-on-surface">{title}</span>
        <span className="font-body-sm text-body-sm text-on-surface-variant">{time}</span>
      </div>
    </div>
  );
}
