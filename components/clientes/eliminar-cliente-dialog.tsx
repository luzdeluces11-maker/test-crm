"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";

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
import { eliminarCliente } from "@/app/(app)/clientes/actions";
import type { Cliente } from "@/lib/types";

type Props = {
  cliente: Cliente | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Si se pasa, redirige ahí tras borrar (útil desde la ficha del cliente). */
  redirectTo?: string;
};

export function EliminarClienteDialog({
  cliente,
  open,
  onOpenChange,
  redirectTo,
}: Props) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function onConfirm() {
    if (!cliente) return;
    startTransition(async () => {
      const res = await eliminarCliente(cliente.id);
      if (res.ok) {
        toast.success("Cliente eliminado.");
        onOpenChange(false);
        if (redirectTo) router.push(redirectTo);
      } else {
        toast.error(res.error);
      }
    });
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Eliminar cliente?</AlertDialogTitle>
          <AlertDialogDescription>
            Vas a eliminar a{" "}
            <span className="font-medium text-foreground">
              {cliente?.razon_social}
            </span>
            . Se borrarán también sus contactos y trabajos asociados. Esta
            acción no se puede deshacer.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            onClick={(e) => {
              e.preventDefault();
              onConfirm();
            }}
            disabled={pending}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {pending ? "Eliminando..." : "Sí, eliminar"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
