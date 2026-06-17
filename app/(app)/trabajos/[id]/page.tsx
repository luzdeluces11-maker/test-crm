import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Building2, Calendar, Flag, Tag, Layers } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { TrabajoEstadoBadge } from "@/components/trabajos/trabajo-estado-badge";
import { PrioridadBadge } from "@/components/trabajos/prioridad-badge";
import { TrabajoAcciones } from "@/components/trabajos/trabajo-acciones";
import { BitacoraList } from "@/components/bitacora/bitacora-list";
import { createClient } from "@/lib/supabase/server";
import { formatFecha } from "@/lib/format";
import type { RegistroTrabajo, TrabajoConCliente } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function TrabajoDetallePage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = createClient();

  const { data: trabajo } = await supabase
    .from("trabajos")
    .select("*, clientes(razon_social)")
    .eq("id", params.id)
    .maybeSingle();

  if (!trabajo) notFound();

  const [{ data: registrosData }, { data: clientesData }] = await Promise.all([
    supabase
      .from("registros_trabajo")
      .select("*")
      .eq("trabajo_id", params.id)
      .order("fecha", { ascending: false })
      .order("created_at", { ascending: false }),
    supabase
      .from("clientes")
      .select("id, razon_social")
      .order("razon_social", { ascending: true }),
  ]);

  const t = trabajo as TrabajoConCliente;
  const registros = (registrosData ?? []) as RegistroTrabajo[];
  const clientes = clientesData ?? [];

  return (
    <div className="space-y-6">
      <Link
        href="/trabajos"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Volver a trabajos
      </Link>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight">{t.titulo}</h1>
          <div className="flex flex-wrap items-center gap-2">
            <TrabajoEstadoBadge estado={t.estado} />
            <PrioridadBadge prioridad={t.prioridad} />
            <Link
              href={`/clientes/${t.cliente_id}`}
              className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
            >
              <Building2 className="h-3.5 w-3.5" />
              {t.clientes?.razon_social ?? "Cliente"}
            </Link>
          </div>
        </div>
        <TrabajoAcciones trabajo={t} clientes={clientes} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Datos del trabajo */}
        <Card className="lg:col-span-1">
          <CardContent className="space-y-3 p-6 text-sm">
            <Dato icon={Tag} label="Tipo" valor={t.tipo} />
            <Dato icon={Layers} label="Área / Tecnología" valor={t.area_tecnologia} />
            <Dato icon={Flag} label="Prioridad" valor={t.prioridad} />
            <div className="border-t pt-3" />
            <Dato icon={Calendar} label="Inicio" valor={formatFecha(t.fecha_inicio)} />
            <Dato
              icon={Calendar}
              label="Fecha límite"
              valor={formatFecha(t.fecha_limite)}
            />
            <Dato
              icon={Calendar}
              label="Finalización"
              valor={formatFecha(t.fecha_fin)}
            />
            {t.descripcion && (
              <div className="border-t pt-3">
                <p className="mb-1 font-medium">Descripción</p>
                <p className="whitespace-pre-wrap text-muted-foreground">
                  {t.descripcion}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Bitácora */}
        <div className="lg:col-span-2">
          <Card>
            <CardContent className="p-6">
              <BitacoraList trabajoId={t.id} registros={registros} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Dato({
  icon: Icon,
  label,
  valor,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  valor: string | null;
}) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="break-words">{valor && valor !== "—" ? valor : "—"}</p>
      </div>
    </div>
  );
}
