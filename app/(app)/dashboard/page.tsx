import Link from "next/link";
import {
  Users,
  Briefcase,
  Clock,
  AlertTriangle,
  CalendarClock,
  AlertCircle,
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/dashboard/stat-card";
import { TrabajoEstadoBadge } from "@/components/trabajos/trabajo-estado-badge";
import { PrioridadBadge } from "@/components/trabajos/prioridad-badge";
import { createClient } from "@/lib/supabase/server";
import { formatFecha, diasHasta } from "@/lib/format";
import {
  ESTADOS_TRABAJO,
  type EstadoTrabajo,
  type TrabajoConCliente,
} from "@/lib/types";

export const dynamic = "force-dynamic";

// Estados que se consideran "abiertos" (trabajo en curso).
const ESTADOS_ABIERTOS: EstadoTrabajo[] = [
  "Pendiente",
  "En progreso",
  "En espera",
];

function inicioDeMes(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`;
}

export default async function DashboardPage() {
  const configurado =
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  if (!configurado) {
    return (
      <Aviso
        tono="amber"
        titulo="Falta configurar Supabase"
        detalle="Creá el archivo .env.local con tus claves (ver README.md) y reiniciá el servidor."
      />
    );
  }

  const supabase = createClient();

  const [
    { count: clientesActivos },
    { data: trabajosData, error },
    { data: registrosMes },
  ] = await Promise.all([
    supabase
      .from("clientes")
      .select("*", { count: "exact", head: true })
      .eq("estado", "Activo"),
    supabase
      .from("trabajos")
      .select("*, clientes(razon_social)")
      .order("fecha_limite", { ascending: true }),
    supabase
      .from("registros_trabajo")
      .select("horas")
      .gte("fecha", inicioDeMes()),
  ]);

  if (error) {
    return (
      <Aviso
        tono="red"
        titulo="No pude leer los datos"
        detalle={`Revisá que hayas corrido supabase/schema.sql. Detalle: ${error.message}`}
      />
    );
  }

  const trabajos = (trabajosData ?? []) as TrabajoConCliente[];

  // Conteo por estado.
  const conteoEstado = Object.fromEntries(
    ESTADOS_TRABAJO.map((e) => [e, 0])
  ) as Record<EstadoTrabajo, number>;
  trabajos.forEach((t) => {
    conteoEstado[t.estado] = (conteoEstado[t.estado] ?? 0) + 1;
  });

  const abiertos = trabajos.filter((t) => ESTADOS_ABIERTOS.includes(t.estado));

  // Próximos vencimientos: abiertos con fecha límite, ordenados (los más cercanos primero).
  const proximosVencimientos = abiertos
    .filter((t) => t.fecha_limite)
    .slice(0, 8);

  // Trabajos abiertos agrupados por cliente.
  const porCliente = new Map<
    string,
    { nombre: string; trabajos: TrabajoConCliente[] }
  >();
  abiertos.forEach((t) => {
    const key = t.cliente_id;
    const nombre = t.clientes?.razon_social ?? "Sin cliente";
    if (!porCliente.has(key)) porCliente.set(key, { nombre, trabajos: [] });
    porCliente.get(key)!.trabajos.push(t);
  });
  const grupos = Array.from(porCliente.entries()).sort((a, b) =>
    a[1].nombre.localeCompare(b[1].nombre, "es")
  );

  // Horas registradas en el mes.
  const horasMes = (registrosMes ?? []).reduce(
    (acc, r) => acc + (r.horas ?? 0),
    0
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Vista general de tu actividad.
        </p>
      </div>

      {/* Métricas principales */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          titulo="Clientes activos"
          valor={clientesActivos ?? 0}
          icon={Users}
          href="/clientes"
        />
        <StatCard
          titulo="Trabajos abiertos"
          valor={abiertos.length}
          icon={Briefcase}
          detalle={`${trabajos.length} en total`}
          href="/trabajos"
        />
        <StatCard
          titulo="Vencen en 7 días"
          valor={
            abiertos.filter((t) => {
              const d = diasHasta(t.fecha_limite);
              return d !== null && d >= 0 && d <= 7;
            }).length
          }
          icon={CalendarClock}
        />
        <StatCard
          titulo="Horas del mes"
          valor={horasMes}
          icon={Clock}
          detalle="Registradas en la bitácora"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Trabajos por estado */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-base">Trabajos por estado</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {trabajos.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Todavía no cargaste trabajos.
              </p>
            ) : (
              ESTADOS_TRABAJO.map((e) => (
                <div
                  key={e}
                  className="flex items-center justify-between text-sm"
                >
                  <TrabajoEstadoBadge estado={e} />
                  <span className="font-medium">{conteoEstado[e]}</span>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Próximos vencimientos */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Próximos vencimientos</CardTitle>
          </CardHeader>
          <CardContent>
            {proximosVencimientos.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No hay trabajos abiertos con fecha límite.
              </p>
            ) : (
              <ul className="divide-y">
                {proximosVencimientos.map((t) => {
                  const dias = diasHasta(t.fecha_limite);
                  const vencido = dias !== null && dias < 0;
                  const urgente = dias !== null && dias >= 0 && dias <= 3;
                  return (
                    <li key={t.id}>
                      <Link
                        href={`/trabajos/${t.id}`}
                        className="flex items-center justify-between gap-3 py-2.5 transition-colors hover:bg-muted/50"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">
                            {t.titulo}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {t.clientes?.razon_social ?? "—"}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-3 text-right">
                          <span
                            className={
                              vencido
                                ? "text-xs font-medium text-red-600"
                                : urgente
                                  ? "text-xs font-medium text-amber-600"
                                  : "text-xs text-muted-foreground"
                            }
                          >
                            {(vencido || urgente) && (
                              <AlertTriangle className="mr-1 inline h-3 w-3" />
                            )}
                            {formatFecha(t.fecha_limite)}
                            {dias !== null && (
                              <span className="block">
                                {vencido
                                  ? `Hace ${Math.abs(dias)} d`
                                  : dias === 0
                                    ? "Hoy"
                                    : `En ${dias} d`}
                              </span>
                            )}
                          </span>
                          <PrioridadBadge prioridad={t.prioridad} />
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Trabajos abiertos por cliente */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Trabajos abiertos por cliente
          </CardTitle>
        </CardHeader>
        <CardContent>
          {grupos.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No tenés trabajos abiertos.
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {grupos.map(([id, grupo]) => (
                <div key={id} className="rounded-lg border p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <Link
                      href={`/clientes/${id}`}
                      className="truncate font-medium hover:underline"
                    >
                      {grupo.nombre}
                    </Link>
                    <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-xs font-medium">
                      {grupo.trabajos.length}
                    </span>
                  </div>
                  <ul className="space-y-1.5">
                    {grupo.trabajos.map((t) => (
                      <li key={t.id}>
                        <Link
                          href={`/trabajos/${t.id}`}
                          className="flex items-center justify-between gap-2 text-sm hover:underline"
                        >
                          <span className="truncate">{t.titulo}</span>
                          <TrabajoEstadoBadge estado={t.estado} />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function Aviso({
  tono,
  titulo,
  detalle,
}: {
  tono: "amber" | "red";
  titulo: string;
  detalle: string;
}) {
  const estilos =
    tono === "amber"
      ? "border-amber-300 bg-amber-50 text-amber-900"
      : "border-red-300 bg-red-50 text-red-900";
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">Vista general de tu actividad.</p>
      </div>
      <Card className={estilos}>
        <CardContent className="flex gap-3 p-4">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <div className="text-sm">
            <p className="font-medium">{titulo}</p>
            <p>{detalle}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
