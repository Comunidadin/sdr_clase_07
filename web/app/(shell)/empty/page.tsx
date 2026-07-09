import Link from "next/link";
import { Icon } from "@/components/icon";

export default function EmptyStatePage() {
  return (
    <div className="relative h-[calc(100vh-4rem)] bg-surface-container-low flex flex-col items-center justify-center p-6 overflow-hidden">
      <div
        className="absolute inset-0 z-0 opacity-5 pointer-events-none"
        style={{
          backgroundImage: "radial-gradient(#151c27 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      ></div>

      <div className="relative z-10 max-w-md w-full bg-surface rounded-xl shadow-sm border border-outline-variant p-8 flex flex-col items-center text-center">
        {/* Ilustración */}
        <div className="mb-6 h-40 w-40 rounded-full bg-surface-container flex items-center justify-center relative overflow-hidden">
          <div
            className="absolute inset-0 rounded-full border border-primary opacity-10 scale-75 animate-ping"
            style={{ animationDuration: "3s" }}
          ></div>
          <div className="absolute inset-0 rounded-full border border-primary opacity-20 scale-90"></div>
          <Icon name="inbox" className="text-primary" style={{ fontSize: "64px" }} />
          <Icon
            name="mark_chat_unread"
            className="absolute top-6 right-6 text-on-surface-variant text-sm opacity-50 animate-bounce"
          />
          <Icon
            name="data_exploration"
            className="absolute bottom-8 left-8 text-secondary text-sm opacity-50"
          />
        </div>

        <h2 className="font-headline-lg text-headline-lg text-on-surface mb-2">
          Aún no hay leads
        </h2>
        <p className="font-body-md text-body-md text-on-surface-variant mb-8 max-w-sm">
          Conecta tu instancia de Evolution API para empezar a recibir mensajes de
          WhatsApp automáticamente. El dashboard se llenará en cuanto lleguen datos.
        </p>

        <Link
          href="/settings"
          className="bg-primary text-on-primary font-label-lg text-label-lg px-6 py-3 rounded flex items-center gap-2 hover:bg-primary-container transition-colors shadow-sm"
        >
          <Icon name="settings_input_component" className="text-sm" />
          Configurar Evolution API
        </Link>
        <a
          className="mt-4 font-label-md text-label-md text-primary hover:underline flex items-center gap-1"
          href="#"
        >
          Ver documentación
          <Icon name="open_in_new" className="text-xs" />
        </a>
      </div>
    </div>
  );
}
