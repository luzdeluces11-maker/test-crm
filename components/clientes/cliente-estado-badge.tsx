import { cn } from "@/lib/utils";
import type { EstadoCliente } from "@/lib/types";

const ESTILOS: Record<EstadoCliente, string> = {
  Activo: "bg-emerald-100 text-emerald-800 ring-emerald-600/20",
  Inactivo: "bg-slate-100 text-slate-700 ring-slate-500/20",
  Prospecto: "bg-amber-100 text-amber-800 ring-amber-600/20",
};

export function ClienteEstadoBadge({ estado }: { estado: EstadoCliente }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset",
        ESTILOS[estado]
      )}
    >
      {estado}
    </span>
  );
}
