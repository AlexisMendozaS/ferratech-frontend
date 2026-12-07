import client from '@/api/client'
import type { CartItem } from '@/store/carritoStore'

export interface ClienteData {
  nombre: string
  telefono: string
  email: string
  notas?: string
  /** Estado de la República de la obra (opcional, INI-009). */
  estado_republica?: string
}

export interface CotizacionPayload {
  cliente: ClienteData
  detalle: {
    id_producto: string
    nombre_producto: string
    variante_seleccionada: string | null
    sku: string | null
    unidad_venta: string | null
    cantidad: number
  }[]
}

export type EstadoCotizacion = 'pendiente' | 'contactado' | 'cerrada' | 'perdida'

/** Lo que el vendedor responde al cliente, con precio (DEC-020). Solo del panel. */
export interface RespuestaCotizacion {
  /** Un precio unitario por renglón, en el orden del detalle; `null` = por confirmar. */
  precios: (number | null)[]
  flete: number | null
  /** `false`: los precios ya incluyen IVA (supuesto del usuario, pendiente de confirmar). */
  sumar_iva: boolean
  vigencia_dias: number
  notas: string | null
  /** La pone el servidor al guardar. */
  fecha?: string | null
}

export interface CotizacionResponse {
  id: string
  fecha: string
  estado: EstadoCotizacion
  cliente: ClienteData
  detalle: {
    id_producto: string
    nombre_producto: string
    variante_seleccionada: string | null
    sku?: string | null
    unidad_venta?: string | null
    cantidad: number
    precio_unitario: number | null
  }[]
  /** Monto de la venta ganada (interno). */
  monto: number | null
  fecha_primera_respuesta: string | null
  respuesta: RespuestaCotizacion | null
}

export function buildPayload(cliente: ClienteData, items: CartItem[]): CotizacionPayload {
  return {
    cliente,
    detalle: items.map((i) => ({
      id_producto: i.id_producto,
      nombre_producto: i.nombre,
      variante_seleccionada: i.variante_seleccionada,
      sku: i.sku ?? null,
      unidad_venta: i.unidad_venta ?? null,
      cantidad: i.cantidad,
    })),
  }
}

export async function enviarCotizacion(payload: CotizacionPayload): Promise<CotizacionResponse> {
  const { data } = await client.post<CotizacionResponse>('/cotizaciones/', payload)
  return data
}

// ── Admin ──────────────────────────────────────────────────────────────────

export async function listarCotizaciones(): Promise<CotizacionResponse[]> {
  const { data } = await client.get<CotizacionResponse[]>('/cotizaciones/')
  return data
}

/** Cambia el estado; al ganarla puede guardar el monto de la venta en la misma llamada. */
export async function actualizarEstado(
  id: string,
  estado: EstadoCotizacion,
  monto?: number
): Promise<CotizacionResponse> {
  const { data } = await client.patch<CotizacionResponse>(`/cotizaciones/${id}`, monto == null ? { estado } : { estado, monto })
  return data
}

/** Monto de la venta ganada (KPI de INI-009; nunca es público). */
export async function actualizarMonto(id: string, monto: number): Promise<CotizacionResponse> {
  const { data } = await client.patch<CotizacionResponse>(`/cotizaciones/${id}`, { monto })
  return data
}

/** Guarda los precios con que el vendedor responde la cotización (DEC-020). */
export async function guardarRespuesta(id: string, respuesta: RespuestaCotizacion): Promise<CotizacionResponse> {
  const { data } = await client.patch<CotizacionResponse>(`/cotizaciones/${id}`, { respuesta })
  return data
}

/** Precio de referencia interno de cada renglón (`null` si no hay), para prellenar la respuesta. */
export async function preciosReferencia(id: string): Promise<(number | null)[]> {
  const { data } = await client.get<(number | null)[]>(`/cotizaciones/${id}/precios-referencia`)
  return data
}

/** Borra una cotización (spam o prueba). No se puede deshacer. */
export async function eliminarCotizacion(id: string): Promise<void> {
  await client.delete(`/cotizaciones/${id}`)
}
