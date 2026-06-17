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
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ESTADOS_CLIENTE, type Cliente, type EstadoCliente } from "@/lib/types";
import {
  crearCliente,
  actualizarCliente,
  type ClienteInput,
} from "@/app/(app)/clientes/actions";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Si viene un cliente, el diálogo edita; si es null, da de alta. */
  cliente?: Cliente | null;
};

const VACIO: ClienteInput = {
  razon_social: "",
  cuit: "",
  rubro: "",
  sitio_web: "",
  direccion: "",
  estado: "Prospecto",
  notas: "",
};

export function ClienteFormDialog({ open, onOpenChange, cliente }: Props) {
  const [form, setForm] = useState<ClienteInput>(VACIO);
  const [pending, startTransition] = useTransition();
  const esEdicion = Boolean(cliente);

  // Cargar los datos al abrir (edición) o limpiar (alta).
  useEffect(() => {
    if (!open) return;
    if (cliente) {
      setForm({
        razon_social: cliente.razon_social,
        cuit: cliente.cuit ?? "",
        rubro: cliente.rubro ?? "",
        sitio_web: cliente.sitio_web ?? "",
        direccion: cliente.direccion ?? "",
        estado: cliente.estado,
        notas: cliente.notas ?? "",
      });
    } else {
      setForm(VACIO);
    }
  }, [open, cliente]);

  function set<K extends keyof ClienteInput>(key: K, value: ClienteInput[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.razon_social.trim()) {
      toast.error("La razón social es obligatoria.");
      return;
    }

    startTransition(async () => {
      const res = cliente
        ? await actualizarCliente(cliente.id, form)
        : await crearCliente(form);

      if (res.ok) {
        toast.success(esEdicion ? "Cliente actualizado." : "Cliente creado.");
        onOpenChange(false);
      } else {
        toast.error(res.error);
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[560px]">
        <DialogHeader>
          <DialogTitle>
            {esEdicion ? "Editar cliente" : "Nuevo cliente"}
          </DialogTitle>
          <DialogDescription>
            {esEdicion
              ? "Modificá los datos y guardá los cambios."
              : "Completá los datos del cliente. Solo la razón social es obligatoria."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="razon_social">Razón social / Nombre *</Label>
            <Input
              id="razon_social"
              value={form.razon_social}
              onChange={(e) => set("razon_social", e.target.value)}
              placeholder="Ej. Acme S.A."
              autoFocus
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="cuit">CUIT</Label>
              <Input
                id="cuit"
                value={form.cuit ?? ""}
                onChange={(e) => set("cuit", e.target.value)}
                placeholder="30-12345678-9"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="rubro">Rubro</Label>
              <Input
                id="rubro"
                value={form.rubro ?? ""}
                onChange={(e) => set("rubro", e.target.value)}
                placeholder="Ej. Retail, Salud, Software"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="sitio_web">Sitio web</Label>
              <Input
                id="sitio_web"
                value={form.sitio_web ?? ""}
                onChange={(e) => set("sitio_web", e.target.value)}
                placeholder="https://..."
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="estado">Estado</Label>
              <Select
                value={form.estado}
                onValueChange={(v) => set("estado", v as EstadoCliente)}
              >
                <SelectTrigger id="estado">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ESTADOS_CLIENTE.map((e) => (
                    <SelectItem key={e} value={e}>
                      {e}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="direccion">Dirección</Label>
            <Input
              id="direccion"
              value={form.direccion ?? ""}
              onChange={(e) => set("direccion", e.target.value)}
              placeholder="Calle, número, ciudad"
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="notas">Notas</Label>
            <Textarea
              id="notas"
              value={form.notas ?? ""}
              onChange={(e) => set("notas", e.target.value)}
              placeholder="Información adicional, contexto, etc."
              rows={3}
            />
          </div>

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
                  : "Crear cliente"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
