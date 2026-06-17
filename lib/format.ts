/**
 * Formatea una fecha "YYYY-MM-DD" (o ISO) a formato es-AR (dd/mm/aaaa).
 * Interpreta las fechas tipo "date" en horario local para evitar corrimientos.
 */
export function formatFecha(fecha: string | null | undefined): string {
  if (!fecha) return "—";
  // Si viene solo la fecha (YYYY-MM-DD), la parseamos como local.
  const soloFecha = /^\d{4}-\d{2}-\d{2}$/.test(fecha);
  const d = soloFecha ? new Date(fecha + "T00:00:00") : new Date(fecha);
  if (isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

/**
 * Días hasta la fecha (negativo si ya pasó). Null si no hay fecha.
 */
export function diasHasta(fecha: string | null | undefined): number | null {
  if (!fecha) return null;
  const soloFecha = /^\d{4}-\d{2}-\d{2}$/.test(fecha);
  const objetivo = soloFecha ? new Date(fecha + "T00:00:00") : new Date(fecha);
  if (isNaN(objetivo.getTime())) return null;
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  objetivo.setHours(0, 0, 0, 0);
  return Math.round((objetivo.getTime() - hoy.getTime()) / 86400000);
}
