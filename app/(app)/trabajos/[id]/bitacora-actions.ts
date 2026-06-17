"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";

export type RegistroInput = {
  fecha: string;
  descripcion: string;
  horas: number | null;
  facturable: boolean;
};

export type ActionResult = { ok: true } | { ok: false; error: string };

function normalizar(data: RegistroInput) {
  return {
    fecha: data.fecha,
    descripcion: data.descripcion.trim(),
    horas:
      data.horas === null || Number.isNaN(data.horas) ? null : data.horas,
    facturable: data.facturable,
  };
}

function validar(data: RegistroInput): string | null {
  if (!data.fecha) return "La fecha es obligatoria.";
  if (!data.descripcion?.trim()) return "La descripción es obligatoria.";
  if (data.horas !== null && (Number.isNaN(data.horas) || data.horas < 0))
    return "Las horas deben ser un número válido.";
  return null;
}

export async function crearRegistro(
  trabajoId: string,
  data: RegistroInput
): Promise<ActionResult> {
  const err = validar(data);
  if (err) return { ok: false, error: err };

  const supabase = createClient();
  const { error } = await supabase
    .from("registros_trabajo")
    .insert({ trabajo_id: trabajoId, ...normalizar(data) });

  if (error) return { ok: false, error: error.message };

  revalidatePath(`/trabajos/${trabajoId}`);
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function actualizarRegistro(
  registroId: string,
  trabajoId: string,
  data: RegistroInput
): Promise<ActionResult> {
  const err = validar(data);
  if (err) return { ok: false, error: err };

  const supabase = createClient();
  const { error } = await supabase
    .from("registros_trabajo")
    .update(normalizar(data))
    .eq("id", registroId);

  if (error) return { ok: false, error: error.message };

  revalidatePath(`/trabajos/${trabajoId}`);
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function eliminarRegistro(
  registroId: string,
  trabajoId: string
): Promise<ActionResult> {
  const supabase = createClient();
  const { error } = await supabase
    .from("registros_trabajo")
    .delete()
    .eq("id", registroId);

  if (error) return { ok: false, error: error.message };

  revalidatePath(`/trabajos/${trabajoId}`);
  revalidatePath("/dashboard");
  return { ok: true };
}
