/* Summi School site — parade, shelves, i18n, reveals, parallax, lightbox. */
(function () {
  "use strict";

  /* ?capture — QA hook: settle every animation/reveal for headless
     full-page screenshots (the site's SNAPSHOT_SETTLED). */
  var captureMode = new URLSearchParams(window.location.search).has("capture");
  if (captureMode) {
    document.documentElement.classList.add("capture");
  }

  /* ================= i18n ================= */
  var I18N = {
    nl: {
      docTitle: "Summi School · samen leren en spelen",
      heroTitle: "Summi School",
      heroTagline: "samen leren en spelen",
      heroSub: "Elf vrolijke leerreizen voor kinderen van 3 tot 6 jaar. Van de eerste letter en de eerste som tot muziek, gevoelens en een ballonvlucht boven Canada. In het Nederlands, Engels en Spaans.",
      heroCta: "Binnenkort in de App Store",
      heroCtaNote: "Gratis · geen account · geen reclame · geen tracking",
      statJourneys: "leerreizen", statLevels: "levels", statLanguages: "talen", statTracking: "tracking",
      writeChip: "leerreis 1", writeTitle: "Schrijven",
      writeSub: "Van een wiebelig lijntje tot een heel woord",
      writeText: "Een vrolijk krijtje doet elke lijn voor, en dan is je kind aan de beurt. Een lijntje wordt een letter, en een paar letters worden het eerste woord. Is het woord af? Dan komt het tot leven.",
      writeP1: "300 levels, van de eerste lijn tot <b>raket</b>",
      writeP2: "Voor wie verder is: hele zinnen",
      writeP3: "Een foutje is niet erg, je probeert het gewoon nog een keer",
      mathChip: "leerreis 2", mathTitle: "Rekenen",
      mathSub: "Tellen met appels en sterren",
      mathText: "Je kind telt eerst met dingen die het kan pakken en verslepen: appels, kuikens, sterren. Halverwege komen de echte cijfers erbij, en aan het eind maakt het sommen tot twintig.",
      mathP1: "Tellen, vergelijken, erbij en eraf",
      mathP2: "Eerst met spulletjes, dan met cijfers",
      mathP3: "Hulp komt vanzelf en verdwijnt weer als het lukt",
      wordsChip: "leerreis 3", wordsTitle: "Woordjes",
      wordsSub: "Van klank naar verhaaltje",
      wordsText: "Elke letter krijgt een plaatje dat je onthoudt, zoals de <b>k</b> van <b>kat</b>. Daarna bouwt en leest je kind woordjes als <b>kroon</b> en <b>prins</b>. En aan het eind leest het zelf een eerste verhaaltje.",
      wordsP1: "Alle 26 letters, met hun klank",
      wordsP2: "Woorden bouwen, letter voor letter",
      wordsP3: "Daarna korte zinnen en een verhaaltje",
      wkChip: "leerreis 4", wkTitle: "Ontdekken",
      wkSub: "Van je eigen voordeur tot aan de sterren",
      wkText: "Stijg op met een luchtballon boven Canada. Bezoek Nederland, Amerika en Australië, of vlieg langs de planeten. En doe zelf proefjes met magneten, schaduwen en echo's.",
      wkP1: "Zeven ontdekreizen om uit te kiezen",
      wkP2: "Aanraken, uitproberen en zien wat er gebeurt",
      wkP3: "Met korte filmpjes: wist je dat?",
      trioTitle: "Denken, speuren en muziek maken",
      trioSub: "Voor kinderen die graag puzzelen, zoeken en lawaai maken.",
      pzChip: "leerreis 5", pzCardTitle: "Breinbrekers",
      pzCardText: "Wie stapt waar in? Welk stukje mist er? Van twee dezelfde vinden tot patronen, spiegelen, onthouden en slim bedenken.",
      speurChip: "leerreis 6", speurCardTitle: "Speurneuzen",
      speurCardText: "Een detectivefilm in zwart-wit, waarin alleen de sporen kleur hebben. Is de zaak opgelost? Dan komt alle kleur terug.",
      musicChip: "leerreis 7", musicCardTitle: "Muziek",
      musicCardText: "Instrumenten leren kennen, ritmes trommelen en spelen op een echte piano. Aan het eind kent je kind een heel liedje uit het hoofd.",
      schoolTitle: "Een beetje groter worden",
      schoolSub: "Gevoelens begrijpen, goed voor jezelf zorgen, iets laten werken en je eerste woordjes in een andere taal.",
      socialChip: "leerreis 8", socialCardTitle: "Samen",
      socialCardText: "Het ene vriendje is bang, het andere juicht. Hoe voelt dat, en wat helpt? In een huis vol vriendjes leert je kind troosten, helpen en meedoen.",
      bodyChip: "leerreis 9", bodyCardTitle: "Mijn Lijf",
      bodyCardText: "In een groot poppenhuis poetst je kind tanden, wast het handen en zorgt het voor een zere knie. Korte filmpjes laten zien wat er in je buik gebeurt.",
      videoTitle: "Kijk eens mee",
      videoSub: "Echte beelden uit de app.",
      galleryTitle: "Uit het prentenboek",
      gallerySub: "Elke wereld ziet eruit als geknipt en geplakt papier. Blader maar door.",
      extrasTitle: "En er is nog meer",
      extraColorTitle: "Kleuren",
      extraColorText: "Ruim vijftig kleurplaten, stickers, glitterverf en toverfilters. Elke tekening krijgt een plekje op de koelkast.",
      extraAbcTitle: "Echte schoolletters",
      extraAbcText: "Zo leert je kind ze op school ook schrijven, met een ronde <b>a</b> en zonder krullen.",
      extraLangTitle: "Drie talen",
      extraLangText: "Nederlands, Engels of Spaans: je kiest het in het ouderpaneel, en het spel wisselt mee, stem en al.",
      extraStarTitle: "De Sterrenboom",
      extraStarText: "Met elk level spaart je kind sterren. Af en toe ligt er een cadeautje in de brievenbus, om zelf uit te pakken.",
      friendsTitle: "De vriendjes doen mee",
      friendsSub: "Charlie, Dilbi, Kaazie en Summi kijken mee. Drie sterren? Applaus!",
      oceanTitle: "Veilig als de diepe zee",
      oceanSub: "Summi School verzamelt niets. Alles wat je kind doet, blijft op jullie eigen apparaat.",
      promiseAds: "Geen reclame", promiseTracking: "Geen tracking",
      promiseAccount: "Geen account",
      oceanCta: "Lees het hele privacybeleid",
      growTitle: "Gemaakt voor kleuters",
      growSub: "Je kind begint waar het aan toe is, en gaat verder in zijn eigen tempo.",
      teachTitle: "Samen gemaakt met juffen en meesters",
      teachSub: "We hebben de lessen niet alleen bedacht. Mensen die elke dag met jonge kinderen werken, keken mee en zeiden eerlijk wat beter kon. Dat zit er nu in.",
      teachCard1Title: "Juffen en meesters",
      teachCard1Text: "Leerkrachten uit het basisonderwijs lazen de lessen na: klopt de lesstof, klopt de volgorde, past dit bij een kleuter?",
      teachCard2Title: "De kinderopvang",
      teachCard2Text: "Pedagogisch medewerkers van de dagopvang keken met de ogen van de allerjongsten: is het rustig genoeg, en kan een hand van drie dit al?",
      teachCard3Title: "Thuis getest",
      teachCard3Text: "De vier vriendjes in het spel zijn echte kinderen uit één gezin. Zij spelen alles het eerst.",
      offTitle: "Ook zonder wifi",
      offSub: "Eén keer downloaden en alles staat op jullie eigen apparaat. De app gaat zelf nooit online, dus hij werkt overal.",
      offPlane: "In het vliegtuig",
      offCar: "Op de achterbank",
      offCamp: "Op de camping",
      offGrandma: "Bij oma zonder wifi",
      offNote: "Vliegtuigstand aan? Prima. Het spel merkt het niet eens.",
      faqTitle: "Vragen van ouders",
      faqAgeQ: "Voor welke leeftijd is Summi School?",
      faqAgeA: "Voor kinderen van 3 tot 6 jaar. Een driejarige begint met lijntjes, tellen tot drie, de puzzels en het kleuren. Een zesjarige schrijft woorden, maakt sommen tot twintig en leest een eerste verhaaltje. Een stem legt alles uit, dus zelf lezen hoeft nog niet.",
      faqLearnQ: "Wat leert mijn kind ervan?",
      faqLearnA: "Elke reis oefent iets echts uit de kleutertijd: letters schrijven met de goede beweging, tellen en sommen tot twintig, de eerste woordjes lezen, klank voor klank. En ook logisch denken, ritme en muziek, gevoelens herkennen, goed voor je lijf zorgen, techniek en de wereld om je heen. De lessen zijn nagekeken door mensen uit het onderwijs zelf.",
      faqTimeQ: "Kan ik de speeltijd begrenzen?",
      faqTimeA: "Ja. In het ouderpaneel zet je de speelwekker op 15, 30 of 45 minuten. Twee minuten voor het eind zegt de stem het alvast zachtjes, en de wekker breekt nooit middenin een les in: je kind rondt gewoon zijn level af. Papa of mama kan er altijd een kwartier bij doen.",
      faqNetQ: "Werkt het zonder internet?",
      faqNetA: "Ja. Na het downloaden staat alles op het apparaat zelf, ook de filmpjes. Vliegtuig, camping, achterbank: het werkt overal.",
      faqPriceQ: "Wat kost het?",
      faqPriceA: "Niets. We willen dat ieder kind ermee kan leren, dus Summi School is gratis: alle elf leerreizen en alle levels. Er is geen reclame, er valt niets te kopen en er is geen abonnement.",
      codeChip: "leerreis 10",
      codeCardTitle: "Techniek en programmeren",
      codeCardText: "Maak de draad vast, en het lampje gaat aan. Wijs een robot de weg en laat tandwielen draaien. Vanaf 5 jaar.",
      langChip: "leerreis 11",
      langCardTitle: "Talen",
      langCardText: "Een eerste stap in het Engels, met luisteren, kijken en aanwijzen. Lezen hoeft niet. Vanaf 4 jaar.",
      extraPlayTitle: "Vrij spelen",
      extraPlayText: "Bak een taart, help de dierendokter of maak limonade in het cafeetje. Zonder klok en zonder punten.",
      extraCalmTitle: "Rustige modus",
      extraCalmText: "Heeft je kind snel te veel prikkels? Met één schakelaar maak je alles stiller en rustiger. De lessen blijven hetzelfde.",
      promisePurchases: "Geen aankopen",
      growAge1Title: "3 jaar",
      growAge1Text: "De eerste lijntjes, tellen tot drie, puzzelen, kleuren en een prentenboek vol dieren.",
      growAge2Title: "4 jaar",
      growAge2Text: "Letters schrijven, erbij en eraf, gevoelens herkennen en de eerste Engelse woordjes.",
      growAge3Title: "5 en 6 jaar",
      growAge3Text: "Hele woorden schrijven, sommen tot twintig, zelf lezen en een robot de weg wijzen.",
      footerLine: "Gemaakt met liefde en heel veel gekleurd papier.",
      footerPrivacy: "Privacybeleid", footerContact: "Contact"
    },
    en: {
      docTitle: "Summi School · learning and playing together",
      heroTitle: "Summi School",
      heroTagline: "learning and playing together",
      heroSub: "Eleven cheerful learning journeys for children aged 3 to 6. From the first letter and the first sum to music, feelings and a balloon ride over Canada. In English, Dutch and Spanish.",
      heroCta: "Coming soon to the App Store",
      heroCtaNote: "Free · no account · no ads · no tracking",
      statJourneys: "journeys", statLevels: "levels", statLanguages: "languages", statTracking: "tracking",
      writeChip: "journey 1", writeTitle: "Writing",
      writeSub: "From a wobbly line to a whole word",
      writeText: "A cheerful crayon draws every line first, then it's your child's turn. A line becomes a letter, and a few letters become the first word. And when the word is finished? It comes to life.",
      writeP1: "300 levels, from the first line to <b>rocket</b>",
      writeP2: "For children who are ready: whole sentences",
      writeP3: "Mistakes are fine, you just try again",
      mathChip: "journey 2", mathTitle: "Math",
      mathSub: "Counting with apples and stars",
      mathText: "Your child first counts things they can pick up and move: apples, chicks, stars. Halfway through, the real numbers join in, and by the end they're doing sums up to twenty.",
      mathP1: "Counting, comparing, adding, taking away",
      mathP2: "First with things, then with numbers",
      mathP3: "Help appears when needed, and fades once they manage",
      wordsChip: "journey 3", wordsTitle: "Words",
      wordsSub: "From a sound to a story",
      wordsText: "Every letter gets a picture you remember, like the <b>o</b> of <b>otter</b>. Then your child builds and reads words like <b>chick</b> and <b>witch</b>. And at the end, they read a first little story by themselves.",
      wordsP1: "All 26 letters, with their sounds",
      wordsP2: "Build words letter by letter",
      wordsP3: "Then short sentences and a little story",
      wkChip: "journey 4", wkTitle: "Discover",
      wkSub: "From your own front door to the stars",
      wkText: "Take off in a balloon over Canada. Visit the Netherlands, the USA and Australia, or fly past the planets. And try out experiments with magnets, shadows and echoes.",
      wkP1: "Seven discovery trips to choose from",
      wkP2: "Touch it, try it, see what happens",
      wkP3: "With short films: did you know?",
      trioTitle: "Thinking, sleuthing and making music",
      trioSub: "For children who love to puzzle, search and make some noise.",
      pzChip: "journey 5", pzCardTitle: "Brain Teasers",
      pzCardText: "Who drives what? Which piece is missing? From finding two the same to patterns, mirrors, memory and clever thinking.",
      speurChip: "journey 6", speurCardTitle: "Detectives",
      speurCardText: "A detective film in black and white, where only the clues have color. Case solved? Then all the color comes back.",
      musicChip: "journey 7", musicCardTitle: "Music",
      musicCardText: "Getting to know instruments, drumming rhythms and playing a real piano. By the end your child knows a whole song by heart.",
      schoolTitle: "Growing up a little",
      schoolSub: "Understanding feelings, taking care of yourself, making things work and your first words in another language.",
      socialChip: "journey 8", socialCardTitle: "Together",
      socialCardText: "One friend is scared, another is cheering. How does that feel, and what helps? In a house full of friends, your child learns to comfort, help and join in.",
      bodyChip: "journey 9", bodyCardTitle: "My Body",
      bodyCardText: "In a big dollhouse, your child brushes teeth, washes hands and takes care of a sore knee. Short films show what happens inside your tummy.",
      videoTitle: "Come take a look",
      videoSub: "Real footage from the app.",
      galleryTitle: "From the picture book",
      gallerySub: "Every world looks like cut and glued paper. Have a browse.",
      extrasTitle: "And there is more",
      extraColorTitle: "Coloring",
      extraColorText: "More than fifty coloring pages, stickers, glitter paint and magic filters. Every drawing gets a spot on the fridge.",
      extraAbcTitle: "Real school letters",
      extraAbcText: "Just like children learn to write them at school, with a round <b>a</b> and no curls.",
      extraLangTitle: "Three languages",
      extraLangText: "English, Dutch or Spanish: choose it in the parents' panel and the game follows, voice and all.",
      extraStarTitle: "The Star Tree",
      extraStarText: "Every level earns stars. Now and then there's a present in the mailbox, for your child to unwrap.",
      friendsTitle: "The friends play along",
      friendsSub: "Charlie, Dilbi, Kaazie and Summi play along. Three stars? Applause!",
      oceanTitle: "Safe as the deep sea",
      oceanSub: "Summi School collects nothing. Everything your child does stays on your own device.",
      promiseAds: "No ads", promiseTracking: "No tracking",
      promiseAccount: "No account",
      oceanCta: "Read the full privacy policy",
      growTitle: "Made for preschoolers",
      growSub: "Your child starts where they are, and moves on at their own pace.",
      teachTitle: "Made together with real teachers",
      teachSub: "We didn't dream up the lessons on our own. People who work with young children every day looked them over and told us honestly what to fix. That's in the game now.",
      teachCard1Title: "Teachers",
      teachCard1Text: "Primary school teachers went through the lessons: is the material right, is the order right, does this fit a preschooler?",
      teachCard2Title: "Daycare professionals",
      teachCard2Text: "Childcare workers watched through the eyes of the very youngest: is it calm enough, and can a three-year-old hand manage this?",
      teachCard3Title: "Tested at home",
      teachCard3Text: "The four friends in the game are real children from one family. They play everything first.",
      offTitle: "No wifi needed",
      offSub: "Download it once and everything is on your own device. The app never goes online by itself, so it works anywhere.",
      offPlane: "On the plane",
      offCar: "In the back seat",
      offCamp: "At the campsite",
      offGrandma: "At grandma's without wifi",
      offNote: "Airplane mode on? Fine. The game won't even notice.",
      faqTitle: "Questions from parents",
      faqAgeQ: "What age is Summi School for?",
      faqAgeA: "For children from 3 to 6. A three-year-old starts with lines, counting to three, the puzzles and the coloring. A six-year-old writes words, does sums up to twenty and reads a first little story. A voice explains everything, so your child doesn't need to read yet.",
      faqLearnQ: "What does my child learn?",
      faqLearnA: "Every journey practices something real from the preschool years: writing letters with the proper stroke, counting and sums up to twenty, and reading first words, sound by sound. Also logical thinking, rhythm and music, recognizing feelings, caring for your body, engineering and the world around you. The lessons were checked by people who teach for a living.",
      faqTimeQ: "Can I limit play time?",
      faqTimeA: "Yes. In the parents' panel you set the play timer to 15, 30 or 45 minutes. Two minutes before the end the voice gives a soft heads-up, and the timer never interrupts a lesson: your child simply finishes the level. Mom or dad can always add fifteen minutes.",
      faqNetQ: "Does it work without internet?",
      faqNetA: "Yes. After the download everything is on the device itself, the short films too. Plane, campsite, back seat: it works anywhere.",
      faqPriceQ: "What does it cost?",
      faqPriceA: "Nothing. We want every child to be able to learn with it, so Summi School is free: all eleven journeys and all levels. There are no ads, nothing to buy and no subscription.",
      codeChip: "journey 10",
      codeCardTitle: "Engineering and Coding",
      codeCardText: "Connect the wire, and the lamp lights up. Show a robot the way and set gears turning. From age 5.",
      langChip: "journey 11",
      langCardTitle: "Languages",
      langCardText: "A first step into Spanish, by listening, looking and pointing. No reading needed. From age 4.",
      extraPlayTitle: "Free play",
      extraPlayText: "Bake a cake, help the vet or make lemonade in the little café. No clock and no points.",
      extraCalmTitle: "Calm Mode",
      extraCalmText: "Do things quickly get too much for your child? One switch makes everything quieter and calmer. The lessons stay the same.",
      promisePurchases: "No purchases",
      growAge1Title: "Age 3",
      growAge1Text: "First lines, counting to three, puzzles, coloring and a picture book full of animals.",
      growAge2Title: "Age 4",
      growAge2Text: "Writing letters, adding and taking away, recognizing feelings and a few first words of Spanish.",
      growAge3Title: "Ages 5 and 6",
      growAge3Text: "Writing whole words, sums up to twenty, reading by themselves and showing a robot the way.",
      footerLine: "Made with love and a whole lot of colored paper.",
      footerPrivacy: "Privacy policy", footerContact: "Contact"
    },
    es: {
      docTitle: "Summi School · aprendemos y jugamos juntos",
      heroTitle: "Summi School",
      heroTagline: "aprendemos y jugamos juntos",
      heroSub: "Once alegres viajes de aprendizaje para niños de 3 a 6 años. De la primera letra y la primera suma a la música, las emociones y un vuelo en globo sobre Canadá. En español, inglés y neerlandés.",
      heroCta: "Muy pronto en el App Store",
      heroCtaNote: "Gratis · sin cuenta · sin anuncios · sin rastreo",
      statJourneys: "viajes", statLevels: "niveles", statLanguages: "idiomas", statTracking: "rastreo",
      writeChip: "viaje 1", writeTitle: "Escribir",
      writeSub: "De una línea temblorosa a una palabra entera",
      writeText: "Una cera alegre dibuja cada línea primero, y luego le toca a tu peque. Una línea se convierte en una letra, y unas cuantas letras forman la primera palabra. ¿Y cuando la palabra está terminada? Cobra vida.",
      writeP1: "300 niveles, de la primera línea a <b>cohete</b>",
      writeP2: "Letra como la del cole",
      writeP3: "Equivocarse no importa: se vuelve a intentar",
      mathChip: "viaje 2", mathTitle: "Contar",
      mathSub: "Contamos con manzanas y estrellas",
      mathText: "Tu peque cuenta primero cosas que puede coger y mover: manzanas, pollitos, estrellas. A mitad de camino llegan los números de verdad, y al final hace sumas y restas hasta veinte.",
      mathP1: "Contar, comparar, sumar y restar",
      mathP2: "Primero con cosas, luego con números",
      mathP3: "La ayuda aparece sola y se va cuando ya sale",
      wordsChip: "viaje 3", wordsTitle: "Palabritas",
      wordsSub: "Del sonido al cuento",
      wordsText: "Cada letra tiene un dibujo que se queda en la memoria. Después tu peque construye y lee palabras como <b>pirata</b> y <b>medusa</b>. Y al final lee solito un primer cuento.",
      wordsP1: "Todas las letras, con su sonido",
      wordsP2: "Construye palabras letra a letra",
      wordsP3: "Luego frases cortas y un cuentecito",
      wkChip: "viaje 4", wkTitle: "Descubrir",
      wkSub: "De la puerta de casa a las estrellas",
      wkText: "Sube en globo sobre Canadá. Visita los Países Bajos y Australia, o vuela entre los planetas. Y haz experimentos con imanes, sombras y ecos.",
      wkP1: "Varios viajes para elegir",
      wkP2: "Tocar, probar y ver qué pasa",
      wkP3: "Con pequeñas películas: ¿sabías que…?",
      trioTitle: "Pensar, investigar y hacer música",
      trioSub: "Para peques que disfrutan pensando, buscando y haciendo ruido.",
      pzChip: "viaje 5", pzCardTitle: "Rompecocos",
      pzCardText: "¿Quién sube a cada coche? ¿Qué pieza falta? De encontrar dos iguales a los patrones, los espejos, la memoria y las ideas ingeniosas.",
      speurChip: "viaje 6", speurCardTitle: "Detectives",
      speurCardText: "Una película de detectives en blanco y negro, donde solo las pistas tienen color. ¿Caso resuelto? Entonces vuelve todo el color.",
      musicChip: "viaje 7", musicCardTitle: "Música",
      musicCardText: "Conocer instrumentos, tocar ritmos en el tambor y un piano de verdad. Al final tu peque se sabe una canción entera de memoria.",
      schoolTitle: "Hacerse un poco mayor",
      schoolSub: "Entender las emociones, cuidarse, hacer que algo funcione y las primeras palabras en otro idioma.",
      socialChip: "viaje 8", socialCardTitle: "Juntos",
      socialCardText: "Un amiguito tiene miedo, otra salta de alegría. ¿Cómo se sienten y qué ayuda? En una casa llena de amigos, tu peque aprende a consolar, ayudar y participar.",
      bodyChip: "viaje 9", bodyCardTitle: "Mi cuerpo",
      bodyCardText: "En una gran casa de muñecas, tu peque cepilla los dientes, lava las manos y cuida una rodilla con pupa. Unas películas cortas enseñan lo que pasa dentro de la barriga.",
      videoTitle: "Ven a mirar",
      videoSub: "Imágenes reales de la app.",
      galleryTitle: "Del libro de dibujos",
      gallerySub: "Cada mundo parece hecho de papel recortado y pegado. Echa un vistazo.",
      extrasTitle: "Y hay más",
      extraColorTitle: "Colorear",
      extraColorText: "Más de cincuenta dibujos, pegatinas, pintura de purpurina y filtros mágicos. Cada dibujo tiene su sitio en la nevera.",
      extraAbcTitle: "Letras como en el cole",
      extraAbcText: "Se escriben de forma sencilla, con la <b>a</b> redonda y sin adornos.",
      extraLangTitle: "Tres idiomas",
      extraLangText: "Español, inglés o neerlandés: se elige en el panel de padres y el juego cambia, voz incluida.",
      extraStarTitle: "El Árbol de Estrellas",
      extraStarText: "Con cada nivel se ganan estrellas. De vez en cuando hay un regalito en el buzón para que tu peque lo abra.",
      friendsTitle: "Los amiguitos te acompañan",
      friendsSub: "Charlie, Dilbi, Kaazie y Summi te acompañan. ¿Tres estrellas? ¡Aplausos!",
      oceanTitle: "Seguro como el fondo del mar",
      oceanSub: "Summi School no recopila nada. Todo lo que hace tu peque se queda en vuestro dispositivo.",
      promiseAds: "Sin anuncios", promiseTracking: "Sin rastreo",
      promiseAccount: "Sin cuenta",
      oceanCta: "Lee la política de privacidad completa",
      growTitle: "Hecho para los más pequeños",
      growSub: "Tu peque empieza donde está y avanza a su propio ritmo.",
      teachTitle: "Hecho junto a maestras y maestros",
      teachSub: "Las lecciones no las inventamos solos. Personas que trabajan cada día con niños pequeños las revisaron y nos dijeron con franqueza qué mejorar. Eso ya está dentro del juego.",
      teachCard1Title: "Maestras y maestros",
      teachCard1Text: "Docentes de primaria repasaron las lecciones: ¿es correcto el contenido, es correcto el orden, encaja con un niño de infantil?",
      teachCard2Title: "La guardería",
      teachCard2Text: "Educadoras de la guardería miraron con los ojos de los más pequeños: ¿es bastante tranquilo, y puede con esto una mano de tres años?",
      teachCard3Title: "Probado en casa",
      teachCard3Text: "Los cuatro amiguitos del juego son niños de verdad, de una misma familia. Ellos lo juegan todo primero.",
      offTitle: "También sin wifi",
      offSub: "Se descarga una vez y todo queda en vuestro propio dispositivo. La app nunca se conecta por sí sola, así que funciona en cualquier sitio.",
      offPlane: "En el avión",
      offCar: "En el asiento de atrás",
      offCamp: "De camping",
      offGrandma: "En casa de la abuela sin wifi",
      offNote: "¿Modo avión? Perfecto. El juego ni se entera.",
      faqTitle: "Preguntas de padres",
      faqAgeQ: "¿Para qué edad es Summi School?",
      faqAgeA: "Para niños de 3 a 6 años. A los tres se empieza con líneas, contar hasta tres, los puzles y los dibujos. A los seis se escriben palabras, se hacen sumas hasta veinte y se lee un primer cuento. Una voz lo explica todo, así que no hace falta saber leer.",
      faqLearnQ: "¿Qué aprende mi hijo?",
      faqLearnA: "Cada viaje practica algo real de la etapa infantil: escribir letras con el trazo correcto, contar y sumar hasta veinte, y leer las primeras palabras, sonido a sonido. También pensar con lógica, ritmo y música, reconocer emociones, cuidar el cuerpo, la ingeniería y el mundo que nos rodea. Las lecciones las revisaron personas que enseñan cada día.",
      faqTimeQ: "¿Puedo limitar el tiempo de juego?",
      faqTimeA: "Sí. En el panel de padres pones el reloj de juego en 15, 30 o 45 minutos. Dos minutos antes del final la voz lo avisa bajito, y el reloj nunca corta una lección: tu hijo termina su nivel tranquilamente. Papá o mamá siempre pueden añadir un cuarto de hora.",
      faqNetQ: "¿Funciona sin internet?",
      faqNetA: "Sí. Tras la descarga, todo queda en el propio dispositivo, también las películas cortas. Avión, camping, asiento de atrás: funciona en cualquier sitio.",
      faqPriceQ: "¿Cuánto cuesta?",
      faqPriceA: "Nada. Queremos que todos los niños puedan aprender con ella, así que Summi School es gratis: los once viajes y todos los niveles. No hay anuncios, no hay nada que comprar ni ninguna suscripción.",
      codeChip: "viaje 10",
      codeCardTitle: "Ingeniería y programación",
      codeCardText: "Conecta el cable y se enciende la bombilla. Enséñale el camino a un robot y haz girar engranajes. A partir de 5 años.",
      langChip: "viaje 11",
      langCardTitle: "Idiomas",
      langCardText: "Un primer paso en inglés: escuchar, mirar y señalar. No hace falta leer. A partir de 4 años.",
      extraPlayTitle: "Juego libre",
      extraPlayText: "Hacer una tarta, ayudar al veterinario o preparar limonada en la cafetería. Sin reloj y sin puntos.",
      extraCalmTitle: "Modo tranquilo",
      extraCalmText: "¿Tu peque se agobia con facilidad? Con un solo botón todo es más silencioso y tranquilo. Las lecciones siguen igual.",
      promisePurchases: "Sin compras",
      growAge1Title: "3 años",
      growAge1Text: "Las primeras líneas, contar hasta tres, puzles, colorear y un libro lleno de animales.",
      growAge2Title: "4 años",
      growAge2Text: "Escribir letras, sumar y quitar, reconocer emociones y las primeras palabras en inglés.",
      growAge3Title: "5 y 6 años",
      growAge3Text: "Escribir palabras enteras, contar hasta veinte, leer por sí mismo y enseñarle el camino a un robot.",
      footerLine: "Hecho con amor y muchísimo papel de colores.",
      footerPrivacy: "Política de privacidad", footerContact: "Contacto"
    }
  };

  /* playful titles: per-letter hand-placed tilt, like PlayfulTitle */
  function playfulize(el) {
    var text = el.textContent;
    el.textContent = "";
    var words = text.split(" ");
    words.forEach(function (word, w) {
      var wordSpan = document.createElement("span");
      wordSpan.style.display = "inline-block";
      wordSpan.style.whiteSpace = "nowrap";
      for (var i = 0; i < word.length; i++) {
        var s = document.createElement("span");
        s.className = "pl";
        s.textContent = word[i];
        var idx = w * 7 + i;
        s.style.setProperty("--pl-tilt", (idx % 2 === 0 ? 2.4 : -2.4) + "deg");
        s.style.setProperty("--pl-y", (idx % 2 === 0 ? -2 : 2) + "px");
        wordSpan.appendChild(s);
      }
      el.appendChild(wordSpan);
      if (w < words.length - 1) el.appendChild(document.createTextNode(" "));
    });
  }

  function applyLanguage(lang) {
    var dict = I18N[lang] || I18N.nl;
    document.documentElement.lang = lang;
    document.title = dict.docTitle;
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      if (dict[key] !== undefined) el.innerHTML = dict[key];
    });
    document.querySelectorAll(".playful").forEach(playfulize);
    /* screens with words on them exist once per language */
    document.querySelectorAll("img[data-shot]").forEach(function (img) {
      var src = "assets/shots/" + img.getAttribute("data-shot") + "_" + lang + ".jpg";
      if (img.getAttribute("src") !== src) img.src = src;
    });
    document.querySelectorAll("[data-alt]").forEach(function (img) {
      img.alt = "Summi School: " + dict[img.getAttribute("data-alt")];
    });
    /* and so does the film; swap only when it is a different one */
    var film = document.getElementById("gameplay");
    if (film) {
      var file = "assets/video/gameplay_" + lang + ".mp4";
      if (film.getAttribute("src") !== file) {
        film.poster = "assets/shots/film_" + lang + ".jpg";
        film.src = file;
      }
    }
    document.querySelectorAll(".lang-pill").forEach(function (pill) {
      pill.classList.toggle("active", pill.getAttribute("data-lang") === lang);
    });
    try { localStorage.setItem("summi_lang", lang); } catch (e) {}
  }

  function initialLanguage() {
    /* A shareable deep link wins over everything: ?lang=en / ?lang=es
       (or ?lang=nl) opens the site in that language, so the owner can
       hand out an English or Spanish link. Without the parameter the
       usual order holds: the visitor's own last choice, then their
       browser language. */
    try {
      var asked = new URLSearchParams(window.location.search).get("lang");
      if (asked && I18N[asked]) return asked;
    } catch (e) {}
    try {
      var saved = localStorage.getItem("summi_lang");
      if (saved && I18N[saved]) return saved;
    } catch (e) {}
    var langs = navigator.languages || [navigator.language || "en"];
    for (var i = 0; i < langs.length; i++) {
      var code = String(langs[i]).toLowerCase();
      if (code.indexOf("nl") === 0) return "nl";
      if (code.indexOf("es") === 0) return "es";
    }
    return "en";
  }

  document.querySelectorAll(".lang-pill").forEach(function (pill) {
    pill.addEventListener("click", function () {
      applyLanguage(pill.getAttribute("data-lang"));
    });
  });

  /* ================= the parade — same cast as in the game ================= */
  /* kat, not poes: the white kitten's die-cut rim vanishes into a ghost
     on the parade's green band — the orange tabby actually reads there. */
  var CAST = ["vos", "konijn", "schaap", "eend", "uil", "kat", "hond", "egel",
              "pinguin", "leeuw", "aap", "schildpad", "flamingo", "eekhoorn",
              "kikker", "toekan", "papegaai", "draak", "zwaan", "dolfijn"];
  var paradeTrack = document.getElementById("parade");
  if (paradeTrack) {
    var makeRow = function () {
      CAST.forEach(function (key) {
        var img = document.createElement("img");
        img.src = "assets/art/cut_" + key + ".png";
        img.alt = "";
        img.loading = "lazy";
        paradeTrack.appendChild(img);
      });
    };
    makeRow();
    makeRow(); /* duplicated for the seamless -50% loop */
  }

  /* ================= stat count-up (paper odometer) ================= */
  function countUp(el) {
    var target = parseInt(el.getAttribute("data-count"), 10) || 0;
    var duration = 1400;
    var start = null;
    function tick(ts) {
      if (start === null) start = ts;
      var t = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(target * eased) + (el.getAttribute("data-suffix") || "");
      if (t < 1) window.requestAnimationFrame(tick);
    }
    window.requestAnimationFrame(tick);
  }
  var counters = document.querySelectorAll("[data-count]");
  if (captureMode) {
    counters.forEach(function (el) { el.textContent = el.getAttribute("data-count") + (el.getAttribute("data-suffix") || ""); });
  } else if (counters.length) {
    var countIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          countUp(entry.target);
          countIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { countIO.observe(el); });
  }

  /* ================= gallery shelves ================= */
  /* a name ending in * exists once per language (menu* = menu_nl/_en/_es) */
  var SHELF1 = ["menu*", "write_map*", "play_bakery", "math_house*", "discover_canada*",
                "read_letter*", "puzzle_whole*", "together_house*", "write_rocket*",
                "music_band*", "discover_physics*", "coding_town*", "coloring_fridge*",
                "math_rainbow*", "body_teeth*", "wonder_map", "write_party*"];
  var SHELF2 = ["read_story*", "math_map*", "detective_office", "write_letter*",
                "discover_climb*", "languages_path*", "puzzle_mirror*", "book_animals*",
                "math_compare*", "body_house*", "read_build*",
                "together_help", "puzzle_map*", "music_piano*", "star_tree*"];
  var SHELF3 = ["ph_menu*", "ph_write*", "ph_math*", "ph_words*", "ph_discover*",
                "ph_together*", "ph_music*"];

  function fillShelf(id, names) {
    var track = document.getElementById(id);
    if (!track) return;
    var addAll = function () {
      names.forEach(function (name, i) {
        var img = document.createElement("img");
        var base = name.replace("*", "");
        if (base !== name) img.setAttribute("data-shot", base);
        else img.src = "assets/shots/" + base + ".jpg";
        img.alt = "Summi School";
        img.className = "shot";
        img.loading = "lazy";
        img.decoding = "async";
        img.style.setProperty("--tilt", ((i % 2 === 0 ? 1 : -1) * (0.8 + (i % 3) * 0.5)) + "deg");
        img.addEventListener("click", function () { openLightbox(img.src, img.alt); });
        track.appendChild(img);
      });
    };
    addAll();
    addAll(); /* duplicated for the seamless loop */
  }
  fillShelf("shelf1", SHELF1);
  fillShelf("shelf2", SHELF2);
  fillShelf("shelf3", SHELF3);

  /* ================= lightbox ================= */
  var lightbox = document.getElementById("lightbox");
  var lightboxImg = document.getElementById("lightboxImg");
  function openLightbox(src, alt) {
    lightboxImg.src = src;
    lightboxImg.alt = alt || "";
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
  }
  function closeLightbox() {
    lightbox.hidden = true;
    lightboxImg.src = "";
    document.body.style.overflow = "";
  }
  document.getElementById("lightboxClose").addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", function (e) {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !lightbox.hidden) closeLightbox();
  });

  /* ================= stars in the footer (index-hashed, deterministic) ================= */
  var starField = document.querySelector(".stars");
  if (starField) {
    var PHI = 0.6180339887;
    for (var s = 0; s < 64; s++) {
      var star = document.createElement("i");
      var fx = (s * PHI) % 1;
      var fy = (s * PHI * PHI + 0.17) % 1;
      star.style.left = (fx * 100).toFixed(2) + "%";
      star.style.top = (fy * 100).toFixed(2) + "%";
      var size = 2 + ((s * 7) % 4);
      star.style.width = size + "px";
      star.style.height = size + "px";
      star.style.animationDelay = ((s % 9) * 0.45).toFixed(2) + "s";
      starField.appendChild(star);
    }
  }

  /* ================= confetti dots (deterministic paper snippets) ================= */
  document.querySelectorAll("[data-confetti]").forEach(function (host) {
    var COLORS = ["#F2669C", "#63C4EB", "#7ACA4F", "#FFC93D", "#8B6ED0", "#3BB89F"];
    var PHI2 = 0.6180339887;
    for (var c = 0; c < 26; c++) {
      var dot = document.createElement("i");
      dot.className = "confetti-dot";
      dot.style.left = ((c * PHI2) % 1 * 100).toFixed(2) + "%";
      dot.style.top = ((c * PHI2 * PHI2 + 0.31) % 1 * 100).toFixed(2) + "%";
      dot.style.background = COLORS[c % COLORS.length];
      dot.style.setProperty("--tilt", (((c * 37) % 44) - 22) + "deg");
      dot.style.animationDelay = ((c % 7) * 0.8).toFixed(2) + "s";
      host.appendChild(dot);
    }
  });

  /* ================= reveal on scroll ================= */
  var revealIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("in");
        revealIO.unobserve(entry.target);
      }
    });
  }, { threshold: 0.18 });
  document.querySelectorAll(".reveal").forEach(function (el) { revealIO.observe(el); });

  /* ================= top bar ================= */
  var topbar = document.getElementById("topbar");
  function onScrollTopbar() {
    topbar.classList.toggle("scrolled", window.scrollY > 40);
  }
  onScrollTopbar();

  /* ================= parallax (soft, layered-paper drift) ================= */
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var parallaxEls = reduceMotion ? [] :
    Array.prototype.slice.call(document.querySelectorAll("[data-parallax]"));
  var ticking = false;
  function applyParallax() {
    ticking = false;
    var vh = window.innerHeight;
    parallaxEls.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.bottom < -200 || rect.top > vh + 200) return;
      var f = parseFloat(el.getAttribute("data-parallax")) || 0;
      var delta = (rect.top + rect.height / 2 - vh / 2) * -f;
      el.style.setProperty("--par", delta.toFixed(1) + "px");
    });
  }
  window.addEventListener("scroll", function () {
    onScrollTopbar();
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(applyParallax);
    }
  }, { passive: true });
  applyParallax();

  /* ================= the seven heroes — van wei tot diepzee =================
     The opening scene was chosen by the inline <head> snippet before first
     paint (random, or pinned via ?hero=wei|berg|strand|faroe|pool|jungle|zee
     / ?capture). Here we only arm the transitions after that first paint
     and walk the stage through its cycle every 20 seconds — a full tour
     takes 140. Calm mode and capture mode hold the opening scene. */
  window.requestAnimationFrame(function () {
    window.requestAnimationFrame(function () {
      document.documentElement.classList.add("hero-anim");
    });
  });
  if (!captureMode && !reduceMotion) {
    var heroOrder = ["wei", "berg", "strand", "faroe", "pool", "jungle", "zee"];
    window.setInterval(function () {
      var html = document.documentElement;
      var cur = heroOrder.indexOf(html.getAttribute("data-hero"));
      html.setAttribute("data-hero", heroOrder[(cur + 1) % heroOrder.length]);
    }, 20000);
  }

  /* ================= gameplay video: play only in view ================= */
  var video = document.getElementById("gameplay");
  if (video) {
    var videoIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          video.play().catch(function () {});
        } else {
          video.pause();
        }
      });
    }, { threshold: 0.3 });
    videoIO.observe(video);
  }

  /* ================= go ================= */
  applyLanguage(initialLanguage());
})();
