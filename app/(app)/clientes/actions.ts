"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import type { EstadoCliente } from "@/lib/types";

export type ClienteInput = {
  razon_social: string;
  cuit: string | null;
  rubro: string | null;
  sitio_web: string | null;
  direccion: string | null;
  estado: EstadoCliente;
  notas: string | null;
};

export type ActionResult = { ok: true } | { ok: false; error: string };

/** Pasa strings vacíos a null y recorta espacios. */
function normalizar(data: ClienteInput) {
  const limpiar = (v: string | null) => {
    const t = (v ?? "").trim();
    return t === "" ? null : t;
  };
  return {
    razon_social: data.razon_social.trim(),
    cuit: limpiar(data.cuit),
    rubro: limpiar(data.rubro),
    sitio_web: limpiar(data.sitio_web),
    direccion: limpiar(data.direccion),
    estado: data.estado,
    notas: limpiar(data.notas),
  };
}

export async function crearCliente(
  data: ClienteInput
): Promise<ActionResult> {
  if (!data.razon_social?.trim()) {
    return { ok: false, error: "La razón social es obligatoria." };
  }

  const supabase = createClient();
  const { error } = await supabase.from("clientes").insert(normalizar(data));

  if (error) return { ok: false, error: error.message };

  revalidatePath("/clientes");
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function actualizarCliente(
  id: string,
  data: ClienteInput
): Promise<ActionResult> {
  if (!data.razon_social?.trim()) {
    return { ok: false, error: "La razón social es obligatoria." };
  }

  const supabase = createClient();
  const { error } = await supabase
    .from("clientes")
    .update(normalizar(data))
    .eq("id", id);

  if (error) return { ok: false, error: error.message };

  revalidatePath("/clientes");
  revalidatePath(`/clientes/${id}`);
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function eliminarCliente(id: string): Promise<ActionResult> {
  const supabase = createClient();
  const { error } = await supabase.from("clientes").delete().eq("id", id);

  if (error) return { ok: false, error: error.message };

  revalidatePath("/clientes");
  revalidatePath("/dashboard");
  return { ok: true };
}
