/** Fechas del panel en español de México. */

/**
 * El servidor guarda la hora en UTC y la devuelve sin zona («2026-12-07T00:43:00»). Sin la «Z», el
 * navegador la leería como hora local y en México la vería 6 horas en el futuro.
 */
export const aFecha = (iso: string) => new Date(/T[^Z+-]*$/.test(iso) ? `${iso}Z` : iso)

export const fmtFecha = (iso: string) => new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short', year: 'numeric' }).format(aFecha(iso))

export const fmtFechaHora = (iso: string) =>
  new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(aFecha(iso))

/** «hace 3 h», «hace 2 días»: para ver de un vistazo cuánto lleva esperando un cliente. */
export function haceCuanto(iso: string, ahora = Date.now()): string {
  const minutos = Math.max(0, Math.round((ahora - aFecha(iso).getTime()) / 60000))
  if (minutos < 1) return 'hace un momento'
  if (minutos < 60) return `hace ${minutos} min`
  const horas = Math.round(minutos / 60)
  if (horas < 48) return `hace ${horas} h`
  return `hace ${Math.round(horas / 24)} días`
}
