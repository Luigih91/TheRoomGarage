CATEGORIES = [
    {"slug": "f1", "label": {"it": "Formula 1", "en": "Formula 1"}},
    {"slug": "motogp", "label": {"it": "MotoGP", "en": "MotoGP"}},
    {"slug": "motorsport", "label": {"it": "Motorsport", "en": "Motorsport"}},
    {"slug": "automotive", "label": {"it": "Automotive", "en": "Automotive"}},
    {"slug": "video", "label": {"it": "Video", "en": "Video"}},
]

ARTICLES = [
    {
        "slug": "dentro-la-notte-di-suzuka",
        "category": "f1",
        "kind": "article",
        "featured": True,
        "title": {
            "it": "Dentro la notte di Suzuka: il limite invisibile dell'aerodinamica a effetto suolo",
            "en": "Inside the Suzuka Night: The Invisible Edge of Ground-Effect Aero",
        },
        "excerpt": {
            "it": "Sotto i riflettori dello scenario più tecnico del calendario, l'effetto suolo torna a dettare legge. Un'analisi esclusiva tra flussi, porpoising e il coraggio di chi affronta la 130R in pieno.",
            "en": "Under the lights of the calendar's most technical stage, ground effect writes the rules again. An exclusive analysis of airflow, porpoising and the bravery it takes to stay flat through 130R.",
        },
        "image_url": "https://images.unsplash.com/photo-1642680096242-0f65edd6f11f?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NjZ8MHwxfHNlYXJjaHw0fHxmb3JtdWxhJTIwMSUyMHJhY2UlMjBjYXIlMjBuaWdodHxlbnwwfHx8fDE3OTE0NTA1MzJ8MA&ixlib=rb-4.1.0&q=85",
        "author": "Marco Riva",
        "author_role": {"it": "Capo Redattore Tecnico F1", "en": "Chief F1 Technical Editor"},
        "read_time": "8 min",
        "published_at": "2026-07-07T09:00:00+00:00",
        "tags": ["aerodinamica", "suzuka", "effetto suolo"],
    },
    {
        "slug": "guerra-di-telemetrie",
        "category": "f1",
        "kind": "article",
        "featured": False,
        "title": {
            "it": "Guerra di telemetrie: come i micro-dati dei cordoli decidono una qualifica",
            "en": "Telemetry Wars: How Kerb Micro-Data Decides a Qualifying Lap",
        },
        "excerpt": {
            "it": "Millesimi raccolti a 300 km/h. Dentro la battaglia invisibile dei sensori che trasforma un cordolo in un vantaggio da pole position.",
            "en": "Thousandths captured at 300 km/h. Inside the invisible sensor battle that turns a kerb into a pole-position advantage.",
        },
        "image_url": "https://images.unsplash.com/photo-1614949194403-9602bdc14a3a?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NjZ8MHwxfHNlYXJjaHwyfHxmb3JtdWxhJTIwMSUyMHJhY2UlMjBjYXIlMjBuaWdodHxlbnwwfHx8fDE3OTE0NTA1MzJ8MA&ixlib=rb-4.1.0&q=85",
        "author": "Elena Valli",
        "author_role": {"it": "Analista Dati di Gara", "en": "Race Data Analyst"},
        "read_time": "6 min",
        "published_at": "2026-07-06T15:30:00+00:00",
        "tags": ["telemetria", "qualifiche"],
    },
    {
        "slug": "monza-2026-power-unit",
        "category": "f1",
        "kind": "article",
        "featured": False,
        "title": {
            "it": "Monza 2026: il futuro delle Power Unit tra sostenibilità e decibel perduti",
            "en": "Monza 2026: The Power Unit Future Between Green Fuels and Lost Decibels",
        },
        "excerpt": {
            "it": "Il tempio della velocità si interroga sulla nuova era ibrida. Cosa guadagna lo spettacolo e cosa rischia di perdere per sempre.",
            "en": "The temple of speed questions the new hybrid era. What the show gains, and what it risks losing forever.",
        },
        "image_url": "https://images.unsplash.com/photo-1632726144626-6f6a8876e35d?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NjZ8MHwxfHNlYXJjaHwzfHxmb3JtdWxhJTIwMSUyMHJhY2UlMjBjYXIlMjBuaWdodHxlbnwwfHx8fDE3OTE0NTA1MzJ8MA&ixlib=rb-4.1.0&q=85",
        "author": "Luca Sartori",
        "author_role": {"it": "Inviato a Monza", "en": "Monza Correspondent"},
        "read_time": "7 min",
        "published_at": "2026-07-05T10:00:00+00:00",
        "tags": ["monza", "power unit"],
    },
    {
        "slug": "64-gradi-di-piega",
        "category": "motogp",
        "kind": "article",
        "featured": False,
        "title": {
            "it": "64 gradi di piega: la fisica dell'avantreno moderno in MotoGP",
            "en": "64 Degrees of Lean: Modern MotoGP Front-End Physics Decoded",
        },
        "excerpt": {
            "it": "Oltre il limite dell'aderenza: come gomme, elettronica e coraggio umano riscrivono ogni weekend le leggi della fisica.",
            "en": "Beyond the limit of grip: how tyres, electronics and human bravery rewrite the laws of physics every weekend.",
        },
        "image_url": "https://images.unsplash.com/photo-1775433379532-f5a103022889?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDJ8MHwxfHNlYXJjaHwxfHxtb3RvZ3AlMjBtb3RvcmN5Y2xlJTIwcmFjZSUyMHRyYWNrfGVufDB8fHx8MTc5MTQ1MDUzM3ww&ixlib=rb-4.1.0&q=85",
        "author": "Giulia Ferrero",
        "author_role": {"it": "Redattrice MotoGP", "en": "MotoGP Editor"},
        "read_time": "9 min",
        "published_at": "2026-07-04T12:00:00+00:00",
        "tags": ["motogp", "fisica"],
    },
    {
        "slug": "duelli-ultimo-centimetro",
        "category": "motogp",
        "kind": "article",
        "featured": False,
        "title": {
            "it": "Duelli all'ultimo centimetro: l'aerodinamica delle ali sulle due ruote",
            "en": "Wheel-to-Wheel Duels: Aerodynamic Wings on Two Wheels",
        },
        "excerpt": {
            "it": "Appendici sempre più estreme, carichi sempre più spinti. La MotoGP interroga i propri limiti tra spettacolo e sicurezza.",
            "en": "Ever more extreme winglets, ever higher loads. MotoGP questions its own limits between spectacle and safety.",
        },
        "image_url": "https://images.unsplash.com/photo-1775433415596-d2df33bd67b3?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDJ8MHwxfHNlYXJjaHw0fHxtb3RvZ3AlMjBtb3RvcmN5Y2xlJTIwcmFjZSUyMHRyYWNrfGVufDB8fHx8MTc5MTQ1MDUzM3ww&ixlib=rb-4.1.0&q=85",
        "author": "Giulia Ferrero",
        "author_role": {"it": "Redattrice MotoGP", "en": "MotoGP Editor"},
        "read_time": "5 min",
        "published_at": "2026-07-03T09:30:00+00:00",
        "tags": ["motogp", "aerodinamica"],
    },
    {
        "slug": "paddock-borgo-panigale",
        "category": "motorsport",
        "kind": "article",
        "featured": False,
        "title": {
            "it": "Nel paddock di Borgo Panigale: anatomia di un prototipo campione del mondo",
            "en": "Inside the Borgo Panigale Paddock: Anatomy of a Championship Prototype",
        },
        "excerpt": {
            "it": "Accesso esclusivo dove nasce la velocità italiana: carbonio, ossessione per il dettaglio e la cultura della corsa.",
            "en": "Exclusive access to where Italian speed is born: carbon fibre, obsession with detail and racing culture.",
        },
        "image_url": "https://images.unsplash.com/photo-1786712402005-759af56756d2?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDJ8MHwxfHNlYXJjaHwzfHxtb3RvZ3AlMjBtb3RvcmN5Y2xlJTIwcmFjZSUyMHRyYWNrfGVufDB8fHx8MTc5MTQ1MDUzM3ww&ixlib=rb-4.1.0&q=85",
        "author": "Andrea Gatti",
        "author_role": {"it": "Inviato nel Paddock", "en": "Paddock Correspondent"},
        "read_time": "10 min",
        "published_at": "2026-07-02T14:00:00+00:00",
        "tags": ["paddock", "ducati"],
    },
    {
        "slug": "le-mans-alba-tertre-rouge",
        "category": "motorsport",
        "kind": "article",
        "featured": False,
        "title": {
            "it": "24 Ore di Le Mans: l'alba a Tertre Rouge, quando la volontà vince la fatica",
            "en": "24 Hours of Le Mans: Dawn at Tertre Rouge, When Willpower Defeats Fatigue",
        },
        "excerpt": {
            "it": "Alle 5:47 del mattino la corsa cambia volto. Il racconto della notte più lunga del motorsport, tra fari, nebbia e resistenza umana.",
            "en": "At 5:47 in the morning the race changes face. The story of motorsport's longest night, through headlights, mist and human endurance.",
        },
        "image_url": "https://images.unsplash.com/photo-1766867517823-5771153d79c9?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDJ8MHwxfHNlYXJjaHwyfHxtb3RvZ3AlMjBtb3RvcmN5Y2xlJTIwcmFjZSUyMHRyYWNrfGVufDB8fHx8MTc5MTQ1MDUzM3ww&ixlib=rb-4.1.0&q=85",
        "author": "Sara Colombo",
        "author_role": {"it": "Cronista Endurance", "en": "Endurance Correspondent"},
        "read_time": "11 min",
        "published_at": "2026-07-01T08:00:00+00:00",
        "tags": ["le mans", "wec", "endurance"],
    },
    {
        "slug": "goodwood-rinascita-analogico",
        "category": "automotive",
        "kind": "article",
        "featured": False,
        "title": {
            "it": "Guida pura nella nebbia di Goodwood: la rinascita dell'analogico moderno",
            "en": "Pure Driving in the Goodwood Mist: The Modern Analogue Revival",
        },
        "excerpt": {
            "it": "Tre pedali, un volante sottile, nessun filtro. Il nostro dossier sul ritorno delle supercar che rimettono l'uomo al centro.",
            "en": "Three pedals, a thin steering wheel, no filters. Our dossier on the return of supercars that put the driver back at the centre.",
        },
        "image_url": "https://images.unsplash.com/photo-1617814076367-b759c7d7e738?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDJ8MHwxfHNlYXJjaHwzfHxzdXBlcmNhciUyMG5pZ2h0JTIwdHJhY2t8ZW58MHx8fHwxNzkxNDUwNTg2fDA&ixlib=rb-4.1.0&q=85",
        "author": "Marco Riva",
        "author_role": {"it": "Capo Redattore Tecnico F1", "en": "Chief F1 Technical Editor"},
        "read_time": "8 min",
        "published_at": "2026-06-30T11:00:00+00:00",
        "tags": ["supercar", "goodwood"],
        "stats": {"power": "640 CV", "weight": "1.295 kg", "accel": "3,1 s", "sound": "98 dB"},
    },
    {
        "slug": "freni-carboceramici-fibra-nuda",
        "category": "automotive",
        "kind": "article",
        "featured": False,
        "title": {
            "it": "Freni carboceramici e fibra nuda: l'ipertecnologia trasferita su strada",
            "en": "Carbon Ceramics and Raw Weave: Track Hyper-Tech Delivered to the Street",
        },
        "excerpt": {
            "it": "Dalla pista alla strada senza compromessi: il trasferimento tecnologico che porta la Formula 1 nel vostro garage.",
            "en": "From track to road without compromise: the technology transfer that brings Formula 1 into your garage.",
        },
        "image_url": "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDJ8MHwxfHNlYXJjaHwxfHxzdXBlcmNhciUyMG5pZ2h0JTIwdHJhY2t8ZW58MHx8fHwxNzkxNDUwNTg2fDA&ixlib=rb-4.1.0&q=85",
        "author": "Luca Sartori",
        "author_role": {"it": "Inviato a Monza", "en": "Monza Correspondent"},
        "read_time": "6 min",
        "published_at": "2026-06-29T09:00:00+00:00",
        "tags": ["tecnologia", "road cars"],
    },
    {
        "slug": "onboard-silverstone-telemetria",
        "category": "video",
        "kind": "video",
        "featured": False,
        "title": {
            "it": "Onboard Telemetry: giro di qualifica a Silverstone con analisi vettoriale",
            "en": "Onboard Telemetry: Silverstone Qualifying Lap with Vector Analysis",
        },
        "excerpt": {
            "it": "Ogni curva scomposta in dati: velocità, forze laterali e punti di staccata nel giro più veloce del weekend.",
            "en": "Every corner broken down into data: speed, lateral forces and braking points on the fastest lap of the weekend.",
        },
        "image_url": "https://images.unsplash.com/photo-1699138346782-8a8b211c3da2?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NjZ8MHwxfHNlYXJjaHwxfHxmb3JtdWxhJTIwMSUyMHJhY2UlMjBjYXIlMjBuaWdodHxlbnwwfHx8fDE3OTE0NTA1MzJ8MA&ixlib=rb-4.1.0&q=85",
        "author": "Elena Valli",
        "author_role": {"it": "Analista Dati di Gara", "en": "Race Data Analyst"},
        "read_time": "12 min",
        "duration": "12:40",
        "published_at": "2026-07-06T18:00:00+00:00",
        "tags": ["onboard", "silverstone"],
    },
    {
        "slug": "suzuka-night-il-film",
        "category": "video",
        "kind": "video",
        "featured": False,
        "title": {
            "it": "Suzuka Night: il film — dietro le quinte del weekend",
            "en": "Suzuka Night: The Film — Behind the Scenes of the Weekend",
        },
        "excerpt": {
            "it": "Un documentario originale The Room Garage: 24 minuti dentro il box, tra meccanici, ingegneri e la notte giapponese.",
            "en": "A The Room Garage original documentary: 24 minutes inside the garage, among mechanics, engineers and the Japanese night.",
        },
        "image_url": "https://images.unsplash.com/photo-1642680096242-0f65edd6f11f?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NjZ8MHwxfHNlYXJjaHw0fHxmb3JtdWxhJTIwMSUyMHJhY2UlMjBjYXIlMjBuaWdodHxlbnwwfHx8fDE3OTE0NTA1MzJ8MA&ixlib=rb-4.1.0&q=85",
        "author": "Andrea Gatti",
        "author_role": {"it": "Inviato nel Paddock", "en": "Paddock Correspondent"},
        "read_time": "24 min",
        "duration": "24:10",
        "published_at": "2026-07-05T20:00:00+00:00",
        "tags": ["documentario", "suzuka"],
    },
    {
        "slug": "inside-factory-borgo-panigale",
        "category": "video",
        "kind": "video",
        "featured": False,
        "title": {
            "it": "Inside the Factory: Borgo Panigale come non l'avete mai vista",
            "en": "Inside the Factory: Borgo Panigale Like You've Never Seen It",
        },
        "excerpt": {
            "it": "Dalle linee di assemblaggio al reparto corse: il viaggio visivo nel cuore produttivo della velocità italiana.",
            "en": "From the assembly lines to the racing department: a visual journey into the productive heart of Italian speed.",
        },
        "image_url": "https://images.unsplash.com/photo-1786712402005-759af56756d2?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDJ8MHwxfHNlYXJjaHwzfHxtb3RvZ3AlMjBtb3RvcmN5Y2xlJTIwcmFjZSUyMHRyYWNrfGVufDB8fHx8MTc5MTQ1MDUzM3ww&ixlib=rb-4.1.0&q=85",
        "author": "Andrea Gatti",
        "author_role": {"it": "Inviato nel Paddock", "en": "Paddock Correspondent"},
        "read_time": "18 min",
        "duration": "18:05",
        "published_at": "2026-07-03T17:00:00+00:00",
        "tags": ["factory", "documentario"],
    },
]

F1_STANDINGS = [
    {"pos": 1, "driver": "Max Verstappen", "team": "Red Bull Racing", "points": 284},
    {"pos": 2, "driver": "Lando Norris", "team": "McLaren", "points": 271},
    {"pos": 3, "driver": "Charles Leclerc", "team": "Ferrari", "points": 246},
    {"pos": 4, "driver": "Oscar Piastri", "team": "McLaren", "points": 238},
    {"pos": 5, "driver": "Andrea Kimi Antonelli", "team": "Mercedes", "points": 192},
]

TICKER_ITEMS = [
    {"it": "FP2 · SUZUKA — Verstappen firma il miglior tempo: 1:28.442", "en": "FP2 · SUZUKA — Verstappen sets the fastest lap: 1:28.442"},
    {"it": "PISTA — Asfalto 41°C · Umidità 38% · Vento 12 km/h", "en": "TRACK — Asphalt 41°C · Humidity 38% · Wind 12 km/h"},
    {"it": "MOTOGP — Bagnaia: «L'avantreno ora è finalmente mio»", "en": "MOTOGP — Bagnaia: 'The front end is finally mine now'"},
    {"it": "F1 — Monza confermata in calendario fino al 2031", "en": "F1 — Monza confirmed on the calendar until 2031"},
    {"it": "WEC — Le Mans: il countdown della grande maratona è iniziato", "en": "WEC — Le Mans: the countdown to the great marathon has begun"},
    {"it": "GOMME — Pirelli porta le mescole C1-C2-C3 a Silverstone", "en": "TYRES — Pirelli brings C1-C2-C3 compounds to Silverstone"},
]

F1_CALENDAR = [
    {"round": 18, "name": {"it": "Gran Premio di Singapore", "en": "Singapore Grand Prix"}, "circuit": "Marina Bay", "date": "2026-10-04T14:00:00+02:00"},
    {"round": 19, "name": {"it": "Gran Premio degli Stati Uniti", "en": "United States Grand Prix"}, "circuit": "Circuit of the Americas, Austin", "date": "2026-10-18T21:00:00+02:00"},
    {"round": 20, "name": {"it": "Gran Premio di Città del Messico", "en": "Mexico City Grand Prix"}, "circuit": "Autódromo Hermanos Rodríguez", "date": "2026-10-25T21:00:00+01:00"},
    {"round": 21, "name": {"it": "Gran Premio di San Paolo", "en": "São Paulo Grand Prix"}, "circuit": "Interlagos", "date": "2026-11-08T18:00:00+01:00"},
    {"round": 22, "name": {"it": "Gran Premio di Las Vegas", "en": "Las Vegas Grand Prix"}, "circuit": "Las Vegas Strip Circuit", "date": "2026-11-21T07:00:00+01:00"},
    {"round": 23, "name": {"it": "Gran Premio del Qatar", "en": "Qatar Grand Prix"}, "circuit": "Lusail International Circuit", "date": "2026-11-29T19:00:00+01:00"},
    {"round": 24, "name": {"it": "Gran Premio di Abu Dhabi", "en": "Abu Dhabi Grand Prix"}, "circuit": "Yas Marina Circuit", "date": "2026-12-06T17:00:00+01:00"},
]

from article_bodies import BODIES

for _article in ARTICLES:
    if _article["slug"] in BODIES:
        _article["body"] = BODIES[_article["slug"]]

AUTHORS = [
    {
        "slug": "marco-riva",
        "name": "Marco Riva",
        "role": {"it": "Capo Redattore Tecnico F1", "en": "Chief F1 Technical Editor"},
        "bio": {
            "it": "Quindici anni tra muretti box e gallerie del vento. Scrive di aerodinamica come fosse letteratura e crede che ogni fondo piatto racconti una storia.",
            "en": "Fifteen years between pit walls and wind tunnels. He writes about aerodynamics as if it were literature and believes every flat floor tells a story.",
        },
    },
    {
        "slug": "elena-valli",
        "name": "Elena Valli",
        "role": {"it": "Analista Dati di Gara", "en": "Race Data Analyst"},
        "bio": {
            "it": "Trasforma milioni di punti telemetrici in storie leggibili. È convinta che ogni giro veloce nasconda una verità che i numeri sanno raccontare.",
            "en": "She turns millions of telemetry points into readable stories, convinced that every fast lap hides a truth the numbers can tell.",
        },
    },
    {
        "slug": "luca-sartori",
        "name": "Luca Sartori",
        "role": {"it": "Inviato a Monza", "en": "Monza Correspondent"},
        "bio": {
            "it": "Vive tra il paddock e la Sopraelevata. Racconta la Formula 1 dove respira di più: in Italia, davanti al pubblico più appassionato del mondo.",
            "en": "He lives between the paddock and the old banking. He covers Formula 1 where it breathes the most: in Italy, in front of the world's most passionate crowd.",
        },
    },
    {
        "slug": "giulia-ferrero",
        "name": "Giulia Ferrero",
        "role": {"it": "Redattrice MotoGP", "en": "MotoGP Editor"},
        "bio": {
            "it": "Ex ingegnera di pista, scrive di due ruote con la precisione di un tecnico e l'occhio di una narratrice. Il suo habitat: il muretto, al momento della bandiera a scacchi.",
            "en": "A former track engineer, she writes about two wheels with a technician's precision and a storyteller's eye. Her habitat: the pit wall at the chequered flag.",
        },
    },
    {
        "slug": "andrea-gatti",
        "name": "Andrea Gatti",
        "role": {"it": "Inviato nel Paddock", "en": "Paddock Correspondent"},
        "bio": {
            "it": "Documentarista e cronista. Cerca le storie dove le telecamere ufficiali non arrivano: box di notte, furgoni della logistica, mense dei meccanici.",
            "en": "Documentary maker and reporter. He looks for stories where the official cameras never go: garages at night, logistics trucks, mechanics' canteens.",
        },
    },
    {
        "slug": "sara-colombo",
        "name": "Sara Colombo",
        "role": {"it": "Cronista Endurance", "en": "Endurance Correspondent"},
        "bio": {
            "it": "Specialista delle grandi maratone: Le Mans, Daytona, Spa. La notte di gara, con i fari accesi e la nebbia bassa, è il suo ufficio.",
            "en": "A specialist of the great marathons: Le Mans, Daytona, Spa. The race night, with headlights on and low mist, is her office.",
        },
    },
]
