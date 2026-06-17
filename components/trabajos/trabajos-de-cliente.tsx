"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Briefcase, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { TrabajoEstadoBadge } from "@/components/trabajos/trabajo-estado-badge";
import { PrioridadBadge } from "@/components/trabajos/prioridad-badge";
import { TrabajoFormDialog } from "@/components/trabajos/trabajo-form-dialog";
import { formatFecha } from "@/lib/format";
import type { Trabajo } from "@/lib/types";

export function TrabajosDeCliente({
  clienteId,
  clienteNombre,
  trabajos,
}: {
  clienteId: string;
  clienteNombre: string;
  trabajos: Trabajo[];
}) {
  const [formOpen, setFormOpen] = useState(false);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Trabajos</h2>
        <Button size="sm" variant="outline" onClick={() => setFormOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Nuevo trabajo
        </Button>
      </div>

      {trabajos.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed py-10 text-center">
          <Briefcase className="h-8 w-8 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            Este cliente no tiene trabajos cargados.
          </p>
          <Button size="sm" variant="outline" onClick={() => setFormOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Nuevo trabajo
          </Button>
        </div>
      ) : (
        <ul className="divide-y rounded-lg border">
          {trabajos.map((t) => (
            <li key={t.id}>
              <Link
                href={`/trabajos/${t.id}`}
                className="flex items-center justify-between gap-3 p-4 transition-colors hover:bg-muted/50"
              >
                <div className="min-w-0">
                  <p className="font-medium">{t.titulo}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <TrabajoEstadoBadge estado={t.estado} />
                    <PrioridadBadge prioridad={t.prioridad} />
                    <span className="text-xs text-muted-foreground">
                      {t.tipo}
                    </span>
                    {t.fecha_limite && (
                      <span className="text-xs text-muted-foreground">
                        · Límite {formatFecha(t.fecha_limite)}
                      </span>
                    )}
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
              </Link>
            </li>
          ))}
        </ul>
      )}

      <TrabajoFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        clientes={[{ id: clienteId, razon_social: clienteNombre }]}
        defaultClienteId={clienteId}
      />
    </div>
  );
}
