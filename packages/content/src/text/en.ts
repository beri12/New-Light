import type { SiteText } from '../index';

export const en: SiteText = {
  cancellationPolicy:
    'Your written confirmation sets out the exact payment and cancellation terms before you pay anything. As a guide: free cancellation up to 60 days before departure, 50 percent of the tour price from 59 to 30 days, and no refund within 30 days of departure.',
  inclusions: {
    guide: 'Licensed English-speaking guide throughout',
    transport: 'Private 4x4 or minibus with driver',
    accommodation: 'Hand-picked hotels and lodges',
    mealsFull: 'All meals during the tour',
    mealsBreakfast: 'Daily breakfast',
    entranceFees: 'Park, church and site entrance fees',
    domesticFlights: 'Domestic flights on Ethiopian Airlines',
    scout: 'Armed park scout where required',
    camping: 'Camping equipment and cook',
    water: 'Drinking water in the vehicle',
    coffeeTastings: 'Coffee farm visits and tastings',
    festivalAccess: 'Reserved festival viewing with a local host',
    airportTransfers: 'Airport arrival and departure transfers',
    internationalFlights: 'International flights',
    visa: 'Ethiopian visa fees',
    insurance: 'Travel insurance',
    tips: 'Tips for guides, drivers and scouts',
    drinks: 'Drinks other than water',
    personalExpenses: 'Personal expenses',
    cameraFees: 'Village photography fees, agreed on the spot',
  },
  destinations: {
    lalibela: {
      name: 'Lalibela',
      region: 'Amhara',
      tagline: 'Churches carved down into living rock',
      summary:
        'Eleven medieval churches hewn from volcanic rock, still alive with prayer and pilgrims more than eight centuries after they were carved.',
      guide:
        'Lalibela was conceived as a New Jerusalem in the late twelfth and early thirteenth centuries, during the reign of King Lalibela. Its churches were not built up but carved down, each one released from a single block of rock and joined to the next by trenches, tunnels and passageways.\n\nThe churches are in daily use. Come at dawn to hear the chanting, walk the northern and eastern clusters with a licensed guide, and finish at Bete Giyorgis, the cross-shaped church that has become a symbol of Ethiopia.',
      travelTips:
        'Wear shoes that slip off easily, as you remove them at every church. Bring a scarf for church visits and a small torch for the tunnels.',
      bestSeasonNote: 'October to March is dry and clear. Genna in early January and Timkat in mid-January draw thousands of pilgrims.',
      attractions: [
        { name: 'Bete Giyorgis', description: 'The cross-shaped Church of Saint George, carved 12 metres down into the rock.' },
        { name: 'Northern cluster', description: 'Bete Medhane Alem, among the largest monolithic churches in the world, and its neighbours.' },
        { name: 'Yemrehanna Kristos', description: 'An older church built inside a cave, an hour away by road.' },
      ],
    },
    'simien-mountains': {
      name: 'Simien Mountains',
      region: 'Amhara',
      tagline: 'The roof of Africa, edge by edge',
      summary:
        'Sheer escarpments, deep gorges and highland meadows, home to gelada monkeys, the Walia ibex and the Ethiopian wolf.',
      guide:
        'The Simien Mountains National Park protects one of the most dramatic landscapes in Africa. Erosion has carved the plateau into jagged peaks and cliffs that drop more than a thousand metres, and the park is a UNESCO World Heritage site.\n\nTrekking routes link community campsites such as Sankaber, Geech and Chenek. Along the way you walk among grazing gelada troops, look out from Imet Gogo, and with time and fitness can climb Ras Dashen, at 4,550 metres the highest peak in Ethiopia.',
      travelTips:
        'Nights at camp fall below freezing in the dry season, so bring a warm layer and a good sleeping bag. A park scout accompanies every group.',
      bestSeasonNote: 'October to March for clear skies. September is green and full of wildflowers after the rains.',
      attractions: [
        { name: 'Imet Gogo', description: 'A rock promontory with views over the northern escarpment.' },
        { name: 'Gelada troops', description: 'Hundreds of grass-grazing geladas, found nowhere else on earth.' },
        { name: 'Ras Dashen', description: 'The highest peak in Ethiopia, climbed on a longer trek.' },
      ],
    },
    'danakil-depression': {
      name: 'Danakil Depression',
      region: 'Afar',
      tagline: 'Where the earth is still being made',
      summary:
        'One of the hottest and lowest places on earth: acid pools, salt flats, camel caravans and, when active, the lava lake of Erta Ale.',
      guide:
        'The Danakil lies more than 100 metres below sea level in the Afar Triangle, where three tectonic plates are pulling apart. The result is a landscape that looks like another planet: the yellow, green and white hydrothermal field of Dallol, the salt flats around Lake Asale, and the shield volcano of Erta Ale.\n\nAfar salt miners still cut blocks from the flats by hand, and camel caravans carry them to the highlands. Visits are made in convoy with local Afar guides and police escorts, and they are arranged around the cooler hours of the day.',
      travelTips:
        'This is a demanding trip with basic camps and very high temperatures. Bring sun protection, light long sleeves and closed shoes for the hydrothermal field.',
      bestSeasonNote: 'November to February only. The rest of the year is dangerously hot.',
      attractions: [
        { name: 'Dallol', description: 'A hydrothermal field of coloured salt terraces and acid springs.' },
        { name: 'Lake Asale salt flats', description: 'Where Afar miners cut salt blocks and caravans load their camels.' },
        { name: 'Erta Ale', description: 'A shield volcano whose summit crater has held a lava lake.' },
      ],
    },
    'lake-tana': {
      name: 'Lake Tana',
      region: 'Amhara',
      tagline: 'The source of the Blue Nile',
      summary:
        'The largest lake in Ethiopia, dotted with island monasteries and fed out to the Blue Nile Falls.',
      guide:
        'Lake Tana sits on the highland plateau beside the city of Bahir Dar, and it is the source of the Blue Nile. Fishermen still cross it in tankwa, papyrus boats of a design that is thousands of years old.\n\nThe lake islands and peninsulas hold around twenty monasteries. Ura Kidane Mehret on the Zege Peninsula is known for its painted walls. A short drive away, the Blue Nile Falls pour over a wide basalt lip, at their fullest in and just after the rainy season.',
      travelTips:
        'Some island monasteries admit men only; your guide will plan a route that suits your group. Boat trips are best in the calm morning hours.',
      bestSeasonNote: 'September to April. The falls are fullest from August to October.',
      attractions: [
        { name: 'Ura Kidane Mehret', description: 'A round monastery church with walls of painted saints and scenes.' },
        { name: 'Blue Nile Falls', description: 'Known locally as Tis Abay, the smoking water.' },
        { name: 'Bahir Dar waterfront', description: 'Palm-lined lakeshore, markets and pelicans at sunset.' },
      ],
    },
    gondar: {
      name: 'Gondar',
      region: 'Amhara',
      tagline: 'The castles of the emperors',
      summary:
        'The seventeenth-century royal city of Ethiopia, with castles, palaces and one of the most beautiful church ceilings in the country.',
      guide:
        'Emperor Fasilides made Gondar his capital in the 1630s, and his successors added palaces, libraries and banqueting halls inside the walled royal enclosure of Fasil Ghebbi, now a UNESCO World Heritage site.\n\nBeyond the enclosure lie the bathing pool of Fasilides, where the city celebrates Timkat, and the church of Debre Berhan Selassie, whose ceiling is painted with rows of winged angels gazing down.',
      travelTips:
        'Gondar is the usual base for the Simien Mountains, so it pairs naturally with a trek.',
      bestSeasonNote: 'October to March. Timkat in January is spectacular at the bath of Fasilides.',
      attractions: [
        { name: 'Fasil Ghebbi', description: 'The walled royal enclosure with its castles and palaces.' },
        { name: 'Debre Berhan Selassie', description: 'A church famous for its ceiling of painted angel faces.' },
        { name: 'Bath of Fasilides', description: 'A royal pool that fills with water and pilgrims for Timkat.' },
      ],
    },
    axum: {
      name: 'Axum',
      region: 'Tigray',
      tagline: 'Capital of an ancient empire',
      summary:
        'Towering granite stelae, royal tombs and sacred churches from the Aksumite kingdom, one of the great powers of the ancient world.',
      guide:
        'From around the first century, Aksum traded with Rome, Arabia and India, minted its own coins and adopted Christianity in the fourth century. Its rulers raised carved granite stelae over their tombs, and the tallest standing today rises more than 20 metres.\n\nThe Church of Our Lady Mary of Zion is believed by the Ethiopian Orthodox Church to keep the Ark of the Covenant. Nearby you can see the Ezana Stone, with inscriptions in three languages, and the ruins known as the palace of the Queen of Sheba.',
      travelTips:
        'Check current travel advice for the Tigray region before you book; we will confirm conditions with you at the time of your enquiry.',
      bestSeasonNote: 'October to March is dry and comfortable for walking between sites.',
      attractions: [
        { name: 'Northern stelae field', description: 'Carved obelisks marking royal tombs, including the returned Obelisk of Aksum.' },
        { name: 'Church of Our Lady Mary of Zion', description: 'The most sacred site of the Ethiopian Orthodox Church.' },
        { name: 'Ezana Stone', description: 'A fourth-century inscription in Ge’ez, Sabaean and Greek.' },
      ],
    },
    'bale-mountains': {
      name: 'Bale Mountains',
      region: 'Oromia',
      tagline: 'The kingdom of the Ethiopian wolf',
      summary:
        'The largest Afroalpine plateau in Africa, with the world’s biggest population of Ethiopian wolves and the cloud forest of Harenna below.',
      guide:
        'The Sanetti Plateau rises to around 4,000 metres, a high moorland of giant lobelias and glacial lakes where Ethiopian wolves hunt giant mole rats in the open. Bale Mountains National Park was added to the UNESCO World Heritage list in 2023.\n\nThe road over the plateau drops into the Harenna Forest, one of the largest cloud forests in Ethiopia, while the park headquarters at Dinsho is the place to see mountain nyala and Menelik’s bushbuck.',
      travelTips:
        'Mornings on the plateau are cold and bright, the best light for wolves. Allow a day to adjust to the altitude.',
      bestSeasonNote: 'November to March is dry and clear.',
      attractions: [
        { name: 'Sanetti Plateau', description: 'High moorland where Ethiopian wolves hunt in daylight.' },
        { name: 'Harenna Forest', description: 'A misty cloud forest of giant heather and wild coffee.' },
        { name: 'Dinsho', description: 'Park headquarters and the best place to see mountain nyala.' },
      ],
    },
    harar: {
      name: 'Harar',
      region: 'Harari',
      tagline: 'A walled city of a thousand alleys',
      summary:
        'A historic Muslim city of colourful lanes, shrines and markets, famous for its coffee and its nightly hyena feeding.',
      guide:
        'Harar Jugol, the old walled city, holds a maze of narrow alleys, painted houses and dozens of mosques and shrines. It has been a centre of trade and Islamic learning for centuries and is a UNESCO World Heritage site.\n\nWander the gates and markets with a local guide, visit the house associated with the French poet Arthur Rimbaud, and in the evening watch the hyena men feed wild hyenas outside the walls, a tradition that is generations old.',
      travelTips:
        'Dress modestly in the old town. Harar is reached by flying to Dire Dawa, an hour away by road.',
      bestSeasonNote: 'October to April is warm and mostly dry.',
      attractions: [
        { name: 'Jugol gates and alleys', description: 'Five historic gates and a labyrinth of coloured lanes.' },
        { name: 'Hyena feeding', description: 'An evening tradition at the edge of the city.' },
        { name: 'Rimbaud House', description: 'A merchant’s house turned museum of old Harar.' },
      ],
    },
    'omo-valley': {
      name: 'Omo Valley',
      region: 'South Ethiopia',
      tagline: 'Meeting the peoples of the south',
      summary:
        'A river valley of remarkable cultural diversity, home to the Hamar, Karo, Dassanech and many other peoples.',
      guide:
        'The Lower Valley of the Omo is a UNESCO World Heritage site, both for its fossils, which include some of the oldest known remains of modern humans, and for the living cultures along its banks.\n\nWe travel with local guides from the communities, visit weekly markets in towns such as Turmi and Dimeka, and agree photography in advance, so that visits are respectful and benefit the families you meet.',
      travelTips:
        'Always ask before taking a photograph; your guide will help agree a fair fee. Roads are long and rough, so expect full travel days.',
      bestSeasonNote: 'June to September and December to February, between the rainy seasons.',
      attractions: [
        { name: 'Turmi market', description: 'A weekly market where Hamar families trade and meet.' },
        { name: 'Omo River', description: 'Riverbank villages of the Karo, known for body painting.' },
        { name: 'Jinka', description: 'The regional town and its research centre on southern cultures.' },
      ],
    },
    'addis-ababa': {
      name: 'Addis Ababa',
      region: 'Addis Ababa',
      tagline: 'The new flower at the heart of Africa',
      summary:
        'The high-altitude capital of Ethiopia: museums, markets, coffee houses and the home of Lucy, our 3.2-million-year-old ancestor.',
      guide:
        'Founded in 1886 by Emperor Menelik II and Empress Taytu, Addis Ababa, the new flower, is the seat of the African Union and one of the highest capitals in the world.\n\nSee the fossil casts of Lucy at the National Museum, walk the vast open-air market of Merkato, visit Holy Trinity Cathedral, and drive up to the Entoto hills for views over the city. In the evening, try a traditional dinner with music and dance.',
      travelTips:
        'At 2,355 metres the city is high: take the first day gently and drink plenty of water.',
      bestSeasonNote: 'Pleasant all year. June to September brings afternoon rain.',
      attractions: [
        { name: 'National Museum', description: 'Home of the fossil hominin Lucy, known in Amharic as Dinkinesh.' },
        { name: 'Merkato', description: 'One of the largest open-air markets in Africa.' },
        { name: 'Entoto hills', description: 'Forested heights with churches and views over the capital.' },
      ],
    },
    'rift-valley': {
      name: 'Rift Valley Lakes',
      region: 'Oromia and Sidama',
      tagline: 'A chain of lakes along the Great Rift',
      summary:
        'Soda and freshwater lakes strung along the Rift Valley floor, rich in birdlife and close to the coffee lands of Sidama.',
      guide:
        'South of Addis Ababa the Great Rift Valley opens into a string of lakes: Ziway, Abijatta, Shala, Langano and Hawassa. Abijatta-Shalla National Park draws flamingos and pelicans, and the lakeshores are lined with acacia woodland.\n\nHawassa, with its morning fish market, is the gateway to the coffee-growing highlands of Sidama, so the lakes combine well with a coffee journey or an easy family trip.',
      travelTips:
        'Bring binoculars: more than 400 bird species have been recorded in the Rift Valley lakes area.',
      bestSeasonNote: 'October to May. Migratory birds peak from November to March.',
      attractions: [
        { name: 'Abijatta-Shalla National Park', description: 'Twin lakes with flamingos, hot springs and acacia woodland.' },
        { name: 'Hawassa fish market', description: 'A lively lakeside market at sunrise.' },
        { name: 'Lake Langano', description: 'A popular lake for swimming and relaxing lodges.' },
      ],
    },
    'awash-national-park': {
      name: 'Awash National Park',
      region: 'Afar and Oromia',
      tagline: 'Savanna, falls and a sleeping volcano',
      summary:
        'Acacia savanna below the Fantale volcano, with Beisa oryx, gazelles, the Awash Falls and natural hot springs.',
      guide:
        'Awash National Park lies about 225 kilometres east of Addis Ababa, on the floor of the Rift Valley. Its open grasslands hold Beisa oryx, Soemmerring’s gazelle and many birds of prey.\n\nThe Awash River drops over the Awash Falls near the park headquarters, and in the north of the park palm-fringed hot springs bubble up at Filwoha.',
      travelTips:
        'Game drives are best early and late in the day. It is warmer than the highlands, so pack light clothing and a hat.',
      bestSeasonNote: 'September to February, after the rains when the grass is green.',
      attractions: [
        { name: 'Awash Falls', description: 'The Awash River tumbling into a rocky gorge.' },
        { name: 'Fantale volcano', description: 'A dormant crater rising above the plains.' },
        { name: 'Filwoha hot springs', description: 'Turquoise pools among doum palms.' },
      ],
    },
  },
  tours: {
    'historic-north-circuit': {
      title: 'The Historic North Circuit',
      summary:
        'Eight days through three thousand years: island monasteries, royal castles, ancient stelae and the rock churches of Lalibela.',
      description:
        'The classic Ethiopian journey, made easy with domestic flights. You travel with one guide from start to finish, stay in hand-picked hotels, and see the four great historic sites of the north at an unhurried pace.',
      departureLocation: 'Addis Ababa',
      arrivalLocation: 'Addis Ababa',
      accommodation: 'Comfortable hotels and lodges, chosen for character and location.',
      transport: 'Ethiopian Airlines domestic flights between sites, private vehicles on the ground.',
      itinerary: [
        { title: 'Arrive in Addis Ababa', description: 'Airport welcome, the National Museum and a coffee ceremony in the evening.' },
        { title: 'Fly to Bahir Dar', description: 'Morning flight, then a boat across Lake Tana to the monastery of Ura Kidane Mehret.' },
        { title: 'Blue Nile Falls', description: 'A short walk to the falls, then the drive north to Gondar.' },
        { title: 'Royal Gondar', description: 'The castles of Fasil Ghebbi, the bath of Fasilides and Debre Berhan Selassie.' },
        { title: 'Fly to Axum', description: 'The stelae fields, the Ezana Stone and the Church of Our Lady Mary of Zion.' },
        { title: 'Fly to Lalibela', description: 'Afternoon at the northern cluster of rock-hewn churches.' },
        { title: 'Lalibela in depth', description: 'Dawn prayers, the eastern cluster and Bete Giyorgis.' },
        { title: 'Return to Addis Ababa', description: 'Flight back to the capital and a farewell dinner.' },
      ],
    },
    'simien-mountains-trek': {
      title: 'Simien Mountains Trek',
      summary:
        'Six days on foot along the great escarpment, camping among geladas with views that fall away for a thousand metres.',
      description:
        'A supported trek with a mountain guide, park scout, cook and mules to carry the load. You walk four to seven hours a day between community campsites, reaching heights above 4,000 metres.',
      departureLocation: 'Gondar',
      arrivalLocation: 'Gondar',
      accommodation: 'A Gondar hotel at each end and serviced camping in the park.',
      transport: '4x4 transfers between Gondar and the park, mules on the trail.',
      itinerary: [
        { title: 'Gondar to Debark', description: 'Drive to the park headquarters to meet your scout and crew.' },
        { title: 'Sankaber to Geech', description: 'A first day along the escarpment past the Jinbar waterfall.' },
        { title: 'Imet Gogo', description: 'A day walk to the most famous viewpoint in the park.' },
        { title: 'Geech to Chenek', description: 'High trails above 4,000 metres, looking for Walia ibex.' },
        { title: 'Bwahit pass', description: 'An optional climb to a 4,430-metre pass, then the drive down.' },
        { title: 'Return to Gondar', description: 'Back to Gondar for a hot shower and a celebration dinner.' },
      ],
    },
    'danakil-expedition': {
      title: 'Danakil Depression Expedition',
      summary:
        'Four days in the hottest place on earth: the colours of Dallol, the salt caravans of Lake Asale and the glow of Erta Ale.',
      description:
        'An expedition for adventurous travellers, run in convoy with Afar guides and the required escorts. Camps are basic and the heat is real, but there is nowhere else like it.',
      departureLocation: 'Mekele or Semera',
      arrivalLocation: 'Mekele or Semera',
      accommodation: 'Simple camps and guesthouses; mattresses under the stars on Erta Ale.',
      transport: 'Land Cruisers with experienced desert drivers.',
      itinerary: [
        { title: 'Into the Afar', description: 'Drive down from the highlands to the salt flats at sunset.' },
        { title: 'Dallol and the salt mines', description: 'The hydrothermal field at first light, then the camel caravans.' },
        { title: 'Erta Ale', description: 'Drive to the volcano and climb to the crater rim in the cool of the evening.' },
        { title: 'Return to the highlands', description: 'Sunrise at the crater, then the long drive back.' },
      ],
    },
    'omo-valley-cultural-journey': {
      title: 'Omo Valley Cultural Journey',
      summary:
        'Six days in the south with local guides, weekly markets and riverside villages, planned around respect and fair exchange.',
      description:
        'A small-group journey through the Rift Valley to the lower Omo. Visits are arranged with the communities, photography is agreed in advance, and a share of the tour cost supports local guides and village funds.',
      departureLocation: 'Addis Ababa',
      arrivalLocation: 'Addis Ababa',
      accommodation: 'Lodges in Arba Minch and Turmi, the best available in the region.',
      transport: 'Private 4x4 with driver for the whole journey.',
      itinerary: [
        { title: 'Addis Ababa', description: 'Briefing on the cultures of the south over dinner.' },
        { title: 'Through the Rift Valley', description: 'Drive south past the lakes to Arba Minch.' },
        { title: 'Jinka', description: 'The South Omo research museum and an afternoon in town.' },
        { title: 'Hamar country', description: 'Turmi and its weekly market with a Hamar guide.' },
        { title: 'Along the Omo', description: 'Karo villages above the river bend.' },
        { title: 'Return north', description: 'Flight from Jinka or Arba Minch back to Addis Ababa.' },
      ],
    },
    'bale-wildlife-safari': {
      title: 'Bale Mountains Wildlife Safari',
      summary:
        'Five days for Ethiopia’s endemic wildlife: Ethiopian wolves on the Sanetti Plateau, mountain nyala and the cloud forest of Harenna.',
      description:
        'A naturalist-led safari for travellers who love wildlife and birds. Early starts give the best chance of watching wolves hunting in the open.',
      departureLocation: 'Addis Ababa',
      arrivalLocation: 'Addis Ababa',
      accommodation: 'A Rift Valley lake lodge and an eco-lodge near the park.',
      transport: 'Private 4x4 with a driver and a naturalist guide.',
      itinerary: [
        { title: 'Rift Valley lakes', description: 'Drive south and bird the shores of the Rift Valley lakes.' },
        { title: 'Dinsho', description: 'Walk at the park headquarters among mountain nyala.' },
        { title: 'Sanetti Plateau', description: 'A full day at 4,000 metres watching for Ethiopian wolves.' },
        { title: 'Harenna Forest', description: 'Drop into the cloud forest of wild coffee and giant heather.' },
        { title: 'Return to Addis Ababa', description: 'The scenic drive back to the capital.' },
      ],
    },
    'timkat-lalibela-pilgrimage': {
      title: 'Timkat in Lalibela',
      summary:
        'Four days for Ethiopian Epiphany in the holiest town in the country: night vigils, processions and the blessing of the waters.',
      description:
        'Timkat is celebrated every January. We stay close to the churches, watch the procession of the tabots with a local host, and leave time for quiet visits to the churches between the ceremonies.',
      departureLocation: 'Lalibela',
      arrivalLocation: 'Addis Ababa',
      accommodation: 'A hotel in Lalibela, booked well ahead for the festival.',
      transport: 'Domestic flights and private transfers.',
      itinerary: [
        { title: 'Arrive in Lalibela', description: 'Flight from Addis Ababa and a first visit to the northern churches.' },
        { title: 'Ketera, the eve of Timkat', description: 'The tabots are carried in procession to the water.' },
        { title: 'Timkat', description: 'The blessing of the waters at dawn and the joyful return to the churches.' },
        { title: 'Return to Addis Ababa', description: 'A last visit to Bete Giyorgis, then the flight back.' },
      ],
    },
    'coffee-origins-journey': {
      title: 'Coffee Origins Journey',
      summary:
        'Five days following coffee from the ceremony in Addis Ababa to the farms of Sidama and the old coffee city of Harar.',
      description:
        'Ethiopia is the birthplace of arabica coffee. This journey visits growers and washing stations, shares meals with farming families, and ends among the spice and coffee stalls of Harar.',
      departureLocation: 'Addis Ababa',
      arrivalLocation: 'Dire Dawa',
      accommodation: 'Character hotels and a farm guesthouse.',
      transport: 'Private vehicle in the south and a flight to Dire Dawa.',
      itinerary: [
        { title: 'Coffee in the capital', description: 'Roasters, a coffee ceremony and a traditional dinner.' },
        { title: 'To Sidama', description: 'Drive through the Rift Valley to the coffee highlands.' },
        { title: 'On the farm', description: 'Picking, washing and drying with a farming cooperative.' },
        { title: 'Harar', description: 'Fly to Dire Dawa and continue to the walled city.' },
        { title: 'Harar markets', description: 'Coffee and spice markets, then the evening hyena feeding.' },
      ],
    },
    'luxury-highlands-escape': {
      title: 'Luxury Highlands Escape',
      summary:
        'Six days of private travel to Lake Tana, the Simien Mountains and Lalibela, staying in the finest lodges of the highlands.',
      description:
        'A private journey for travellers who want Ethiopia at its most comfortable: a dedicated guide, private flights where available, and lodges chosen for their views.',
      departureLocation: 'Addis Ababa',
      arrivalLocation: 'Addis Ababa',
      accommodation: 'The best boutique hotels and mountain lodges on the route.',
      transport: 'Domestic flights, private vehicles and a dedicated guide.',
      itinerary: [
        { title: 'Addis Ababa', description: 'Private welcome, a curated museum visit and a chef’s dinner.' },
        { title: 'Lake Tana', description: 'A private boat to the island monasteries.' },
        { title: 'Simien Mountains', description: 'Drive into the park to a lodge on the escarpment.' },
        { title: 'Among the geladas', description: 'A gentle guided walk and sunset at the cliff edge.' },
        { title: 'Lalibela', description: 'Fly to Lalibela for a private visit to the churches.' },
        { title: 'Return to Addis Ababa', description: 'Flight back and day rooms before your departure.' },
      ],
    },
    'family-rift-valley-adventure': {
      title: 'Family Rift Valley Adventure',
      summary:
        'Four easy days for families: flamingo lakes, boat rides, a savanna safari and the waterfalls of Awash.',
      description:
        'Short drives, swimming-pool lodges and activities for all ages. A gentle first taste of Ethiopia’s nature.',
      departureLocation: 'Addis Ababa',
      arrivalLocation: 'Addis Ababa',
      accommodation: 'Family-friendly lodges with space to play.',
      transport: 'Private minibus with driver and guide.',
      itinerary: [
        { title: 'To the lakes', description: 'Drive south to a lakeside lodge for an afternoon swim.' },
        { title: 'Flamingos and boats', description: 'Abijatta-Shalla National Park and a boat ride on the lake.' },
        { title: 'Awash safari', description: 'Oryx and gazelles on the plains and a picnic by the falls.' },
        { title: 'Return to Addis Ababa', description: 'Hot springs in the morning, then back to the capital.' },
      ],
    },
  },
  posts: {
    'best-time-to-visit-ethiopia': {
      title: 'The best time to visit Ethiopia',
      excerpt:
        'Ethiopia has more than one climate, so the best time depends on where you are going. Here is how the seasons work.',
      body:
        'Ethiopia is a country of high plateaus and deep lowlands, so the weather depends as much on altitude as on the month. Most of the highlands share one pattern: a long dry season and a main rainy season.\n\n## The dry season, October to March\n\nThis is the most popular time for the historic north and for trekking. Skies are clear, the countryside is golden after the rains, and the great festivals fall in this window: Meskel in late September, Genna in early January and Timkat in mid-January.\n\n## The rains, June to September\n\nThe main rains turn the highlands green. Travel is still possible, and the Blue Nile Falls are at their most powerful, but mountain trails become muddy and some roads are slow. In the south, June to September is one of the better windows for the Omo Valley.\n\n## The lowlands\n\nThe Danakil Depression is only visited from November to February, when temperatures are bearable. Awash and the Rift Valley lakes are warm all year.\n\nTell us when you can travel and what you want to see, and we will suggest the route that suits that season.',
    },
    'ethiopian-coffee-ceremony': {
      title: 'Understanding the Ethiopian coffee ceremony',
      excerpt:
        'In the birthplace of arabica, coffee is a ritual of welcome. What to expect when you are invited to a ceremony.',
      body:
        'Wild arabica coffee grows in the forests of south-western Ethiopia, and the country still drinks about half of the coffee it grows. Coffee here is not a quick cup but a ceremony that can last an hour or more.\n\n## Roasting and brewing\n\nThe host washes green beans and roasts them in a flat pan over charcoal, then carries the smoking pan around so that guests can enjoy the aroma. The beans are ground by hand and brewed in a clay pot called a jebena, while frankincense burns nearby.\n\n## Three rounds\n\nCoffee is poured into small cups called sini, often with sugar, sometimes with salt or butter. There are traditionally three rounds: abol, tona and baraka. The third is said to bestow a blessing.\n\n## How to be a good guest\n\nAccept at least one cup, stay for the conversation, and thank your host. If you are invited into a home during a tour, the ceremony is one of the warmest welcomes Ethiopia can offer.',
    },
    'trekking-the-simien-mountains': {
      title: 'Trekking the Simien Mountains: what to know',
      excerpt:
        'Routes, fitness, altitude and kit for a trek along one of the most dramatic escarpments on earth.',
      body:
        'The Simien Mountains are the best trekking in Ethiopia, and you do not need to be a mountaineer to enjoy them. Most routes follow the edge of the escarpment, with mules to carry your bags and a cook in camp.\n\n## Choosing a route\n\nThree to four days from Sankaber to Chenek suits most fit walkers and includes the viewpoint of Imet Gogo. Six days or more allows the long climb of Ras Dashen.\n\n## Altitude\n\nCamps sit between 3,200 and 3,600 metres and the trails climb above 4,000 metres. Spend a night or two in the highlands first, walk slowly and drink plenty of water.\n\n## What to pack\n\nGood boots, a warm jacket, a hat and gloves for the evenings, sun cream, and a sleeping bag rated well below freezing. A park scout walks with every group, as required by the park.\n\n## Wildlife\n\nYou will almost certainly walk among geladas. Walia ibex are often seen near Chenek, and with luck you may spot an Ethiopian wolf.',
    },
  },
  faqs: {
    visa: {
      question: 'Do I need a visa to visit Ethiopia?',
      answer:
        'Most visitors need a visa. Many nationalities can apply online for an e-Visa through the official Ethiopian government portal before travelling. Rules change, so check the current requirements for your passport; we are happy to advise when you enquire.',
    },
    season: {
      question: 'When is the best time to travel?',
      answer:
        'October to March is dry and clear across the highlands and the historic north. The Danakil is only visited from November to February. June to September is the rainy season in the highlands, but it is a good time for the Omo Valley.',
    },
    'how-booking-works': {
      question: 'How does booking work?',
      answer:
        'Send an enquiry for the tour, hotel or flight you are interested in. You receive a reference number straight away, and a travel specialist contacts you, usually within one working day, to confirm availability, details and the final price. Nothing is booked until you confirm in writing.',
    },
    payment: {
      question: 'When and how do I pay?',
      answer:
        'You only pay once your trip is confirmed. Your confirmation explains the deposit, the balance due date and the accepted payment methods.',
    },
    custom: {
      question: 'Can you tailor a tour for us?',
      answer:
        'Yes. Every tour can be run privately and adjusted to your dates, pace and interests, and we can design a journey from scratch.',
    },
    altitude: {
      question: 'Will the altitude affect me?',
      answer:
        'Addis Ababa is at 2,355 metres and much of the north is higher. Most travellers feel only mild breathlessness. Take the first day slowly, drink plenty of water and tell us about any medical conditions.',
    },
    money: {
      question: 'What currency is used?',
      answer:
        'The Ethiopian birr (ETB). Cards are accepted in larger hotels in Addis Ababa, but carry cash for markets, tips and smaller towns.',
    },
    insurance: {
      question: 'Do I need travel insurance?',
      answer:
        'Yes. We strongly recommend insurance that covers medical treatment, evacuation and cancellation, and it is required for trekking and the Danakil.',
    },
  },
  gallery: {
    'simien-mountains': { title: 'Geladas above the Simien valleys', alt: 'Gelada monkeys sitting on a grassy ridge above terraced fields and deep valleys' },
    lalibela: { title: 'Bete Giyorgis, Lalibela', alt: 'A cross-shaped church carved down into red rock' },
    'danakil-depression': { title: 'The colours of Dallol', alt: 'Yellow and green mineral terraces in the Danakil Depression' },
    'coffee-ceremony': { title: 'The coffee ceremony', alt: 'A clay coffee pot and small cups beside roasting beans' },
    timkat: { title: 'Timkat procession', alt: 'Priests under embroidered umbrellas in a festival procession' },
    'lake-tana': { title: 'Evening on Lake Tana', alt: 'A calm lake at dusk with a wooded shore and a rocky spit' },
    gondar: { title: 'Gondar and its royal enclosure', alt: 'Stone castles among trees in the middle of the city, with hills beyond' },
    harar: { title: 'The alleys of Harar', alt: 'A narrow lane between brightly painted houses' },
    'blue-nile-falls': { title: 'The Blue Nile Falls', alt: 'A brown river pouring over a cliff into a misty green gorge' },
    'injera-food': { title: 'A shared platter of injera', alt: 'Injera topped with colourful stews on a woven table' },
    'guides-highlands': { title: 'On the trail with a local guide', alt: 'A small group of hikers following a guide across the highlands' },
    axum: { title: 'The stelae of Axum', alt: 'Tall carved granite obelisks in morning light' },
    'bale-mountains': { title: 'The Sanetti Plateau', alt: 'Giant lobelias on a high moorland plateau' },
    'highland-village': { title: 'A highland village at sunrise', alt: 'Round thatched houses among terraced fields in the mist' },
    'rift-valley': { title: 'Flamingos in the Rift Valley', alt: 'Flamingos on a lake shore with acacia trees' },
    'blue-nile-gorge': { title: 'The Blue Nile Gorge', alt: 'A river winding through a deep canyon between terraced highlands' },
    'omo-valley-travellers': { title: 'Sharing photos in the Omo Valley', alt: 'A traveller kneels to show children the pictures on her camera' },
    'highlands-film': { title: 'Ilkee eco-tourism site, Oromia', alt: 'A short film of coffee picking and drying at the Ilkee eco-tourism site' },
    'oromo-cultural-dress': { title: 'Traditional Oromo dress', alt: 'A group in white cotton Oromo dress with red and black woven borders on the steps of a building' },
    'highland-viewpoint': { title: 'Above the highland valleys', alt: 'A traveller in a sun hat sits on a grassy edge looking over steep green valleys' },
    'oromia-beadwork': { title: 'Beadwork and welcome in Oromia', alt: 'An older woman in a beaded collar and cowrie-shell cape beside a smiling visitor dressed the same way' },
    'oromia-winding-road': { title: 'A winding road through Oromia', alt: 'An aerial view of a road curving around a forested hill, with two cars on the bend' },
    'oromia-olive-baboon': { title: 'Olive baboon on the road', alt: 'An olive baboon walking across a paved road at the edge of the bush' },
    'oromia-farmland-aerial': { title: 'Orchards from the air', alt: 'An aerial view of neat rows of green trees divided by red earth tracks' },
  },
};
