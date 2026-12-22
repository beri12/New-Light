import type { SiteText } from '../index';

export const es: SiteText = {
  cancellationPolicy:
    'Tu confirmación escrita detalla las condiciones exactas de pago y cancelación antes de que pagues nada. Como referencia: cancelación gratuita hasta 60 días antes de la salida, el 50 % del precio del circuito entre 59 y 30 días, y sin reembolso en los 30 días previos a la salida.',
  inclusions: {
    guide: 'Guía con licencia de habla inglesa o española durante todo el viaje',
    transport: '4x4 o minibús privado con conductor',
    accommodation: 'Hoteles y lodges seleccionados uno a uno',
    mealsFull: 'Todas las comidas durante el circuito',
    mealsBreakfast: 'Desayuno diario',
    entranceFees: 'Entradas a parques, iglesias y sitios',
    domesticFlights: 'Vuelos nacionales con Ethiopian Airlines',
    scout: 'Guarda armado del parque cuando sea necesario',
    camping: 'Equipo de acampada y cocinero',
    water: 'Agua potable en el vehículo',
    coffeeTastings: 'Visitas a fincas de café y catas',
    festivalAccess: 'Lugar reservado en la festividad con un anfitrión local',
    airportTransfers: 'Traslados al aeropuerto a la llegada y a la salida',
    internationalFlights: 'Vuelos internacionales',
    visa: 'Tasas del visado etíope',
    insurance: 'Seguro de viaje',
    tips: 'Propinas para guías, conductores y guardas',
    drinks: 'Bebidas distintas del agua',
    personalExpenses: 'Gastos personales',
    cameraFees: 'Tarifas por fotografiar en los pueblos, acordadas allí mismo',
  },
  destinations: {
    lalibela: {
      name: 'Lalibela',
      region: 'Amhara',
      tagline: 'Iglesias excavadas en la roca viva',
      summary:
        'Once iglesias medievales talladas en roca volcánica, todavía llenas de oración y peregrinos más de ocho siglos después de su creación.',
      guide:
        'Lalibela se concibió como una Nueva Jerusalén a finales del siglo XII y principios del XIII, durante el reinado del rey Lalibela. Sus iglesias no se construyeron hacia arriba, sino que se excavaron hacia abajo: cada una se liberó de un único bloque de roca y se unió a la siguiente mediante zanjas, túneles y pasadizos.\n\nLas iglesias se usan a diario. Ven al amanecer para escuchar los cantos, recorre los grupos norte y este con un guía con licencia y termina en Bete Giyorgis, la iglesia en forma de cruz que se ha convertido en un símbolo de Etiopía.',
      travelTips:
        'Lleva calzado fácil de quitar, porque hay que descalzarse en cada iglesia. Lleva un pañuelo para las visitas y una linterna pequeña para los túneles.',
      bestSeasonNote: 'De octubre a marzo el tiempo es seco y despejado. Genna, a principios de enero, y Timkat, a mediados de enero, atraen a miles de peregrinos.',
      attractions: [
        { name: 'Bete Giyorgis', description: 'La iglesia de San Jorge en forma de cruz, excavada 12 metros en la roca.' },
        { name: 'Grupo norte', description: 'Bete Medhane Alem, una de las mayores iglesias monolíticas del mundo, y sus vecinas.' },
        { name: 'Yemrehanna Kristos', description: 'Una iglesia más antigua construida dentro de una cueva, a una hora por carretera.' },
      ],
    },
    'simien-mountains': {
      name: 'Montañas Simien',
      region: 'Amhara',
      tagline: 'El techo de África, acantilado tras acantilado',
      summary:
        'Escarpes verticales, gargantas profundas y praderas de altura, hogar del gelada, el íbice de Abisinia y el lobo etíope.',
      guide:
        'El Parque Nacional de las Montañas Simien protege uno de los paisajes más espectaculares de África. La erosión ha esculpido la meseta en picos dentados y acantilados de más de mil metros de caída, y el parque es Patrimonio Mundial de la UNESCO.\n\nLas rutas de trekking unen campamentos comunitarios como Sankaber, Geech y Chenek. Por el camino caminarás entre manadas de geladas, contemplarás las vistas desde Imet Gogo y, con tiempo y buena forma física, podrás subir al Ras Dashen, que con 4.550 metros es la cumbre más alta de Etiopía.',
      travelTips:
        'En la estación seca las noches en el campamento bajan de cero grados, así que lleva una capa de abrigo y un buen saco de dormir. Un guarda del parque acompaña a cada grupo.',
      bestSeasonNote: 'De octubre a marzo para cielos despejados. Septiembre es verde y lleno de flores silvestres tras las lluvias.',
      attractions: [
        { name: 'Imet Gogo', description: 'Un promontorio rocoso con vistas al escarpe norte.' },
        { name: 'Manadas de geladas', description: 'Cientos de geladas que pastan hierba, una especie que no existe en ningún otro lugar.' },
        { name: 'Ras Dashen', description: 'La cumbre más alta de Etiopía, que se asciende en un trekking más largo.' },
      ],
    },
    'danakil-depression': {
      name: 'Depresión de Danakil',
      region: 'Afar',
      tagline: 'Donde la tierra aún se está formando',
      summary:
        'Uno de los lugares más calurosos y bajos del planeta: pozas ácidas, salinas, caravanas de camellos y, cuando está activo, el lago de lava del Erta Ale.',
      guide:
        'Danakil se encuentra a más de 100 metros bajo el nivel del mar, en el triángulo de Afar, donde tres placas tectónicas se separan. El resultado es un paisaje que parece de otro planeta: el campo hidrotermal amarillo, verde y blanco de Dallol, las salinas alrededor del lago Asale y el volcán en escudo Erta Ale.\n\nLos mineros afar todavía cortan a mano bloques de sal, y las caravanas de camellos los llevan a las tierras altas. Las visitas se hacen en convoy con guías locales afar y escolta policial, y se organizan en las horas más frescas del día.',
      travelTips:
        'Es un viaje exigente, con campamentos básicos y temperaturas muy altas. Lleva protección solar, manga larga ligera y calzado cerrado para el campo hidrotermal.',
      bestSeasonNote: 'Solo de noviembre a febrero. El resto del año el calor es peligroso.',
      attractions: [
        { name: 'Dallol', description: 'Un campo hidrotermal de terrazas de sal de colores y manantiales ácidos.' },
        { name: 'Salinas del lago Asale', description: 'Donde los mineros afar cortan la sal y las caravanas cargan sus camellos.' },
        { name: 'Erta Ale', description: 'Un volcán en escudo cuyo cráter ha albergado un lago de lava.' },
      ],
    },
    'lake-tana': {
      name: 'Lago Tana',
      region: 'Amhara',
      tagline: 'El nacimiento del Nilo Azul',
      summary:
        'El lago más grande de Etiopía, salpicado de monasterios en sus islas y del que nace el agua de las cataratas del Nilo Azul.',
      guide:
        'El lago Tana se extiende sobre la meseta, junto a la ciudad de Bahir Dar, y en él nace el Nilo Azul. Los pescadores aún lo cruzan en tankwa, barcas de papiro cuyo diseño tiene miles de años.\n\nLas islas y penínsulas del lago albergan una veintena de monasterios. Ura Kidane Mehret, en la península de Zege, es conocido por sus muros pintados. A poca distancia, las cataratas del Nilo Azul caen por un amplio borde de basalto, con su máximo caudal durante y justo después de la estación de lluvias.',
      travelTips:
        'Algunos monasterios de las islas solo admiten hombres; tu guía planificará una ruta adecuada para tu grupo. Los paseos en barca son mejores por la mañana, cuando el lago está en calma.',
      bestSeasonNote: 'De septiembre a abril. Las cataratas tienen más caudal de agosto a octubre.',
      attractions: [
        { name: 'Ura Kidane Mehret', description: 'Una iglesia monástica circular con muros cubiertos de santos y escenas pintadas.' },
        { name: 'Cataratas del Nilo Azul', description: 'Conocidas localmente como Tis Abay, «el agua que humea».' },
        { name: 'Paseo del lago de Bahir Dar', description: 'Orilla bordeada de palmeras, mercados y pelícanos al atardecer.' },
      ],
    },
    gondar: {
      name: 'Gondar',
      region: 'Amhara',
      tagline: 'Los castillos de los emperadores',
      summary:
        'La ciudad real etíope del siglo XVII, con castillos, palacios y uno de los techos de iglesia más bellos del país.',
      guide:
        'El emperador Fasilides convirtió Gondar en su capital en la década de 1630, y sus sucesores añadieron palacios, bibliotecas y salones de banquetes dentro del recinto real amurallado de Fasil Ghebbi, hoy Patrimonio Mundial de la UNESCO.\n\nFuera del recinto se encuentran los baños de Fasilides, donde la ciudad celebra Timkat, y la iglesia de Debre Berhan Selassie, cuyo techo está pintado con hileras de ángeles alados que miran hacia abajo.',
      travelTips:
        'Gondar es la base habitual para las montañas Simien, así que combina de forma natural con un trekking.',
      bestSeasonNote: 'De octubre a marzo. Timkat, en enero, es espectacular en los baños de Fasilides.',
      attractions: [
        { name: 'Fasil Ghebbi', description: 'El recinto real amurallado con sus castillos y palacios.' },
        { name: 'Debre Berhan Selassie', description: 'Una iglesia famosa por su techo pintado con rostros de ángeles.' },
        { name: 'Baños de Fasilides', description: 'Una piscina real que se llena de agua y de peregrinos para Timkat.' },
      ],
    },
    axum: {
      name: 'Aksum',
      region: 'Tigray',
      tagline: 'Capital de un imperio antiguo',
      summary:
        'Imponentes estelas de granito, tumbas reales e iglesias sagradas del reino aksumita, una de las grandes potencias del mundo antiguo.',
      guide:
        'Desde aproximadamente el siglo I, Aksum comerció con Roma, Arabia y la India, acuñó su propia moneda y adoptó el cristianismo en el siglo IV. Sus gobernantes levantaron estelas de granito talladas sobre sus tumbas, y la más alta que sigue en pie supera los 20 metros.\n\nLa Iglesia ortodoxa etíope cree que la iglesia de Nuestra Señora María de Sion guarda el Arca de la Alianza. Muy cerca puedes ver la piedra de Ezana, con inscripciones en tres lenguas, y las ruinas conocidas como el palacio de la reina de Saba.',
      travelTips:
        'Consulta las recomendaciones de viaje vigentes para la región de Tigray antes de reservar; confirmaremos la situación contigo en el momento de tu consulta.',
      bestSeasonNote: 'De octubre a marzo el tiempo es seco y agradable para caminar entre los sitios.',
      attractions: [
        { name: 'Campo de estelas del norte', description: 'Obeliscos tallados que señalan tumbas reales, incluido el obelisco de Aksum devuelto.' },
        { name: 'Iglesia de Nuestra Señora María de Sion', description: 'El lugar más sagrado de la Iglesia ortodoxa etíope.' },
        { name: 'Piedra de Ezana', description: 'Una inscripción del siglo IV en ge’ez, sabeo y griego.' },
      ],
    },
    'bale-mountains': {
      name: 'Montañas de Bale',
      region: 'Oromía',
      tagline: 'El reino del lobo etíope',
      summary:
        'La mayor meseta afroalpina de África, con la población más grande del mundo de lobos etíopes y, más abajo, el bosque nuboso de Harenna.',
      guide:
        'La meseta de Sanetti se eleva hasta unos 4.000 metros: un páramo de lobelias gigantes y lagos glaciares donde los lobos etíopes cazan ratas topo gigantes a campo abierto. El Parque Nacional de las Montañas de Bale entró en la lista del Patrimonio Mundial de la UNESCO en 2023.\n\nLa carretera que cruza la meseta desciende al bosque de Harenna, uno de los mayores bosques nubosos de Etiopía, mientras que la sede del parque en Dinsho es el lugar para ver el nyala de montaña y el bushbuck de Menelik.',
      travelTips:
        'Las mañanas en la meseta son frías y luminosas, la mejor luz para ver lobos. Reserva un día para adaptarte a la altitud.',
      bestSeasonNote: 'De noviembre a marzo el tiempo es seco y despejado.',
      attractions: [
        { name: 'Meseta de Sanetti', description: 'Páramo de altura donde los lobos etíopes cazan a plena luz del día.' },
        { name: 'Bosque de Harenna', description: 'Un brumoso bosque nuboso de brezos gigantes y café silvestre.' },
        { name: 'Dinsho', description: 'La sede del parque y el mejor lugar para ver el nyala de montaña.' },
      ],
    },
    harar: {
      name: 'Harar',
      region: 'Harari',
      tagline: 'Una ciudad amurallada de mil callejones',
      summary:
        'Una histórica ciudad musulmana de callejuelas de colores, santuarios y mercados, famosa por su café y por la alimentación nocturna de las hienas.',
      guide:
        'Harar Jugol, la antigua ciudad amurallada, encierra un laberinto de callejones estrechos, casas pintadas y decenas de mezquitas y santuarios. Ha sido un centro de comercio y saber islámico durante siglos y es Patrimonio Mundial de la UNESCO.\n\nRecorre las puertas y los mercados con un guía local, visita la casa vinculada al poeta francés Arthur Rimbaud y, por la noche, observa a los hombres hiena alimentar a hienas salvajes fuera de las murallas, una tradición de generaciones.',
      travelTips:
        'Viste con recato en la ciudad antigua. A Harar se llega en avión hasta Dire Dawa, a una hora por carretera.',
      bestSeasonNote: 'De octubre a abril hace calor y apenas llueve.',
      attractions: [
        { name: 'Puertas y callejones del Jugol', description: 'Cinco puertas históricas y un laberinto de callejuelas de colores.' },
        { name: 'Alimentación de las hienas', description: 'Una tradición nocturna a las afueras de la ciudad.' },
        { name: 'Casa de Rimbaud', description: 'Una casa de comerciante convertida en museo del viejo Harar.' },
      ],
    },
    'omo-valley': {
      name: 'Valle del Omo',
      region: 'Etiopía del Sur',
      tagline: 'Al encuentro de los pueblos del sur',
      summary:
        'Un valle fluvial de extraordinaria diversidad cultural, hogar de los hamer, los karo, los dassanech y muchos otros pueblos.',
      guide:
        'El valle inferior del Omo es Patrimonio Mundial de la UNESCO, tanto por sus fósiles, entre los que se encuentran algunos de los restos más antiguos conocidos de humanos modernos, como por las culturas vivas de sus orillas.\n\nViajamos con guías locales de las propias comunidades, visitamos los mercados semanales de localidades como Turmi y Dimeka, y acordamos las fotografías de antemano, para que las visitas sean respetuosas y beneficien a las familias que conoces.',
      travelTips:
        'Pregunta siempre antes de hacer una foto; tu guía te ayudará a acordar una tarifa justa. Las carreteras son largas y accidentadas, así que cuenta con jornadas completas de viaje.',
      bestSeasonNote: 'De junio a septiembre y de diciembre a febrero, entre las estaciones de lluvias.',
      attractions: [
        { name: 'Mercado de Turmi', description: 'Un mercado semanal donde las familias hamer comercian y se encuentran.' },
        { name: 'Río Omo', description: 'Aldeas karo a orillas del río, conocidas por la pintura corporal.' },
        { name: 'Jinka', description: 'La ciudad de la región y su centro de investigación sobre las culturas del sur.' },
      ],
    },
    'addis-ababa': {
      name: 'Adís Abeba',
      region: 'Adís Abeba',
      tagline: 'La nueva flor en el corazón de África',
      summary:
        'La capital de altura de Etiopía: museos, mercados, cafeterías y el hogar de Lucy, nuestra antepasada de 3,2 millones de años.',
      guide:
        'Fundada en 1886 por el emperador Menelik II y la emperatriz Taytu, Adís Abeba, «la nueva flor», es la sede de la Unión Africana y una de las capitales más altas del mundo.\n\nVe los moldes fósiles de Lucy en el Museo Nacional, recorre el enorme mercado al aire libre de Merkato, visita la catedral de la Santísima Trinidad y sube a las colinas de Entoto para contemplar la ciudad. Por la noche, prueba una cena tradicional con música y danza.',
      travelTips:
        'A 2.355 metros la ciudad está en altura: tómate el primer día con calma y bebe mucha agua.',
      bestSeasonNote: 'Agradable todo el año. De junio a septiembre llueve por las tardes.',
      attractions: [
        { name: 'Museo Nacional', description: 'Hogar del homínido fósil Lucy, conocida en amárico como Dinkinesh.' },
        { name: 'Merkato', description: 'Uno de los mayores mercados al aire libre de África.' },
        { name: 'Colinas de Entoto', description: 'Alturas boscosas con iglesias y vistas sobre la capital.' },
      ],
    },
    'rift-valley': {
      name: 'Lagos del valle del Rift',
      region: 'Oromía y Sidama',
      tagline: 'Un rosario de lagos a lo largo del Gran Rift',
      summary:
        'Lagos alcalinos y de agua dulce ensartados en el fondo del valle del Rift, ricos en aves y cerca de las tierras cafeteras de Sidama.',
      guide:
        'Al sur de Adís Abeba, el Gran Valle del Rift se abre en una serie de lagos: Ziway, Abijatta, Shala, Langano y Hawassa. El Parque Nacional de Abijatta-Shalla atrae a flamencos y pelícanos, y las orillas están bordeadas de bosques de acacias.\n\nHawassa, con su mercado de pescado matutino, es la puerta de entrada a las tierras altas cafeteras de Sidama, así que los lagos combinan bien con un viaje del café o un viaje familiar tranquilo.',
      travelTips:
        'Lleva prismáticos: en la zona de los lagos del Rift se han registrado más de 400 especies de aves.',
      bestSeasonNote: 'De octubre a mayo. Las aves migratorias abundan más de noviembre a marzo.',
      attractions: [
        { name: 'Parque Nacional de Abijatta-Shalla', description: 'Lagos gemelos con flamencos, aguas termales y bosques de acacias.' },
        { name: 'Mercado de pescado de Hawassa', description: 'Un animado mercado junto al lago al amanecer.' },
        { name: 'Lago Langano', description: 'Un lago popular para bañarse y descansar en sus lodges.' },
      ],
    },
    'awash-national-park': {
      name: 'Parque Nacional de Awash',
      region: 'Afar y Oromía',
      tagline: 'Sabana, cataratas y un volcán dormido',
      summary:
        'Sabana de acacias al pie del volcán Fantale, con órices beisa, gacelas, las cataratas de Awash y aguas termales naturales.',
      guide:
        'El Parque Nacional de Awash se encuentra a unos 225 kilómetros al este de Adís Abeba, en el fondo del valle del Rift. Sus praderas abiertas albergan el órice beisa, la gacela de Soemmerring y numerosas aves rapaces.\n\nEl río Awash se precipita en las cataratas de Awash cerca de la sede del parque, y en el norte del parque brotan aguas termales rodeadas de palmeras en Filwoha.',
      travelTips:
        'Los safaris en vehículo son mejores a primera y última hora del día. Hace más calor que en las tierras altas: lleva ropa ligera y sombrero.',
      bestSeasonNote: 'De septiembre a febrero, tras las lluvias, cuando la hierba está verde.',
      attractions: [
        { name: 'Cataratas de Awash', description: 'El río Awash cayendo en una garganta rocosa.' },
        { name: 'Volcán Fantale', description: 'Un cráter dormido que se alza sobre las llanuras.' },
        { name: 'Aguas termales de Filwoha', description: 'Pozas turquesa entre palmeras dum.' },
      ],
    },
  },
  tours: {
    'historic-north-circuit': {
      title: 'La ruta histórica del norte',
      summary:
        'Ocho días a través de tres mil años: monasterios en islas, castillos reales, estelas antiguas y las iglesias excavadas en la roca de Lalibela.',
      description:
        'El gran viaje clásico por Etiopía, fácil gracias a los vuelos nacionales. Viajas con el mismo guía de principio a fin, te alojas en hoteles elegidos con cuidado y conoces sin prisas los cuatro grandes sitios históricos del norte.',
      departureLocation: 'Adís Abeba',
      arrivalLocation: 'Adís Abeba',
      accommodation: 'Hoteles y lodges cómodos, elegidos por su carácter y su ubicación.',
      transport: 'Vuelos nacionales de Ethiopian Airlines entre los sitios y vehículos privados en tierra.',
      itinerary: [
        { title: 'Llegada a Adís Abeba', description: 'Recibimiento en el aeropuerto, el Museo Nacional y una ceremonia del café por la noche.' },
        { title: 'Vuelo a Bahir Dar', description: 'Vuelo de mañana y travesía en barca por el lago Tana hasta el monasterio de Ura Kidane Mehret.' },
        { title: 'Cataratas del Nilo Azul', description: 'Un breve paseo hasta las cataratas y después la carretera hacia el norte, a Gondar.' },
        { title: 'Gondar real', description: 'Los castillos de Fasil Ghebbi, los baños de Fasilides y Debre Berhan Selassie.' },
        { title: 'Vuelo a Aksum', description: 'Los campos de estelas, la piedra de Ezana y la iglesia de Nuestra Señora María de Sion.' },
        { title: 'Vuelo a Lalibela', description: 'Tarde en el grupo norte de iglesias excavadas en la roca.' },
        { title: 'Lalibela a fondo', description: 'Oraciones al amanecer, el grupo este y Bete Giyorgis.' },
        { title: 'Regreso a Adís Abeba', description: 'Vuelo de vuelta a la capital y cena de despedida.' },
      ],
    },
    'simien-mountains-trek': {
      title: 'Trekking por las montañas Simien',
      summary:
        'Seis días a pie por el gran escarpe, acampando entre geladas con vistas que caen mil metros.',
      description:
        'Un trekking con apoyo de guía de montaña, guarda del parque, cocinero y mulas para la carga. Caminarás de cuatro a siete horas al día entre campamentos comunitarios y superarás los 4.000 metros de altitud.',
      departureLocation: 'Gondar',
      arrivalLocation: 'Gondar',
      accommodation: 'Un hotel en Gondar al principio y al final, y acampada con servicio en el parque.',
      transport: 'Traslados en 4x4 entre Gondar y el parque, y mulas en el sendero.',
      itinerary: [
        { title: 'De Gondar a Debark', description: 'Carretera hasta la sede del parque para conocer a tu guarda y al equipo.' },
        { title: 'De Sankaber a Geech', description: 'Un primer día a lo largo del escarpe, pasando por la cascada de Jinbar.' },
        { title: 'Imet Gogo', description: 'Una caminata de un día al mirador más famoso del parque.' },
        { title: 'De Geech a Chenek', description: 'Senderos por encima de los 4.000 metros en busca del íbice de Abisinia.' },
        { title: 'Paso de Bwahit', description: 'Subida opcional a un paso de 4.430 metros y descenso en vehículo.' },
        { title: 'Regreso a Gondar', description: 'Vuelta a Gondar para una ducha caliente y una cena de celebración.' },
      ],
    },
    'danakil-expedition': {
      title: 'Expedición a la depresión de Danakil',
      summary:
        'Cuatro días en el lugar más caluroso del planeta: los colores de Dallol, las caravanas de sal del lago Asale y el resplandor del Erta Ale.',
      description:
        'Una expedición para viajeros aventureros, en convoy con guías afar y la escolta obligatoria. Los campamentos son básicos y el calor es real, pero no hay ningún lugar igual.',
      departureLocation: 'Mekele o Semera',
      arrivalLocation: 'Mekele o Semera',
      accommodation: 'Campamentos sencillos y casas de huéspedes; colchones bajo las estrellas en el Erta Ale.',
      transport: 'Land Cruisers con conductores experimentados en el desierto.',
      itinerary: [
        { title: 'Hacia el Afar', description: 'Bajada desde las tierras altas hasta las salinas al atardecer.' },
        { title: 'Dallol y las minas de sal', description: 'El campo hidrotermal con la primera luz y después las caravanas de camellos.' },
        { title: 'Erta Ale', description: 'Carretera hasta el volcán y subida al borde del cráter con el fresco de la tarde.' },
        { title: 'Regreso a las tierras altas', description: 'Amanecer en el cráter y después el largo trayecto de vuelta.' },
      ],
    },
    'omo-valley-cultural-journey': {
      title: 'Viaje cultural por el valle del Omo',
      summary:
        'Seis días en el sur con guías locales, mercados semanales y aldeas junto al río, planificados desde el respeto y el intercambio justo.',
      description:
        'Un viaje en grupo reducido a través del valle del Rift hasta el bajo Omo. Las visitas se organizan con las comunidades, las fotografías se acuerdan de antemano y una parte del precio apoya a los guías locales y a los fondos de las aldeas.',
      departureLocation: 'Adís Abeba',
      arrivalLocation: 'Adís Abeba',
      accommodation: 'Lodges en Arba Minch y Turmi, los mejores disponibles en la región.',
      transport: '4x4 privado con conductor durante todo el viaje.',
      itinerary: [
        { title: 'Adís Abeba', description: 'Introducción a las culturas del sur durante la cena.' },
        { title: 'A través del valle del Rift', description: 'Carretera hacia el sur junto a los lagos hasta Arba Minch.' },
        { title: 'Jinka', description: 'El museo de investigación del Omo Sur y una tarde en la ciudad.' },
        { title: 'Tierra hamer', description: 'Turmi y su mercado semanal con un guía hamer.' },
        { title: 'A orillas del Omo', description: 'Aldeas karo sobre el meandro del río.' },
        { title: 'Regreso al norte', description: 'Vuelo desde Jinka o Arba Minch de vuelta a Adís Abeba.' },
      ],
    },
    'bale-wildlife-safari': {
      title: 'Safari de fauna en las montañas de Bale',
      summary:
        'Cinco días para la fauna endémica de Etiopía: lobos etíopes en la meseta de Sanetti, nyalas de montaña y el bosque nuboso de Harenna.',
      description:
        'Un safari guiado por un naturalista para viajeros amantes de la fauna y las aves. Salir temprano da las mejores opciones de ver a los lobos cazando a campo abierto.',
      departureLocation: 'Adís Abeba',
      arrivalLocation: 'Adís Abeba',
      accommodation: 'Un lodge junto a un lago del Rift y un ecolodge cerca del parque.',
      transport: '4x4 privado con conductor y guía naturalista.',
      itinerary: [
        { title: 'Lagos del valle del Rift', description: 'Carretera hacia el sur y observación de aves en las orillas de los lagos del Rift.' },
        { title: 'Dinsho', description: 'Paseo por la sede del parque entre nyalas de montaña.' },
        { title: 'Meseta de Sanetti', description: 'Un día completo a 4.000 metros en busca de lobos etíopes.' },
        { title: 'Bosque de Harenna', description: 'Descenso al bosque nuboso de café silvestre y brezos gigantes.' },
        { title: 'Regreso a Adís Abeba', description: 'El panorámico trayecto de vuelta a la capital.' },
      ],
    },
    'timkat-lalibela-pilgrimage': {
      title: 'Timkat en Lalibela',
      summary:
        'Cuatro días para la Epifanía etíope en la ciudad más sagrada del país: vigilias nocturnas, procesiones y la bendición de las aguas.',
      description:
        'Timkat se celebra cada enero. Nos alojamos cerca de las iglesias, vemos la procesión de los tabots con un anfitrión local y dejamos tiempo para visitas tranquilas a las iglesias entre ceremonias.',
      departureLocation: 'Lalibela',
      arrivalLocation: 'Adís Abeba',
      accommodation: 'Un hotel en Lalibela, reservado con mucha antelación para la festividad.',
      transport: 'Vuelos nacionales y traslados privados.',
      itinerary: [
        { title: 'Llegada a Lalibela', description: 'Vuelo desde Adís Abeba y primera visita a las iglesias del norte.' },
        { title: 'Ketera, la víspera de Timkat', description: 'Los tabots se llevan en procesión hasta el agua.' },
        { title: 'Timkat', description: 'La bendición de las aguas al amanecer y el alegre regreso a las iglesias.' },
        { title: 'Regreso a Adís Abeba', description: 'Una última visita a Bete Giyorgis y el vuelo de vuelta.' },
      ],
    },
    'coffee-origins-journey': {
      title: 'Viaje a los orígenes del café',
      summary:
        'Cinco días siguiendo el café, desde la ceremonia en Adís Abeba hasta las fincas de Sidama y la antigua ciudad cafetera de Harar.',
      description:
        'Etiopía es la cuna del café arábica. Este viaje visita a productores y estaciones de lavado, comparte comidas con familias campesinas y termina entre los puestos de especias y café de Harar.',
      departureLocation: 'Adís Abeba',
      arrivalLocation: 'Dire Dawa',
      accommodation: 'Hoteles con encanto y una casa de huéspedes en una finca.',
      transport: 'Vehículo privado en el sur y vuelo a Dire Dawa.',
      itinerary: [
        { title: 'Café en la capital', description: 'Tostadores, una ceremonia del café y una cena tradicional.' },
        { title: 'Hacia Sidama', description: 'Carretera a través del valle del Rift hasta las tierras altas cafeteras.' },
        { title: 'En la finca', description: 'Recolección, lavado y secado con una cooperativa de agricultores.' },
        { title: 'Harar', description: 'Vuelo a Dire Dawa y continuación hasta la ciudad amurallada.' },
        { title: 'Mercados de Harar', description: 'Mercados de café y especias y, por la noche, la alimentación de las hienas.' },
      ],
    },
    'luxury-highlands-escape': {
      title: 'Escapada de lujo por las tierras altas',
      summary:
        'Seis días de viaje privado al lago Tana, las montañas Simien y Lalibela, alojándote en los mejores lodges de las tierras altas.',
      description:
        'Un viaje privado para quienes quieren conocer Etiopía con la máxima comodidad: un guía dedicado, vuelos privados cuando es posible y lodges elegidos por sus vistas.',
      departureLocation: 'Adís Abeba',
      arrivalLocation: 'Adís Abeba',
      accommodation: 'Los mejores hoteles boutique y lodges de montaña de la ruta.',
      transport: 'Vuelos nacionales, vehículos privados y un guía dedicado.',
      itinerary: [
        { title: 'Adís Abeba', description: 'Bienvenida privada, una visita al museo a medida y una cena de chef.' },
        { title: 'Lago Tana', description: 'Una barca privada hasta los monasterios de las islas.' },
        { title: 'Montañas Simien', description: 'Carretera hacia el parque hasta un lodge sobre el escarpe.' },
        { title: 'Entre geladas', description: 'Un suave paseo guiado y la puesta de sol al borde del acantilado.' },
        { title: 'Lalibela', description: 'Vuelo a Lalibela para una visita privada a las iglesias.' },
        { title: 'Regreso a Adís Abeba', description: 'Vuelo de vuelta y habitaciones de día antes de tu salida.' },
      ],
    },
    'family-rift-valley-adventure': {
      title: 'Aventura en familia por el valle del Rift',
      summary:
        'Cuatro días tranquilos para familias: lagos con flamencos, paseos en barca, un safari por la sabana y las cataratas de Awash.',
      description:
        'Trayectos cortos, lodges con piscina y actividades para todas las edades. Un primer contacto suave con la naturaleza de Etiopía.',
      departureLocation: 'Adís Abeba',
      arrivalLocation: 'Adís Abeba',
      accommodation: 'Lodges para familias con espacio para jugar.',
      transport: 'Minibús privado con conductor y guía.',
      itinerary: [
        { title: 'Hacia los lagos', description: 'Carretera hacia el sur hasta un lodge junto al lago para bañarse por la tarde.' },
        { title: 'Flamencos y barcas', description: 'Parque Nacional de Abijatta-Shalla y un paseo en barca por el lago.' },
        { title: 'Safari en Awash', description: 'Órices y gacelas en las llanuras y un pícnic junto a las cataratas.' },
        { title: 'Regreso a Adís Abeba', description: 'Aguas termales por la mañana y regreso a la capital.' },
      ],
    },
  },
  posts: {
    'best-time-to-visit-ethiopia': {
      title: 'La mejor época para visitar Etiopía',
      excerpt:
        'Etiopía tiene más de un clima, así que la mejor época depende de adónde vayas. Así funcionan las estaciones.',
      body:
        'Etiopía es un país de altas mesetas y tierras bajas profundas, así que el tiempo depende tanto de la altitud como del mes. La mayoría de las tierras altas siguen un mismo patrón: una larga estación seca y una estación de lluvias principal.\n\n## La estación seca, de octubre a marzo\n\nEs la época más popular para el norte histórico y para el trekking. Los cielos están despejados, el campo luce dorado tras las lluvias y las grandes festividades caen en este periodo: Meskel a finales de septiembre, Genna a principios de enero y Timkat a mediados de enero.\n\n## Las lluvias, de junio a septiembre\n\nLas lluvias principales tiñen de verde las tierras altas. Se puede viajar, y las cataratas del Nilo Azul están en su máximo esplendor, pero los senderos de montaña se embarran y algunas carreteras son lentas. En el sur, de junio a septiembre es una de las mejores épocas para el valle del Omo.\n\n## Las tierras bajas\n\nLa depresión de Danakil solo se visita de noviembre a febrero, cuando las temperaturas son soportables. Awash y los lagos del valle del Rift son cálidos todo el año.\n\nCuéntanos cuándo puedes viajar y qué quieres ver, y te propondremos la ruta que mejor encaje con esa época.',
    },
    'ethiopian-coffee-ceremony': {
      title: 'Entender la ceremonia del café etíope',
      excerpt:
        'En la cuna del arábica, el café es un ritual de bienvenida. Qué esperar cuando te invitan a una ceremonia.',
      body:
        'El café arábica silvestre crece en los bosques del suroeste de Etiopía, y el país sigue bebiendo aproximadamente la mitad del café que produce. Aquí el café no es una taza rápida, sino una ceremonia que puede durar una hora o más.\n\n## Tostado y preparación\n\nLa anfitriona lava los granos verdes y los tuesta en una sartén plana sobre carbón; después pasea la sartén humeante entre los invitados para que disfruten del aroma. Los granos se muelen a mano y se preparan en una cafetera de barro llamada jebena, mientras cerca arde incienso.\n\n## Tres rondas\n\nEl café se sirve en tazas pequeñas llamadas sini, a menudo con azúcar y a veces con sal o mantequilla. Tradicionalmente hay tres rondas: abol, tona y baraka. Se dice que la tercera trae una bendición.\n\n## Cómo ser un buen invitado\n\nAcepta al menos una taza, quédate a la conversación y da las gracias a tu anfitrión. Si durante un circuito te invitan a una casa, la ceremonia es una de las bienvenidas más cálidas que puede ofrecer Etiopía.',
    },
    'trekking-the-simien-mountains': {
      title: 'Trekking en las montañas Simien: lo que debes saber',
      excerpt:
        'Rutas, forma física, altitud y equipo para un trekking por uno de los escarpes más espectaculares del planeta.',
      body:
        'Las montañas Simien ofrecen el mejor trekking de Etiopía, y no hace falta ser montañero para disfrutarlas. La mayoría de las rutas siguen el borde del escarpe, con mulas para llevar el equipaje y un cocinero en el campamento.\n\n## Elegir una ruta\n\nDe tres a cuatro días entre Sankaber y Chenek es adecuado para la mayoría de los caminantes en forma e incluye el mirador de Imet Gogo. Con seis días o más se puede hacer la larga ascensión al Ras Dashen.\n\n## Altitud\n\nLos campamentos están entre 3.200 y 3.600 metros y los senderos superan los 4.000 metros. Pasa antes una o dos noches en las tierras altas, camina despacio y bebe mucha agua.\n\n## Qué llevar\n\nBuenas botas, una chaqueta de abrigo, gorro y guantes para las noches, crema solar y un saco de dormir para temperaturas muy por debajo de cero. Un guarda del parque camina con cada grupo, como exige el parque.\n\n## Fauna\n\nCasi con total seguridad caminarás entre geladas. Los íbices de Abisinia se ven a menudo cerca de Chenek y, con suerte, puedes avistar un lobo etíope.',
    },
  },
  faqs: {
    visa: {
      question: '¿Necesito visado para visitar Etiopía?',
      answer:
        'La mayoría de los visitantes necesitan visado. Muchas nacionalidades pueden solicitar un visado electrónico a través del portal oficial del Gobierno etíope antes de viajar. Las normas cambian, así que comprueba los requisitos vigentes para tu pasaporte; te asesoraremos con gusto cuando nos consultes.',
    },
    season: {
      question: '¿Cuál es la mejor época para viajar?',
      answer:
        'De octubre a marzo el tiempo es seco y despejado en las tierras altas y el norte histórico. Danakil solo se visita de noviembre a febrero. De junio a septiembre es la estación de lluvias en las tierras altas, pero es una buena época para el valle del Omo.',
    },
    'how-booking-works': {
      question: '¿Cómo funciona la reserva?',
      answer:
        'Envía una consulta sobre el circuito, el hotel o el vuelo que te interese. Recibirás un número de referencia al instante y un especialista se pondrá en contacto contigo, normalmente en un día laborable, para confirmar la disponibilidad, los detalles y el precio final. No se reserva nada hasta que lo confirmes por escrito.',
    },
    payment: {
      question: '¿Cuándo y cómo pago?',
      answer:
        'Solo pagas cuando tu viaje está confirmado. Tu confirmación indica el depósito, la fecha de pago del saldo y los métodos de pago aceptados.',
    },
    custom: {
      question: '¿Podéis adaptar un circuito para nosotros?',
      answer:
        'Sí. Cualquier circuito puede hacerse en privado y ajustarse a tus fechas, ritmo e intereses, y también podemos diseñar un viaje desde cero.',
    },
    altitude: {
      question: '¿Me afectará la altitud?',
      answer:
        'Adís Abeba está a 2.355 metros y gran parte del norte está aún más alto. La mayoría de los viajeros solo notan una leve falta de aliento. Tómate el primer día con calma, bebe mucha agua e infórmanos de cualquier problema de salud.',
    },
    money: {
      question: '¿Qué moneda se usa?',
      answer:
        'El birr etíope (ETB). Las tarjetas se aceptan en los hoteles grandes de Adís Abeba, pero lleva efectivo para mercados, propinas y localidades pequeñas.',
    },
    insurance: {
      question: '¿Necesito seguro de viaje?',
      answer:
        'Sí. Recomendamos encarecidamente un seguro que cubra asistencia médica, evacuación y cancelación; es obligatorio para el trekking y para Danakil.',
    },
  },
  gallery: {
    'simien-mountains': { title: 'Geladas sobre los valles del Simien', alt: 'Geladas sentados en una loma de hierba sobre campos en terrazas y valles profundos' },
    lalibela: { title: 'Bete Giyorgis, Lalibela', alt: 'Una iglesia en forma de cruz excavada en la roca roja' },
    'danakil-depression': { title: 'Los colores de Dallol', alt: 'Terrazas minerales amarillas y verdes en la depresión de Danakil' },
    'coffee-ceremony': { title: 'La ceremonia del café', alt: 'Una cafetera de barro y tazas pequeñas junto a granos tostándose' },
    timkat: { title: 'Procesión de Timkat', alt: 'Sacerdotes bajo sombrillas bordadas en una procesión festiva' },
    'lake-tana': { title: 'Atardecer en el lago Tana', alt: 'Un lago en calma al anochecer, con una orilla arbolada y una lengua de roca' },
    gondar: { title: 'Gondar y su recinto real', alt: 'Castillos de piedra entre árboles en el centro de la ciudad, con colinas al fondo' },
    harar: { title: 'Los callejones de Harar', alt: 'Una callejuela estrecha entre casas de colores vivos' },
    'blue-nile-falls': { title: 'Las cataratas del Nilo Azul', alt: 'Un río pardo que cae por un acantilado a un desfiladero verde y brumoso' },
    'injera-food': { title: 'Una bandeja de injera para compartir', alt: 'Injera cubierta de guisos de colores sobre una mesa trenzada' },
    'guides-highlands': { title: 'En el sendero con un guía local', alt: 'Un pequeño grupo de senderistas siguiendo a un guía por las tierras altas' },
    axum: { title: 'Las estelas de Aksum', alt: 'Altos obeliscos de granito tallado con la luz de la mañana' },
    'bale-mountains': { title: 'La meseta de Sanetti', alt: 'Lobelias gigantes en un páramo de altura' },
    'highland-village': { title: 'Una aldea de las tierras altas al amanecer', alt: 'Casas redondas con techo de paja entre campos en terrazas con niebla' },
    'rift-valley': { title: 'Flamencos en el valle del Rift', alt: 'Flamencos en la orilla de un lago con acacias' },
    'blue-nile-gorge': { title: 'El cañón del Nilo Azul', alt: 'Un río que serpentea por un cañón profundo entre tierras altas en terrazas' },
    'omo-valley-travellers': { title: 'Compartiendo fotos en el valle del Omo', alt: 'Una viajera de rodillas enseña a unos niños las fotos de su cámara' },
    'highlands-film': { title: 'Sitio ecoturístico de Ilkee, Oromía', alt: 'Breve película sobre la recolección y el secado del café en el sitio ecoturístico de Ilkee' },
    'oromo-cultural-dress': { title: 'Vestimenta tradicional oromo', alt: 'Un grupo con trajes oromo de algodón blanco y bordes tejidos rojos y negros en la escalinata de un edificio' },
    'highland-viewpoint': { title: 'Sobre los valles de las tierras altas', alt: 'Una viajera con sombrero sentada al borde de una ladera de hierba, frente a valles verdes y escarpados' },
    'oromia-beadwork': { title: 'Abalorios y hospitalidad en Oromía', alt: 'Una mujer mayor con collar de cuentas y capa de cauris junto a una visitante sonriente vestida igual' },
    'oromia-winding-road': { title: 'Una carretera sinuosa en Oromía', alt: 'Vista aérea de una carretera que rodea una colina boscosa, con dos coches en la curva' },
    'oromia-olive-baboon': { title: 'Babuino oliva en la carretera', alt: 'Un babuino oliva cruzando una carretera asfaltada junto al monte' },
    'oromia-farmland-aerial': { title: 'Huertos desde el aire', alt: 'Vista aérea de hileras ordenadas de árboles verdes divididas por caminos de tierra roja' },
  },
};
