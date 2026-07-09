import { Icon } from "@/components/icon";
import { AgentSafetyCard, ConnectionCard } from "@/components/settings-controls";

export default function SettingsPage() {
  return (
    <div className="p-container-margin">
      <div className="mb-stack-lg">
        <h2 className="font-headline-lg text-headline-lg text-on-background">
          Configuración de la API
        </h2>
        <p className="font-body-lg text-body-lg text-on-surface-variant mt-unit">
          Administra las credenciales de Evolution API, los webhooks y los umbrales
          de calificación.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-container-margin">
        {/* Columna principal */}
        <div className="xl:col-span-2 flex flex-col gap-container-margin">
          {/* Estado de conexión (real) */}
          <ConnectionCard />

          {/* Agente IA y seguridad */}
          <AgentSafetyCard />

          {/* Credenciales */}
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-stack-lg shadow-sm">
            <div className="mb-stack-lg border-b border-outline-variant pb-stack-sm">
              <h3 className="font-headline-sm text-headline-sm text-on-surface flex items-center gap-stack-sm">
                <Icon name="key" className="text-primary" />
                Credenciales de la API
              </h3>
            </div>
            <form className="space-y-stack-md">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-stack-md">
                <div className="space-y-unit">
                  <label className="font-label-md text-label-md text-on-surface-variant block">
                    Base URL
                  </label>
                  <input
                    className="w-full bg-surface border border-outline-variant rounded-lg p-inset-squish-md font-body-md text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                    type="text"
                    defaultValue="https://api.evolution.io/v1/"
                  />
                </div>
                <div className="space-y-unit">
                  <label className="font-label-md text-label-md text-on-surface-variant block">
                    Nombre de instancia
                  </label>
                  <input
                    className="w-full bg-surface border border-outline-variant rounded-lg p-inset-squish-md font-body-md text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                    type="text"
                    defaultValue="prod-eu-west-sdr-01"
                  />
                </div>
              </div>
              <div className="space-y-unit">
                <label className="font-label-md text-label-md text-on-surface-variant block">
                  API Token
                </label>
                <div className="relative">
                  <input
                    className="w-full bg-surface border border-outline-variant rounded-lg p-inset-squish-md font-body-md text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all pr-12"
                    type="password"
                    defaultValue="evo_live_xxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                  />
                  <button
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-primary p-1"
                    type="button"
                  >
                    <Icon name="visibility" className="text-[20px]" />
                  </button>
                </div>
              </div>
              <div className="space-y-unit">
                <label className="font-label-md text-label-md text-on-surface-variant block">
                  Webhook Secret
                </label>
                <input
                  className="w-full bg-surface border border-outline-variant rounded-lg p-inset-squish-md font-body-md text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                  type="password"
                  defaultValue="whsec_xxxxxxxxxxxxxxxxxxxx"
                />
                <p className="font-body-sm text-body-sm text-outline mt-1">
                  Se usa para verificar las firmas de los payloads de Evolution.
                </p>
              </div>
              <div className="pt-stack-sm flex justify-end">
                <button
                  className="bg-primary text-on-primary px-6 py-2 rounded-lg font-label-lg text-label-lg hover:bg-primary-container transition-colors shadow-sm"
                  type="button"
                >
                  Guardar configuración
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Columna secundaria */}
        <div className="xl:col-span-1 flex flex-col gap-container-margin">
          {/* Webhook */}
          <div className="bg-surface-container-low border border-outline-variant rounded-xl p-stack-lg relative overflow-hidden">
            <div className="absolute -right-4 -top-4 w-24 h-24 bg-primary-fixed rounded-full opacity-50 blur-2xl pointer-events-none"></div>
            <h3 className="font-headline-sm text-headline-sm text-on-surface flex items-center gap-stack-sm mb-stack-md relative z-10">
              <Icon name="webhook" className="text-primary" />
              Webhook Endpoint
            </h3>
            <p className="font-body-sm text-body-sm text-on-surface-variant mb-stack-sm relative z-10">
              Configura esta URL en tu panel de Evolution para recibir eventos de
              leads en tiempo real.
            </p>
            <div className="flex items-center gap-2 bg-surface border border-outline-variant rounded-lg p-2 relative z-10">
              <input
                className="w-full bg-transparent border-none p-0 font-body-sm text-body-sm text-on-surface focus:ring-0 truncate"
                readOnly
                type="text"
                value="https://hook.leadflow.pro/evo/v1/intake"
              />
              <button
                className="shrink-0 w-8 h-8 flex items-center justify-center rounded-md bg-surface-container hover:bg-surface-variant text-primary transition-colors"
                title="Copiar"
              >
                <Icon name="content_copy" className="text-[18px]" />
              </button>
            </div>
          </div>

          {/* Reglas de scoring */}
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-stack-lg shadow-sm flex-1">
            <div className="flex items-center justify-between mb-stack-md border-b border-outline-variant pb-stack-sm">
              <h3 className="font-headline-sm text-headline-sm text-on-surface flex items-center gap-stack-sm">
                <Icon name="calculate" className="text-primary" />
                Reglas de scoring
              </h3>
              <button className="text-primary hover:text-primary-container font-label-sm text-label-sm uppercase tracking-wider">
                Editar
              </button>
            </div>
            <div className="space-y-3">
              <ScoreRule label="Presupuesto definido" value="+20 pts" positive />
              <ScoreRule label="Urgencia inmediata" value="+30 pts" positive />
              <ScoreRule label="Preaprobado" value="+50 pts" positive />
              <ScoreRule label="Datos de contacto inválidos" value="-40 pts" />
            </div>
            <div className="mt-stack-md pt-stack-md border-t border-outline-variant border-dashed">
              <div className="flex justify-between items-center text-label-md font-label-md text-on-surface-variant">
                <span>Umbral de calificación</span>
                <span className="text-on-surface font-bold">75 pts</span>
              </div>
              <div className="w-full bg-surface-variant rounded-full h-1.5 mt-2 overflow-hidden">
                <div
                  className="bg-primary h-1.5 rounded-full"
                  style={{ width: "75%" }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ScoreRule({
  label,
  value,
  positive = false,
}: {
  label: string;
  value: string;
  positive?: boolean;
}) {
  return (
    <div className="flex items-center justify-between p-3 rounded-lg border border-surface-variant bg-surface">
      <span className="font-body-sm text-body-sm text-on-surface">{label}</span>
      <span
        className={
          positive
            ? "px-2 py-0.5 rounded text-[11px] font-bold bg-secondary-container/20 text-secondary border border-secondary/20"
            : "px-2 py-0.5 rounded text-[11px] font-bold bg-error-container/40 text-error border border-error/20"
        }
      >
        {value}
      </span>
    </div>
  );
}
