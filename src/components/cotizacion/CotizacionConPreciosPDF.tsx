/**
 * PDF de la cotización con precios que el vendedor manda a un cliente (DEC-020). Solo se usa en el
 * panel y se carga cuando se pide: la librería de PDF pesa más de 1 MB. Usa los mismos totales y
 * nombres genéricos que el mensaje de WhatsApp (sin marca ni proveedor, DEC-012).
 */
import { Document, Page, StyleSheet, Text, View } from '@react-pdf/renderer'

import { calcularTotales, dinero, folio, nombreRenglon, vigenteHasta } from '@/lib/cotizacion-precios'
import { DOMINIO_SITIO } from '@/lib/sitio'
import type { CotizacionResponse, RespuestaCotizacion } from '@/services/cotizaciones'

const NARANJA = '#e85d04'

const s = StyleSheet.create({
  page: { fontFamily: 'Helvetica', fontSize: 10, paddingTop: 48, paddingBottom: 60, paddingHorizontal: 48, color: '#1a1a1a' },
  header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 24, paddingBottom: 14, borderBottomWidth: 2, borderBottomColor: NARANJA },
  marca: { fontSize: 20, fontFamily: 'Helvetica-Bold', color: NARANJA },
  sub: { fontSize: 8, color: '#666', marginTop: 2 },
  titulo: { fontSize: 14, fontFamily: 'Helvetica-Bold', textAlign: 'right' },
  dato: { fontSize: 8, color: '#666', marginTop: 3, textAlign: 'right' },
  seccion: { marginBottom: 16 },
  seccionTitulo: { fontSize: 9, fontFamily: 'Helvetica-Bold', textTransform: 'uppercase', color: NARANJA, letterSpacing: 0.8, marginBottom: 6 },
  fila: { flexDirection: 'row', marginBottom: 3 },
  etiqueta: { width: 70, fontFamily: 'Helvetica-Bold', color: '#444' },
  cabeza: { flexDirection: 'row', backgroundColor: '#f5f5f5', paddingVertical: 6, paddingHorizontal: 8, borderBottomWidth: 1, borderBottomColor: '#ddd' },
  renglon: { flexDirection: 'row', paddingVertical: 6, paddingHorizontal: 8, borderBottomWidth: 1, borderBottomColor: '#eee' },
  negrita: { fontFamily: 'Helvetica-Bold', fontSize: 9, color: '#444' },
  cNum: { width: 22 },
  cProducto: { flex: 1 },
  cCant: { width: 44, textAlign: 'right' },
  cPrecio: { width: 78, textAlign: 'right' },
  cImporte: { width: 84, textAlign: 'right' },
  totales: { marginTop: 10, marginLeft: 'auto', width: 220 },
  totalFila: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 2 },
  total: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4, paddingTop: 6, borderTopWidth: 1, borderTopColor: '#ddd' },
  totalTexto: { fontFamily: 'Helvetica-Bold', fontSize: 12 },
  totalValor: { fontFamily: 'Helvetica-Bold', fontSize: 12, color: NARANJA },
  nota: { fontSize: 8, color: '#666', marginTop: 4, textAlign: 'right' },
  caja: { backgroundColor: '#fffbf5', borderWidth: 1, borderColor: '#f5d9b5', borderRadius: 4, padding: 10 },
  pie: { position: 'absolute', bottom: 28, left: 48, right: 48, textAlign: 'center', fontSize: 8, color: '#999', borderTopWidth: 1, borderTopColor: '#eee', paddingTop: 8 },
})

const fechaLarga = (d: Date) => d.toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric' })

export function CotizacionConPreciosPDF({ cotizacion: c, respuesta: r, hoy = new Date() }: { cotizacion: CotizacionResponse; respuesta: RespuestaCotizacion; hoy?: Date }) {
  const t = calcularTotales(c.detalle, r)
  return (
    <Document title={`Cotización FerraTech ${folio(c.id)} — ${c.cliente.nombre}`} author="FerraTech" subject="Cotización">
      <Page size="A4" style={s.page}>
        <View style={s.header}>
          <View>
            <Text style={s.marca}>FerraTech</Text>
            <Text style={s.sub}>Materiales de construcción</Text>
          </View>
          <View>
            <Text style={s.titulo}>Cotización</Text>
            <Text style={s.dato}>Folio: {folio(c.id)}</Text>
            <Text style={s.dato}>Fecha: {fechaLarga(hoy)}</Text>
            <Text style={s.dato}>Válida hasta: {fechaLarga(vigenteHasta(r.vigencia_dias, hoy))}</Text>
          </View>
        </View>

        <View style={s.seccion}>
          <Text style={s.seccionTitulo}>Cliente</Text>
          <View style={s.fila}><Text style={s.etiqueta}>Nombre:</Text><Text>{c.cliente.nombre}</Text></View>
          <View style={s.fila}><Text style={s.etiqueta}>Teléfono:</Text><Text>{c.cliente.telefono}</Text></View>
          <View style={s.fila}><Text style={s.etiqueta}>Correo:</Text><Text>{c.cliente.email}</Text></View>
          {c.cliente.estado_republica && <View style={s.fila}><Text style={s.etiqueta}>Obra en:</Text><Text>{c.cliente.estado_republica}</Text></View>}
        </View>

        <View style={s.seccion}>
          <Text style={s.seccionTitulo}>Productos</Text>
          <View style={s.cabeza}>
            <Text style={[s.cNum, s.negrita]}>#</Text>
            <Text style={[s.cProducto, s.negrita]}>Producto</Text>
            <Text style={[s.cCant, s.negrita]}>Cant.</Text>
            <Text style={[s.cPrecio, s.negrita]}>P. unitario</Text>
            <Text style={[s.cImporte, s.negrita]}>Importe</Text>
          </View>
          {c.detalle.map((d, i) => {
            const precio = r.precios[i]
            const importe = t.importes[i]
            return (
              <View key={i} style={s.renglon} wrap={false}>
                <Text style={s.cNum}>{i + 1}</Text>
                <Text style={s.cProducto}>{nombreRenglon(d)}</Text>
                <Text style={s.cCant}>{d.cantidad}</Text>
                <Text style={s.cPrecio}>{precio == null ? 'Por confirmar' : dinero.format(precio)}</Text>
                <Text style={s.cImporte}>{importe == null ? '—' : dinero.format(importe)}</Text>
              </View>
            )
          })}
          <View style={s.totales}>
            <View style={s.totalFila}><Text>Subtotal</Text><Text>{dinero.format(t.subtotal)}</Text></View>
            {t.flete > 0 && <View style={s.totalFila}><Text>Flete</Text><Text>{dinero.format(t.flete)}</Text></View>}
            {r.sumar_iva && <View style={s.totalFila}><Text>IVA (16 %)</Text><Text>{dinero.format(t.iva)}</Text></View>}
            <View style={s.total}><Text style={s.totalTexto}>Total</Text><Text style={s.totalValor}>{dinero.format(t.total)}</Text></View>
          </View>
          <Text style={s.nota}>
            {r.sumar_iva ? 'El IVA se suma al total.' : 'Precios con IVA incluido.'}
            {t.sinPrecio > 0 ? ` Los productos por confirmar no entran en el total.` : ''}
          </Text>
        </View>

        {r.notas?.trim() && (
          <View style={s.seccion}>
            <Text style={s.seccionTitulo}>Notas</Text>
            <View style={s.caja}><Text style={{ color: '#555', lineHeight: 1.5 }}>{r.notas.trim()}</Text></View>
          </View>
        )}

        <Text style={{ fontSize: 8, color: '#888' }}>
          Precios válidos por {r.vigencia_dias} días a partir de la fecha de esta cotización, sujetos a disponibilidad. La entrega se acuerda con el vendedor.
        </Text>

        <Text style={s.pie}>FerraTech · Materiales de construcción · {DOMINIO_SITIO}</Text>
      </Page>
    </Document>
  )
}
