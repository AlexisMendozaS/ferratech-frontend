/**
 * Páginas por estado con contenido propio (INI-008, DEC-019). Cada estado se escribe a mano y solo
 * tiene página cuando su contenido está aquí: nunca un texto de plantilla con el nombre cambiado,
 * que Google trata como página «puerta».
 *
 * DEC-012: sin marca, proveedor ni precio. Tampoco se da a entender que hay tienda u oficina en el
 * estado: se cotiza en línea y la entrega se acuerda con el vendedor.
 */
import type { Pregunta } from '@/lib/preguntas'

export interface PaginaEstado {
  slug: string
  /** Igual que en `ESTADOS_PRIORITARIOS` (`src/lib/cobertura.ts`). */
  estado: string
  ciudadPrincipal: string
  /** Título de la pestaña y de Google, sin la marca (la agrega el layout). */
  titulo: string
  h1: string
  /** Descripción para Google, de 160 caracteres o menos. */
  descripcion: string
  intro: string[]
  regiones: { nombre: string; ciudades: string[] }[]
  /** Recomendaciones según el clima y el suelo del estado, con los slugs de las categorías que aplican. */
  consejos: { titulo: string; texto: string; categorias: string[] }[]
  /** Qué lleva normalmente una obra ahí, con los slugs de las categorías. */
  obra: { texto: string; categorias: string[] }
  /** Categorías de las que salen las tarjetas de producto de la página. */
  categoriasProductos: string[]
  preguntas: Pregunta[]
}

export const PAGINAS_ESTADO: PaginaEstado[] = [
  {
    slug: 'hidalgo',
    estado: 'Hidalgo',
    ciudadPrincipal: 'Pachuca',
    titulo: 'Materiales de construcción en Pachuca e Hidalgo',
    h1: 'Materiales de construcción en Pachuca y todo Hidalgo',
    descripcion:
      'Cotiza sin costo varilla, block, cemento, malla y más para tu obra en Pachuca, Mineral de la Reforma, Tulancingo, Tula, Tizayuca y todo Hidalgo.',
    intro: [
      '¿Vas a construir, ampliar o remodelar en Pachuca o en otro municipio de Hidalgo? Arma aquí tu lista de materiales y te la cotizamos sin costo: buscamos cada material con el proveedor que tenga el mejor precio en ese momento.',
      'No tienes que ir a una tienda. Envías tu cotización desde el sitio, sin registro, y el vendedor te contacta para confirmar precio y disponibilidad. La entrega en tu obra se acuerda con el vendedor según la cantidad de material y el municipio.',
    ],
    regiones: [
      {
        nombre: 'Pachuca y su zona metropolitana',
        ciudades: ['Pachuca de Soto', 'Mineral de la Reforma', 'Zempoala', 'San Agustín Tlaxiaca', 'Epazoyucan', 'Mineral del Monte (Real del Monte)'],
      },
      {
        nombre: 'Sur del estado y región Tula-Tepeji',
        ciudades: ['Tizayuca', 'Tolcayuca', 'Tula de Allende', 'Tepeji del Río', 'Atitalaquia', 'Atotonilco de Tula', 'Tlaxcoapan'],
      },
      {
        nombre: 'Valle de Tulancingo y Altiplano',
        ciudades: ['Tulancingo', 'Santiago Tulantepec', 'Cuautepec de Hinojosa', 'Apan', 'Tepeapulco (Ciudad Sahagún)'],
      },
      { nombre: 'Valle del Mezquital', ciudades: ['Ixmiquilpan', 'Actopan', 'Mixquiahuala', 'Progreso de Obregón', 'Tasquillo'] },
      { nombre: 'Huasteca y Sierra', ciudades: ['Huejutla de Reyes', 'Zacualtipán', 'Molango', 'Tlanchinol'] },
    ],
    consejos: [
      {
        titulo: 'Viento en Pachuca y el Altiplano',
        texto:
          'A Pachuca le dicen «la Bella Airosa» por sus vientos. En techos de lámina, fija cada pieza en todos sus apoyos con los ganchos o pijas que corresponden y respeta el traslape. Un tinaco vacío en la azotea puede moverse con el viento: colócalo sobre una base firme y asegúralo.',
        categorias: ['laminas-y-techos', 'tinacos-y-cisternas'],
      },
      {
        titulo: 'Frío al colar',
        texto:
          'Pachuca está a unos 2,400 metros de altura y en invierno amanece muy frío, a veces con heladas. Con frío el concreto tarda más en endurecer: cuela en las horas templadas del día, cubre el colado fresco para protegerlo del frío de la noche, no lo dejes secar los primeros días y espera más antes de quitar la cimbra.',
        categorias: ['cementos-y-adhesivos'],
      },
      {
        titulo: 'Lluvias de verano',
        texto:
          'En la mayor parte de Hidalgo llueve sobre todo de mayo a septiembre. Impermeabiliza la azotea en primavera (marzo y abril), en días secos y templados, con la losa limpia y seca, y resana primero las grietas. En invierno las mañanas frías y el rocío no dejan secar bien el impermeabilizante.',
        categorias: ['pinturas-e-impermeabilizantes'],
      },
      {
        titulo: 'Calor y humedad en la Huasteca',
        texto:
          'En Huejutla y la Huasteca hace calor y llueve mucho, sobre todo en verano y otoño. La humedad endurece el cemento en el bulto: guárdalo techado, sobre tarimas y separado de la pared, y úsalo pronto. Impermeabiliza también el desplante de los muros para que la humedad del suelo no suba.',
        categorias: ['cementos-y-adhesivos', 'pinturas-e-impermeabilizantes'],
      },
    ],
    obra: {
      texto:
        'Para construir o ampliar una casa, la obra negra suele llevar varilla y alambrón para castillos y cadenas (o armados electrosoldados ya hechos), block para los muros, losa de vigueta y bovedilla, cemento y mortero, y malla electrosoldada para los firmes. Después vienen el impermeabilizante, el tinaco y las láminas.',
      categorias: [
        'acero-de-refuerzo',
        'armados-electrosoldados',
        'block-y-adoquin',
        'losas-aligeradas',
        'cementos-y-adhesivos',
        'morteros-y-adhesivos',
        'pinturas-e-impermeabilizantes',
        'tinacos-y-cisternas',
        'laminas-y-techos',
      ],
    },
    categoriasProductos: ['obra-negra', 'acero-de-refuerzo'],
    preguntas: [
      {
        pregunta: '¿Entregan materiales de construcción en Pachuca y Mineral de la Reforma?',
        respuesta:
          'Sí. Cotizas en línea y el vendedor acuerda contigo la entrega en tu obra según la disponibilidad y la cantidad de material. La cotización no tiene costo, y en ella te confirmamos el costo y el tiempo de la entrega.',
      },
      {
        pregunta: '¿También cotizan para Tulancingo, Tula, Tizayuca, Ixmiquilpan o la Huasteca?',
        respuesta:
          'Sí, cotizamos para todo Hidalgo. Al enviar tu cotización elige Hidalgo como estado de la obra y escribe el municipio en las notas. La entrega se acuerda según la cantidad y la distancia.',
      },
      {
        pregunta: '¿Tengo que ir a una tienda para cotizar?',
        respuesta:
          'No. Armas tu lista desde aquí, sin registro, y el vendedor te contacta por WhatsApp, teléfono o correo con el precio, la disponibilidad y la entrega.',
      },
      {
        pregunta: '¿Puedo cotizar todo el material de mi obra de una vez?',
        respuesta:
          'Sí. Agrega a tu cotización todos los materiales con sus medidas y cantidades. Si algo no está en el catálogo, escríbelo en las notas y lo buscamos.',
      },
      {
        pregunta: '¿Cuándo conviene impermeabilizar o colar en Pachuca?',
        respuesta:
          'Impermeabiliza en primavera (marzo y abril), en días secos y templados, antes de las lluvias de mayo a septiembre. Si vas a colar en invierno, hazlo en las horas templadas del día y protege el concreto del frío de la noche. Para tu caso, consulta a tu maestro de obra o a un ingeniero.',
      },
      {
        pregunta: '¿Cotizan material para fraccionamientos u obras grandes en Mineral de la Reforma, Tizayuca o Tula?',
        respuesta:
          'Sí. Envía la lista completa y escribe en las notas si la obra va por etapas o si necesitas entregas por partes; el vendedor te dice cómo se pueden organizar según la disponibilidad del material.',
      },
    ],
  },
]

export const rutaEstado = (slug: string) => `/materiales-de-construccion/${slug}`

export function paginaEstado(slug: string): PaginaEstado | undefined {
  return PAGINAS_ESTADO.find((p) => p.slug === slug)
}
