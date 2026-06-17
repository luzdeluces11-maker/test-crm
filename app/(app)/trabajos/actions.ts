"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import type { EstadoTrabajo, Prioridad, TipoTrabajo } from "@/lib/types";

export type TrabajoInput = {
  cliente_id: string;
  titulo: string;
  descripcion: string | null;
  tipo: TipoTrabajo;
  area_tecnologia: string | null;
  estado: EstadoTrabajo;
  prioridad: Prioridad;
  fecha_inicio: string | null;
  fecha_limite: string | null;
  fecha_fin: string | null;
};

export type ActionResult =
  | { ok: true; id?: string }
  | { ok: false; error: string };

function normalizar(data: TrabajoInput) {
  const limpiar = (v: string | null) => {
    const t = (v ?? "").trim();
    return t === "" ? null : t;
  };
  return {
    cliente_id: data.cliente_id,
    titulo: data.titulo.trim(),
    descripcion: limpiar(data.descripcion),
    tipo: data.tipo,
    area_tecnologia: limpiar(data.area_tecnologia),
    estado: data.estado,
    prioridad: data.prioridad,
    fecha_inicio: limpiar(data.fecha_inicio),
    fecha_limite: limpiar(data.fecha_limite),
    fecha_fin: limpiar(data.fecha_fin),
  };
}

function validar(data: TrabajoInput): string | null {
  if (!data.cliente_id) return "Tenés que elegir un cliente.";
  if (!data.titulo?.trim()) return "El título es obligatorio.";
  return null;
}

export async function crearTrabajo(
  data: TrabajoInput
): Promise<ActionResult> {
  const err = validar(data);
  if (err) return { ok: false, error: err };

  const supabase = createClient();
  const { data: inserted, error } = await supabase
    .from("trabajos")
    .insert(normalizar(data))
    .select("id")
    .single();

  if (error) return { ok: false, error: error.message };

  revalidatePath("/trabajos");
  revalidatePath("/dashboard");
  revalidatePath(`/clientes/${data.cliente_id}`);
  return { ok: true, id: inserted?.id };
}

export async function actualizarTrabajo(
  id: string,
  data: TrabajoInput
): Promise<ActionResult> {
  const err = validar(data);
  if (err) return { ok: false, error: err };

  const supabase = createClient();
  const { error } = await supabase
    .from("trabajos")
    .update(normalizar(data))
    .eq("id", id);

  if (error) return { ok: false, error: error.message };

  revalidatePath("/trabajos");
  revalidatePath(`/trabajos/${id}`);
  revalidatePath("/dashboard");
  revalidatePath(`/clientes/${data.cliente_id}`);
  return { ok: true };
}

export async function eliminarTrabajo(id: string): Promise<ActionResult> {
  const supabase = createClient();
  const { error } = await supabase.from("trabajos").delete().eq("id", id);

  if (error) return { ok: false, error: error.message };

  revalidatePath("/trabajos");
  revalidatePath("/dashboard");
  return { ok: true };
}
