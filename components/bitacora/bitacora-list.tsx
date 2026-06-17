"use client";

import { useState, useTransition } from "react";
import { Plus, Pencil, Trash2, Clock, NotebookPen } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { RegistroFormDialog } from "@/components/bitacora/registro-form-dialog";
import { eliminarRegistro } from "@/app/(app)/trabajos/[id]/bitacora-actions";
import type { RegistroTrabajo } from "@/lib/types";
import { formatFecha } from "@/lib/format";

export function BitacoraList({
  trabajoId,
  registros,
}: {
  trabajoId: string;
  registros: RegistroTrabajo[];
}) {
  const [formOpen, setFormOpen] = useState(false);
  const [editando, setEditando] = useState<RegistroTrabajo | null>(null);
  const [aEliminar, setAEliminar] = useState<RegistroTrabajo | null>(null);
  const [pending, startTransition] = useTransition();

  const totalHoras = registros.reduce((acc, r) => acc + (r.horas ?? 0), 0);
  const horasFacturables = registros
    .filter((r) => r.facturable)
    .reduce((acc, r) => acc + (r.horas ?? 0), 0);

  function abrirNuevo() {
    setEditando(null);
    setFormOpen(true);
  }

  function abrirEdicion(r: RegistroTrabajo) {
    setEditando(r);
    setFormOpen(true);
  }

  function confirmarEliminar() {
    if (!aEliminar) return;
    startTransition(async () => {
      const res = await eliminarRegistro(aEliminar.id, trabajoId);
      if (res.ok) {
        toast.success("Entrada eliminada.");
        setAEliminar(null);
      } else {
        toast.error(res.error);
      }
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Bitácora</h2>
          {totalHoras > 0 && (
            <p className="text-xs text-muted-foreground">
              {totalHoras} h registradas
              {horasFacturables > 0 && ` · ${horasFacturables} h facturables`}
            </p>
          )}
        </div>
        <Button size="sm" variant="outline" onClick={abrirNuevo}>
          <Plus className="mr-2 h-4 w-4" />
          Nueva entrada
        </Button>
      </div>

      {registros.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed py-10 text-center">
          <NotebookPen className="h-8 w-8 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            Todavía no registraste actividad en este trabajo.
          </p>
          <Button size="sm" variant="outline" onClick={abrirNuevo}>
            <Plus className="mr-2 h-4 w-4" />
            Agregar primera entrada
          </Button>
        </div>
      ) : (
        <ol className="space-y-3">
          {registros.map((r) => (
            <li
              key={r.id}
              className="flex items-start justify-between gap-3 rounded-lg border p-4"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-medium">
                    {formatFecha(r.fecha)}
                  </span>
                  {r.horas !== null && (
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {r.horas} h
                    </span>
                  )}
                  {r.facturable && (
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-800">
                      Facturable
                    </span>
                  )}
                </div>
                <p className="mt-1 whitespace-pre-wrap text-sm">
                  {r.descripcion}
                </p>
              </div>

              <div className="flex shrink-0 gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => abrirEdicion(r)}
                >
                  <Pencil className="h-4 w-4" />
                  <span className="sr-only">Editar</span>
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-destructive hover:text-destructive"
                  onClick={() => setAEliminar(r)}
                >
                  <Trash2 className="h-4 w-4" />
                  <span className="sr-only">Eliminar</span>
                </Button>
              </div>
            </li>
          ))}
        </ol>
      )}

      <RegistroFormDialog
        trabajoId={trabajoId}
        open={formOpen}
        onOpenChange={setFormOpen}
        registro={editando}
      />

      <AlertDialog
        open={Boolean(aEliminar)}
        onOpenChange={(o) => !o && setAEliminar(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar entrada?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                confirmarEliminar();
              }}
              disabled={pending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {pending ? "Eliminando..." : "Sí, eliminar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
