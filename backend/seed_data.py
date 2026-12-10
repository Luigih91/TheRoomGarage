EDITORIAL_BYLINE = "La Redazione"
EDITORIAL_ROLE = {"it": "The Room Garage", "en": "The Room Garage"}

CATEGORIES = [
    {"slug": "f1", "label": {"it": "Formula 1", "en": "Formula 1"}},
    {"slug": "wec", "label": {"it": "WEC / Endurance", "en": "WEC / Endurance"}},
    {"slug": "rally", "label": {"it": "Rally", "en": "Rally"}},
    {"slug": "formule-minori", "label": {"it": "Formule Minori", "en": "Junior Formulae"}},
    {"slug": "motogp", "label": {"it": "MotoGP", "en": "MotoGP"}},
    {"slug": "motobike", "label": {"it": "Motobike", "en": "Motobike"}},
    {"slug": "automotive", "label": {"it": "Automotive", "en": "Automotive"}},
    {"slug": "video", "label": {"it": "Garage Cinema", "en": "Garage Cinema"}},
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
        "author": EDITORIAL_BYLINE,
        "author_role": EDITORIAL_ROLE,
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
        "author": EDITORIAL_BYLINE,
        "author_role": EDITORIAL_ROLE,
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
        "author": EDITORIAL_BYLINE,
        "author_role": EDITORIAL_ROLE,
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
        "author": EDITORIAL_BYLINE,
        "author_role": EDITORIAL_ROLE,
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
        "author": EDITORIAL_BYLINE,
        "author_role": EDITORIAL_ROLE,
        "read_time": "5 min",
        "published_at": "2026-07-03T09:30:00+00:00",
        "tags": ["motogp", "aerodinamica"],
    },
    {
        "slug": "paddock-borgo-panigale",
        "category": "motogp",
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
        "author": EDITORIAL_BYLINE,
        "author_role": EDITORIAL_ROLE,
        "read_time": "10 min",
        "published_at": "2026-07-02T14:00:00+00:00",
        "tags": ["paddock", "motogp"],
    },
    {
        "slug": "le-mans-alba-tertre-rouge",
        "category": "wec",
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
        "author": EDITORIAL_BYLINE,
        "author_role": EDITORIAL_ROLE,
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
        "author": EDITORIAL_BYLINE,
        "author_role": EDITORIAL_ROLE,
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
        "author": EDITORIAL_BYLINE,
        "author_role": EDITORIAL_ROLE,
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
        "author": EDITORIAL_BYLINE,
        "author_role": EDITORIAL_ROLE,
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
        "author": EDITORIAL_BYLINE,
        "author_role": EDITORIAL_ROLE,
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
        "author": EDITORIAL_BYLINE,
        "author_role": EDITORIAL_ROLE,
        "read_time": "18 min",
        "duration": "18:05",
        "published_at": "2026-07-03T17:00:00+00:00",
        "tags": ["factory", "documentario"],
    },
    {
        "slug": "antonelli-mercedes-campioni-2026",
        "category": "f1",
        "kind": "article",
        "featured": True,
        "title": {
            "it": "Kimi Antonelli è campione del mondo: la stagione perfetta della Mercedes",
            "en": "Kimi Antonelli Is World Champion: Mercedes' Perfect Season",
        },
        "excerpt": {
            "it": "A 20 anni e 68 giorni è il più giovane iridato nella storia della Formula 1. Dieci vittorie, 442 punti e il titolo costruttori conquistato in Brasile: il racconto della doppietta Mercedes, dati e fonti.",
            "en": "At 20 years and 68 days he is the youngest champion in Formula 1 history. Ten wins, 442 points and a constructors' title clinched in Brazil: the story of the Mercedes double, with data and sources.",
        },
        "image_url": "https://images.unsplash.com/photo-1706193589333-da530df63ecf?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1ODh8MHwxfHNlYXJjaHwyfHxwb2RpdW0lMjB0cm9waHklMjBjZWxlYnJhdGlvbiUyMHJhY2luZ3xlbnwwfHx8fDE3OTY4OTUzNTl8MA&ixlib=rb-4.1.0&q=85&auto=format&fit=crop&w=1600&h=900",
        "author": EDITORIAL_BYLINE,
        "author_role": EDITORIAL_ROLE,
        "read_time": "6 min",
        "published_at": "2026-12-10T08:00:00+00:00",
        "tags": ["antonelli", "mercedes", "campione del mondo", "f1 2026"],
    },
    {
        "slug": "test-abu-dhabi-2026-hadjar",
        "category": "f1",
        "kind": "article",
        "featured": False,
        "title": {
            "it": "Test di Abu Dhabi: Hadjar chiude il 2026 davanti a tutti, guai per la Ferrari",
            "en": "Abu Dhabi Test: Hadjar Ends 2026 on Top, Trouble for Ferrari",
        },
        "excerpt": {
            "it": "Il test post-stagionale di Yas Marina apre l'era delle gomme 2027: Hadjar il più veloce in 1:24.870, problemi alla power unit Ferrari, 152 giri per Beganovic. Tutti i dati, con le fonti.",
            "en": "Yas Marina's post-season test opens the 2027 tyre era: Hadjar fastest in 1:24.870, Ferrari power unit problems, 152 laps for Beganovic. All the data, with sources.",
        },
        "image_url": "https://images.unsplash.com/photo-1700770956485-87150c75ad65?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1ODB8MHwxfHNlYXJjaHwyfHxyYWNlJTIwY2FyJTIwdHJhY2slMjBwaXQlMjBsYW5lfGVufDB8fHx8MTc5Njg5NTM1OXww&ixlib=rb-4.1.0&q=85&auto=format&fit=crop&w=1600&h=900",
        "author": EDITORIAL_BYLINE,
        "author_role": EDITORIAL_ROLE,
        "read_time": "5 min",
        "published_at": "2026-12-09T17:00:00+00:00",
        "tags": ["test", "abu dhabi", "pirelli", "f1 2027"],
    },
]

TICKER_ITEMS = [
    {"it": "F1 — Kimi Antonelli è campione del mondo 2026: doppietta iridata Mercedes", "en": "F1 — Kimi Antonelli is the 2026 World Champion: Mercedes championship double"},
    {"it": "F1 — Test di Abu Dhabi: Hadjar il più veloce, i dati del test gomme 2027", "en": "F1 — Abu Dhabi test: Hadjar fastest, 2027 tyre test data"},
    {"it": "SUZUKA — Il dossier sull'effetto suolo è online", "en": "SUZUKA — Our ground-effect dossier is live"},
    {"it": "F1 — Guerra di telemetrie: il dossier sui cordoli è online", "en": "F1 — Telemetry Wars: the kerb dossier is live"},
    {"it": "MOTOGP — 64 gradi di piega: la fisica dell'avantreno", "en": "MOTOGP — 64 degrees of lean: front-end physics"},
    {"it": "WEC — Le Mans: l'alba a Tertre Rouge, il nostro racconto", "en": "WEC — Le Mans: dawn at Tertre Rouge, our story"},
    {"it": "THE PADDOCK DISPATCH — Ogni giovedì sera, in anteprima", "en": "THE PADDOCK DISPATCH — Every Thursday evening, first"},
]

# Institutional profile only. Real individual authors are added here
# (name, photo, role, bio) as the project introduces them.
AUTHORS = [
    {
        "slug": "la-redazione",
        "name": "La Redazione",
        "institutional": True,
        "role": {"it": "Redazione di The Room Garage", "en": "The Room Garage Editorial Team"},
        "bio": {
            "it": "The Room Garage è un brand editoriale autonomo dedicato a Formula 1, motorsport e cultura automotive, parte dell'area SPORT dell'ecosistema CLDIVULGO. I contenuti di questa fase sono firmati collettivamente dalla redazione.",
            "en": "The Room Garage is an independent editorial brand covering Formula 1, motorsport and automotive culture, part of the SPORT area of the CLDIVULGO ecosystem. Content at this stage is collectively bylined by the editorial team.",
        },
    },
]

from article_bodies import BODIES

for _article in ARTICLES:
    if _article["slug"] in BODIES:
        _article["body"] = BODIES[_article["slug"]]
