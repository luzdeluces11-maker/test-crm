"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
  Users,
  ExternalLink,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ClienteEstadoBadge } from "@/components/clientes/cliente-estado-badge";
import { ClienteFormDialog } from "@/components/clientes/cliente-form-dialog";
import { EliminarClienteDialog } from "@/components/clientes/eliminar-cliente-dialog";
import { ESTADOS_CLIENTE, type Cliente } from "@/lib/types";

const TODOS = "__todos__";

export function ClientesTable({ clientes }: { clientes: Cliente[] }) {
  const [busqueda, setBusqueda] = useState("");
  const [estadoFiltro, setEstadoFiltro] = useState<string>(TODOS);
  const [rubroFiltro, setRubroFiltro] = useState<string>(TODOS);

  const [formOpen, setFormOpen] = useState(false);
  const [editando, setEditando] = useState<Cliente | null>(null);
  const [aEliminar, setAEliminar] = useState<Cliente | null>(null);

  // Rubros únicos para el filtro.
  const rubros = useMemo(() => {
    const set = new Set<string>();
    clientes.forEach((c) => c.rubro && set.add(c.rubro));
    return Array.from(set).sort((a, b) => a.localeCompare(b, "es"));
  }, [clientes]);

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return clientes.filter((c) => {
      const coincideTexto =
        q === "" ||
        c.razon_social.toLowerCase().includes(q) ||
        (c.cuit ?? "").toLowerCase().includes(q) ||
        (c.rubro ?? "").toLowerCase().includes(q);
      const coincideEstado =
        estadoFiltro === TODOS || c.estado === estadoFiltro;
      const coincideRubro = rubroFiltro === TODOS || c.rubro === rubroFiltro;
      return coincideTexto && coincideEstado && coincideRubro;
    });
  }, [clientes, busqueda, estadoFiltro, rubroFiltro]);

  const hayClientes = clientes.length > 0;
  const hayResultados = filtrados.length > 0;

  function abrirNuevo() {
    setEditando(null);
    setFormOpen(true);
  }

  function abrirEdicion(c: Cliente) {
    setEditando(c);
    setFormOpen(true);
  }

  return (
    <div className="space-y-4">
      {/* Barra de filtros + acción */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative sm:max-w-xs">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por nombre, CUIT o rubro..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="pl-8"
            />
          </div>

          <Select value={estadoFiltro} onValueChange={setEstadoFiltro}>
            <SelectTrigger className="sm:w-[150px]">
              <SelectValue placeholder="Estado" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={TODOS}>Todos los estados</SelectItem>
              {ESTADOS_CLIENTE.map((e) => (
                <SelectItem key={e} value={e}>
                  {e}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={rubroFiltro} onValueChange={setRubroFiltro}>
            <SelectTrigger className="sm:w-[170px]">
              <SelectValue placeholder="Rubro" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={TODOS}>Todos los rubros</SelectItem>
              {rubros.map((r) => (
                <SelectItem key={r} value={r}>
                  {r}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Button onClick={abrirNuevo}>
          <Plus className="mr-2 h-4 w-4" />
          Nuevo cliente
        </Button>
      </div>

      {/* Tabla / estados vacíos */}
      <div className="rounded-lg border bg-card">
        {!hayClientes ? (
          <EmptyState
            titulo="Todavía no tenés clientes"
            detalle="Creá tu primer cliente para empezar a organizar tus trabajos."
            accion={
              <Button onClick={abrirNuevo}>
                <Plus className="mr-2 h-4 w-4" />
                Nuevo cliente
              </Button>
            }
          />
        ) : !hayResultados ? (
          <EmptyState
            titulo="Sin resultados"
            detalle="No hay clientes que coincidan con la búsqueda o los filtros."
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Razón social</TableHead>
                <TableHead className="hidden md:table-cell">CUIT</TableHead>
                <TableHead className="hidden sm:table-cell">Rubro</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="hidden lg:table-cell">Sitio web</TableHead>
                <TableHead className="w-[60px] text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtrados.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-medium">
                    <Link
                      href={`/clientes/${c.id}`}
                      className="hover:underline"
                    >
                      {c.razon_social}
                    </Link>
                  </TableCell>
                  <TableCell className="hidden md:table-cell text-muted-foreground">
                    {c.cuit ?? "—"}
                  </TableCell>
                  <TableCell className="hidden sm:table-cell text-muted-foreground">
                    {c.rubro ?? "—"}
                  </TableCell>
                  <TableCell>
                    <ClienteEstadoBadge estado={c.estado} />
                  </TableCell>
                  <TableCell className="hidden lg:table-cell">
                    {c.sitio_web ? (
                      <a
                        href={c.sitio_web}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-primary hover:underline"
                      >
                        Visitar <ExternalLink className="h-3 w-3" />
                      </a>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        asChild
                        title="Ver ficha"
                      >
                        <Link href={`/clientes/${c.id}`}>
                          <Eye className="h-4 w-4" />
                          <span className="sr-only">Ver ficha</span>
                        </Link>
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => abrirEdicion(c)}
                        title="Editar"
                      >
                        <Pencil className="h-4 w-4" />
                        <span className="sr-only">Editar</span>
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive hover:text-destructive"
                        onClick={() => setAEliminar(c)}
                        title="Eliminar"
                      >
                        <Trash2 className="h-4 w-4" />
                        <span className="sr-only">Eliminar</span>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      {hayResultados && (
        <p className="text-sm text-muted-foreground">
          {filtrados.length} de {clientes.length}{" "}
          {clientes.length === 1 ? "cliente" : "clientes"}
        </p>
      )}

      {/* Diálogos */}
      <ClienteFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        cliente={editando}
      />
      <EliminarClienteDialog
        cliente={aEliminar}
        open={Boolean(aEliminar)}
        onOpenChange={(o) => !o && setAEliminar(null)}
      />
    </div>
  );
}

function EmptyState({
  titulo,
  detalle,
  accion,
}: {
  titulo: string;
  detalle: string;
  accion?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
      <Users className="h-10 w-10 text-muted-foreground" />
      <div>
        <p className="font-medium">{titulo}</p>
        <p className="text-sm text-muted-foreground">{detalle}</p>
      </div>
      {accion}
    </div>
  );
}
