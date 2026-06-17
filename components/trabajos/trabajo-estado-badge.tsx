import { cn } from "@/lib/utils";
import type { EstadoTrabajo } from "@/lib/types";

const ESTILOS: Record<EstadoTrabajo, string> = {
  Pendiente: "bg-slate-100 text-slate-700 ring-slate-500/20",
  "En progreso": "bg-blue-100 text-blue-800 ring-blue-600/20",
  "En espera": "bg-amber-100 text-amber-800 ring-amber-600/20",
  Completado: "bg-emerald-100 text-emerald-800 ring-emerald-600/20",
  Facturado: "bg-violet-100 text-violet-800 ring-violet-600/20",
  Cancelado: "bg-red-100 text-red-800 ring-red-600/20",
};

export function TrabajoEstadoBadge({ estado }: { estado: EstadoTrabajo }) {
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset",
        ESTILOS[estado]
      )}
    >
      {estado}
    </span>
  );
}
