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
import { Checkbox } from "@/components/ui/checkbox";
import type { RegistroTrabajo } from "@/lib/types";
import {
  crearRegistro,
  actualizarRegistro,
  type RegistroInput,
} from "@/app/(app)/trabajos/[id]/bitacora-actions";

type Props = {
  trabajoId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  registro?: RegistroTrabajo | null;
};

function hoy() {
  const d = new Date();
  const mes = String(d.getMonth() + 1).padStart(2, "0");
  const dia = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mes}-${dia}`;
}

type FormState = {
  fecha: string;
  descripcion: string;
  horas: string; // se mantiene como texto en el input
  facturable: boolean;
};

export function RegistroFormDialog({
  trabajoId,
  open,
  onOpenChange,
  registro,
}: Props) {
  const [form, setForm] = useState<FormState>({
    fecha: hoy(),
    descripcion: "",
    horas: "",
    facturable: false,
  });
  const [pending, startTransition] = useTransition();
  const esEdicion = Boolean(registro);

  useEffect(() => {
    if (!open) return;
    if (registro) {
      setForm({
        fecha: registro.fecha,
        descripcion: registro.descripcion,
        horas: registro.horas !== null ? String(registro.horas) : "",
        facturable: registro.facturable,
      });
    } else {
      setForm({ fecha: hoy(), descripcion: "", horas: "", facturable: false });
    }
  }, [open, registro]);

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.descripcion.trim()) {
      toast.error("La descripción es obligatoria.");
      return;
    }

    const payload: RegistroInput = {
      fecha: form.fecha,
      descripcion: form.descripcion,
      horas: form.horas.trim() === "" ? null : Number(form.horas),
      facturable: form.facturable,
    };

    startTransition(async () => {
      const res = registro
        ? await actualizarRegistro(registro.id, trabajoId, payload)
        : await crearRegistro(trabajoId, payload);

      if (res.ok) {
        toast.success(esEdicion ? "Entrada actualizada." : "Entrada agregada.");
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
            {esEdicion ? "Editar entrada" : "Nueva entrada"}
          </DialogTitle>
          <DialogDescription>
            Registrá lo que hiciste en este trabajo.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="fecha">Fecha *</Label>
            <Input
              id="fecha"
              type="date"
              value={form.fecha}
              onChange={(e) => set("fecha", e.target.value)}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="descripcion">Descripción *</Label>
            <Textarea
              id="descripcion"
              value={form.descripcion}
              onChange={(e) => set("descripcion", e.target.value)}
              placeholder="Qué hiciste, avances, decisiones..."
              rows={3}
              autoFocus
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="horas">Horas dedicadas (opcional)</Label>
            <Input
              id="horas"
              type="number"
              step="0.25"
              min="0"
              value={form.horas}
              onChange={(e) => set("horas", e.target.value)}
              placeholder="Ej. 2.5"
              className="w-32"
            />
          </div>

          <label className="flex items-center gap-2 text-sm">
            <Checkbox
              checked={form.facturable}
              onCheckedChange={(v) => set("facturable", v === true)}
            />
            Marcar como facturable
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
                  : "Agregar entrada"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
