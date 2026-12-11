# Marchio ufficiale e collaudo dello staging privato

## Marchio e conservazione

Il master caricato dal proprietario nel commit `127e45e` è un WebP di 1672 × 941 px. La copia in `astro-site/public/brand/logo-official.webp` è identica byte per byte al file del caricamento, conservato anche al percorso originale. SHA-256 `1670883a87028df65c98e418b534e67de779fe78abc01e872fe27947b9fb64c6`.

| File in `public/brand/` | Uso | Dimensioni |
| --- | --- | --- |
| `logo-official.webp` | Master integro | 1672 × 941 |
| `lockup.webp` | Header desktop e mobile, menu mobile e footer | 566 × 347 |
| `monogram.webp` | Versione compatta RG, usata in redazione | 336 × 214 |
| `icon-32.png`, `icon-64.png`, `icon-180.png` | Favicon e icona per la schermata iniziale | 32, 64 e 180 px |
| `social.webp` | Anteprima Open Graph e Twitter delle pagine istituzionali e di navigazione | 1200 × 630 |

I derivati usano ritaglio, ridimensionamento Lanczos e, per icone e social, centratura su un fondo ripreso dal master. Il ritaglio del marchio completo va da (270, 148) a (1402, 842) e comprende il payoff. Quello compatto va da (500, 148) a (1172, 576) e comprende porta e serranda. L'output WebP è salvato senza perdita ulteriore dopo il ridimensionamento, con il profilo ICC del master. Le anteprime dei singoli articoli mantengono le copertine editoriali. La favicon provvisoria è conservata nell'[archivio del marchio](brand-archive/favicon-legacy.svg).

Il menu mobile lascia scorrere solo la navigazione nello spazio disponibile sotto l'intestazione. Le classifiche e le sessioni dei Gran Premi usano spaziature più compatte sui display piccoli e mandano a capo i nomi lunghi. I 14 articoli bilingui, le copertine editoriali, i font, le animazioni, gli archivi originali, i dati sportivi e le attribuzioni sono conservati. La build mantiene le indicazioni DEMO e noindex.

## Risultati del collaudo

| Verifica | Risultato |
| --- | --- |
| Build Linux con Node 22.24.0 e npm 10.9.9 | 205 pagine |
| Test Node, inclusi contratto editoriale, marchio, validazione JWT del Worker e OAuth simulato | 12 superati |
| Chromium a 320, 375, 390, 430, 768 e 1440 px | Home, articolo, categoria F1, stagione ed evento senza overflow orizzontale. Verificati marchio, menu, IT/EN, calendario 2027, classifiche e sessioni |
| Regressione Chromium a 390 e 1440 px | 53 permalink per viewport, selettore lingua, categorie, animazioni, movimento ridotto, 404 e cinque feed |
| Accessibilità | Zero violazioni axe nei campioni home, articolo, podcast e GP a 390 e 1440 px |
| Prestazioni | JavaScript HTTP locale della home da 151.288 a 151.018 byte e dell'articolo da 141.477 a 141.189 byte. Il logo principale pesa circa 54 KiB e si carica dallo stesso host |
| Worker e CMS locali | CSP esercitata in Chromium con identità Access simulata. Salvataggio integrale, nuova bozza e anteprima bilingue provati con Decap su una copia temporanea |
| Cloudflare online | Da anonimo, home, `/admin/` e `/brand/lockup.webp` hanno risposto con 302 verso la pagina Access del Worker esistente |
| Wrangler 4.172.1 | Dry-run riuscito, 551 file statici, binding `ASSETS`, pacchetto Worker 45,80 KiB (12,88 KiB gzip) |

I dati di prestazione sono misure di peso sulla macchina locale. Il collaudo su smartphone fisico e la prova integrata di Access autenticato, OAuth GitHub e deploy restano da fare sullo staging.

## Confronti visivi

Sinistra: commit di partenza `127e45e`. Destra: build con il marchio ufficiale. Le immagini comprendono home, articolo, Formula 1, dettagli di classifica e qualifica, GP, stagione e footer. Il confronto mobile include il menu.

- [Confronto desktop a 1440 px](phase07-screenshots/desktop.webp)
- [Confronto mobile a 390 px](phase07-screenshots/mobile.webp)

Per ripetere il confronto, servire le due build in locale e lanciare dalla directory `astro-site` `node tests/brand-browser.mjs http://127.0.0.1:4373 http://127.0.0.1:4372 <cartella-screenshot>`. Impostare `CHROMIUM_EXECUTABLE` se si usa Chromium di sistema.

## Cloudflare e Decap

`wrangler.jsonc` e il Worker sono invariati. Il Worker protegge tutte le route, inclusi gli asset, con validazione JWT prima del contenuto. Wrangler è configurato con `run_worker_first: true`, `keep_vars: true` e `preview_urls: false`. La versione fissata di Wrangler conserva i binding `plain_text` e `json` con `--keep-vars` e include `secret_text` e `secret_key` tra i tipi da conservare durante il deploy del Worker. Il comando riguarda la distribuzione del Worker e dei suoi asset. Le policy Access appartengono alla configurazione Zero Trust. Il dry-run controlla la build locale e i suoi binding dichiarati, mentre il proprietario può verificare nel proprio account la presenza delle variabili e l'applicazione delle policy prima e dopo il rilascio.

`npm audit --omit=dev` conferma 8 segnalazioni alte (zero moderate o critiche), riconducibili a un singolo advisory diretto di `trim@0.0.1`, nel bundle Decap CMS 3.19.0. Il rischio residuo è il blocco del browser durante l'elaborazione di Markdown patologico nel pannello. L'aggiornamento della sola dipendenza npm non sostituirebbe il codice incluso nel bundle fornito. [Advisory GHSA-w5p7-h5w8-2hfq](https://github.com/advisories/GHSA-w5p7-h5w8-2hfq)

Il collaudo previsto è coerente con le quote gratuite esistenti e non richiede una nuova sottoscrizione. Il prossimo rilascio avviene solo sul Worker privato esistente. Aggiornamento Windows, controlli manuali, comando di deploy e rollback sono nella [guida PowerShell](deploy-windows.md).
