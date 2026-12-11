# OAuth GitHub nel runtime Cloudflare Workers

## Causa riprodotta

La versione attiva segnalata dal proprietario, `52612bea-12ff-46f4-9e19-ec499105ee23`, mostra `GH_NETWORK` dopo il consenso GitHub. Eseguendo il Worker del commit `a320e02` in Miniflare/workerd con la stessa data di compatibilità (`2026-12-10`) e senza flag aggiuntivi, il callback ha restituito HTTP 400 con `GH_NETWORK`. Il servizio di destinazione della prova ha ricevuto **zero richieste**. Una prova isolata del runtime ha identificato `TypeError: Invalid redirect value`: per usare `redirect: "error"` workerd richiede il flag `fetch_redirect_error`.

| Variante del codice di partenza | Esito in workerd | POST ricevuti dal servizio simulato |
| --- | --- | ---: |
| `getToken = fetch`, `redirect: "error"` | HTTP 400, `GH_NETWORK` | 0 |
| Solo wrapper attorno a `fetch`, modalità `error` | HTTP 400 | 0 |
| Solo modalità `manual`, `getToken = fetch` invariato | HTTP 200, messaggio Decap di successo | 1 |

Questo separa l'eccezione di configurazione dal binding di `fetch`, dalla serializzazione del form e dalla disponibilità di GitHub. Nella stessa configurazione workerd, il test verifica l'endpoint, il metodo POST, `Accept: application/json`, il form URL-encoded (inclusi caratteri speciali), `redirect_uri` e la corrispondenza tra challenge PKCE e verifier. `AbortSignal.timeout(10000)` è stato verificato lasciando la risposta simulata in attesa per oltre dieci secondi.

Le specifiche Cloudflare documentano il requisito del flag e la modalità `manual`. La specifica GitHub descrive lo scambio via POST con parametri form, il verifier PKCE e l'header Accept per ottenere JSON. [Cloudflare Fetch](https://developers.cloudflare.com/workers/runtime-apis/fetch/) · [Modalità di redirect del runtime](https://developers.cloudflare.com/workers/runtime-apis/request/#redirect-handling) · [GitHub OAuth Apps](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps)

## Correzione

Il Worker usa `redirect: "manual"` e rifiuta ogni risposta HTTP 3xx prima di leggere il corpo. Non legge o inoltra il valore di `Location`, anche se rimanda a GitHub. Il codice OAuth monouso viene scambiato una sola volta. PKCE, state, bind al subject Access, JWT, CSP e noindex restano in vigore. Nessun flag o binding Cloudflare viene modificato.

| Riferimento | Significato |
| --- | --- |
| `GH_FETCH_CALL` | Fallimento sincrono durante la preparazione o l'invocazione della richiesta |
| `GH_TIMEOUT` | Richiesta o lettura del corpo interrotta dal limite di dieci secondi |
| `GH_REDIRECT_BLOCKED` | GitHub o un intermediario ha risposto con 3xx. Il redirect è stato rifiutato |
| `GH_TRANSPORT` | Rifiuto asincrono della richiesta o errore di lettura del corpo senza scadenza del timer |
| `GH_HTTP` e codici GitHub preesistenti | Risposta ricevuta, con errore HTTP o dell'endpoint OAuth |

Nessuna eccezione grezza, codice, token, cookie, secret, URL di redirect o corpo della risposta viene aggiunto ai log o ai messaggi diagnostici. Il proprietario può riportare solo il riferimento mostrato e l'orario. Un errore successivo al rilascio va verificato con un nuovo tentativo dal pannello, usando un nuovo codice.

## Collaudo e aggiornamento Windows

Build di 205 pagine, test con Node 22.24.0 e npm 10.9.9 su Linux, audit completo e di produzione e dry-run Wrangler per il Worker esistente. `npm test` include il test Miniflare con il runtime workerd, la configurazione di compatibilità del progetto e il codice OAuth effettivo. Identità e risposte GitHub sono simulate. Il test copre successo, redirect verso un altro host, timeout e un solo POST per tentativo. I test Node separano l'eccezione sincrona dal rifiuto asincrono e dall'errore di lettura del corpo. La prova OAuth con le credenziali reali rimane da eseguire sul Worker dopo il rilascio autorizzato.

Da PowerShell, nella radice di una copia locale pulita:

```powershell
if (git status --porcelain) { throw 'Salva le modifiche locali prima di aggiornare.' }
git switch migration-independent-hosting
if ($LASTEXITCODE -ne 0) { throw 'Cambio ramo fallito.' }
git pull --ff-only origin migration-independent-hosting
if ($LASTEXITCODE -ne 0) { throw 'Aggiornamento fallito.' }
git log -1 --oneline
Set-Location astro-site
node --version
npm.cmd --version
npm.cmd ci
if ($LASTEXITCODE -ne 0) { throw 'Installazione fallita.' }
npm.cmd run build
if ($LASTEXITCODE -ne 0) { throw 'Build fallita.' }
npm.cmd test
if ($LASTEXITCODE -ne 0) { throw 'Test falliti.' }
npm.cmd audit
if ($LASTEXITCODE -ne 0) { throw 'Audit completo da verificare.' }
npm.cmd audit --omit=dev
if ($LASTEXITCODE -ne 0) { throw 'Audit produzione da verificare.' }
$env:WRANGLER_SEND_METRICS = 'false'
npm.cmd exec -- wrangler deploy --dry-run --name trg-private-staging --keep-vars
if ($LASTEXITCODE -ne 0) { throw 'Dry-run fallito.' }
```

Dopo un rilascio autorizzato, verificare prima che home, CMS e asset richiedano Access in anonimo. Accedere poi a `/admin/` con l'account ammesso, avviare un solo tentativo GitHub e verificare che Decap mostri le collezioni dopo la chiusura del popup. In caso di errore raccogliere soltanto il riferimento, senza condividere URL di callback, cookie o esportazioni HAR.
