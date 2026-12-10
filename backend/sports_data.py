# Sports data layer — common, reusable championship model.
# Reference date for this revision: 2026-10-16.
# Calendars: cross-checked against official series announcements (FIA, formula1.com,
# motogp.com, fiawec.com, fia.com, worldsbk.com, fiaformula2.com, fiaformula3.com).
# Standings and race results are intentionally NOT published here: without a
# verifiable source per figure they are replaced by the "Dati in aggiornamento"
# state. F1 data is served live from the Jolpica-F1 cache (see f1_data.py);
# MotoGP/WEC/WRC will be served from the Blacktop Data cache (see ocb_data.py)
# once activated. Each championship carries links to the official calendar page
# and to the official standings page (URLs verified 2026-10-16).


def ev(name_it, name_en, circuit, country, start, end=None):
    return {
        "name": {"it": name_it, "en": name_en},
        "circuit": circuit,
        "country": country,
        "start": start,
        "end": end or start,
    }


def tbl(title_it, title_en, source, updated, rows):
    return {
        "title": {"it": title_it, "en": title_en},
        "source": source,
        "updated": updated,
        "rows": rows,
    }


def res(source, updated, podium, note=None):
    return {"source": source, "updated": updated, "podium": podium, "note": note}


def src(label, url):
    return {"label": label, "url": url}


F1_EVENTS = [
    ev("GP d'Australia", "Australian GP", "Albert Park, Melbourne", "Australia", "2026-03-06", "2026-03-08"),
    ev("GP di Cina", "Chinese GP", "Shanghai International Circuit", "Cina", "2026-03-13", "2026-03-15"),
    ev("GP del Giappone", "Japanese GP", "Suzuka", "Giappone", "2026-03-27", "2026-03-29"),
    ev("GP di Miami", "Miami GP", "Miami International Autodrome", "USA", "2026-05-01", "2026-05-03"),
    ev("GP del Canada", "Canadian GP", "Circuit Gilles Villeneuve, Montréal", "Canada", "2026-05-22", "2026-05-24"),
    ev("GP di Monaco", "Monaco GP", "Monte Carlo", "Monaco", "2026-06-05", "2026-06-07"),
    ev("GP di Spagna", "Spanish GP", "Circuit de Barcelona-Catalunya", "Spagna", "2026-06-12", "2026-06-14"),
    ev("GP d'Austria", "Austrian GP", "Red Bull Ring, Spielberg", "Austria", "2026-06-26", "2026-06-28"),
    ev("GP di Gran Bretagna", "British GP", "Silverstone", "Regno Unito", "2026-07-03", "2026-07-05"),
    ev("GP del Belgio", "Belgian GP", "Spa-Francorchamps", "Belgio", "2026-07-17", "2026-07-19"),
    ev("GP d'Ungheria", "Hungarian GP", "Hungaroring, Budapest", "Ungheria", "2026-07-24", "2026-07-26"),
    ev("GP d'Olanda", "Dutch GP", "Zandvoort", "Paesi Bassi", "2026-08-21", "2026-08-23"),
    ev("GP d'Italia", "Italian GP", "Autodromo Nazionale Monza", "Italia", "2026-09-04", "2026-09-06"),
    ev("GP di Madrid", "Madrid GP", "Madrid", "Spagna", "2026-09-11", "2026-09-13"),
    ev("GP d'Azerbaigian", "Azerbaijan GP", "Baku City Circuit", "Azerbaigian", "2026-09-24", "2026-09-26"),
    ev("GP del Bahrain", "Bahrain GP", "Sepang International Circuit", "Malesia", "2026-10-02", "2026-10-04"),
    ev("GP di Singapore", "Singapore GP", "Marina Bay", "Singapore", "2026-10-09", "2026-10-11"),
    ev("GP degli Stati Uniti", "United States GP", "Circuit of the Americas, Austin", "USA", "2026-10-23", "2026-10-25"),
    ev("GP di Città del Messico", "Mexico City GP", "Autódromo Hermanos Rodríguez", "Messico", "2026-10-30", "2026-11-01"),
    ev("GP di San Paolo", "São Paulo GP", "Interlagos", "Brasile", "2026-11-06", "2026-11-08"),
    ev("GP di Las Vegas", "Las Vegas GP", "Las Vegas Strip Circuit", "USA", "2026-11-19", "2026-11-21"),
    ev("GP del Qatar", "Qatar GP", "Lusail International Circuit", "Qatar", "2026-11-27", "2026-11-29"),
    ev("GP di Abu Dhabi", "Abu Dhabi GP", "Yas Marina Circuit", "Emirati Arabi Uniti", "2026-12-04", "2026-12-06"),
]

MOTOGP_EVENTS = [
    ev("GP di Thailandia", "Thailand GP", "Chang International Circuit, Buriram", "Thailandia", "2026-02-27", "2026-03-01"),
    ev("GP del Brasile", "Brazilian GP", "Autódromo Internacional Ayrton Senna, Goiânia", "Brasile", "2026-03-20", "2026-03-22"),
    ev("GP delle Americhe", "GP of the Americas", "Circuit of the Americas, Austin", "USA", "2026-03-27", "2026-03-29"),
    ev("GP di Spagna", "Spanish GP", "Circuito de Jerez – Ángel Nieto", "Spagna", "2026-04-24", "2026-04-26"),
    ev("GP di Francia", "French GP", "Le Mans, Bugatti Circuit", "Francia", "2026-05-08", "2026-05-10"),
    ev("GP di Catalogna", "Catalan GP", "Circuit de Barcelona-Catalunya", "Spagna", "2026-05-15", "2026-05-17"),
    ev("GP d'Italia", "Italian GP", "Autodromo Internazionale del Mugello", "Italia", "2026-05-29", "2026-05-31"),
    ev("GP d'Ungheria", "Hungarian GP", "Balaton Park Circuit", "Ungheria", "2026-06-05", "2026-06-07"),
    ev("GP di Repubblica Ceca", "Czech GP", "Brno Circuit", "Rep. Ceca", "2026-06-19", "2026-06-21"),
    ev("TT d'Olanda", "Dutch TT", "TT Circuit Assen", "Paesi Bassi", "2026-06-26", "2026-06-28"),
    ev("GP di Germania", "German GP", "Sachsenring", "Germania", "2026-07-10", "2026-07-12"),
    ev("GP di Gran Bretagna", "British GP", "Silverstone", "Regno Unito", "2026-08-07", "2026-08-09"),
    ev("GP d'Aragona", "Aragon GP", "MotorLand Aragón", "Spagna", "2026-08-28", "2026-08-30"),
    ev("GP di San Marino", "San Marino GP", "Misano World Circuit Marco Simoncelli", "San Marino", "2026-09-11", "2026-09-13"),
    ev("GP d'Austria", "Austrian GP", "Red Bull Ring, Spielberg", "Austria", "2026-09-18", "2026-09-20"),
    ev("GP del Giappone", "Japanese GP", "Mobility Resort Motegi", "Giappone", "2026-10-02", "2026-10-04"),
    ev("GP d'Indonesia", "Indonesian GP", "Pertamina Mandalika Circuit", "Indonesia", "2026-10-09", "2026-10-11"),
    ev("GP d'Australia", "Australian GP", "Phillip Island", "Australia", "2026-10-23", "2026-10-25"),
    ev("GP della Malesia", "Malaysian GP", "Petronas Sepang International Circuit", "Malesia", "2026-10-30", "2026-11-01"),
    ev("GP del Qatar", "Qatar GP", "Lusail International Circuit", "Qatar", "2026-11-06", "2026-11-08"),
    ev("GP del Portogallo", "Portuguese GP", "Algarve International Circuit, Portimão", "Portogallo", "2026-11-20", "2026-11-22"),
    ev("GP di Valencia", "Valencia GP", "Circuit Ricardo Tormo", "Spagna", "2026-11-27", "2026-11-29"),
]

WEC_EVENTS = [
    ev("6 Ore di Imola", "6 Hours of Imola", "Autodromo Enzo e Dino Ferrari, Imola", "Italia", "2026-04-17", "2026-04-19"),
    ev("6 Ore di Spa-Francorchamps", "6 Hours of Spa-Francorchamps", "Spa-Francorchamps", "Belgio", "2026-05-07", "2026-05-09"),
    ev("24 Ore di Le Mans", "24 Hours of Le Mans", "Circuit de la Sarthe, Le Mans", "Francia", "2026-06-13", "2026-06-14"),
    ev("6 Ore di San Paolo", "6 Hours of São Paulo", "Interlagos", "Brasile", "2026-07-12"),
    ev("Lone Star Le Mans", "Lone Star Le Mans", "Circuit of the Americas, Austin", "USA", "2026-09-06"),
    ev("6 Ore di Fuji", "6 Hours of Fuji", "Fuji Speedway", "Giappone", "2026-09-25", "2026-09-27"),
    ev("6 Ore di Barcellona", "6 Hours of Barcelona", "Circuit de Barcelona-Catalunya", "Spagna", "2026-10-16", "2026-10-18"),
    ev("6 Ore di Monza", "6 Hours of Monza", "Autodromo Nazionale Monza", "Italia", "2026-11-06", "2026-11-08"),
]

WRC_EVENTS = [
    ev("Rallye Monte-Carlo", "Rallye Monte-Carlo", "Principato di Monaco / Alpi", "Monaco", "2026-01-22", "2026-01-25"),
    ev("Rally di Svezia", "Rally Sweden", "Umeå", "Svezia", "2026-02-12", "2026-02-15"),
    ev("Safari Rally Kenya", "Safari Rally Kenya", "Naivasha", "Kenya", "2026-03-12", "2026-03-15"),
    ev("Rally di Croazia", "Croatia Rally", "Rijeka", "Croazia", "2026-04-09", "2026-04-12"),
    ev("Rally Isole Canarie", "Rally Islas Canarias", "Gran Canaria", "Spagna", "2026-04-23", "2026-04-26"),
    ev("Rally del Portogallo", "Rally de Portugal", "Matosinhos", "Portogallo", "2026-05-07", "2026-05-10"),
    ev("Rally del Giappone", "Rally Japan", "Toyota City", "Giappone", "2026-05-28", "2026-05-31"),
    ev("Rally dell'Acropoli", "Acropolis Rally Greece", "Loutraki", "Grecia", "2026-06-25", "2026-06-28"),
    ev("Rally d'Estonia", "Rally Estonia", "Tartu", "Estonia", "2026-07-16", "2026-07-19"),
    ev("Rally di Finlandia", "Rally Finland", "Jyväskylä", "Finlandia", "2026-07-30", "2026-08-02"),
    ev("Rally del Paraguay", "Rally del Paraguay", "Encarnación", "Paraguay", "2026-08-27", "2026-08-30"),
    ev("Rally del Cile", "Rally Chile Biobío", "Concepción", "Cile", "2026-09-10", "2026-09-13"),
    ev("Rally Italia Sardegna", "Rally Italia Sardegna", "Alghero", "Italia", "2026-10-01", "2026-10-04"),
]

F2_EVENTS = [
    ev("Melbourne", "Melbourne", "Albert Park", "Australia", "2026-03-06", "2026-03-08"),
    ev("Miami", "Miami", "Miami International Autodrome", "USA", "2026-05-01", "2026-05-03"),
    ev("Montréal", "Montreal", "Circuit Gilles Villeneuve", "Canada", "2026-05-22", "2026-05-24"),
    ev("Monte Carlo", "Monte Carlo", "Circuit de Monaco", "Monaco", "2026-06-04", "2026-06-07"),
    ev("Barcellona", "Barcelona", "Circuit de Barcelona-Catalunya", "Spagna", "2026-06-12", "2026-06-14"),
    ev("Spielberg", "Spielberg", "Red Bull Ring", "Austria", "2026-06-26", "2026-06-28"),
    ev("Silverstone", "Silverstone", "Silverstone", "Regno Unito", "2026-07-03", "2026-07-05"),
    ev("Spa-Francorchamps", "Spa-Francorchamps", "Spa-Francorchamps", "Belgio", "2026-07-17", "2026-07-19"),
    ev("Budapest", "Budapest", "Hungaroring", "Ungheria", "2026-07-24", "2026-07-26"),
    ev("Monza", "Monza", "Autodromo Nazionale Monza", "Italia", "2026-09-04", "2026-09-06"),
    ev("Madrid", "Madrid", "Madrid", "Spagna", "2026-09-11", "2026-09-13"),
    ev("Baku", "Baku", "Baku City Circuit", "Azerbaigian", "2026-09-24", "2026-09-26"),
    ev("Lusail", "Lusail", "Lusail International Circuit", "Qatar", "2026-11-27", "2026-11-29"),
    ev("Yas Marina", "Yas Marina", "Yas Marina Circuit", "Emirati Arabi Uniti", "2026-12-04", "2026-12-06"),
]

F3_EVENTS = [
    ev("Melbourne", "Melbourne", "Albert Park", "Australia", "2026-03-06", "2026-03-08"),
    ev("Monte Carlo", "Monte Carlo", "Circuit de Monaco", "Monaco", "2026-06-04", "2026-06-07"),
    ev("Barcellona", "Barcelona", "Circuit de Barcelona-Catalunya", "Spagna", "2026-06-12", "2026-06-14"),
    ev("Spielberg", "Spielberg", "Red Bull Ring", "Austria", "2026-06-26", "2026-06-28"),
    ev("Silverstone", "Silverstone", "Silverstone", "Regno Unito", "2026-07-03", "2026-07-05"),
    ev("Spa-Francorchamps", "Spa-Francorchamps", "Spa-Francorchamps", "Belgio", "2026-07-17", "2026-07-19"),
    ev("Budapest", "Budapest", "Hungaroring", "Ungheria", "2026-07-24", "2026-07-26"),
    ev("Monza", "Monza", "Autodromo Nazionale Monza", "Italia", "2026-09-04", "2026-09-06"),
    ev("Madrid", "Madrid", "Madrid", "Spagna", "2026-09-11", "2026-09-13"),
]

WORLDSBK_EVENTS = [
    ev("Phillip Island", "Phillip Island", "Phillip Island Grand Prix Circuit", "Australia", "2026-02-20", "2026-02-22"),
    ev("Portimão", "Portimão", "Autódromo Internacional do Algarve", "Portogallo", "2026-03-27", "2026-03-29"),
    ev("Assen", "Assen", "TT Circuit Assen", "Paesi Bassi", "2026-04-17", "2026-04-19"),
    ev("Balaton Park", "Balaton Park", "Balaton Park Circuit", "Ungheria", "2026-05-01", "2026-05-03"),
    ev("Most", "Most", "Autodrom Most", "Rep. Ceca", "2026-05-15", "2026-05-17"),
    ev("Aragón", "Aragón", "MotorLand Aragón", "Spagna", "2026-05-29", "2026-05-31"),
    ev("Misano", "Misano", "Misano World Circuit Marco Simoncelli", "Italia", "2026-06-12", "2026-06-14"),
    ev("Donington", "Donington", "Donington Park", "Regno Unito", "2026-07-10", "2026-07-12"),
    ev("Magny-Cours", "Magny-Cours", "Circuit de Nevers Magny-Cours", "Francia", "2026-09-04", "2026-09-06"),
    ev("Cremona", "Cremona", "Cremona Circuit", "Italia", "2026-09-25", "2026-09-27"),
    ev("Estoril", "Estoril", "Circuito do Estoril", "Portogallo", "2026-10-09", "2026-10-11"),
    ev("Jerez", "Jerez", "Circuito de Jerez – Ángel Nieto", "Spagna", "2026-10-16", "2026-10-18"),
]

STANDINGS_URLS = {
    "fia-wec": "https://www.fia.com/events/world-endurance-championship/season-2026/standings",
    "fia-wrc": "https://www.fia.com/events/world-rally-championship/season-2026/standings",
    "motogp": "https://www.motogp.com/en/world-standing",
    "worldsbk": "https://www.worldsbk.com/en/standings",
    "f2": "https://www.fiaformula2.com/en/standings/2026/drivers",
    "f3": "https://www.fiaformula3.com/en/standings/2026/drivers",
}


def _champ(slug, name, full_it, full_en, kind, events, classes=None, note=None,
           standings=None, last_result=None, class_data=None, source=None, standings_url=None,
           next_season=None):
    return {
        "slug": slug,
        "name": name,
        "full_name": {"it": full_it, "en": full_en},
        "kind": kind,
        "season": 2026,
        "classes": classes or [],
        "standings": standings,
        "last_result": last_result,
        "class_data": class_data,
        "note": note,
        "source": source,
        "standings_url": standings_url,
        "next_season": next_season,
        "events": events,
    }


def _support_events():
    return [dict(e) for e in MOTOGP_EVENTS]


MOTOGP_SOURCE = src("motogp.com", "https://www.motogp.com/en/news/2025/07/24/2026-motogp-calendar/755478")

CHAMPIONSHIPS = [
    _champ(
        "f1", "Formula 1", "Campionato Mondiale FIA di Formula 1", "FIA Formula 1 World Championship",
        "single-seater", F1_EVENTS,
        source=src("formula1.com", "https://www.formula1.com/en/racing/2026"),
        next_season={
            "season": 2027,
            "event": ev("GP del Bahrain", "Bahrain GP", "Bahrain International Circuit, Sakhir", "Bahrain", "2027-03-12", "2027-03-14"),
            "source": src("formula1.com", "https://www.formula1.com/en/racing/2027"),
        },
    ),
    _champ(
        "wec", "WEC", "Campionato Mondiale Endurance FIA", "FIA World Endurance Championship",
        "endurance", WEC_EVENTS, classes=["Hypercar", "LMGT3"],
        class_data={
            "Hypercar": {"standings": None, "last_result": None},
            "LMGT3": {"standings": None, "last_result": None},
        },
        source=src("fiawec.com", "https://www.fiawec.com/en/page/official-programme"),
        standings_url=STANDINGS_URLS["fia-wec"],
    ),
    _champ(
        "wrc", "WRC", "Campionato Mondiale Rally FIA", "FIA World Rally Championship",
        "rally", WRC_EVENTS, classes=["Rally1", "WRC2", "WRC3"],
        source=src("fia.com", "https://www.fia.com/events/world-rally-championship/season-2026/fia-world-rally-championship-2026"),
        standings_url=STANDINGS_URLS["fia-wrc"],
    ),
    _champ(
        "motogp", "MotoGP", "Campionato Mondiale MotoGP", "MotoGP World Championship",
        "moto", MOTOGP_EVENTS, source=MOTOGP_SOURCE, standings_url=STANDINGS_URLS["motogp"],
    ),
    _champ(
        "moto2", "Moto2", "Campionato Mondiale Moto2", "Moto2 World Championship",
        "moto", _support_events(), note={"it": "Gli stessi weekend della MotoGP", "en": "Same weekends as MotoGP"},
        source=MOTOGP_SOURCE, standings_url=STANDINGS_URLS["motogp"],
    ),
    _champ(
        "moto3", "Moto3", "Campionato Mondiale Moto3", "Moto3 World Championship",
        "moto", _support_events(), note={"it": "Gli stessi weekend della MotoGP", "en": "Same weekends as MotoGP"},
        source=MOTOGP_SOURCE, standings_url=STANDINGS_URLS["motogp"],
    ),
    _champ(
        "worldsbk", "WorldSBK", "Campionato Mondiale Superbike", "FIM Superbike World Championship",
        "moto", WORLDSBK_EVENTS,
        source=src("worldsbk.com", "https://www.worldsbk.com/en/calendar"),
        standings_url=STANDINGS_URLS["worldsbk"],
    ),
    _champ(
        "f2", "Formula 2", "Campionato FIA di Formula 2", "FIA Formula 2 Championship",
        "single-seater", F2_EVENTS,
        source=src("fiaformula2.com", "https://www.fiaformula2.com/Calendar?seasonid=183"),
        standings_url=STANDINGS_URLS["f2"],
    ),
    _champ(
        "f3", "Formula 3", "Campionato FIA di Formula 3", "FIA Formula 3 Championship",
        "single-seater", F3_EVENTS,
        source=src("fiaformula3.com", "https://www.fiaformula3.com/en/racing/2026"),
        standings_url=STANDINGS_URLS["f3"],
    ),
    _champ(
        "formula-regional", "Formula Regional", "Formula Regional European Championship", "Formula Regional European Championship",
        "single-seater", [],
    ),
]
