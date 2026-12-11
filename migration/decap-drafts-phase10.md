# Salvataggio delle bozze con immagini in Decap

## Correzione

Il bundle Decap 3.19.0 legge gli upload temporanei con `fetch(blobUrl)`, sia quando prepara il backup locale sia quando serializza l'immagine per il salvataggio editoriale. Chromium applica `connect-src` a quella chiamata. Le autorizzazioni già presenti per immagini, frame e media riguardano il caricamento diretto in quei contesti.

Il Worker ora invia `connect-src 'self' blob: https://api.github.com` per `/admin` e `/admin/*`. Le pagine del sito mantengono `connect-src 'self'`. Le altre direttive CSP e la protezione JWT di Cloudflare Access, OAuth, PKCE e noindex restano in vigore.

La lista `sources` degli articoli resta facoltativa. Una bozza può ometterla o salvare una lista vuota. Per ogni elemento aggiunto, l'oggetto etichetta, i testi IT e EN e l'URL sono esplicitamente obbligatori. La build continua a verificare anche che l'URL usi HTTPS e sia privo di credenziali.

## Collaudo

In Chromium abbiamo caricato il bundle Decap effettivamente servito dalla build e completato il flusso editoriale con un'immagine PNG e un articolo bilingue senza fonti. La prova passa attraverso la CSP del Worker locale. L'identità Access, il provider OAuth e le API GitHub sono simulati.

- Con la CSP precedente Chromium segnala un blocco `connect-src` per `blob:`. Decap riporta `Failed to fetch` e l'errore nel backup locale. Può iniziare l'invio del JSON, ma il ramo di bozza e la pull request non vengono creati.
- Con la CSP aggiornata la prova trova la bozza e l'immagine nel backup IndexedDB. Decap invia i blob JSON e PNG, crea albero e commit, apre un ramo `cms/…` e una pull request con base `migration-independent-hosting` e stato bozza. Il test controlla i byte della copertina, il percorso dei file e l'assenza di violazioni CSP. Le richieste restano nel simulatore e nel browser locale.

La build produce 205 pagine. La suite Node con workerd registra 16 test superati e nessun fallimento con Node 22.24.0 e npm 10.9.9 su Linux. Audit completo e di produzione restituiscono zero segnalazioni e il dry-run Wrangler legge 551 asset. Il collaudo con identità e permessi reali su GitHub va ripetuto dopo un rilascio autorizzato sul solo Worker privato.

Per riprodurre le due prove locali, avviare l'anteprima della build dalla directory `astro-site` su `127.0.0.1:4393` e lanciare, in un secondo terminale:

```powershell
npm.cmd exec -- playwright install chromium
node tests/staging-browser.mjs http://127.0.0.1:4393 --legacy-csp
node tests/staging-browser.mjs http://127.0.0.1:4393
```

Dopo l'eventuale rilascio privato autorizzato, creare un articolo di collaudo con copertina e lista fonti vuota, usare **Salva** e verificare su GitHub che la pull request contenga il JSON e l'immagine e che la base sia `migration-independent-hosting`. Lasciare la prova in bozza o chiuderla. [Guida Windows per aggiornamento e dry-run](oauth-workers-phase09.md#collaudo-e-aggiornamento-windows)
