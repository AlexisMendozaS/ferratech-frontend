/**
 * Las fechas del panel salen en la hora de México. El servidor guarda la hora en UTC y la devuelve
 * sin zona; si el navegador la leyera como hora local, una cotización recién llegada se vería 6 horas
 * en el futuro y «cuánto lleva esperando» se quedaría corto.
 */
import { expect, test } from '@playwright/test'

import { BACKEND_URL, FRONTEND_URL, sesionGuardada, tokenDeAdministrador } from './entorno'

const TOKEN = tokenDeAdministrador()
const API = { Authorization: `Bearer ${TOKEN}` }
const ZONA = 'America/Mexico_City'

test.use({ timezoneId: ZONA })

test('el detalle de una cotización dice a qué hora llegó, en la hora de México', async ({ page, request }) => {
  const cliente = `Cliente fechas ${Math.random().toString(36).slice(2, 7)}`
  const r = await request.post(`${BACKEND_URL}/cotizaciones/`, {
    data: {
      cliente: { nombre: cliente, telefono: '771 123 4567', email: 'fechas@pruebas-ferratech.com' },
      detalle: [{ id_producto: '000000000000000000000000', nombre_producto: 'Cemento gris e2e', variante_seleccionada: null, cantidad: 5 }],
    },
  })
  expect(r.ok(), await r.text()).toBeTruthy()
  const creada = await r.json()

  try {
    // La respuesta del alta trae la hora con zona: de ahí sale la hora esperada.
    expect(creada.fecha).toMatch(/(Z|[+-]\d\d:\d\d)$/)
    const esperada = new Intl.DateTimeFormat('es-MX', { timeZone: ZONA, day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(
      new Date(creada.fecha),
    )

    await page.addInitScript(`window.localStorage.setItem('ferratech-auth', ${JSON.stringify(sesionGuardada(TOKEN))})`)
    await page.goto(`${FRONTEND_URL}/admin/cotizaciones`)
    await page.getByRole('button', { name: cliente }).click()
    await expect(page.getByRole('dialog')).toContainText(`Recibida el ${esperada}`)
  } finally {
    await request.delete(`${BACKEND_URL}/cotizaciones/${creada.id}`, { headers: API })
  }
})
