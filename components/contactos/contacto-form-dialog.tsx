"use client";

import { useEffect, useState, useTransition } from "react";
import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import type { Contacto } from "@/lib/types";
import {
  crearContacto,
  actualizarContacto,
  type ContactoInput,
} from "@/app/(app)/clientes/[id]/contactos-actions";

type Props = {
  clienteId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  contacto?: Contacto | null;
};

const VACIO: ContactoInput = {
  nombre: "",
  rol: "",
  email: "",
  telefono: "",
  principal: false,
};

export function ContactoFormDialog({
  clienteId,
  open,
  onOpenChange,
  contacto,
}: Props) {
  const [form, setForm] = useState<ContactoInput>(VACIO);
  const [pending, startTransition] = useTransition();
  const esEdicion = Boolean(contacto);

  useEffect(() => {
    if (!open) return;
    if (contacto) {
      setForm({
        nombre: contacto.nombre,
        rol: contacto.rol ?? "",
        email: contacto.email ?? "",
        telefono: contacto.telefono ?? "",
        principal: contacto.principal,
      });
    } else {
      setForm(VACIO);
    }
  }, [open, contacto]);

  function set<K extends keyof ContactoInput>(key: K, value: ContactoInput[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.nombre.trim()) {
      toast.error("El nombre del contacto es obligatorio.");
      return;
    }

    startTransition(async () => {
      const res = contacto
        ? await actualizarContacto(contacto.id, clienteId, form)
        : await crearContacto(clienteId, form);

      if (res.ok) {
        toast.success(esEdicion ? "Contacto actualizado." : "Contacto agregado.");
        onOpenChange(false);
      } else {
        toast.error(res.error);
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>
            {esEdicion ? "Editar contacto" : "Nuevo contacto"}
          </DialogTitle>
          <DialogDescription>
            Datos de la persona de contacto en este cliente.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="nombre">Nombre *</Label>
            <Input
              id="nombre"
              value={form.nombre}
              onChange={(e) => set("nombre", e.target.value)}
              placeholder="Ej. Juan Pérez"
              autoFocus
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="rol">Rol / Cargo</Label>
            <Input
              id="rol"
              value={form.rol ?? ""}
              onChange={(e) => set("rol", e.target.value)}
              placeholder="Ej. Gerente de Sistemas"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={form.email ?? ""}
                onChange={(e) => set("email", e.target.value)}
                placeholder="juan@empresa.com"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="telefono">Teléfono</Label>
              <Input
                id="telefono"
                value={form.telefono ?? ""}
                onChange={(e) => set("telefono", e.target.value)}
                placeholder="+54 9 11 ..."
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm">
            <Checkbox
              checked={form.principal}
              onCheckedChange={(v) => set("principal", v === true)}
            />
            Marcar como contacto principal
          </label>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={pending}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={pending}>
              {pending
                ? "Guardando..."
                : esEdicion
                  ? "Guardar cambios"
                  : "Agregar contacto"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
