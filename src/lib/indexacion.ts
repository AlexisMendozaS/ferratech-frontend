/**
 * Qué categorías se le piden a Google (INI-008). Con pocos productos, muchas categorías repiten a
 * otra página: Google las rastrea, no las indexa y le baja prioridad al resto del sitio. Una
 * categoría va a Google (`index` y en el sitemap) solo si aporta algo propio. Las demás siguen en
 * el menú; solo llevan `noindex, follow`. La regla se recalcula sola cuando cambia el catálogo.
 */
import { api } from '@/lib/api'
import type { Categoria } from '@/types/categoria'

/**
 * @param n productos de la categoría, contando sus familias
 * @param nSeccion productos de su sección; `null` si es una sección
 * @param nFamilias productos de cada una de sus familias visibles
 */
export function categoriaIndexable(n: number, nSeccion: number | null, nFamilias: number[]): boolean {
  if (n === 0) return false
  // Si una familia tiene todos sus productos, las dos páginas son iguales: queda la familia, más precisa.
  if (nFamilias.includes(n)) return false
  // Un solo producto: su ficha ya es la página. Salvo que su sección haya salido por repetirla.
  if (n === 1) return nSeccion === 1
  return true
}

export const contarProductos = async (slug: string) => (await api.buscar({ categoria: slug, page: 1, limit: 1 })).total

/** Familias que se ven en el sitio (las ocultas dan 404). */
export const familiasVisibles = (categorias: Categoria[], c: Categoria) => categorias.filter((f) => f.padre === c.id && f.estado !== 'oculta')

/** Slugs de las categorías visibles que van al sitemap. */
export async function categoriasIndexables(categorias: Categoria[]): Promise<Set<string>> {
  const visibles = categorias.filter((c) => c.estado !== 'oculta')
  const conteo = new Map(await Promise.all(visibles.map(async (c) => [c.id, await contarProductos(c.slug)] as const)))
  const cuantos = (c: Categoria) => conteo.get(c.id) ?? 0
  return new Set(
    visibles
      .filter((c) => {
        const seccion = c.padre ? visibles.find((s) => s.id === c.padre) : undefined
        return categoriaIndexable(cuantos(c), seccion ? cuantos(seccion) : null, familiasVisibles(visibles, c).map(cuantos))
      })
      .map((c) => c.slug),
  )
}
