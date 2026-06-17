"use client";

import { useState, useTransition } from "react";
import {
  Plus,
  Star,
  Mail,
  Phone,
  Pencil,
  Trash2,
  UserRound,
} from "lucide-react";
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
import { ContactoFormDialog } from "@/components/contactos/contacto-form-dialog";
import { eliminarContacto } from "@/app/(app)/clientes/[id]/contactos-actions";
import type { Contacto } from "@/lib/types";

export function ContactosList({
  clienteId,
  contactos,
}: {
  clienteId: string;
  contactos: Contacto[];
}) {
  const [formOpen, setFormOpen] = useState(false);
  const [editando, setEditando] = useState<Contacto | null>(null);
  const [aEliminar, setAEliminar] = useState<Contacto | null>(null);
  const [pending, startTransition] = useTransition();

  function abrirNuevo() {
    setEditando(null);
    setFormOpen(true);
  }

  function abrirEdicion(c: Contacto) {
    setEditando(c);
    setFormOpen(true);
  }

  function confirmarEliminar() {
    if (!aEliminar) return;
    startTransition(async () => {
      const res = await eliminarContacto(aEliminar.id, clienteId);
      if (res.ok) {
        toast.success("Contacto eliminado.");
        setAEliminar(null);
      } else {
        toast.error(res.error);
      }
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Contactos</h2>
        <Button size="sm" variant="outline" onClick={abrirNuevo}>
          <Plus className="mr-2 h-4 w-4" />
          Agregar
        </Button>
      </div>

      {contactos.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed py-10 text-center">
          <UserRound className="h-8 w-8 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            Este cliente no tiene contactos cargados.
          </p>
          <Button size="sm" variant="outline" onClick={abrirNuevo}>
            <Plus className="mr-2 h-4 w-4" />
            Agregar contacto
          </Button>
        </div>
      ) : (
        <ul className="divide-y rounded-lg border">
          {contactos.map((c) => (
            <li
              key={c.id}
              className="flex items-start justify-between gap-3 p-4"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-medium">{c.nombre}</span>
                  {c.principal && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
                      <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                      Principal
                    </span>
                  )}
                </div>
                {c.rol && (
                  <p className="text-sm text-muted-foreground">{c.rol}</p>
                )}
                <div className="mt-1 flex flex-col gap-1 text-sm sm:flex-row sm:gap-4">
                  {c.email && (
                    <a
                      href={`mailto:${c.email}`}
                      className="inline-flex items-center gap-1 text-primary hover:underline"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      {c.email}
                    </a>
                  )}
                  {c.telefono && (
                    <a
                      href={`tel:${c.telefono}`}
                      className="inline-flex items-center gap-1 text-muted-foreground hover:underline"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      {c.telefono}
                    </a>
                  )}
                </div>
              </div>

              <div className="flex shrink-0 gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => abrirEdicion(c)}
                >
                  <Pencil className="h-4 w-4" />
                  <span className="sr-only">Editar</span>
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-destructive hover:text-destructive"
                  onClick={() => setAEliminar(c)}
                >
                  <Trash2 className="h-4 w-4" />
                  <span className="sr-only">Eliminar</span>
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ContactoFormDialog
        clienteId={clienteId}
        open={formOpen}
        onOpenChange={setFormOpen}
        contacto={editando}
      />

      <AlertDialog
        open={Boolean(aEliminar)}
        onOpenChange={(o) => !o && setAEliminar(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar contacto?</AlertDialogTitle>
            <AlertDialogDescription>
              Vas a eliminar a{" "}
              <span className="font-medium text-foreground">
                {aEliminar?.nombre}
              </span>
              . Esta acción no se puede deshacer.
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
