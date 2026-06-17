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
import {
  ESTADOS_TRABAJO,
  PRIORIDADES,
  TIPOS_TRABAJO,
  type EstadoTrabajo,
  type Prioridad,
  type TipoTrabajo,
  type Trabajo,
} from "@/lib/types";
import {
  crearTrabajo,
  actualizarTrabajo,
  type TrabajoInput,
} from "@/app/(app)/trabajos/actions";

export type ClienteOpcion = { id: string; razon_social: string };

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  clientes: ClienteOpcion[];
  trabajo?: Trabajo | null;
  /** Pre-selecciona un cliente al dar de alta (desde la ficha de un cliente). */
  defaultClienteId?: string;
};

function vacio(defaultClienteId?: string): TrabajoInput {
  return {
    cliente_id: defaultClienteId ?? "",
    titulo: "",
    descripcion: "",
    tipo: "Consultoría",
    area_tecnologia: "",
    estado: "Pendiente",
    prioridad: "Media",
    fecha_inicio: "",
    fecha_limite: "",
    fecha_fin: "",
  };
}

export function TrabajoFormDialog({
  open,
  onOpenChange,
  clientes,
  trabajo,
  defaultClienteId,
}: Props) {
  const [form, setForm] = useState<TrabajoInput>(vacio(defaultClienteId));
  const [pending, startTransition] = useTransition();
  const esEdicion = Boolean(trabajo);

  useEffect(() => {
    if (!open) return;
    if (trabajo) {
      setForm({
        cliente_id: trabajo.cliente_id,
        titulo: trabajo.titulo,
        descripcion: trabajo.descripcion ?? "",
        tipo: trabajo.tipo,
        area_tecnologia: trabajo.area_tecnologia ?? "",
        estado: trabajo.estado,
        prioridad: trabajo.prioridad,
        fecha_inicio: trabajo.fecha_inicio ?? "",
        fecha_limite: trabajo.fecha_limite ?? "",
        fecha_fin: trabajo.fecha_fin ?? "",
      });
    } else {
      setForm(vacio(defaultClienteId));
    }
  }, [open, trabajo, defaultClienteId]);

  function set<K extends keyof TrabajoInput>(key: K, value: TrabajoInput[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.cliente_id) {
      toast.error("Tenés que elegir un cliente.");
      return;
    }
    if (!form.titulo.trim()) {
      toast.error("El título es obligatorio.");
      return;
    }

    startTransition(async () => {
      const res = trabajo
        ? await actualizarTrabajo(trabajo.id, form)
        : await crearTrabajo(form);

      if (res.ok) {
        toast.success(esEdicion ? "Trabajo actualizado." : "Trabajo creado.");
        onOpenChange(false);
      } else {
        toast.error(res.error);
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[620px]">
        <DialogHeader>
          <DialogTitle>
            {esEdicion ? "Editar trabajo" : "Nuevo trabajo"}
          </DialogTitle>
          <DialogDescription>
            Cliente y título son obligatorios. El resto es opcional.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="cliente_id">Cliente *</Label>
            <Select
              value={form.cliente_id}
              onValueChange={(v) => set("cliente_id", v)}
              disabled={Boolean(defaultClienteId) && !esEdicion}
            >
              <SelectTrigger id="cliente_id">
                <SelectValue placeholder="Elegí un cliente" />
              </SelectTrigger>
              <SelectContent>
                {clientes.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.razon_social}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="titulo">Título *</Label>
            <Input
              id="titulo"
              value={form.titulo}
              onChange={(e) => set("titulo", e.target.value)}
              placeholder="Ej. Migración del ERP"
              autoFocus
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="descripcion">Descripción</Label>
            <Textarea
              id="descripcion"
              value={form.descripcion ?? ""}
              onChange={(e) => set("descripcion", e.target.value)}
              rows={3}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="tipo">Tipo</Label>
              <Select
                value={form.tipo}
                onValueChange={(v) => set("tipo", v as TipoTrabajo)}
              >
                <SelectTrigger id="tipo">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TIPOS_TRABAJO.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="area_tecnologia">Área / Tecnología</Label>
              <Input
                id="area_tecnologia"
                value={form.area_tecnologia ?? ""}
                onChange={(e) => set("area_tecnologia", e.target.value)}
                placeholder="Ej. SAP, .NET, Power BI"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="estado">Estado</Label>
              <Select
                value={form.estado}
                onValueChange={(v) => set("estado", v as EstadoTrabajo)}
              >
                <SelectTrigger id="estado">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ESTADOS_TRABAJO.map((e) => (
                    <SelectItem key={e} value={e}>
                      {e}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="prioridad">Prioridad</Label>
              <Select
                value={form.prioridad}
                onValueChange={(v) => set("prioridad", v as Prioridad)}
              >
                <SelectTrigger id="prioridad">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PRIORIDADES.map((p) => (
                    <SelectItem key={p} value={p}>
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="grid gap-2">
              <Label htmlFor="fecha_inicio">Inicio</Label>
              <Input
                id="fecha_inicio"
                type="date"
                value={form.fecha_inicio ?? ""}
                onChange={(e) => set("fecha_inicio", e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="fecha_limite">Fecha límite</Label>
              <Input
                id="fecha_limite"
                type="date"
                value={form.fecha_limite ?? ""}
                onChange={(e) => set("fecha_limite", e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="fecha_fin">Finalización</Label>
              <Input
                id="fecha_fin"
                type="date"
                value={form.fecha_fin ?? ""}
                onChange={(e) => set("fecha_fin", e.target.value)}
              />
            </div>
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
                  : "Crear trabajo"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
