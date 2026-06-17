"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";

export type ContactoInput = {
  nombre: string;
  rol: string | null;
  email: string | null;
  telefono: string | null;
  principal: boolean;
};

export type ActionResult = { ok: true } | { ok: false; error: string };

function normalizar(data: ContactoInput) {
  const limpiar = (v: string | null) => {
    const t = (v ?? "").trim();
    return t === "" ? null : t;
  };
  return {
    nombre: data.nombre.trim(),
    rol: limpiar(data.rol),
    email: limpiar(data.email),
    telefono: limpiar(data.telefono),
    principal: data.principal,
  };
}

/** Si este contacto es principal, desmarca a los demás del mismo cliente. */
async function desmarcarOtrosPrincipales(
  supabase: ReturnType<typeof createClient>,
  clienteId: string,
  exceptoId?: string
) {
  let query = supabase
    .from("contactos")
    .update({ principal: false })
    .eq("cliente_id", clienteId)
    .eq("principal", true);
  if (exceptoId) query = query.neq("id", exceptoId);
  await query;
}

export async function crearContacto(
  clienteId: string,
  data: ContactoInput
): Promise<ActionResult> {
  if (!data.nombre?.trim()) {
    return { ok: false, error: "El nombre del contacto es obligatorio." };
  }

  const supabase = createClient();

  if (data.principal) {
    await desmarcarOtrosPrincipales(supabase, clienteId);
  }

  const { error } = await supabase
    .from("contactos")
    .insert({ cliente_id: clienteId, ...normalizar(data) });

  if (error) return { ok: false, error: error.message };

  revalidatePath(`/clientes/${clienteId}`);
  return { ok: true };
}

export async function actualizarContacto(
  contactoId: string,
  clienteId: string,
  data: ContactoInput
): Promise<ActionResult> {
  if (!data.nombre?.trim()) {
    return { ok: false, error: "El nombre del contacto es obligatorio." };
  }

  const supabase = createClient();

  if (data.principal) {
    await desmarcarOtrosPrincipales(supabase, clienteId, contactoId);
  }

  const { error } = await supabase
    .from("contactos")
    .update(normalizar(data))
    .eq("id", contactoId);

  if (error) return { ok: false, error: error.message };

  revalidatePath(`/clientes/${clienteId}`);
  return { ok: true };
}

export async function eliminarContacto(
  contactoId: string,
  clienteId: string
): Promise<ActionResult> {
  const supabase = createClient();
  const { error } = await supabase
    .from("contactos")
    .delete()
    .eq("id", contactoId);

  if (error) return { ok: false, error: error.message };

  revalidatePath(`/clientes/${clienteId}`);
  return { ok: true };
}
