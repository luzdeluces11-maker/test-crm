import { cn } from "@/lib/utils";
import type { Prioridad } from "@/lib/types";

const ESTILOS: Record<Prioridad, string> = {
  Alta: "bg-red-100 text-red-800 ring-red-600/20",
  Media: "bg-amber-100 text-amber-800 ring-amber-600/20",
  Baja: "bg-slate-100 text-slate-700 ring-slate-500/20",
};

export function PrioridadBadge({ prioridad }: { prioridad: Prioridad }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset",
        ESTILOS[prioridad]
      )}
    >
      {prioridad}
    </span>
  );
}
