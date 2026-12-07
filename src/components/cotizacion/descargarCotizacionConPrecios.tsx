/**
 * Genera el PDF de la cotización con precios (DEC-020) y lo descarga con el folio en el nombre.
 * Se importa solo al pulsar «Descargar PDF»: la librería de PDF pesa más de 1 MB.
 */
import { pdf } from '@react-pdf/renderer'

import { CotizacionConPreciosPDF } from '@/components/cotizacion/CotizacionConPreciosPDF'
import { folio } from '@/lib/cotizacion-precios'
import type { CotizacionResponse, RespuestaCotizacion } from '@/services/cotizaciones'

export async function descargarCotizacionConPrecios(c: CotizacionResponse, r: RespuestaCotizacion): Promise<void> {
  const blob = await pdf(<CotizacionConPreciosPDF cotizacion={c} respuesta={r} />).toBlob()
  const url = URL.createObjectURL(blob)
  const enlace = document.createElement('a')
  enlace.href = url
  enlace.download = `cotizacion-ferratech-${folio(c.id)}.pdf`
  document.body.appendChild(enlace)
  enlace.click()
  enlace.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
