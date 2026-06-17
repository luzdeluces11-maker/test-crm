"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";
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
import {
  TrabajoFormDialog,
  type ClienteOpcion,
} from "@/components/trabajos/trabajo-form-dialog";
import { eliminarTrabajo } from "@/app/(app)/trabajos/actions";
import type { Trabajo } from "@/lib/types";

export function TrabajoAcciones({
  trabajo,
  clientes,
}: {
  trabajo: Trabajo;
  clientes: ClienteOpcion[];
}) {
  const [formOpen, setFormOpen] = useState(false);
  const [eliminarOpen, setEliminarOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function confirmarEliminar() {
    startTransition(async () => {
      const res = await eliminarTrabajo(trabajo.id);
      if (res.ok) {
        toast.success("Trabajo eliminado.");
        setEliminarOpen(false);
        router.push("/trabajos");
      } else {
        toast.error(res.error);
      }
    });
  }

  return (
    <div className="flex gap-2">
      <Button variant="outline" size="sm" onClick={() => setFormOpen(true)}>
        <Pencil className="mr-2 h-4 w-4" />
        Editar
      </Button>
      <Button
        variant="outline"
        size="sm"
        className="text-destructive hover:text-destructive"
        onClick={() => setEliminarOpen(true)}
      >
        <Trash2 className="mr-2 h-4 w-4" />
        Eliminar
      </Button>

      <TrabajoFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        clientes={clientes}
        trabajo={trabajo}
      />

      <AlertDialog open={eliminarOpen} onOpenChange={setEliminarOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar trabajo?</AlertDialogTitle>
            <AlertDialogDescription>
              Vas a eliminar{" "}
              <span className="font-medium text-foreground">
                {trabajo.titulo}
              </span>
              . Se borrará también su bitácora. Esta acción no se puede deshacer.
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
