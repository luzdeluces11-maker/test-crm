import { ClientesTable } from "@/components/clientes/clientes-table";
import { createClient } from "@/lib/supabase/server";
import type { Cliente } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function ClientesPage() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("clientes")
    .select("*")
    .order("razon_social", { ascending: true });

  const clientes = (data ?? []) as Cliente[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Clientes</h1>
        <p className="text-muted-foreground">
          Alta, edición y listado de tus clientes.
        </p>
      </div>

      {error ? (
        <div className="rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-900">
          No pude cargar los clientes: {error.message}
        </div>
      ) : (
        <ClientesTable clientes={clientes} />
      )}
    </div>
  );
}
