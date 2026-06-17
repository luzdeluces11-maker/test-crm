"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { Plus, Search, Eye, Pencil, Trash2, Briefcase, X } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { TrabajoEstadoBadge } from "@/components/trabajos/trabajo-estado-badge";
import { PrioridadBadge } from "@/components/trabajos/prioridad-badge";
import {
  TrabajoFormDialog,
  type ClienteOpcion,
} from "@/components/trabajos/trabajo-form-dialog";
import { eliminarTrabajo } from "@/app/(app)/trabajos/actions";
import {
  ESTADOS_TRABAJO,
  PRIORIDADES,
  TIPOS_TRABAJO,
  type TrabajoConCliente,
} from "@/lib/types";
import { formatFecha } from "@/lib/format";

const TODOS = "__todos__";

export function TrabajosTable({
  trabajos,
  clientes,
}: {
  trabajos: TrabajoConCliente[];
  clientes: ClienteOpcion[];
}) {
  const [busqueda, setBusqueda] = useState("");
  const [clienteFiltro, setClienteFiltro] = useState(TODOS);
  const [estadoFiltro, setEstadoFiltro] = useState(TODOS);
  const [tipoFiltro, setTipoFiltro] = useState(TODOS);
  const [prioridadFiltro, setPrioridadFiltro] = useState(TODOS);
  const [areaFiltro, setAreaFiltro] = useState(TODOS);
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editando, setEditando] = useState<TrabajoConCliente | null>(null);
  const [aEliminar, setAEliminar] = useState<TrabajoConCliente | null>(null);
  const [pending, startTransition] = useTransition();

  const areas = useMemo(() => {
    const set = new Set<string>();
    trabajos.forEach((t) => t.area_tecnologia && set.add(t.area_tecnologia));
    return Array.from(set).sort((a, b) => a.localeCompare(b, "es"));
  }, [trabajos]);

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return trabajos.filter((t) => {
      const texto =
        q === "" ||
        t.titulo.toLowerCase().includes(q) ||
        (t.descripcion ?? "").toLowerCase().includes(q) ||
        (t.area_tecnologia ?? "").toLowerCase().includes(q);
      const cliente =
        clienteFiltro === TODOS || t.cliente_id === clienteFiltro;
      const estado = estadoFiltro === TODOS || t.estado === estadoFiltro;
      const tipo = tipoFiltro === TODOS || t.tipo === tipoFiltro;
      const prioridad =
        prioridadFiltro === TODOS || t.prioridad === prioridadFiltro;
      const area = areaFiltro === TODOS || t.area_tecnologia === areaFiltro;
      const desdeOk = !desde || (t.fecha_limite ?? "") >= desde;
      const hastaOk = !hasta || (t.fecha_limite ?? "9999") <= hasta;
      const rango = (!desde && !hasta) || (t.fecha_limite ? desdeOk && hastaOk : false);
      return texto && cliente && estado && tipo && prioridad && area && rango;
    });
  }, [
    trabajos,
    busqueda,
    clienteFiltro,
    estadoFiltro,
    tipoFiltro,
    prioridadFiltro,
    areaFiltro,
    desde,
    hasta,
  ]);

  const hayTrabajos = trabajos.length > 0;
  const hayResultados = filtrados.length > 0;
  const sinClientes = clientes.length === 0;

  const filtrosActivos =
    busqueda !== "" ||
    clienteFiltro !== TODOS ||
    estadoFiltro !== TODOS ||
    tipoFiltro !== TODOS ||
    prioridadFiltro !== TODOS ||
    areaFiltro !== TODOS ||
    desde !== "" ||
    hasta !== "";

  function limpiarFiltros() {
    setBusqueda("");
    setClienteFiltro(TODOS);
    setEstadoFiltro(TODOS);
    setTipoFiltro(TODOS);
    setPrioridadFiltro(TODOS);
    setAreaFiltro(TODOS);
    setDesde("");
    setHasta("");
  }

  function abrirNuevo() {
    setEditando(null);
    setFormOpen(true);
  }

  function abrirEdicion(t: TrabajoConCliente) {
    setEditando(t);
    setFormOpen(true);
  }

  function confirmarEliminar() {
    if (!aEliminar) return;
    startTransition(async () => {
      const res = await eliminarTrabajo(aEliminar.id);
      if (res.ok) {
        toast.success("Trabajo eliminado.");
        setAEliminar(null);
      } else {
        toast.error(res.error);
      }
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por título, descripción o área..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="pl-8"
          />
        </div>
        <Button onClick={abrirNuevo} disabled={sinClientes}>
          <Plus className="mr-2 h-4 w-4" />
          Nuevo trabajo
        </Button>
      </div>

      {sinClientes && (
        <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
          Primero creá al menos un{" "}
          <Link href="/clientes" className="font-medium underline">
            cliente
          </Link>{" "}
          para poder cargar trabajos.
        </div>
      )}

      {/* Filtros */}
      <div className="flex flex-wrap items-end gap-3 rounded-lg border bg-card p-3">
        <FiltroSelect
          label="Cliente"
          value={clienteFiltro}
          onChange={setClienteFiltro}
          opciones={clientes.map((c) => ({ value: c.id, label: c.razon_social }))}
          todosLabel="Todos"
          ancho="min-w-[160px]"
        />
        <FiltroSelect
          label="Estado"
          value={estadoFiltro}
          onChange={setEstadoFiltro}
          opciones={ESTADOS_TRABAJO.map((e) => ({ value: e, label: e }))}
          todosLabel="Todos"
        />
        <FiltroSelect
          label="Tipo"
          value={tipoFiltro}
          onChange={setTipoFiltro}
          opciones={TIPOS_TRABAJO.map((t) => ({ value: t, label: t }))}
          todosLabel="Todos"
        />
        <FiltroSelect
          label="Prioridad"
          value={prioridadFiltro}
          onChange={setPrioridadFiltro}
          opciones={PRIORIDADES.map((p) => ({ value: p, label: p }))}
          todosLabel="Todas"
        />
        {areas.length > 0 && (
          <FiltroSelect
            label="Área / Tec."
            value={areaFiltro}
            onChange={setAreaFiltro}
            opciones={areas.map((a) => ({ value: a, label: a }))}
            todosLabel="Todas"
            ancho="min-w-[150px]"
          />
        )}
        <div className="grid gap-1">
          <Label className="text-xs text-muted-foreground">Límite desde</Label>
          <Input
            type="date"
            value={desde}
            onChange={(e) => setDesde(e.target.value)}
            className="h-9 w-[150px]"
          />
        </div>
        <div className="grid gap-1">
          <Label className="text-xs text-muted-foreground">Límite hasta</Label>
          <Input
            type="date"
            value={hasta}
            onChange={(e) => setHasta(e.target.value)}
            className="h-9 w-[150px]"
          />
        </div>
        {filtrosActivos && (
          <Button variant="ghost" size="sm" onClick={limpiarFiltros}>
            <X className="mr-1 h-4 w-4" />
            Limpiar
          </Button>
        )}
      </div>

      {/* Tabla / vacíos */}
      <div className="rounded-lg border bg-card">
        {!hayTrabajos ? (
          <EmptyState
            titulo="Todavía no tenés trabajos"
            detalle={
              sinClientes
                ? "Creá un cliente y después cargá tu primer trabajo."
                : "Creá tu primer trabajo para empezar a seguir su estado."
            }
            accion={
              !sinClientes ? (
                <Button onClick={abrirNuevo}>
                  <Plus className="mr-2 h-4 w-4" />
                  Nuevo trabajo
                </Button>
              ) : undefined
            }
          />
        ) : !hayResultados ? (
          <EmptyState
            titulo="Sin resultados"
            detalle="No hay trabajos que coincidan con la búsqueda o los filtros."
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Título</TableHead>
                <TableHead className="hidden md:table-cell">Cliente</TableHead>
                <TableHead className="hidden lg:table-cell">Tipo</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="hidden sm:table-cell">Prioridad</TableHead>
                <TableHead className="hidden md:table-cell">Límite</TableHead>
                <TableHead className="w-[110px] text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtrados.map((t) => (
                <TableRow key={t.id}>
                  <TableCell className="font-medium">
                    <Link
                      href={`/trabajos/${t.id}`}
                      className="hover:underline"
                    >
                      {t.titulo}
                    </Link>
                    {t.area_tecnologia && (
                      <span className="block text-xs text-muted-foreground">
                        {t.area_tecnologia}
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="hidden md:table-cell text-muted-foreground">
                    {t.clientes?.razon_social ?? "—"}
                  </TableCell>
                  <TableCell className="hidden lg:table-cell text-muted-foreground">
                    {t.tipo}
                  </TableCell>
                  <TableCell>
                    <TrabajoEstadoBadge estado={t.estado} />
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <PrioridadBadge prioridad={t.prioridad} />
                  </TableCell>
                  <TableCell className="hidden md:table-cell text-muted-foreground">
                    {formatFecha(t.fecha_limite)}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        asChild
                        title="Ver"
                      >
                        <Link href={`/trabajos/${t.id}`}>
                          <Eye className="h-4 w-4" />
                          <span className="sr-only">Ver</span>
                        </Link>
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => abrirEdicion(t)}
                        title="Editar"
                      >
                        <Pencil className="h-4 w-4" />
                        <span className="sr-only">Editar</span>
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive hover:text-destructive"
                        onClick={() => setAEliminar(t)}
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
          {filtrados.length} de {trabajos.length}{" "}
          {trabajos.length === 1 ? "trabajo" : "trabajos"}
        </p>
      )}

      <TrabajoFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        clientes={clientes}
        trabajo={editando}
      />

      <AlertDialog
        open={Boolean(aEliminar)}
        onOpenChange={(o) => !o && setAEliminar(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar trabajo?</AlertDialogTitle>
            <AlertDialogDescription>
              Vas a eliminar{" "}
              <span className="font-medium text-foreground">
                {aEliminar?.titulo}
              </span>
              . Se borrará también su bitácora. Esta acción no se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                confirmarEliminar();
              }}
              disabled={pending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {pending ? "Eliminando..." : "Sí, eliminar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function FiltroSelect({
  label,
  value,
  onChange,
  opciones,
  todosLabel,
  ancho,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  opciones: { value: string; label: string }[];
  todosLabel: string;
  ancho?: string;
}) {
  return (
    <div className="grid gap-1">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className={`h-9 ${ancho ?? "min-w-[130px]"}`}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={TODOS}>{todosLabel}</SelectItem>
          {opciones.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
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
      <Briefcase className="h-10 w-10 text-muted-foreground" />
      <div>
        <p className="font-medium">{titulo}</p>
        <p className="text-sm text-muted-foreground">{detalle}</p>
      </div>
      {accion}
    </div>
  );
}
