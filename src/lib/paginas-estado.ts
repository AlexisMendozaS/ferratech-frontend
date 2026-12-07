/**
 * Páginas por estado con contenido propio (INI-008, DEC-019). Cada estado se escribe a mano y solo
 * tiene página cuando su contenido está aquí: nunca un texto de plantilla con el nombre cambiado,
 * que Google trata como página «puerta».
 *
 * DEC-012: sin marca, proveedor ni precio. Tampoco se da a entender que hay tienda u oficina en el
 * estado: se cotiza en línea y la entrega se acuerda con el vendedor.
 */
// Ruta relativa: las pruebas E2E importan este archivo y su tsconfig no conoce el alias `@/`.
import type { Pregunta } from './preguntas'

export interface PaginaEstado {
  slug: string
  /** Igual que en `ESTADOS_PRIORITARIOS` (`src/lib/cobertura.ts`). */
  estado: string
  /** Cómo se dice «en …» en una frase: «en Hidalgo», «en la Ciudad de México», «en el Estado de México». */
  enElEstado: string
  /** «todo el estado» o, en la CDMX, «toda la ciudad». */
  todoElEstado: string
  /** De qué depende la entrega además de la cantidad: «el municipio» o, en la CDMX, «la alcaldía». */
  division: 'el municipio' | 'la alcaldía'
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
    enElEstado: 'en Hidalgo',
    todoElEstado: 'todo el estado',
    division: 'el municipio',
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
        categorias: ['laminas', 'tinacos-y-cisternas'],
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
        'laminas',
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
  {
    slug: 'tlaxcala',
    estado: 'Tlaxcala',
    enElEstado: 'en Tlaxcala',
    todoElEstado: 'todo el estado',
    division: 'el municipio',
    ciudadPrincipal: 'Tlaxcala',
    titulo: 'Materiales de construcción en Tlaxcala y Apizaco',
    h1: 'Materiales de construcción en Tlaxcala, Apizaco y Huamantla',
    descripcion:
      'Cotiza sin costo block, varilla, cemento, malla ciclónica y más para tu obra en Tlaxcala, Apizaco, Huamantla, Chiautempan, Calpulalpan y Zacatelco.',
    intro: [
      '¿Construyes en Tlaxcala capital, en Apizaco, en Huamantla o en otro de los 60 municipios del estado? Arma tu lista de materiales en el sitio y te la cotizamos sin costo, con el proveedor que tenga el mejor precio para tu zona en ese momento.',
      'No hace falta ir a una sucursal ni registrarte. Envías tu cotización y el vendedor te contacta por WhatsApp, teléfono o correo para confirmar precio y disponibilidad; la entrega en tu obra se acuerda con él según la cantidad y el municipio.',
    ],
    regiones: [
      {
        nombre: 'Tlaxcala capital y el centro',
        ciudades: ['Tlaxcala de Xicohténcatl', 'Chiautempan', 'Apetatitlán', 'Totolac', 'Panotla', 'Contla de Juan Cuamatzi'],
      },
      { nombre: 'Apizaco y el norte', ciudades: ['Apizaco', 'Tetla de la Solidaridad', 'Xaloztoc', 'Tzompantepec', 'Tlaxco', 'Atlangatepec'] },
      { nombre: 'Huamantla y el oriente', ciudades: ['Huamantla', 'Cuapiaxtla', 'Ixtenco', 'El Carmen Tequexquitla', 'Altzayanca'] },
      { nombre: 'Calpulalpan y el poniente', ciudades: ['Calpulalpan', 'Nanacamilpa', 'Sanctórum', 'Hueyotlipan'] },
      { nombre: 'El sur, junto a Puebla', ciudades: ['Zacatelco', 'San Pablo del Monte', 'Papalotla', 'Tenancingo', 'Tepetitla', 'Nativitas'] },
    ],
    consejos: [
      {
        titulo: 'Heladas en Huamantla, Tlaxco y las faldas de La Malinche',
        texto:
          'En el norte y el oriente del estado, a unos 2,500 metros, las heladas de invierno son comunes. El concreto que se congela antes de endurecer pierde resistencia: cuela al mediodía, tapa el colado con plástico o costales antes de que oscurezca y, si esa noche se espera helada fuerte, mejor cambia el día del colado.',
        categorias: ['cementos', 'losas-aligeradas'],
      },
      {
        titulo: 'Calentador solar en clima frío',
        texto:
          'En una noche de helada, el agua de la tubería que queda a la intemperie puede congelarse y romperla. Forra con aislante los tubos expuestos. Al instalar el calentador, el tinaco tiene que quedar más alto que el calentador para que el agua le llegue por gravedad; sigue el instructivo de instalación.',
        categorias: ['calentadores-solares', 'tinacos-y-cisternas'],
      },
      {
        titulo: 'Tormentas y granizo en verano',
        texto:
          'De mayo a septiembre son comunes las tormentas por la tarde, y algunas traen granizo. Antes de mayo, revisa que la azotea tenga pendiente hacia las bajadas y que estas no estén tapadas, impermeabiliza, y cambia las láminas perforadas o mal fijadas.',
        categorias: ['pinturas-e-impermeabilizantes', 'laminas'],
      },
      {
        titulo: 'Cercas para parcelas y terrenos',
        texto:
          'Para una parcela, la malla ganadera o varios hilos de alambre de púas sobre postes suelen bastar. Para un terreno junto a la casa o un patio, la malla ciclónica es más cerrada y aguanta más. Mide el perímetro en metros: con ese dato se calculan los rollos que necesitas.',
        categorias: ['mallas-para-cerca', 'seguridad-perimetral'],
      },
    ],
    obra: {
      texto:
        'Una casa en Tlaxcala suele llevar muros de block con castillos y cadenas de varilla o armados ya hechos, losa de vigueta y bovedilla, cemento y mortero, y malla electrosoldada en los firmes. En los terrenos a las afueras, muchas veces lo primero es la cerca: malla y alambre de púas.',
      categorias: ['block-y-adoquin', 'acero-de-refuerzo', 'armados-electrosoldados', 'losas-aligeradas', 'cementos', 'morteros-y-adhesivos', 'mallas-para-cerca', 'seguridad-perimetral'],
    },
    categoriasProductos: ['obra-negra', 'cercas-y-mallas'],
    preguntas: [
      {
        pregunta: '¿Entregan materiales de construcción en Tlaxcala capital y Apizaco?',
        respuesta:
          'Sí. Envías tu cotización en línea y el vendedor acuerda contigo la entrega en tu obra según la cantidad de material y la disponibilidad. En la cotización, que no tiene costo, te confirmamos cuánto cuesta y cuánto tarda la entrega.',
      },
      {
        pregunta: '¿Cotizan para Huamantla, Calpulalpan, Tlaxco o Zacatelco?',
        respuesta:
          'Sí, para todo Tlaxcala. Al enviar la cotización elige Tlaxcala como estado de la obra y escribe el municipio en las notas; el costo de la entrega depende de la cantidad y la distancia.',
      },
      {
        pregunta: '¿Qué necesito para cercar una parcela o un terreno?',
        respuesta:
          'Mide el perímetro en metros y elige el tipo de cerca: malla ganadera o hilos de alambre de púas para una parcela, malla ciclónica para un terreno o un patio. Agrega los accesorios que vayas a usar y, si algo no está en el catálogo, escríbelo en las notas.',
      },
      {
        pregunta: '¿Se puede colar una losa en invierno en Tlaxcala?',
        respuesta:
          'Sí, con cuidados: cuela en las horas más templadas, cubre el concreto antes de que anochezca y mantenlo húmedo los primeros días. Si se pronostica helada fuerte, mejor cambia el día. Tu maestro de obra o un ingeniero te dirán qué conviene en tu caso.',
      },
      {
        pregunta: '¿Puedo cotizar un calentador solar para mi casa en Tlaxcala?',
        respuesta:
          'Sí. El catálogo tiene calentador solar de tubos al vacío, y lo puedes cotizar junto con el tinaco y el poliducto. En zonas con heladas, protege con aislante la tubería que queda a la intemperie.',
      },
      {
        pregunta: '¿Necesito registrarme o pagar para cotizar?',
        respuesta:
          'No. La cotización no tiene costo ni pide registro: agregas los productos, escribes tus datos de contacto y la envías. Solo pagas si decides comprar.',
      },
    ],
  },
  {
    slug: 'puebla',
    estado: 'Puebla',
    enElEstado: 'en Puebla',
    todoElEstado: 'todo el estado',
    division: 'el municipio',
    ciudadPrincipal: 'Puebla',
    titulo: 'Materiales de construcción en Puebla, Cholula y Tehuacán',
    h1: 'Materiales de construcción en Puebla capital y todo el estado',
    descripcion:
      'Cotiza sin costo varilla, block, cemento, losa y más para tu obra en Puebla, Cholula, Tehuacán, Texmelucan, Atlixco y la Sierra Norte.',
    intro: [
      'Cotiza los materiales de tu obra en Puebla capital, en Cholula o en cualquiera de los más de 200 municipios del estado, de la Sierra Norte a la Mixteca. La cotización no tiene costo: buscamos cada material con el proveedor que ofrezca el mejor precio cuando cotizas.',
      'Armas la lista desde el celular o la computadora, sin registro, y la envías. El vendedor te contacta para confirmar precios y existencias, y acuerda contigo la entrega según la cantidad de material y la distancia a tu obra.',
    ],
    regiones: [
      {
        nombre: 'Puebla capital y su zona metropolitana',
        ciudades: ['Puebla', 'San Andrés Cholula', 'San Pedro Cholula', 'Cuautlancingo', 'Amozoc', 'Coronango'],
      },
      { nombre: 'San Martín Texmelucan y el poniente', ciudades: ['San Martín Texmelucan', 'Huejotzingo', 'San Salvador el Verde', 'Chiautzingo'] },
      { nombre: 'Valle de Atlixco y la Mixteca', ciudades: ['Atlixco', 'Izúcar de Matamoros', 'Chietla', 'Acatlán de Osorio', 'Chiautla de Tapia'] },
      { nombre: 'Tepeaca, Tecamachalco y Tehuacán', ciudades: ['Tepeaca', 'Acatzingo', 'Tecamachalco', 'Tehuacán', 'Ajalpan'] },
      { nombre: 'Sierra Norte y Nororiental', ciudades: ['Teziutlán', 'Huauchinango', 'Zacatlán', 'Xicotepec', 'Cuetzalan', 'Chignahuapan'] },
      { nombre: 'Ciudad Serdán, Libres y el oriente', ciudades: ['Ciudad Serdán', 'Libres', 'Oriental', 'Esperanza'] },
    ],
    consejos: [
      {
        titulo: 'Zona sísmica: castillos y cadenas',
        texto:
          'Puebla es zona sísmica: el sismo del 19 de septiembre de 2017 dañó muchas casas en Atlixco, Izúcar de Matamoros y la Mixteca. En una casa de block, los castillos van en las esquinas, en los cruces de muros y en los extremos de cada muro, también junto a puertas y ventanas, amarrados con cadenas abajo y arriba. Que un ingeniero revise el proyecto, sobre todo si vas a construir otro piso.',
        categorias: ['acero-de-refuerzo', 'armados-electrosoldados'],
      },
      {
        titulo: 'Calor seco en la Mixteca y Tehuacán',
        texto:
          'En Izúcar, Acatlán y el valle de Tehuacán hace calor seco buena parte del año, y el agua del concreto y del mortero se evapora rápido. Cuela temprano o al atardecer, moja el muro antes de aplanar y mantén el colado húmedo varios días para que no se agriete.',
        categorias: ['cementos', 'morteros-y-adhesivos'],
      },
      {
        titulo: 'Humedad y neblina en la Sierra Norte',
        texto:
          'En Teziutlán, Cuetzalan, Zacatlán y Huauchinango llueve buena parte del año y hay neblina. El cemento en bulto absorbe la humedad del aire y se endurece: compra solo lo que vas a usar en unos días y guárdalo bajo techo, tapado con plástico. Los muros tardan en secar; espera antes de pintar y aplica sellador.',
        categorias: ['cementos', 'pinturas-y-selladores'],
      },
      {
        titulo: 'Lluvias en la capital y los valles',
        texto:
          'En Puebla capital, Cholula, Atlixco y Texmelucan llueve sobre todo de mayo a octubre, con tormentas por la tarde. Programa el colado de la losa por la mañana, ten a la mano plástico para cubrirla si empieza a llover e impermeabiliza antes de que lleguen las lluvias.',
        categorias: ['losas-aligeradas', 'pinturas-e-impermeabilizantes'],
      },
    ],
    obra: {
      texto:
        'Una casa de muros de block con castillos y cadenas de concreto armado lleva varilla y alambrón o armados electrosoldados, block, cemento y mortero, y una losa de vigueta y bovedilla o de casetón. Para los acabados: pegazulejo, estuco, sellador, pintura e impermeabilizante.',
      categorias: ['acero-de-refuerzo', 'armados-electrosoldados', 'block-y-adoquin', 'cementos', 'morteros-y-adhesivos', 'losas-aligeradas', 'pinturas-e-impermeabilizantes'],
    },
    categoriasProductos: ['obra-negra', 'acero-de-refuerzo'],
    preguntas: [
      {
        pregunta: '¿Entregan materiales en Puebla capital, Cholula y Cuautlancingo?',
        respuesta:
          'Sí. Cotizas en línea y el vendedor acuerda contigo la entrega en tu obra según la cantidad y la disponibilidad del material. La cotización no tiene costo; en ella te confirmamos el costo y el tiempo de la entrega.',
      },
      {
        pregunta: '¿Cotizan para Tehuacán, Texmelucan, Atlixco o la Sierra Norte?',
        respuesta:
          'Sí, para todo el estado de Puebla. Elige Puebla como estado de la obra y escribe el municipio en las notas. El costo y el tiempo de la entrega dependen de la cantidad y la distancia, y te los confirmamos en la cotización.',
      },
      {
        pregunta: '¿Qué materiales necesito para que mi casa resista mejor un sismo?',
        respuesta:
          'Más que un material, importa cómo se arma la casa: castillos y cadenas de concreto con varilla, bien ligados a los muros, y una losa bien apoyada. Cotiza la varilla, el alambrón o los armados ya hechos, y pide a un ingeniero que revise el proyecto, sobre todo si vas a construir otro piso.',
      },
      {
        pregunta: '¿Puedo cotizar mi obra por etapas?',
        respuesta:
          'Sí. Puedes enviar una cotización para la cimentación y los muros, y otra para la losa y los acabados cuando llegues a esa etapa. Los precios cambian con el tiempo, así que cada cotización tiene su propia vigencia.',
      },
      {
        pregunta: '¿Cómo guardo el cemento si mi obra es en la Sierra?',
        respuesta:
          'Bajo techo, sobre tarimas o tablas para que no toque el piso, separado de las paredes y tapado con plástico. Compra solo lo que vas a usar en pocos días: con la humedad de la Sierra el cemento se endurece en el bulto.',
      },
      {
        pregunta: '¿Qué pongo en las notas de la cotización?',
        respuesta:
          'El municipio y la colonia de la obra, si hay acceso para un camión, para cuándo necesitas el material y cualquier producto que no encontraste en el catálogo. Con eso el vendedor te cotiza más rápido y con la entrega ya considerada.',
      },
    ],
  },
  {
    slug: 'veracruz',
    estado: 'Veracruz',
    enElEstado: 'en Veracruz',
    todoElEstado: 'todo el estado',
    division: 'el municipio',
    ciudadPrincipal: 'Xalapa',
    titulo: 'Materiales de construcción en Veracruz, Xalapa y Córdoba',
    h1: 'Materiales de construcción en Veracruz, de la Huasteca a Coatzacoalcos',
    descripcion:
      'Cotiza sin costo varilla, block, cemento, lámina galvanizada y tinacos para tu obra en Xalapa, Veracruz, Boca del Río, Córdoba, Poza Rica y Coatzacoalcos.',
    intro: [
      'Veracruz tiene más de 700 kilómetros de costa, además de sierra, montaña y llanura, y cada zona pide cuidar algo distinto en la obra. Cotizamos sin costo para todo el estado: arma tu lista y conseguimos cada material con el proveedor que lo tenga al mejor precio.',
      'Envías tu cotización sin registrarte y el vendedor te responde por WhatsApp, teléfono o correo con el precio y la disponibilidad. La entrega se acuerda según la cantidad y el municipio de tu obra. Si construyes cerca del mar, más abajo verás qué conviene revisar.',
    ],
    regiones: [
      { nombre: 'Norte y Huasteca', ciudades: ['Pánuco', 'Tantoyuca', 'Tuxpan', 'Álamo Temapache', 'Naranjos'] },
      { nombre: 'Poza Rica, Papantla y Martínez de la Torre', ciudades: ['Poza Rica', 'Papantla', 'Tihuatlán', 'Coatzintla', 'Martínez de la Torre'] },
      { nombre: 'Xalapa y la región capital', ciudades: ['Xalapa', 'Coatepec', 'Banderilla', 'Emiliano Zapata', 'Xico', 'Perote'] },
      { nombre: 'Puerto de Veracruz, Sotavento y Papaloapan', ciudades: ['Veracruz', 'Boca del Río', 'Medellín de Bravo', 'Alvarado', 'Tierra Blanca', 'Cosamaloapan'] },
      { nombre: 'Altas Montañas', ciudades: ['Orizaba', 'Córdoba', 'Fortín', 'Río Blanco', 'Ixtaczoquitlán', 'Huatusco'] },
      { nombre: 'Sur y Los Tuxtlas', ciudades: ['Coatzacoalcos', 'Minatitlán', 'Cosoleacaque', 'Acayucan', 'San Andrés Tuxtla', 'Catemaco'] },
    ],
    consejos: [
      {
        titulo: 'Salitre en la costa',
        texto:
          'Cerca del mar el aire salado oxida el acero mucho más rápido. Guarda la varilla y el alambre bajo techo y sin tocar el suelo, y cuela pronto en lugar de dejarlos semanas a la intemperie. Las puntas de varilla que dejas para el siguiente piso también se oxidan: cúbrelas. Para lo que queda expuesto, como lámina, malla o alambre de púas, elige galvanizado.',
        categorias: ['varilla-y-alambron', 'laminas', 'mallas-para-cerca'],
      },
      {
        titulo: 'Nortes y temporada de huracanes',
        texto:
          'Los huracanes llegan de junio a noviembre, y los nortes soplan fuerte en otoño e invierno. Antes de la temporada, fija cada lámina en todos sus apoyos, ancla el tinaco a su base, limpia las bajadas de agua y no dejes en la azotea tablas, láminas sueltas ni nada que el viento pueda levantar.',
        categorias: ['laminas', 'tinacos-y-cisternas'],
      },
      {
        titulo: 'Colar con calor y aguaceros',
        texto:
          'En la costa y las llanuras hace calor húmedo casi todo el año, y un aguacero puede caer de repente. Cuela temprano, mantén el concreto húmedo los primeros días para que no se agriete, y ten plástico a la mano: si empieza a llover sobre el colado fresco, cúbrelo de inmediato.',
        categorias: ['cementos', 'losas-aligeradas'],
      },
      {
        titulo: 'Llovizna en Xalapa, Córdoba y Orizaba',
        texto:
          'En Xalapa, Córdoba y Orizaba llueve mucho y la llovizna puede durar días, así que los muros tardan en secar. Deja pendiente en la azotea hacia las bajadas, impermeabiliza en los días secos de la primavera y aplica sellador a los muros exteriores antes de pintarlos.',
        categorias: ['pinturas-e-impermeabilizantes', 'pinturas-y-selladores'],
      },
    ],
    obra: {
      texto:
        'La obra negra lleva varilla y armados para castillos y cadenas, block, cemento y una losa de vigueta y bovedilla o maciza. En la costa conviene que lo metálico que queda afuera sea galvanizado: lámina, malla y alambre. Arriba van el tinaco y la lámina o la losa impermeabilizada.',
      categorias: ['acero-de-refuerzo', 'block-y-adoquin', 'cementos-y-adhesivos', 'losas-aligeradas', 'laminas', 'mallas-para-cerca', 'tinacos-y-cisternas', 'pinturas-e-impermeabilizantes'],
    },
    categoriasProductos: ['obra-negra', 'tinacos-y-cisternas'],
    preguntas: [
      {
        pregunta: '¿Entregan materiales en el puerto de Veracruz y Boca del Río?',
        respuesta:
          'Sí. Envías tu cotización en línea y el vendedor acuerda contigo la entrega en tu obra según la cantidad de material y la disponibilidad. Cotizar no tiene costo, y en la cotización te confirmamos el costo y el tiempo de la entrega.',
      },
      {
        pregunta: '¿Cotizan para Xalapa, Córdoba, Orizaba, Poza Rica o Coatzacoalcos?',
        respuesta:
          'Sí, para todo Veracruz. Al enviar la cotización elige Veracruz como estado de la obra y escribe el municipio en las notas.',
      },
      {
        pregunta: '¿Qué materiales aguantan mejor el salitre?',
        respuesta:
          'Para lo que queda a la intemperie, los productos galvanizados: lámina, malla ciclónica y alambre de púas. Dentro del concreto, la varilla queda protegida si tiene el recubrimiento que indica el proyecto; mientras esperas a colar, guárdala bajo techo y sin tocar el suelo.',
      },
      {
        pregunta: '¿Cómo preparo mi casa para un norte o un huracán?',
        respuesta:
          'Antes de la temporada (huracanes de junio a noviembre; nortes en otoño e invierno), revisa que cada lámina esté fija en todos sus apoyos, ancla el tinaco, limpia las bajadas de agua y quita de la azotea lo que el viento pueda levantar. Sigue siempre los avisos de Protección Civil.',
      },
      {
        pregunta: '¿Puedo cotizar el tinaco junto con el material de la obra?',
        respuesta:
          'Sí. Agrega el tinaco o la cisterna a la misma cotización que la varilla, el block o el cemento; el vendedor te confirma el precio y la disponibilidad de todo junto.',
      },
      {
        pregunta: '¿La entrega cuesta lo mismo en todo Veracruz?',
        respuesta:
          'No. Depende de la cantidad de material y de la distancia a tu obra, y en un estado tan largo eso cambia mucho. Por eso el costo y el tiempo de la entrega te los confirmamos en la cotización, antes de que decidas comprar.',
      },
    ],
  },
  {
    slug: 'ciudad-de-mexico',
    estado: 'Ciudad de México',
    enElEstado: 'en la Ciudad de México',
    todoElEstado: 'toda la ciudad',
    division: 'la alcaldía',
    ciudadPrincipal: 'Ciudad de México',
    titulo: 'Materiales de construcción en la CDMX y sus 16 alcaldías',
    h1: 'Materiales de construcción en la Ciudad de México',
    descripcion:
      'Cotiza sin costo varilla, block, losa, cemento y tinacos para construir o ampliar en Iztapalapa, Gustavo A. Madero, Tlalpan y las 16 alcaldías de la CDMX.',
    intro: [
      'Si vas a ampliar tu casa, subir un piso o remodelar en cualquiera de las 16 alcaldías de la Ciudad de México, arma aquí tu lista de materiales y te la cotizamos sin costo. Buscamos cada material con el proveedor que tenga el mejor precio cuando cotizas.',
      'En la ciudad hay calles angostas y, en algunas zonas, horarios para los camiones de carga. Al enviar tu cotización escribe en las notas tu alcaldía, tu colonia y cómo es el acceso a la obra: con eso el vendedor te confirma precio, disponibilidad y cómo y cuándo se puede entregar.',
    ],
    regiones: [
      { nombre: 'Oriente', ciudades: ['Iztapalapa', 'Iztacalco', 'Venustiano Carranza', 'Tláhuac'] },
      { nombre: 'Norte', ciudades: ['Gustavo A. Madero', 'Azcapotzalco'] },
      { nombre: 'Centro', ciudades: ['Cuauhtémoc', 'Benito Juárez', 'Miguel Hidalgo'] },
      { nombre: 'Sur', ciudades: ['Coyoacán', 'Tlalpan', 'Xochimilco', 'Milpa Alta'] },
      { nombre: 'Poniente', ciudades: ['Álvaro Obregón', 'Cuajimalpa de Morelos', 'La Magdalena Contreras'] },
    ],
    consejos: [
      {
        titulo: 'Sismos y suelo blando',
        texto:
          'Buena parte de la ciudad está sobre el antiguo lago, en un suelo blando que en un sismo mueve más las construcciones y que se hunde con los años. Para construir o ampliar, consulta a un ingeniero: las obras deben cumplir el Reglamento de Construcciones de la Ciudad de México.',
        categorias: ['acero-de-refuerzo', 'armados-electrosoldados'],
      },
      {
        titulo: 'Antes de subir otro piso',
        texto:
          'Antes de construir un segundo o un tercer piso, un ingeniero debe revisar que la cimentación y los muros de abajo aguanten el peso nuevo. Una losa aligerada de vigueta y bovedilla suele pesar menos que una maciza, y el block hueco menos que el macizo.',
        categorias: ['losas-aligeradas', 'block-y-adoquin'],
      },
      {
        titulo: 'Lluvias y granizo de mayo a octubre',
        texto:
          'De mayo a octubre llegan las tormentas de la tarde, a veces con granizo. Impermeabiliza la azotea antes, revisa que el agua corra hacia las coladeras y que nada las tape, y no dejes un colado sin protección si se ve venir la lluvia.',
        categorias: ['pinturas-e-impermeabilizantes'],
      },
      {
        titulo: 'Agua por tandeo: cisterna y tinaco',
        texto:
          'En muchas colonias, sobre todo del oriente, el agua llega por tandeo: solo algunos días o a ciertas horas. Con una cisterna guardas el agua cuando llega y con una bomba la subes al tinaco. Su tamaño depende de cuántas personas viven en la casa y de cuántos días pasan sin agua.',
        categorias: ['tinacos-y-cisternas'],
      },
    ],
    obra: {
      texto:
        'Muchas obras en la ciudad son ampliaciones: un cuarto más o un piso sobre la casa. Llevan varilla y armados para castillos y cadenas, block, losa de vigueta y bovedilla, cemento y mortero; para el agua, cisterna y tinaco; y al final impermeabilizante en la azotea nueva.',
      categorias: ['acero-de-refuerzo', 'armados-electrosoldados', 'block-y-adoquin', 'losas-aligeradas', 'cementos', 'morteros-y-adhesivos', 'tinacos-y-cisternas', 'pinturas-e-impermeabilizantes'],
    },
    categoriasProductos: ['obra-negra', 'acero-de-refuerzo'],
    preguntas: [
      {
        pregunta: '¿Entregan materiales en Iztapalapa, Gustavo A. Madero o Tlalpan?',
        respuesta:
          'Sí. Cotizas en línea y el vendedor acuerda contigo la entrega en tu obra según la cantidad y la disponibilidad. La cotización no tiene costo, y en ella te confirmamos cuánto cuesta y cuánto tarda la entrega.',
      },
      {
        pregunta: '¿Cotizan para cualquier alcaldía de la CDMX?',
        respuesta:
          'Sí, para las 16. Al enviar la cotización elige Ciudad de México como estado de la obra y escribe en las notas la alcaldía y la colonia.',
      },
      {
        pregunta: '¿Pueden entregar si mi calle es angosta o la obra está en un segundo piso?',
        respuesta:
          'Escríbelo en las notas de la cotización: qué tan ancha es la calle, si hay dónde estacionar el camión y en qué piso se va a usar el material. Con eso el vendedor te dice cómo se puede hacer la entrega.',
      },
      {
        pregunta: '¿Puedo cotizar los materiales para un segundo piso o una ampliación?',
        respuesta:
          'Sí. Si tienes el plano o la lista de tu maestro de obra, agrega cada material con su medida y cantidad. Antes de subir un piso, pide a un ingeniero que revise que la estructura de abajo lo aguanta.',
      },
      {
        pregunta: '¿Necesito permiso de la alcaldía para construir?',
        respuesta:
          'Depende de la obra. Las obras nuevas y las ampliaciones normalmente requieren registrar una manifestación de construcción en la alcaldía, y las reparaciones menores pueden no necesitarla. Pregunta en tu alcaldía antes de empezar; nosotros solo cotizamos los materiales.',
      },
      {
        pregunta: '¿Qué tamaño de cisterna necesito si me llega el agua por tandeo?',
        respuesta:
          'Depende de cuántas personas viven en la casa y de cuántos días pasan sin agua entre un tandeo y otro. Calcula el agua que usan en un día y multiplícala por esos días: con ese número eliges la cisterna, y el tinaco queda para el uso diario.',
      },
    ],
  },
  {
    slug: 'estado-de-mexico',
    estado: 'Estado de México',
    enElEstado: 'en el Estado de México',
    todoElEstado: 'todo el estado',
    division: 'el municipio',
    ciudadPrincipal: 'Toluca',
    titulo: 'Materiales de construcción en Toluca, Ecatepec y Edomex',
    h1: 'Materiales de construcción en el Estado de México',
    descripcion:
      'Cotiza sin costo varilla, block, cemento, malla y concertina para tu obra en Toluca, Ecatepec, Naucalpan, Neza, Tecámac, Chalco y todo el Edomex.',
    intro: [
      'Del Valle de Toluca a Ecatepec, Naucalpan o Chalco, cotizamos materiales para obras en los 125 municipios del Estado de México. Arma tu lista sin registrarte y te la cotizamos sin costo, con el mejor precio que consigamos entre nuestros proveedores en ese momento.',
      'El vendedor te contacta para confirmar precios y existencias, y acuerda contigo la entrega según la cantidad de material y el municipio. Si tu obra va por etapas, por ejemplo primero la barda y luego la casa, puedes cotizar cada etapa por separado.',
    ],
    regiones: [
      { nombre: 'Valle de Toluca', ciudades: ['Toluca', 'Metepec', 'Zinacantepec', 'Lerma', 'San Mateo Atenco', 'Almoloya de Juárez'] },
      { nombre: 'Norte del Valle de México', ciudades: ['Ecatepec', 'Tecámac', 'Coacalco', 'Tultitlán', 'Cuautitlán Izcalli', 'Zumpango'] },
      { nombre: 'Poniente del Valle de México', ciudades: ['Naucalpan', 'Tlalnepantla', 'Atizapán de Zaragoza', 'Huixquilucan', 'Nicolás Romero'] },
      { nombre: 'Oriente del Valle de México', ciudades: ['Nezahualcóyotl', 'Chimalhuacán', 'Texcoco', 'La Paz', 'Ixtapaluca', 'Chalco', 'Valle de Chalco'] },
      { nombre: 'Atlacomulco y el norte', ciudades: ['Atlacomulco', 'Ixtlahuaca', 'Jilotepec', 'Acambay'] },
      { nombre: 'Sur del estado', ciudades: ['Valle de Bravo', 'Tenancingo', 'Ixtapan de la Sal', 'Tejupilco', 'Malinalco'] },
    ],
    consejos: [
      {
        titulo: 'Inviernos fríos en el Valle de Toluca',
        texto:
          'Toluca y Metepec están a más de 2,600 metros, y en invierno las heladas de madrugada son frecuentes. Con frío, el concreto y el mortero fraguan más lento: cuela a media mañana, tapa el colado antes de que caiga la tarde y no quites la cimbra antes de tiempo. Revisa también la tubería del tinaco que queda a la intemperie.',
        categorias: ['cementos', 'tinacos-y-cisternas'],
      },
      {
        titulo: 'Hundimientos en el oriente del valle',
        texto:
          'En Chalco, Valle de Chalco, Ixtapaluca, Nezahualcóyotl, Chimalhuacán y Ecatepec, buena parte del suelo es del antiguo lago y se hunde poco a poco; en algunas zonas se abren grietas. Antes de construir, pregunta a un ingeniero qué cimentación necesita tu terreno. Los castillos y las cadenas bien armados ayudan a que la casa resista mejor esos movimientos.',
        categorias: ['acero-de-refuerzo', 'armados-electrosoldados'],
      },
      {
        titulo: 'Encharcamientos en las partes bajas',
        texto:
          'En las colonias bajas del valle, las calles se llegan a inundar en temporada de lluvias. Deja el piso de la casa más alto que la banqueta, con pendiente hacia afuera, pon suficientes bajadas en la azotea e impermeabiliza el desplante de los muros.',
        categorias: ['pinturas-e-impermeabilizantes'],
      },
      {
        titulo: 'Bardas y seguridad en tu lote',
        texto:
          'Si compraste un lote para construir después, delimítalo cuanto antes: una barda de block o una malla ciclónica con postes, y arriba alambre de púas o concertina. Pregunta en tu municipio si la barda necesita permiso y respeta el alineamiento de la calle.',
        categorias: ['block-y-adoquin', 'mallas-para-cerca', 'seguridad-perimetral'],
      },
    ],
    obra: {
      texto:
        'En un lote nuevo, el orden suele ser la barda o la cerca y después la casa: cimentación, castillos y cadenas con varilla o armados ya hechos, muros de block, losa de vigueta y bovedilla, y firme con malla electrosoldada. Al final, impermeabilizante, tinaco y, si hace falta, cisterna.',
      categorias: ['block-y-adoquin', 'mallas-para-cerca', 'seguridad-perimetral', 'acero-de-refuerzo', 'armados-electrosoldados', 'losas-aligeradas', 'cementos-y-adhesivos', 'tinacos-y-cisternas'],
    },
    categoriasProductos: ['obra-negra', 'cercas-y-mallas'],
    preguntas: [
      {
        pregunta: '¿Entregan materiales de construcción en Toluca y Metepec?',
        respuesta:
          'Sí. Envías tu cotización en línea y el vendedor acuerda contigo la entrega en tu obra según la cantidad y la disponibilidad del material. Cotizar no tiene costo; en la cotización te confirmamos el costo y el tiempo de la entrega.',
      },
      {
        pregunta: '¿Cotizan para Ecatepec, Nezahualcóyotl, Naucalpan, Tlalnepantla o Chalco?',
        respuesta:
          'Sí, para los 125 municipios. Al enviar la cotización elige Estado de México como estado de la obra y escribe el municipio y la colonia en las notas.',
      },
      {
        pregunta: '¿Qué hago si mi terreno está en una zona que se hunde?',
        respuesta:
          'Antes de construir, consulta a un ingeniero: en un suelo que se hunde o se agrieta, la cimentación se diseña para ese terreno. Cuando tengas el proyecto, cotiza aquí la varilla, los armados, el block y el cemento que indique.',
      },
      {
        pregunta: '¿Puedo cotizar primero la barda y después la casa?',
        respuesta:
          'Sí. Envía una cotización para la barda o la cerca y otra cuando empieces la casa. Como los precios de los materiales cambian, cada cotización tiene su vigencia.',
      },
      {
        pregunta: '¿Qué conviene para la seguridad de un lote: concertina o alambre de púas?',
        respuesta:
          'El alambre de púas se tiende en hilos sobre la barda o la malla y marca el límite; la concertina es un rollo de alambre con navajas que se pone arriba de la barda y es más difícil de pasar. A veces se usan juntos. Revisa el reglamento de tu municipio y deja la concertina fuera del alcance de quien pasa por la calle.',
      },
      {
        pregunta: '¿Puedo colar en Toluca en pleno invierno?',
        respuesta:
          'Sí, cuidando el frío: cuela a media mañana, cubre el colado antes de que caiga la tarde y no lo dejes secar los primeros días. Con heladas fuertes conviene esperar a un día menos frío; tu maestro de obra o un ingeniero te dirán qué hacer en tu caso.',
      },
    ],
  },
]

export const rutaEstado = (slug: string) => `/materiales-de-construccion/${slug}`

export function paginaEstado(slug: string): PaginaEstado | undefined {
  return PAGINAS_ESTADO.find((p) => p.slug === slug)
}

const avisadas = new Set<string>()

/**
 * Deja un aviso en el registro del servidor, una vez por categoría, cuando el contenido enlaza una
 * categoría que no existe o está oculta. La página no muestra ese enlace; el slug hay que corregirlo aquí.
 */
export function avisarCategoriasFaltantes(pagina: PaginaEstado, visibles: ReadonlyMap<string, unknown>): void {
  const slugs = new Set([...pagina.consejos.flatMap((c) => c.categorias), ...pagina.obra.categorias, ...pagina.categoriasProductos])
  for (const s of slugs) {
    const clave = `${pagina.slug}:${s}`
    if (visibles.has(s) || avisadas.has(clave)) continue
    avisadas.add(clave)
    console.warn(`[paginas-estado] ${pagina.slug} enlaza la categoría «${s}», que no existe o está oculta`)
  }
}
