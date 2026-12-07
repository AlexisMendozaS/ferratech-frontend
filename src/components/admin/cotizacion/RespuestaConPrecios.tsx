/**
 * Respuesta con precio a una cotización (DEC-020): el vendedor captura el precio de cada producto
 * (prellenado con el precio de referencia interno), flete, IVA, vigencia y notas, ve los totales y
 * la manda al cliente por WhatsApp, por correo o en PDF. Al enviarla, los precios se guardan.
 */
import { useEffect, useState } from 'react'
import { FileDown, Loader2, Mail, MessageCircle, Save } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { numeroWhatsApp } from '@/lib/contacto'
import { calcularTotales, dinero, folio, nombreRenglon, textoCotizacion } from '@/lib/cotizacion-precios'
import { guardarRespuesta, preciosReferencia, type CotizacionResponse, type RespuestaCotizacion } from '@/services/cotizaciones'

interface Borrador {
  precios: string[]
  flete: string
  sumar_iva: boolean
  vigencia_dias: string
  notas: string
}

const aTexto = (n: number | null | undefined) => (n == null ? '' : String(n))

function borradorInicial(c: CotizacionResponse): Borrador {
  const r = c.respuesta
  return {
    precios: c.detalle.map((_, i) => aTexto(r?.precios[i])),
    flete: aTexto(r?.flete),
    sumar_iva: r?.sumar_iva ?? false,
    vigencia_dias: String(r?.vigencia_dias ?? 7),
    notas: r?.notas ?? '',
  }
}

/** Número ≥ 0; `null` si está vacío y `undefined` si no es válido. */
function aNumero(s: string): number | null | undefined {
  if (!s.trim()) return null
  const n = Number(s)
  return Number.isFinite(n) && n >= 0 ? n : undefined
}

/** La respuesta lista para guardar, o `null` si algún campo no es válido. */
function aRespuesta(b: Borrador): RespuestaCotizacion | null {
  const precios = b.precios.map(aNumero)
  const flete = aNumero(b.flete)
  const vigencia = Number(b.vigencia_dias)
  if (precios.some((p) => p === undefined) || flete === undefined || !Number.isInteger(vigencia) || vigencia < 1 || vigencia > 90) return null
  return { precios: precios as (number | null)[], flete, sumar_iva: b.sumar_iva, vigencia_dias: vigencia, notas: b.notas.trim() || null }
}

export function RespuestaConPrecios({ cotizacion, onCambio }: { cotizacion: CotizacionResponse; onCambio: (c: CotizacionResponse) => void }) {
  const [borrador, setBorrador] = useState<Borrador>(() => borradorInicial(cotizacion))
  const [referencias, setReferencias] = useState<(number | null)[]>([])
  const [guardando, setGuardando] = useState(false)
  const sinRespuesta = !cotizacion.respuesta

  useEffect(() => {
    let vigente = true
    preciosReferencia(cotizacion.id).then(
      (refs) => {
        if (!vigente) return
        setReferencias(refs)
        // Solo se sugieren si el vendedor aún no ha respondido, y sin pisar lo que ya escribió.
        if (sinRespuesta) setBorrador((b) => ({ ...b, precios: b.precios.map((p, i) => (p === '' && refs[i] != null ? String(refs[i]) : p)) }))
      },
      () => {
        // Sin referencias, el vendedor captura los precios a mano.
      },
    )
    return () => {
      vigente = false
    }
  }, [cotizacion.id, sinRespuesta])

  const respuesta = aRespuesta(borrador)
  const totales = respuesta ? calcularTotales(cotizacion.detalle, respuesta) : null
  const hayPrecio = !!respuesta?.precios.some((p) => p != null)
  const texto = respuesta ? textoCotizacion(cotizacion, respuesta) : ''
  const whatsapp = numeroWhatsApp(cotizacion.cliente.telefono)
  const asunto = `Tu cotización de FerraTech (folio ${folio(cotizacion.id)})`

  const cambiar = (campo: keyof Omit<Borrador, 'precios'>, valor: string | boolean) => setBorrador((b) => ({ ...b, [campo]: valor }))
  const cambiarPrecio = (i: number, valor: string) => setBorrador((b) => ({ ...b, precios: b.precios.map((p, j) => (j === i ? valor : p)) }))

  const guardar = async (avisar = true) => {
    if (!respuesta) return
    setGuardando(true)
    try {
      onCambio(await guardarRespuesta(cotizacion.id, respuesta))
      if (avisar) toast.success('Precios guardados')
    } catch {
      toast.error('No se pudieron guardar los precios')
    } finally {
      setGuardando(false)
    }
  }

  const descargarPDF = async () => {
    if (!respuesta) return
    void guardar(false)
    try {
      const { descargarCotizacionConPrecios } = await import('@/components/cotizacion/descargarCotizacionConPrecios')
      await descargarCotizacionConPrecios(cotizacion, respuesta)
    } catch {
      toast.error('No se pudo generar el PDF')
    }
  }

  return (
    <section className="space-y-4">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Productos ({cotizacion.detalle.length}) y precios</h3>
      <ul className="space-y-2">
        {cotizacion.detalle.map((item, i) => {
          const importe = totales?.importes[i]
          const referencia = referencias[i]
          return (
            <li key={i} className="grid grid-cols-[1fr_auto] items-end gap-x-3 gap-y-2 rounded-lg border bg-muted/30 px-3 py-2 text-sm sm:grid-cols-[1fr_auto_7rem]">
              <div className="col-span-2 sm:col-span-1 sm:self-center">
                <p className="font-medium">{item.nombre_producto}</p>
                {item.variante_seleccionada && <p className="mt-0.5 text-xs text-muted-foreground">{item.variante_seleccionada}</p>}
                <p className="mt-0.5 text-xs tabular-nums text-muted-foreground">
                  Cantidad: {item.cantidad}
                  {referencia != null && <> · Referencia: {dinero.format(referencia)}</>}
                </p>
              </div>
              <label className="grid gap-1 text-xs text-muted-foreground">
                <span>Precio unitario</span>
                <Input
                  aria-label={`Precio unitario: ${nombreRenglon(item)}`}
                  type="number"
                  min={0}
                  step="0.01"
                  inputMode="decimal"
                  value={borrador.precios[i] ?? ''}
                  onChange={(e) => cambiarPrecio(i, e.target.value)}
                  className="h-8 w-28 bg-card tabular-nums"
                />
              </label>
              <p className="text-right tabular-nums">{importe != null ? dinero.format(importe) : <span className="text-muted-foreground">Por confirmar</span>}</p>
            </li>
          )
        })}
      </ul>

      <div className="grid gap-3 sm:grid-cols-3">
        <label className="grid gap-1 text-sm">
          <span className="text-muted-foreground">Flete (MXN)</span>
          <Input type="number" min={0} step="0.01" inputMode="decimal" value={borrador.flete} onChange={(e) => cambiar('flete', e.target.value)} className="bg-card" />
        </label>
        <label className="grid gap-1 text-sm">
          <span className="text-muted-foreground">Vigencia (días)</span>
          <Input type="number" min={1} max={90} step={1} inputMode="numeric" value={borrador.vigencia_dias} onChange={(e) => cambiar('vigencia_dias', e.target.value)} className="bg-card" />
        </label>
        <label className="flex items-center gap-2 self-end pb-2 text-sm">
          <input type="checkbox" checked={borrador.sumar_iva} onChange={(e) => cambiar('sumar_iva', e.target.checked)} className="size-4 accent-primary" />
          Sumar IVA (16 %)
        </label>
      </div>
      <label className="grid gap-1 text-sm">
        <span className="text-muted-foreground">Notas para el cliente (entrega, forma de pago…)</span>
        <Textarea rows={2} maxLength={1000} value={borrador.notas} onChange={(e) => cambiar('notas', e.target.value)} className="bg-card" />
      </label>

      {totales ? (
        <div className="space-y-1">
          <dl className="ml-auto grid w-full max-w-xs grid-cols-[1fr_auto] gap-x-4 gap-y-1 text-sm tabular-nums">
            <dt className="text-muted-foreground">Subtotal</dt>
            <dd className="text-right">{dinero.format(totales.subtotal)}</dd>
            {totales.flete > 0 && (
              <>
                <dt className="text-muted-foreground">Flete</dt>
                <dd className="text-right">{dinero.format(totales.flete)}</dd>
              </>
            )}
            {borrador.sumar_iva && (
              <>
                <dt className="text-muted-foreground">IVA (16 %)</dt>
                <dd className="text-right">{dinero.format(totales.iva)}</dd>
              </>
            )}
            <dt className="font-semibold">Total</dt>
            <dd data-testid="total-cotizacion" className="text-right font-semibold">
              {dinero.format(totales.total)}
            </dd>
          </dl>
          <p className="text-right text-xs text-muted-foreground">
            {borrador.sumar_iva ? 'El IVA se suma al total.' : 'Precios con IVA incluido.'}
            {totales.sinPrecio > 0 && ` ${totales.sinPrecio} por confirmar: no entra${totales.sinPrecio === 1 ? '' : 'n'} en el total.`}
          </p>
        </div>
      ) : (
        <p role="alert" className="text-sm text-destructive">
          Revisa los campos: los precios y el flete van sin negativos, y la vigencia es de 1 a 90 días.
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" disabled={!respuesta || guardando} onClick={() => guardar()}>
          {guardando ? <Loader2 className="size-3.5 animate-spin" /> : <Save className="size-3.5" />} Guardar precios
        </Button>
        {whatsapp && hayPrecio ? (
          <Button asChild size="sm" className="bg-[#1f8f4e] text-white hover:bg-[#1a7a43]">
            <a href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(texto)}`} target="_blank" rel="noreferrer" onClick={() => void guardar(false)}>
              <MessageCircle className="size-3.5" /> Enviar por WhatsApp
            </a>
          </Button>
        ) : (
          <Button size="sm" disabled title={whatsapp ? 'Pon al menos un precio' : 'El teléfono del cliente no sirve para WhatsApp'}>
            <MessageCircle className="size-3.5" /> Enviar por WhatsApp
          </Button>
        )}
        {hayPrecio ? (
          <Button asChild size="sm" variant="outline">
            <a href={`mailto:${cotizacion.cliente.email}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(texto)}`} onClick={() => void guardar(false)}>
              <Mail className="size-3.5" /> Enviar por correo
            </a>
          </Button>
        ) : (
          <Button size="sm" variant="outline" disabled title="Pon al menos un precio">
            <Mail className="size-3.5" /> Enviar por correo
          </Button>
        )}
        <Button size="sm" variant="outline" disabled={!hayPrecio} onClick={descargarPDF}>
          <FileDown className="size-3.5" /> Descargar PDF
        </Button>
      </div>
    </section>
  )
}
