import { Icon } from "@/components/icon";

export default function RulesEnginePage() {
  return (
    <div className="p-container-margin">
      <div className="mb-stack-lg">
        <h2 className="font-headline-lg text-headline-lg text-on-background">
          Motor de reglas
        </h2>
        <p className="font-body-lg text-body-lg text-on-surface-variant mt-unit">
          Define reglas de scoring, calificación automática y enrutamiento de leads.
        </p>
      </div>

      <div className="bg-surface border border-outline-variant rounded-xl p-stack-lg shadow-sm flex flex-col items-center justify-center text-center h-[400px]">
        <div className="w-16 h-16 rounded-full bg-surface-container flex items-center justify-center mb-4">
          <Icon name="rule" className="text-primary" style={{ fontSize: "32px" }} />
        </div>
        <h3 className="font-headline-sm text-headline-sm text-on-surface mb-1">
          Próximamente
        </h3>
        <p className="font-body-md text-body-md text-on-surface-variant max-w-sm">
          El constructor visual de reglas llegará en una próxima iteración. Por
          ahora, ajusta los umbrales desde Configuración de la API.
        </p>
      </div>
    </div>
  );
}
