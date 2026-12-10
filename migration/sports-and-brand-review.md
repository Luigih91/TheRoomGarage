# Revisione sport, navigazione e identità

Base `5137104`. Rilevazione delle fonti il 10 dicembre 2026. Gli articoli rimangono DEMO in revisione. I pannelli sportivi distinguono il dato pubblicato, il dato provvisorio o annullato e il dato verificato non disponibile.

## Copertura verificata

| Disciplina | 2026 | 2027 |
|---|---|---|
| Formula 1 | 23 GP, 25 piloti e 11 costruttori, 23 classificazioni gara, 23 qualifiche e 6 Sprint. Calendario ufficiale, risultati da Jolpica, pagine evento e confronto a campione con Formula1.com. | 24 round pubblicati. Classifiche e risultati attendono dati effettivi. |
| WEC | Calendario con 8 eventi. Primi tre della classifica Hypercar piloti ed estratto costruttori, attribuiti al sito ufficiale WEC. Mancano ancora risultati integrali, LMGT3 e classifiche estese. | 9 appuntamenti con intervalli pubblicati dall’organizzatore. |
| WRC | 14 appuntamenti sul calendario FIA, compreso quello annullato in Arabia Saudita. Primi tre piloti e costruttori da FIA. I risultati gara integrali restano sulla fonte. | 15 appuntamenti pubblicati sul calendario WRC. |
| Formula 2 | 14 weekend, vincitori delle sessioni pubblicate e primi tre piloti e team. Le classifiche complete sono consultabili sul sito ufficiale. | Calendario in attesa di una fonte 2027 verificata. |
| Formula 3 | 9 round effettivamente elencati, vincitori delle sessioni pubblicate e primi tre piloti e team. Il testo introduttivo della pagina annunciava dieci round, ma l'elenco ufficiale e la tabella piloti ne riportano nove. | Calendario in attesa. |
| MotoGP | 22 date di gara e sedi dall'annuncio ufficiale aggiornato, inclusa la data del Qatar e la nota sull’annullamento della gara australiana. Risultati e classifiche raggiungibili dal sito ufficiale. | 22 date e sedi dall'annuncio ufficiale, riportate come date gara. |
| WorldSBK | Calendario e risultati di stagione in attesa di un archivio ufficiale verificato per il 2026. | 12 weekend e circuiti pubblicati. |
| Moto2, Moto3, Formula Regional | Rimandi all'organizzatore e stati di attesa. I weekend MotoGP non vengono attribuiti automaticamente alle singole classi. | Stesso stato, finché le rispettive conferme sono verificabili. |

Dove la fonte indica un solo giorno, il sito lo presenta come data di gara. I circuiti non verificati restano omessi. L'etichetta «pubblicato» indica ciò che risulta dal calendario consultato e non esclude modifiche successive. Il modello supporta anche gli stati «provvisorio» e «annullato». Ricontrollare condizioni d'uso e diritti prima di distribuire intere classifiche di organizzatori che non offrono una licenza di riuso esplicita. Per questi campionati l'anteprima riporta fatti circoscritti e link alla fonte, con estratti esplicitamente marcati.

Per F1 2026 il GP Bahrain a Sepang è indicato come Bahrain in Malesia. Las Vegas mostra il **21 novembre in data locale** come da calendario ufficiale. Jolpica registra il 22 novembre e l'import conserva la data provider separata per verificare la corrispondenza. Le due gare spagnole sono identificate separatamente come Barcellona-Catalogna e Madrid. Il dato della classifica piloti e quello costruttori sono stati confrontati con le classifiche ufficiali. Il terzo round e le vittorie di apertura e chiusura sono controlli a campione. Il record non riscrive né riclassifica le bozze editoriali originali.

Fonti per i calendari e i riscontri:

- [Formula 1 2026](https://www.formula1.com/en/racing/2026) · [Formula 1 2027](https://www.formula1.com/en/racing/2027) · [Piloti 2026](https://www.formula1.com/en/results/2026/drivers) · [Costruttori 2026](https://www.formula1.com/en/results/2026/team)
- [FIA WEC 2026](https://www.fiawec.com/en/season/2026) · [FIA WEC 2027](https://www.fiawec.com/en/season/2027)
- [FIA WRC 2026](https://www.fia.com/events/world-rally-championship/season-2026/fia-world-rally-championship-2026) · [WRC 2027](https://www.wrc.com/en/calendar)
- [F2 2026](https://www.fiaformula2.com/Calendar?seasonid=183) · [Piloti F2](https://www.fiaformula2.com/en/standings/2026/drivers) · [F3 2026](https://www.fiaformula3.com/en/racing/2026) · [Piloti F3](https://www.fiaformula3.com/en/standings/2026/drivers)
- [MotoGP 2026](https://www.motogp.com/en/news/2025/07/24/2026-motogp-calendar/755478) · [MotoGP 2027](https://www.motogp.com/en/news/2026/09/25/2027-motogp-calendar-revealed/1092589) · [WorldSBK](https://www.worldsbk.com/en/calendar)

## Aggiornamento automatico e CMS

| Fonte | Copertura, limiti e riuso |
|---|---|
| Jolpica-F1 | Comunitaria, compatibile Ergast, storico gare e classifiche a partire dal 1950 per i dati disponibili. Pubblicazione dopo l'acquisizione dei risultati, senza SLA. 4 richieste/s e 500/ora senza chiave secondo la documentazione consultata. Gratuita per uso non commerciale, CC BY-NC-SA 4.0, attribuzione con link e indicazione di adattamento. Contattare il provider per l'uso commerciale. |
| OpenF1 | Telemetria, timing e sessioni dal 2023, progetto comunitario, senza garanzia ufficiale. Storico gratuito, 3 richieste/s e 30/min. Il piano sponsor riportato parte da 9,90 €/mese e include dati live, con latenza indicativa di pochi secondi, 6 richieste/s e 60/min. I termini descrivono uso personale, ricerca e fan engagement non commerciale. Il fornitore non possiede i diritti sui dati F1. Il riuso commerciale o editoriale va chiarito prima dell'integrazione. Non attivato. |
| Organizzatori e servizi multisport | Fonte primaria per date e classifiche. Consultazione web verificata per serie della tabella, senza scraping di produzione. Non ho individuato un'API redistribuibile e gratuita verificata per tutte queste serie. La scheda CMS contiene fonte, data e dati selezionati. Blacktop non è stato attivato. |

- [Jolpica, termini](https://github.com/jolpica/jolpica-f1/blob/main/TERMS.md) · [Limiti Jolpica](https://github.com/jolpica/jolpica-f1/blob/main/docs/rate_limits.md) · [OpenF1, copertura e piani](https://openf1.org/) · [OpenF1, documentazione API](https://openf1.org/docs/)

La build legge gli snapshot Git e genera HTML. Le richieste degli utenti non interrogano le API sportive. I risultati completi sono serializzati soltanto sulle pagine evento pertinenti. Classifiche e podi sono sintetizzati dalle righe verificate per i pannelli comuni. I 53 URL precedenti sono conservati. Il selettore usa l'anno dei file di dati e aggiunge le stagioni future senza modifiche strutturali.

Per aggiornare un anno F1 che dispone già di un calendario verificato, entrare in `astro-site` ed eseguire `node scripts/refresh-f1.mjs 2026`, quindi build e test. L'import usa CURL, timeout, paginazione e pausa tra richieste. Se il provider è indisponibile, i risultati sono incompleti o il calendario diverge, il processo termina prima della sostituzione. La copia precedente rimane disponibile. Le classifiche di una stagione in corso vengono segnalate come datate dopo sette giorni senza aggiornamento. Il comando usa `curl.exe` su Windows.

Per automatizzare in futuro, usare un job schedulato su GitHub Actions con bassa frequenza, per esempio una volta al giorno nel periodo di gara, e un solo aggiornamento per volta. In caso di `429`, interrompere il job e pianificare il tentativo successivo rispettando `Retry-After` se il provider lo comunica. In caso di differenze valide aprire una PR sul ramo di migrazione con i file modificati e gli esiti di build e test. Solo dopo revisione il proprietario ridistribuisce lo stesso Worker, con Access e keep_vars. Nessun trigger, job o servizio esterno è stato attivato in questa fase. La soluzione non richiede un database né un nuovo canone.

Nel CMS, la collezione **Dati sportivi · Fonti verificate** accetta un file `ANNO-SERIE.json` in `astro-site/content/sport-manual/`, con evidenza della fonte, date ISO, eventi, classifiche e risultati. Usarla per la copertura manuale non già presente in uno snapshot. La build rifiuta calendari e risultati duplicati, date o risultati senza round valido. Per correggere uno snapshot esistente, prima riconciliare il relativo file con la fonte e revisionare il diff. Il login GitHub reale continua a richiedere il collaudo dell'account del proprietario.

## Logo

L'inventario Git e la storia raggiungibile mostrano `frontend/src/components/Logo.jsx`, `frontend/public/favicon.svg`, `astro-site/src/components/Logo.jsx` e `astro-site/public/favicon.svg`. Il componente riproduce il marchio di sviluppo «TRG». È usato nel masthead desktop, nel menu mobile, nel footer e come simbolo redazionale. Il favicon è quello di sviluppo. L'immagine social generale è `astro-site/public/media/social.webp` e gli articoli usano la loro illustrazione. Questi file non contengono il master RG con porta semiaperta presentato nel messaggio. Gli archivi originali non sono stati modificati.

Per la sostituzione serve il file originale scaricabile (PNG, WebP, SVG o uno ZIP), da conservare come `astro-site/public/brand/logo-official.<estensione>`. Dal master si possono ottenere un ritaglio del monogramma per il favicon e una variante 1200×630 per la condivisione, mantenendo proporzioni e pixel del logo e preservando le cover social specifiche degli articoli. Fino alla disponibilità del file restano in uso gli asset esistenti.

## Collaudo

Build riuscita anche con Node 22.24.0 su Linux, la versione indicata per Windows. Il test browser a 1440 e 390 px ha verificato i 53 URL storici, il cambio di titolo e footer sulla stessa pagina, la lingua tra pagine, il menu attivo per categoria e articolo, la selezione 2027, i dati mancanti e le qualifiche. I test unitari includono risposta 429 e fonte vuota. Il proxy Decap locale è stato ritestato con modifica, salvataggio e anteprima bilingue. Le verifiche di Access, OAuth e CSP usano fixture locali e il dry-run Wrangler non distribuisce asset.

Il nuovo audit npm di produzione riporta otto segnalazioni alte ereditate dall'advisory `trim` nel bundle Decap e zero moderate o critiche. Il lockfile è rimasto invariato. Il residuo è descritto nell'[audit precedente](security-audit.md).
