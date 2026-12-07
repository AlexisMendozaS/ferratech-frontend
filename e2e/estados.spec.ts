/**
 * Páginas por estado con contenido propio (INI-008, DEC-019). Empiezan por Hidalgo, para la
 * búsqueda «materiales de construcción pachuca».
 */
import { expect, test, type APIRequestContext, type Page } from '@playwright/test'

import { BACKEND_URL, FRONTEND_URL, tokenDeAdministrador } from './entorno'

const HIDALGO = '/materiales-de-construccion/hidalgo'
const API = { Authorization: `Bearer ${tokenDeAdministrador()}` }

async function crear(request: APIRequestContext, ruta: string, datos: object): Promise<{ id: string }> {
  const r = await request.post(`${BACKEND_URL}${ruta}`, { headers: API, data: datos })
  expect(r.ok(), await r.text()).toBeTruthy()
  return r.json()
}

async function datosEstructurados(page: Page) {
  const textos = await page.locator('script[type="application/ld+json"]').allTextContents()
  return textos.map((t) => JSON.parse(t))
}

test('la página de Hidalgo responde a «materiales de construcción pachuca»', async ({ page }) => {
  const errores: string[] = []
  page.on('pageerror', (e) => errores.push(e.message))

  const respuesta = await page.goto(HIDALGO)
  expect(respuesta?.status()).toBe(200)

  await expect(page).toHaveTitle('Materiales de construcción en Pachuca e Hidalgo | FerraTech')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Pachuca')
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp(`${HIDALGO}$`))
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /Pachuca/)
  await expect(page.getByText('se acuerda con el vendedor').first()).toBeVisible()

  // Las preguntas visibles y las de los datos estructurados son las mismas.
  const datos = await datosEstructurados(page)
  const faq = datos.find((d) => d['@type'] === 'FAQPage')
  const visibles = await page.locator('main details summary').allTextContents()
  expect(visibles.length).toBeGreaterThanOrEqual(5)
  expect(faq.mainEntity.map((q: { name: string }) => q.name)).toEqual(visibles.map((t) => t.replace('⌄', '').trim()))

  const migas = datos.find((d) => d['@type'] === 'BreadcrumbList')
  expect(migas.itemListElement.map((m: { name: string }) => m.name)).toEqual(['Inicio', 'Cobertura', 'Hidalgo'])

  // DEC-012: sin precios, tampoco en las respuestas plegadas ni en los datos estructurados.
  expect(await page.locator('main').textContent()).not.toMatch(/\$\s?\d/)
  expect(JSON.stringify(datos)).not.toMatch(/\$\s?\d/)
  // Lista productos y categorías: el CDN la guarda poco tiempo para no enlazar algo que ya no existe.
  expect(respuesta?.headers()['cache-control']).toContain('s-maxage=300')
  expect(errores, 'errores de JavaScript en la página').toEqual([])
})

test('la página de Hidalgo enlaza solo categorías que existen y muestra sus productos', async ({ page, request }) => {
  // La base de pruebas empieza vacía: se crea una categoría que el contenido de Hidalgo enlaza
  // (`acero-de-refuerzo`) con un producto publicado, y al final se borra.
  const sufijo = Math.random().toString(36).slice(2, 7)
  const nombre = `Varilla corrugada e2e ${sufijo}`
  const creados = { categorias: [] as string[], productos: [] as string[] }
  try {
    const existentes: { id: string; slug: string }[] = await (await request.get(`${BACKEND_URL}/categorias/`)).json()
    let acero = existentes.find((c) => c.slug === 'acero-de-refuerzo')
    if (!acero) {
      acero = (await crear(request, '/categorias/', { nombre: 'Acero de refuerzo', padre: null })) as { id: string; slug: string }
      creados.categorias.push(acero.id)
    }
    expect(acero.slug).toBe('acero-de-refuerzo')
    const producto = await crear(request, '/admin/productos', {
      nombre,
      categoria_principal: acero.id,
      descripcion_corta: 'Varilla corrugada para castillos y cadenas.',
      descripcion: 'Varilla corrugada de acero en tramos de 12 m para castillos, cadenas y losas.',
      galeria: [{ url: `${FRONTEND_URL}/favicon.svg`, alt: 'Varilla corrugada', orden: 0 }],
      variantes: [{ unidad_venta: 'pieza' }],
      estado: 'publicado',
    })
    creados.productos.push(producto.id)

    await page.goto(HIDALGO)
    const enlaces = await page.locator('main a[href^="/categoria/"]').evaluateAll((as) => [...new Set(as.map((a) => a.getAttribute('href')!))])
    expect(enlaces).toContain('/categoria/acero-de-refuerzo')
    for (const href of enlaces) {
      expect((await request.get(href)).status(), href).toBe(200)
    }
    await expect(page.locator('main').getByRole('link', { name: nombre }).first()).toBeVisible()
  } finally {
    for (const id of creados.productos) await request.delete(`${BACKEND_URL}/admin/productos/${id}`, { headers: API })
    for (const id of creados.categorias) await request.delete(`${BACKEND_URL}/categorias/${id}`, { headers: API })
  }
})

test('un estado sin contenido da 404 y la URL con mayúsculas redirige', async ({ request }) => {
  expect((await request.get('/materiales-de-construccion/tlaxcala')).status()).toBe(404)
  expect((await request.get('/materiales-de-construccion/no-existe')).status()).toBe(404)
  const r = await request.get('/materiales-de-construccion/Hidalgo', { maxRedirects: 0 })
  expect(r.status()).toBe(301)
  expect(r.headers().location).toMatch(new RegExp(`${HIDALGO}$`))
  expect((await request.get('/materiales-de-construccion/TLAXCALA', { maxRedirects: 0 })).status()).toBe(404)
})

test('cobertura, el pie y el sitemap enlazan la página de Hidalgo', async ({ page, request }) => {
  await page.goto('/cobertura')
  await expect(page.locator('main').getByRole('link', { name: 'Ver materiales en Hidalgo' })).toHaveAttribute('href', HIDALGO)
  await expect(page.getByRole('contentinfo').getByRole('link', { name: 'Materiales en Hidalgo' })).toHaveAttribute('href', HIDALGO)
  const sitemap = await (await request.get('/sitemap.xml')).text()
  expect(sitemap).toContain(`${HIDALGO}</loc>`)
  expect(sitemap).not.toContain('/materiales-de-construccion/tlaxcala')
})
