import Link from "next/link";
import { Icon } from "@/components/icon";

export default function DashboardPage() {
  return (
    <div className="p-container-margin">
      {/* Encabezado */}
      <div className="flex justify-between items-center mb-stack-lg">
        <div>
          <h2 className="font-headline-lg text-headline-lg text-on-background">
            Buenos días, Laura
          </h2>
          <p className="font-body-md text-body-md text-outline">
            Este es tu resumen diario de SDR para North Star Properties.
          </p>
        </div>
        <div className="flex gap-stack-sm">
          <button className="flex items-center gap-2 px-4 py-2 border border-outline-variant rounded-DEFAULT text-on-surface-variant hover:bg-surface-container-highest font-label-md text-label-md transition-colors">
            <Icon name="calendar_today" className="text-[18px]" /> Hoy
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-primary text-on-primary rounded-DEFAULT hover:bg-primary-container font-label-md text-label-md transition-colors shadow-sm">
            <Icon name="download" className="text-[18px]" /> Exportar reporte
          </button>
        </div>
      </div>

      {/* Métricas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-stack-md mb-stack-lg">
        <MetricCard
          label="Leads totales (hoy)"
          value="142"
          icon="group"
          iconBg="bg-primary-fixed"
          iconColor="text-primary"
          trendIcon="trending_up"
          trendColor="text-secondary"
          trend="+12% vs ayer"
        />
        <MetricCard
          label="Leads calificados"
          value="38"
          icon="verified"
          iconBg="bg-secondary-container"
          iconColor="text-on-secondary-container"
          trendIcon="trending_up"
          trendColor="text-secondary"
          trend="Objetivo North Star cumplido"
        />
        <MetricCard
          label="Tiempo medio de respuesta"
          value="4m 12s"
          icon="timer"
          iconBg="bg-tertiary-fixed"
          iconColor="text-on-tertiary-fixed"
          trendIcon="trending_down"
          trendColor="text-error"
          trend="-30s por debajo del SLA"
        />
        <MetricCard
          label="Tasa de conversión"
          value="26.7%"
          icon="analytics"
          iconBg="bg-surface-container-high"
          iconColor="text-primary"
          trendIcon="horizontal_rule"
          trendColor="text-outline"
          trend="Estable entre agentes"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-stack-lg">
        {/* Tabla de leads */}
        <div className="lg:col-span-2 flex flex-col gap-stack-md">
          <div className="bg-surface border border-outline-variant rounded-lg shadow-sm flex flex-col h-[500px]">
            <div className="p-stack-md border-b border-outline-variant bg-surface-container-lowest rounded-t-lg flex justify-between items-center">
              <h3 className="font-headline-sm text-headline-sm text-on-surface">
                Leads recientes
              </h3>
              <div className="flex gap-stack-sm">
                <div className="relative">
                  <select className="appearance-none pl-3 pr-8 py-1.5 border border-outline-variant rounded-DEFAULT bg-surface text-on-surface text-label-md focus:ring-1 focus:ring-primary focus:border-primary">
                    <option>Todos los estados</option>
                    <option>Calificado</option>
                    <option>Templado</option>
                  </select>
                  <Icon
                    name="expand_more"
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-[16px] pointer-events-none text-outline"
                  />
                </div>
                <button className="p-1.5 border border-outline-variant rounded-DEFAULT text-on-surface-variant hover:bg-surface-container-highest">
                  <Icon name="filter_list" className="text-[18px]" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-surface-container-low text-label-md text-outline sticky top-0 z-10 shadow-sm">
                  <tr>
                    <th className="p-inset-squish-md font-medium border-b border-outline-variant">
                      Detalles del lead
                    </th>
                    <th className="p-inset-squish-md font-medium border-b border-outline-variant">
                      Intención / Zona
                    </th>
                    <th className="p-inset-squish-md font-medium border-b border-outline-variant">
                      Score
                    </th>
                    <th className="p-inset-squish-md font-medium border-b border-outline-variant">
                      Estado
                    </th>
                    <th className="p-inset-squish-md font-medium border-b border-outline-variant text-right">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="text-body-sm text-on-surface divide-y divide-outline-variant">
                  <LeadRow
                    active
                    initials="JP"
                    initialsBg="bg-primary-fixed"
                    initialsColor="text-primary"
                    name="Javier Palacios"
                    contact="+34 600 123 456"
                    intent="Compra"
                    intentDetail="· €450k"
                    zone="Gràcia, BCN · Inmediato"
                    score={88}
                    barColor="bg-secondary"
                    scoreColor="text-secondary"
                    status="Calificado"
                    statusClass="bg-secondary-container/30 text-on-secondary-container border border-secondary-container"
                  />
                  <LeadRow
                    initials="MR"
                    initialsBg="bg-tertiary-fixed"
                    initialsColor="text-tertiary"
                    name="Maria Rodriguez"
                    contact="+34 611 987 654"
                    intent="Alquiler"
                    intentDetail="· €1.5k/m"
                    zone="Eixample, BCN · 3 meses"
                    score={65}
                    barColor="bg-on-tertiary-container"
                    scoreColor="text-on-tertiary-container"
                    status="Templado"
                    statusClass="bg-tertiary-container/10 text-tertiary-container border border-tertiary-container/30"
                  />
                  <LeadRow
                    initials="CD"
                    initialsBg="bg-surface-variant"
                    initialsColor="text-on-surface-variant"
                    name="Carlos Diaz"
                    contact="c.diaz@email.com"
                    intent="Compra"
                    intentDetail="· Por definir"
                    zone="Desconocida · Casual"
                    score={30}
                    barColor="bg-outline"
                    scoreColor="text-outline"
                    status="Descartado"
                    statusClass="bg-surface-variant text-on-surface-variant border border-outline-variant"
                  />
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Cola de prioridad */}
        <div className="lg:col-span-1 flex flex-col gap-stack-md">
          <div className="bg-surface border border-outline-variant rounded-lg shadow-sm p-stack-md h-full flex flex-col">
            <div className="flex justify-between items-center mb-stack-md border-b border-outline-variant pb-2">
              <div className="flex items-center gap-2">
                <Icon name="local_fire_department" className="text-error" />
                <h3 className="font-headline-sm text-headline-sm text-on-surface">
                  Cola de prioridad
                </h3>
              </div>
              <span className="bg-error-container text-on-error-container text-label-sm px-2 py-0.5 rounded-full">
                3 altas
              </span>
            </div>
            <div className="flex-1 overflow-y-auto space-y-3 pr-2">
              {/* Card 1 */}
              <div className="border border-secondary-container bg-surface-container-lowest p-3 rounded-DEFAULT shadow-[0_1px_3px_rgba(0,0,0,0.05)] cursor-pointer hover:border-primary transition-colors">
                <div className="flex justify-between items-start mb-2">
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-secondary uppercase tracking-wider">
                    <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>{" "}
                    Calificado · IA
                  </span>
                  <span className="font-label-md text-on-surface-variant">
                    Score: <strong className="text-on-surface">92</strong>
                  </span>
                </div>
                <h4 className="font-label-lg text-label-lg text-on-surface">
                  Elena Garcia
                </h4>
                <p className="font-body-sm text-body-sm text-outline mb-3">
                  Busca comprar un ático de €600k. Hipoteca preaprobada. Intención
                  inmediata.
                </p>
                <div className="flex gap-2">
                  <button className="flex-1 bg-primary text-on-primary text-label-sm py-1.5 rounded-DEFAULT hover:bg-primary-container transition-colors text-center">
                    Asignar agente
                  </button>
                  <Link
                    href="/leads/1"
                    className="flex-none px-3 border border-outline-variant text-on-surface-variant rounded-DEFAULT hover:bg-surface-container-highest transition-colors flex items-center justify-center"
                  >
                    <Icon name="chat" className="text-[16px]" />
                  </Link>
                </div>
              </div>
              {/* Card 2 */}
              <div className="border border-outline-variant bg-surface-container-lowest p-3 rounded-DEFAULT shadow-[0_1px_3px_rgba(0,0,0,0.05)] cursor-pointer hover:border-primary transition-colors opacity-80">
                <div className="flex justify-between items-start mb-2">
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-on-tertiary-container uppercase tracking-wider">
                    <span className="w-1.5 h-1.5 rounded-full bg-on-tertiary-container"></span>{" "}
                    Templado · Web
                  </span>
                  <span className="font-label-md text-on-surface-variant">
                    Score: <strong className="text-on-surface">78</strong>
                  </span>
                </div>
                <h4 className="font-label-lg text-label-lg text-on-surface">
                  Thomas Wright
                </h4>
                <p className="font-body-sm text-body-sm text-outline mb-3">
                  Reubicación de expatriado. Presupuesto de alquiler €2.5k. Necesita
                  un distrito escolar específico.
                </p>
                <div className="flex gap-2">
                  <Link
                    href="/leads/2"
                    className="flex-1 border border-primary text-primary text-label-sm py-1.5 rounded-DEFAULT hover:bg-surface-container transition-colors text-center"
                  >
                    Revisar chat
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MetricCard({
  label,
  value,
  icon,
  iconBg,
  iconColor,
  trendIcon,
  trendColor,
  trend,
}: {
  label: string;
  value: string;
  icon: string;
  iconBg: string;
  iconColor: string;
  trendIcon: string;
  trendColor: string;
  trend: string;
}) {
  return (
    <div className="bg-surface border border-outline-variant rounded-lg p-stack-md shadow-sm relative overflow-hidden">
      <div className="flex justify-between items-start">
        <div>
          <p className="font-label-md text-label-md text-outline mb-1">{label}</p>
          <h3 className="font-headline-lg text-headline-lg text-on-surface">
            {value}
          </h3>
        </div>
        <div
          className={`w-10 h-10 rounded-full ${iconBg} flex items-center justify-center ${iconColor}`}
        >
          <Icon name={icon} />
        </div>
      </div>
      <div className={`mt-4 flex items-center gap-1 ${trendColor}`}>
        <Icon name={trendIcon} className="text-[16px]" />
        <span className="font-label-sm text-label-sm">{trend}</span>
      </div>
    </div>
  );
}

function LeadRow({
  active = false,
  initials,
  initialsBg,
  initialsColor,
  name,
  contact,
  intent,
  intentDetail,
  zone,
  score,
  barColor,
  scoreColor,
  status,
  statusClass,
}: {
  active?: boolean;
  initials: string;
  initialsBg: string;
  initialsColor: string;
  name: string;
  contact: string;
  intent: string;
  intentDetail: string;
  zone: string;
  score: number;
  barColor: string;
  scoreColor: string;
  status: string;
  statusClass: string;
}) {
  return (
    <tr
      className={
        active
          ? "hover:bg-surface-container-lowest transition-colors bg-surface-container-lowest border-l-2 border-primary"
          : "hover:bg-surface-container-lowest transition-colors"
      }
    >
      <td className="p-inset-squish-sm">
        <div className={`flex items-center gap-3 ${active ? "pl-2" : "pl-4"}`}>
          <div
            className={`w-8 h-8 rounded-full ${initialsBg} ${initialsColor} flex items-center justify-center font-bold text-label-md`}
          >
            {initials}
          </div>
          <div>
            <p className="font-label-md text-on-surface">{name}</p>
            <p className="text-outline text-xs">{contact}</p>
          </div>
        </div>
      </td>
      <td className="p-inset-squish-sm">
        <p className="font-medium">
          {intent} <span className="text-outline font-normal">{intentDetail}</span>
        </p>
        <p className="text-outline text-xs">{zone}</p>
      </td>
      <td className="p-inset-squish-sm">
        <div className="flex items-center gap-2">
          <div className="bg-surface-variant h-1.5 rounded-full overflow-hidden w-16">
            <div className={`${barColor} h-full`} style={{ width: `${score}%` }}></div>
          </div>
          <span className={`font-label-md ${scoreColor}`}>{score}</span>
        </div>
      </td>
      <td className="p-inset-squish-sm">
        <span
          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${statusClass}`}
        >
          {status}
        </span>
      </td>
      <td className="p-inset-squish-sm text-right pr-4">
        <Link
          href="/leads/1"
          className={active ? "text-primary hover:text-primary-container" : "text-outline hover:text-primary"}
        >
          <Icon name="chevron_right" className="text-[20px]" />
        </Link>
      </td>
    </tr>
  );
}
