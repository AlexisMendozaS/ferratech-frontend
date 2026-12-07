/**
 * Páginas por estado con contenido propio (INI-008, DEC-019): una por cada estado prioritario,
 * para búsquedas como «materiales de construcción pachuca» o «materiales de construcción cdmx».
 */
import { expect, test, type APIRequestContext, type Page } from '@playwright/test'

import { ESTADOS_PRIORITARIOS } from '../src/lib/cobertura'
import { PAGINAS_ESTADO, paginaEstado, rutaEstado } from '../src/lib/paginas-estado'
import { BACKEND_URL, FRONTEND_URL, tokenDeAdministrador } from './entorno'

const SLUGS = ['hidalgo', 'tlaxcala', 'puebla', 'veracruz', 'ciudad-de-mexico', 'estado-de-mexico']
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

test('hay una página con contenido propio por cada estado prioritario', () => {
  expect(PAGINAS_ESTADO.map((p) => p.slug)).toEqual(SLUGS)
  expect(PAGINAS_ESTADO.map((p) => p.estado)).toEqual(ESTADOS_PRIORITARIOS.map((e) => e.nombre))
  // DEC-019: nada de plantilla con el nombre cambiado. Ningún texto se repite entre estados.
  const textos = PAGINAS_ESTADO.flatMap((p) => [
    p.titulo,
    p.h1,
    p.descripcion,
    ...p.intro,
    ...p.consejos.flatMap((c) => [c.titulo, c.texto]),
    p.obra.texto,
    ...p.preguntas.map((q) => q.pregunta),
  ])
  expect(textos.filter((t, i) => textos.indexOf(t) !== i), 'textos repetidos').toEqual([])
  for (const p of PAGINAS_ESTADO) {
    expect(p.descripcion.length, `descripción de ${p.estado}`).toBeLessThanOrEqual(160)
    expect(`${p.titulo} | FerraTech`.length, `título de ${p.estado}`).toBeLessThanOrEqual(70)
  }
})

for (const slug of SLUGS) {
  test(`la página de ${slug} tiene su contenido, sus preguntas y ningún precio`, async ({ page }) => {
    const p = paginaEstado(slug)
    expect(p, `${slug} no tiene contenido en paginas-estado.ts`).toBeTruthy()
    const errores: string[] = []
    page.on('pageerror', (e) => errores.push(e.message))

    const respuesta = await page.goto(rutaEstado(slug))
    expect(respuesta?.status()).toBe(200)
    await expect(page).toHaveTitle(`${p!.titulo} | FerraTech`)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(p!.h1)
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp(`${rutaEstado(slug)}$`))
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', p!.descripcion)
    await expect(page.getByRole('heading', { level: 2, name: `Dónde atendemos ${p!.enElEstado}` })).toBeVisible()
    await expect(page.getByText('se acuerda').first()).toBeVisible()

    // Las preguntas visibles y las de los datos estructurados son las mismas.
    const datos = await datosEstructurados(page)
    const faq = datos.find((d) => d['@type'] === 'FAQPage')
    const visibles = await page.locator('main details summary').allTextContents()
    expect(visibles.length).toBeGreaterThanOrEqual(5)
    expect(faq.mainEntity.map((q: { name: string }) => q.name)).toEqual(visibles.map((t) => t.replace('⌄', '').trim()))
    const migas = datos.find((d) => d['@type'] === 'BreadcrumbList')
    expect(migas.itemListElement.map((m: { name: string }) => m.name)).toEqual(['Inicio', 'Cobertura', p!.estado])

    const texto = (await page.locator('main').textContent()) ?? ''
    // DEC-012: sin precios, tampoco en las respuestas plegadas ni en los datos estructurados.
    expect(texto).not.toMatch(/\$\s?\d/)
    expect(JSON.stringify(datos)).not.toMatch(/\$\s?\d/)
    // «en la Ciudad de México», «en el Estado de México»; la CDMX tiene alcaldías, no municipios.
    expect(texto).not.toMatch(/\ben (Ciudad|Estado) de México/)
    if (slug === 'ciudad-de-mexico') {
      expect(texto).not.toMatch(/municipio|todo el estado/i)
      expect(texto).toContain('alcaldía')
    }
    // Lista productos y categorías: el CDN la guarda poco tiempo para no enlazar algo que ya no existe.
    expect(respuesta?.headers()['cache-control']).toContain('s-maxage=300')
    expect(errores, 'errores de JavaScript en la página').toEqual([])
  })
}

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
  expect((await request.get('/materiales-de-construccion/jalisco')).status()).toBe(404)
  expect((await request.get('/materiales-de-construccion/no-existe')).status()).toBe(404)
  expect((await request.get('/materiales-de-construccion/JALISCO', { maxRedirects: 0 })).status()).toBe(404)
  for (const [con, sin] of [
    ['Hidalgo', 'hidalgo'],
    ['TLAXCALA', 'tlaxcala'],
    ['Ciudad-de-Mexico', 'ciudad-de-mexico'],
  ]) {
    const r = await request.get(`/materiales-de-construccion/${con}`, { maxRedirects: 0 })
    expect(r.status(), con).toBe(301)
    expect(r.headers().location).toMatch(new RegExp(`${rutaEstado(sin)}$`))
  }
})

test('cobertura, el pie y el sitemap enlazan la página de cada estado', async ({ page, request }) => {
  await page.goto('/cobertura')
  const sitemap = await (await request.get('/sitemap.xml')).text()
  for (const slug of SLUGS) {
    const p = paginaEstado(slug)
    expect(p, slug).toBeTruthy()
    const ruta = rutaEstado(slug)
    await expect(page.locator('main').getByRole('link', { name: `Ver materiales ${p!.enElEstado}`, exact: true })).toHaveAttribute('href', ruta)
    await expect(page.getByRole('contentinfo').getByRole('link', { name: `Materiales ${p!.enElEstado}`, exact: true })).toHaveAttribute('href', ruta)
    expect(sitemap).toContain(`${ruta}</loc>`)
  }
})
