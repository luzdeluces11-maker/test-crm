/**
 * Tipos del dominio. Coinciden con las tablas de Supabase (ver supabase/schema.sql).
 * Las listas de valores se reutilizan en formularios, filtros y badges.
 */

// ---- Clientes ----
export const ESTADOS_CLIENTE = ["Activo", "Inactivo", "Prospecto"] as const;
export type EstadoCliente = (typeof ESTADOS_CLIENTE)[number];

export interface Cliente {
  id: string;
  razon_social: string;
  cuit: string | null;
  rubro: string | null;
  sitio_web: string | null;
  direccion: string | null;
  estado: EstadoCliente;
  notas: string | null;
  created_at: string;
}

// ---- Contactos ----
export interface Contacto {
  id: string;
  cliente_id: string;
  nombre: string;
  rol: string | null;
  email: string | null;
  telefono: string | null;
  principal: boolean;
  created_at: string;
}

// ---- Trabajos ----
export const TIPOS_TRABAJO = [
  "Consultoría",
  "Desarrollo",
  "Soporte",
  "Implementación",
  "Capacitación",
  "Análisis",
] as const;
export type TipoTrabajo = (typeof TIPOS_TRABAJO)[number];

export const ESTADOS_TRABAJO = [
  "Pendiente",
  "En progreso",
  "En espera",
  "Completado",
  "Facturado",
  "Cancelado",
] as const;
export type EstadoTrabajo = (typeof ESTADOS_TRABAJO)[number];

export const PRIORIDADES = ["Alta", "Media", "Baja"] as const;
export type Prioridad = (typeof PRIORIDADES)[number];

export interface Trabajo {
  id: string;
  cliente_id: string;
  titulo: string;
  descripcion: string | null;
  tipo: TipoTrabajo;
  area_tecnologia: string | null;
  estado: EstadoTrabajo;
  prioridad: Prioridad;
  fecha_inicio: string | null;
  fecha_limite: string | null;
  fecha_fin: string | null;
  created_at: string;
}

/** Trabajo con el nombre del cliente embebido (join). */
export interface TrabajoConCliente extends Trabajo {
  clientes: { razon_social: string } | null;
}

// ---- Bitácora (registros del trabajo) ----
export interface RegistroTrabajo {
  id: string;
  trabajo_id: string;
  fecha: string;
  descripcion: string;
  horas: number | null;
  facturable: boolean;
  created_at: string;
}
