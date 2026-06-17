import { TrabajosTable } from "@/components/trabajos/trabajos-table";
import { createClient } from "@/lib/supabase/server";
import type { TrabajoConCliente } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function TrabajosPage() {
  const supabase = createClient();

  const [{ data: trabajosData, error }, { data: clientesData }] =
    await Promise.all([
      supabase
        .from("trabajos")
        .select("*, clientes(razon_social)")
        .order("created_at", { ascending: false }),
      supabase
        .from("clientes")
        .select("id, razon_social")
        .order("razon_social", { ascending: true }),
    ]);

  const trabajos = (trabajosData ?? []) as TrabajoConCliente[];
  const clientes = clientesData ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Trabajos</h1>
        <p className="text-muted-foreground">
          Todos tus trabajos y proyectos, con filtros tipo planilla.
        </p>
      </div>

      {error ? (
        <div className="rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-900">
          No pude cargar los trabajos: {error.message}
        </div>
      ) : (
        <TrabajosTable trabajos={trabajos} clientes={clientes} />
      )}
    </div>
  );
}
