/**
 * Precio en la cotización que el vendedor responde desde el panel (DEC-020): totales, folio y el
 * mensaje que se manda al cliente. Lo usan el diálogo del panel, el enlace de WhatsApp, el correo
 * y el PDF, para que los cuatro digan lo mismo. Nada de esto llega al sitio público (DEC-012).
 */
import type { CotizacionResponse, RespuestaCotizacion } from '@/services/cotizaciones'

/** IVA en México. Se suma solo si la cotización lo pide: de inicio los precios ya lo incluyen. */
export const IVA = 0.16

export const dinero = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const redondear = (n: number) => Math.round(n * 100) / 100

/** Folio corto y legible para hablar de la cotización con el cliente. */
export function folio(id: string): string {
  return id.slice(-6).toUpperCase()
}

export interface Totales {
  /** Cantidad × precio de cada renglón; `null` si aún no tiene precio. */
  importes: (number | null)[]
  subtotal: number
  flete: number
  iva: number
  total: number
  /** Renglones sin precio («por confirmar»). */
  sinPrecio: number
}

export function calcularTotales(
  detalle: { cantidad: number }[],
  r: Pick<RespuestaCotizacion, 'precios' | 'flete' | 'sumar_iva'>,
): Totales {
  const importes = detalle.map((d, i) => {
    const precio = r.precios[i]
    return precio == null ? null : redondear(d.cantidad * precio)
  })
  const subtotal = redondear(importes.reduce<number>((s, x) => s + (x ?? 0), 0))
  const flete = r.flete ?? 0
  const iva = r.sumar_iva ? redondear((subtotal + flete) * IVA) : 0
  return { importes, subtotal, flete, iva, total: redondear(subtotal + flete + iva), sinPrecio: importes.filter((x) => x == null).length }
}

/** Fecha hasta la que valen los precios. */
export function vigenteHasta(dias: number, desde: Date = new Date()): Date {
  const fin = new Date(desde)
  fin.setDate(fin.getDate() + dias)
  return fin
}

const fechaCorta = (d: Date) => d.toLocaleDateString('es-MX', { day: '2-digit', month: '2-digit', year: 'numeric' })

export function nombreRenglon(d: { nombre_producto: string; variante_seleccionada: string | null }): string {
  return d.variante_seleccionada ? `${d.nombre_producto} (${d.variante_seleccionada})` : d.nombre_producto
}

/** El mensaje para el cliente (WhatsApp o correo), en texto plano. */
export function textoCotizacion(c: CotizacionResponse, r: RespuestaCotizacion, hoy: Date = new Date()): string {
  const t = calcularTotales(c.detalle, r)
  const renglones = c.detalle.map((d, i) => {
    const precio = r.precios[i]
    const importe = t.importes[i]
    return precio == null || importe == null
      ? `• ${nombreRenglon(d)} — ${d.cantidad} × por confirmar`
      : `• ${nombreRenglon(d)} — ${d.cantidad} × ${dinero.format(precio)} = ${dinero.format(importe)}`
  })
  const lineas = [
    `Hola ${c.cliente.nombre}, te comparto tu cotización de FerraTech (folio ${folio(c.id)}):`,
    '',
    ...renglones,
    '',
    `Subtotal: ${dinero.format(t.subtotal)}`,
    ...(t.flete > 0 ? [`Flete: ${dinero.format(t.flete)}`] : []),
    ...(r.sumar_iva ? [`IVA (16 %): ${dinero.format(t.iva)}`] : []),
    `Total: ${dinero.format(t.total)}`,
    ...(r.sumar_iva ? [] : ['Precios con IVA incluido.']),
    ...(t.sinPrecio > 0 ? [`${t.sinPrecio === 1 ? 'Un producto queda' : `${t.sinPrecio} productos quedan`} por confirmar y no está${t.sinPrecio === 1 ? '' : 'n'} en el total.`] : []),
    ...(r.notas?.trim() ? ['', r.notas.trim()] : []),
    '',
    `Precios válidos por ${r.vigencia_dias} días (hasta el ${fechaCorta(vigenteHasta(r.vigencia_dias, hoy))}).`,
    '¿Te confirmo el pedido?',
  ]
  return lineas.join('\n')
}
