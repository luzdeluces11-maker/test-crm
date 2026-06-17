import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Globe, MapPin, Hash, Building2 } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { ClienteEstadoBadge } from "@/components/clientes/cliente-estado-badge";
import { ClienteAcciones } from "@/components/clientes/cliente-acciones";
import { ContactosList } from "@/components/contactos/contactos-list";
import { TrabajosDeCliente } from "@/components/trabajos/trabajos-de-cliente";
import { createClient } from "@/lib/supabase/server";
import type { Cliente, Contacto, Trabajo } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function ClienteDetallePage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = createClient();

  const { data: cliente } = await supabase
    .from("clientes")
    .select("*")
    .eq("id", params.id)
    .maybeSingle();

  if (!cliente) notFound();

  const [{ data: contactosData }, { data: trabajosData }] = await Promise.all([
    supabase
      .from("contactos")
      .select("*")
      .eq("cliente_id", params.id)
      .order("principal", { ascending: false })
      .order("nombre", { ascending: true }),
    supabase
      .from("trabajos")
      .select("*")
      .eq("cliente_id", params.id)
      .order("created_at", { ascending: false }),
  ]);

  const c = cliente as Cliente;
  const contactos = (contactosData ?? []) as Contacto[];
  const trabajos = (trabajosData ?? []) as Trabajo[];

  return (
    <div className="space-y-6">
      <Link
        href="/clientes"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Volver a clientes
      </Link>

      {/* Encabezado */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight">
              {c.razon_social}
            </h1>
            <ClienteEstadoBadge estado={c.estado} />
          </div>
          {c.rubro && (
            <p className="text-muted-foreground">{c.rubro}</p>
          )}
        </div>
        <ClienteAcciones cliente={c} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Datos del cliente */}
        <Card className="lg:col-span-1">
          <CardContent className="space-y-3 p-6 text-sm">
            <Dato icon={Hash} label="CUIT" valor={c.cuit} />
            <Dato icon={Building2} label="Rubro" valor={c.rubro} />
            <Dato
              icon={Globe}
              label="Sitio web"
              valor={c.sitio_web}
              esLink
            />
            <Dato icon={MapPin} label="Dirección" valor={c.direccion} />
            {c.notas && (
              <div className="border-t pt-3">
                <p className="mb-1 font-medium">Notas</p>
                <p className="whitespace-pre-wrap text-muted-foreground">
                  {c.notas}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Contactos + (futuro) trabajos */}
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardContent className="p-6">
              <ContactosList clienteId={c.id} contactos={contactos} />
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <TrabajosDeCliente
                clienteId={c.id}
                clienteNombre={c.razon_social}
                trabajos={trabajos}
              />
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
  esLink,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  valor: string | null;
  esLink?: boolean;
}) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        {valor ? (
          esLink ? (
            <a
              href={valor}
              target="_blank"
              rel="noopener noreferrer"
              className="break-all text-primary hover:underline"
            >
              {valor}
            </a>
          ) : (
            <p className="break-words">{valor}</p>
          )
        ) : (
          <p className="text-muted-foreground">—</p>
        )}
      </div>
    </div>
  );
}
