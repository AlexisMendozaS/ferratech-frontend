/**
 * Categorías delgadas fuera de Google (INI-008). Una categoría va a Google, con `index` y en el
 * sitemap, solo si aporta algo que no tenga ya otra página:
 * - vacía: fuera;
 * - con los mismos productos que una de sus familias: fuera; queda la familia, que es más precisa;
 * - una familia con un solo producto: fuera, salvo que sea la única página de ese producto, porque
 *   su sección salió por repetirla.
 * Siguen en el menú y en los enlaces: solo cambia lo que se le pide a Google.
 */
import { expect, test, type APIRequestContext } from '@playwright/test'

import { BACKEND_URL, FRONTEND_URL, tokenDeAdministrador } from './entorno'

const API = { Authorization: `Bearer ${tokenDeAdministrador()}` }

interface Creada {
  id: string
  slug: string
}

async function crear(request: APIRequestContext, ruta: string, datos: object): Promise<Creada> {
  const r = await request.post(`${BACKEND_URL}${ruta}`, { headers: API, data: datos })
  expect(r.ok(), await r.text()).toBeTruthy()
  return r.json()
}

async function robots(request: APIRequestContext, slug: string): Promise<string> {
  const r = await request.get(`${FRONTEND_URL}/categoria/${slug}`)
  expect(r.status(), slug).toBe(200)
  return /<meta name="robots" content="([^"]+)"/.exec(await r.text())?.[1] ?? ''
}

test('solo las categorías que aportan algo van a Google y al sitemap', async ({ request }) => {
  const sufijo = Math.random().toString(36).slice(2, 7)
  const creados = { categorias: [] as string[], productos: [] as string[] }
  const categoria = async (nombre: string, padre: Creada | null = null) => {
    const c = await crear(request, '/categorias/', { nombre: `${nombre} e2e ${sufijo}`, padre: padre?.id ?? null })
    creados.categorias.unshift(c.id) // las familias se borran antes que su sección
    return c
  }
  const producto = async (nombre: string, en: Creada) => {
    const p = await crear(request, '/admin/productos', {
      nombre: `${nombre} e2e ${sufijo}`,
      categoria_principal: en.id,
      descripcion_corta: `${nombre} para obra.`,
      descripcion: `${nombre} para obra, con entrega en tu obra.`,
      galeria: [{ url: `${FRONTEND_URL}/favicon.svg`, alt: nombre, orden: 0 }],
      variantes: [{ unidad_venta: 'pieza' }],
      estado: 'publicado',
    })
    creados.productos.push(p.id)
  }

  try {
    // «Llantas» solo tiene la familia «Llantas para camión», con un producto: las dos páginas son iguales.
    const llantas = await categoria('Llantas')
    const llantasCamion = await categoria('Llantas para camion', llantas)
    await producto('Llanta 11R22.5', llantasCamion)
    // «Obra negra» tiene 3 productos en familias de 2, 1 y 0.
    const obraNegra = await categoria('Obra negra')
    const block = await categoria('Block y adoquin', obraNegra)
    const losas = await categoria('Losas aligeradas', obraNegra)
    const cimbra = await categoria('Cimbra', obraNegra)
    await producto('Block hueco', block)
    await producto('Adoquin hexagonal', block)
    await producto('Bovedilla de poliestireno', losas)

    const esperado = {
      [llantas.slug]: false, // repite a su única familia
      [llantasCamion.slug]: true, // es la única página de su producto
      [obraNegra.slug]: true,
      [block.slug]: true,
      [losas.slug]: false, // un solo producto, que ya está en «Obra negra»
      [cimbra.slug]: false, // vacía
    }
    const sitemap = await (await request.get(`${FRONTEND_URL}/sitemap.xml`)).text()
    for (const [slug, indexable] of Object.entries(esperado)) {
      expect(await robots(request, slug), slug).toBe(indexable ? 'index, follow' : 'noindex, follow')
      expect(sitemap.includes(`/categoria/${slug}</loc>`), `sitemap: ${slug}`).toBe(indexable)
    }
  } finally {
    for (const id of creados.productos) await request.delete(`${BACKEND_URL}/admin/productos/${id}`, { headers: API })
    for (const id of creados.categorias) await request.delete(`${BACKEND_URL}/categorias/${id}`, { headers: API })
  }
})
