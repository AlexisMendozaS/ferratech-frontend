/**
 * El vendedor responde una cotización con precio desde el panel (DEC-020): precio por producto
 * (prellenado con el de referencia), flete, IVA, totales, mensaje de WhatsApp ya escrito y precios
 * guardados. Crea sus datos por la API y los borra al terminar.
 *
 * Con E2E_CAPTURAS=<carpeta> guarda la captura del diálogo y el PDF generado, para el informe.
 */
import { mkdirSync } from 'node:fs'
import path from 'node:path'
import { expect, test, type APIRequestContext } from '@playwright/test'

import { BACKEND_URL, FRONTEND_URL, sesionGuardada, tokenDeAdministrador } from './entorno'

const TOKEN = tokenDeAdministrador()
const API = { Authorization: `Bearer ${TOKEN}` }
const mxn = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', minimumFractionDigits: 2, maximumFractionDigits: 2 })

interface Creado {
  id: string
  variantes: { sku: string }[]
}

async function crear(request: APIRequestContext, ruta: string, datos: object, admin = true): Promise<Creado> {
  const r = await request.post(`${BACKEND_URL}${ruta}`, { headers: admin ? API : {}, data: datos })
  expect(r.ok(), await r.text()).toBeTruthy()
  return r.json()
}

test('el vendedor pone precios, ve los totales y envía la cotización por WhatsApp', async ({ page, request }) => {
  const sufijo = Math.random().toString(36).slice(2, 7)
  const nombre = `Varilla precios e2e ${sufijo}`
  const cliente = `Cliente precios ${sufijo}`
  const creados = { categorias: [] as string[], productos: [] as string[], cotizaciones: [] as string[] }

  try {
    const categoria = await crear(request, '/categorias/', { nombre: `Acero precios e2e ${sufijo}`, padre: null })
    creados.categorias.push(categoria.id)
    const producto = await crear(request, '/admin/productos', {
      nombre,
      categoria_principal: categoria.id,
      ejes: [{ nombre: 'Medida', opciones: ['3/8"', '1/2"'] }],
      variantes: [
        { valores: { Medida: '3/8"' }, unidad_venta: 'pieza', interno: { precio_referencia: 185.5 } },
        { valores: { Medida: '1/2"' }, unidad_venta: 'pieza' },
      ],
      estado: 'borrador',
    })
    creados.productos.push(producto.id)
    const [v38, v12] = producto.variantes
    const cotizacion = await crear(
      request,
      '/cotizaciones/',
      {
        cliente: { nombre: cliente, telefono: '771 123 4567', email: `precios-${sufijo}@pruebas-ferratech.com`, estado_republica: 'Hidalgo' },
        detalle: [
          { id_producto: producto.id, nombre_producto: nombre, variante_seleccionada: 'Medida 3/8"', sku: v38.sku, unidad_venta: 'pieza', cantidad: 10 },
          { id_producto: producto.id, nombre_producto: nombre, variante_seleccionada: 'Medida 1/2"', sku: v12.sku, unidad_venta: 'pieza', cantidad: 3 },
        ],
      },
      false,
    )
    creados.cotizaciones.push(cotizacion.id)
    const folio = cotizacion.id.slice(-6).toUpperCase()

    await page.addInitScript(`window.localStorage.setItem('ferratech-auth', ${JSON.stringify(sesionGuardada(TOKEN))})`)
    await page.goto(`${FRONTEND_URL}/admin/cotizaciones`)
    await page.getByRole('button', { name: cliente }).click()
    const dialogo = page.getByRole('dialog')

    // El primer precio sale del precio de referencia interno; el segundo lo captura el vendedor.
    const precio38 = dialogo.getByLabel(`Precio unitario: ${nombre} (Medida 3/8")`)
    const precio12 = dialogo.getByLabel(`Precio unitario: ${nombre} (Medida 1/2")`)
    await expect(precio38).toHaveValue('185.5')
    await expect(precio12).toHaveValue('')

    // Sin precio, el renglón queda «por confirmar» y el mensaje lo dice.
    const porConfirmar = await dialogo.getByRole('link', { name: 'Enviar por WhatsApp' }).getAttribute('href')
    expect(decodeURIComponent(porConfirmar!.split('?text=')[1])).toContain('3 × por confirmar')

    // Un precio negativo no se puede guardar ni enviar.
    await precio12.fill('-5')
    await expect(dialogo.getByRole('alert')).toContainText('sin negativos')
    await expect(dialogo.getByRole('button', { name: 'Guardar precios' })).toBeDisabled()
    await precio12.fill('260')
    await dialogo.getByLabel('Flete (MXN)').fill('300')

    const sinIva = 10 * 185.5 + 3 * 260 + 300
    await expect(dialogo.getByTestId('total-cotizacion')).toHaveText(mxn.format(sinIva))
    await dialogo.getByLabel('Sumar IVA (16 %)').check()
    const conIva = sinIva * 1.16
    await expect(dialogo.getByTestId('total-cotizacion')).toHaveText(mxn.format(conIva))
    const capturas = process.env.E2E_CAPTURAS
    if (capturas) {
      mkdirSync(capturas, { recursive: true })
      await dialogo.getByLabel('Notas para el cliente (entrega, forma de pago…)').fill('Entrega en tu obra el martes. Pago contra entrega.')
      await dialogo.screenshot({ path: path.join(capturas, 'precios_01_dialogo-con-precios.png') })
    }

    const enlace = await dialogo.getByRole('link', { name: 'Enviar por WhatsApp' }).getAttribute('href')
    expect(enlace).toMatch(/^https:\/\/wa\.me\/527711234567\?text=/)
    const mensaje = decodeURIComponent(enlace!.split('?text=')[1])
    expect(mensaje).toContain(cliente)
    expect(mensaje).toContain(folio)
    expect(mensaje).toContain('Medida 3/8"')
    expect(mensaje).toContain('Medida 1/2"')
    expect(mensaje).toContain(`Total: ${mxn.format(conIva)}`)
    expect(mensaje).toContain('Precios válidos por 7 días')

    const descarga = page.waitForEvent('download')
    await dialogo.getByRole('button', { name: 'Descargar PDF' }).click()
    const archivo = await descarga
    expect(archivo.suggestedFilename()).toBe(`cotizacion-ferratech-${folio}.pdf`)
    if (capturas) await archivo.saveAs(path.join(capturas, 'precios_02_cotizacion.pdf'))

    await dialogo.getByRole('button', { name: 'Guardar precios' }).click()
    await expect(page.getByText('Precios guardados')).toBeVisible()
    const guardada = await (await request.get(`${BACKEND_URL}/cotizaciones/${cotizacion.id}`, { headers: API })).json()
    expect(guardada.respuesta).toMatchObject({ precios: [185.5, 260], flete: 300, sumar_iva: true, vigencia_dias: 7 })

    // Al ganarla, el monto de la venta queda guardado con el total cotizado, sin otro paso.
    await dialogo.getByRole('button', { name: 'Marcar como respondida' }).click()
    await expect(page.getByText('Marcada como «Respondida»')).toBeVisible()
    await dialogo.getByRole('button', { name: 'Marcar como ganada' }).click()
    await expect(page.getByText('Marcada como «Ganada»')).toBeVisible()
    const ganada = await (await request.get(`${BACKEND_URL}/cotizaciones/${cotizacion.id}`, { headers: API })).json()
    expect(ganada).toMatchObject({ estado: 'cerrada', monto: Math.round(conIva * 100) / 100 })
  } finally {
    for (const id of creados.cotizaciones) await request.delete(`${BACKEND_URL}/cotizaciones/${id}`, { headers: API })
    for (const id of creados.productos) await request.delete(`${BACKEND_URL}/admin/productos/${id}`, { headers: API })
    for (const id of creados.categorias) await request.delete(`${BACKEND_URL}/categorias/${id}`, { headers: API })
  }
})
