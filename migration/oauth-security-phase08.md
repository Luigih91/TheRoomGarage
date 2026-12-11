# OAuth GitHub e sicurezza Decap

La [fase 09](oauth-workers-phase09.md) identifica la causa di `GH_NETWORK` in workerd e aggiorna la relativa diagnostica.

## Cosa determina il messaggio osservato

Nel codice distribuito con la fase 07, la frase «Autorizzazione GitHub non riuscita. Riprova dal pannello.» è costruita dal callback del Worker e ricevuta da Decap con `authorization:github:error:…`. Nel flusso descritto il callback ha quindi restituito un errore e Decap l'ha ricevuto. Un popup senza `window.opener`, un blocco CSP dello script o un'interruzione del canale da COOP impedirebbero la consegna di quella risposta. La frase precedente era identica per tutte le diramazioni. Dal solo messaggio non si può dedurre se il rifiuto fosse dovuto a cookie, state, identità, risposta GitHub o scope. Il tentativo autenticato richiede l'intervento del proprietario.

La callback usa lo stesso `redirect_uri` nella richiesta di autorizzazione e nello scambio server-side. Usa PKCE S256, state casuale e un cookie `__Host-` con `Secure`, `HttpOnly`, `SameSite=Lax`, scadenza di dieci minuti, HMAC e vincolo al subject Access. Il popup verifica origin, finestra mittente e messaggio di conferma prima di inviare l'esito all'origine esatta. La CSP autorizza soltanto lo script del callback tramite nonce. Nessuna modifica alle policy Cloudflare o agli header COOP. Un'eventuale policy `Cross-Origin-Opener-Policy: same-origin` applicata da Cloudflare lungo la navigazione va indagata se si perde il collegamento al popup. La diagnosi del Worker non è raggiungibile se Access intercetta la callback.

La risposta dello scambio ora distingue gli errori documentati, accetta bearer con scadenza positiva anche quando la durata è limitata e mantiene il requisito di scope `public_repo`. Un token di GitHub App può avere scope vuoto perché i permessi sono granulari. Il caso è ora diagnosticabile, mentre l'integrazione corrente resta dedicata alle OAuth App. Decap conserva la propria sessione nel browser e non è stato aggiunto refresh automatico. Se un token scade, uscire dal CMS e autenticarsi nuovamente. Lo scambio ha un timeout di dieci secondi.

## Ripetere il collaudo con il proprietario

La versione attualmente online continua a mostrare l'errore generico. Si può già controllare su GitHub in **Settings → Developer settings → OAuth Apps** che l'app sia del tipo previsto, che la callback sia esattamente `https://trg-private-staging.luigih91.workers.dev/oauth/callback` e che la configurazione sul Worker corrisponda alla stessa app. Nel browser si può controllare lo stato HTTP del documento di callback e l'origine finale del popup. Annotare esclusivamente lo stato HTTP e l'origine, senza parametri di query.

Dopo che il proprietario avrà autorizzato e distribuito questa versione sul Worker privato, aprire **/admin/** dopo l'accesso Cloudflare, tenere aperta una sola finestra di login e completare una singola autorizzazione entro dieci minuti. In caso di errore annotare soltanto il riferimento che appare in Decap o nel popup. Se la callback mostra una schermata di Access, annotare «callback intercettata da Access». Evitare la condivisione di HAR, URL del callback, tab Network complete, cookie, storage o corpo delle risposte.

| Riferimento | Controllo da fare |
| --- | --- |
| `STATE_COOKIE`, `STATE_FORMAT`, `STATE_SIGNATURE` | Ritentare in una singola scheda sullo stesso host. Verificare che il redirect di partenza imposti il cookie e la callback lo riceva, controllando solo la presenza. Se è stato cambiato il secret durante il tentativo, ripartire dal pannello |
| `STATE_EXPIRED`, `STATE_SUBJECT`, `STATE_MISMATCH` | Ripartire dal pannello entro dieci minuti, con la stessa sessione Access e un solo tentativo aperto |
| `GH_DENIED`, `GH_EMAIL` | Verificare consenso e verifica e-mail su GitHub |
| `GH_CLIENT`, `GH_REDIRECT` | Verificare la corrispondenza tra tipo di app, Client ID, secret configurato e callback esatta, senza copiare valori |
| `GH_CODE`, `GH_PKCE`, `CALLBACK_CODE` | Iniziare un tentativo nuovo senza ricaricare il callback. Se ricorre, riportare il solo riferimento |
| `GH_SCOPE_EMPTY`, `GH_SCOPE` | Verificare se si tratta di GitHub App oppure di un consenso OAuth più ampio. Dopo eventuale revoca manuale del consenso precedente, ripetere verificando che sia richiesto `public_repo` |
| `GH_NETWORK`, `GH_HTTP`, `GH_TOKEN`, `GH_EXPIRY`, `GH_EXCHANGE`, `GH_CALLBACK` | Riportare il solo riferimento asciutto e l'orario. I dettagli grezzi di GitHub non vengono inoltrati |
| `POPUP_OPENER`, `POPUP_ACK` | Verificare in browser che il popup sia aperto dal pannello e torni allo stesso host. Controllare soltanto lo stato degli header COOP e gli eventuali blocchi CSP o redirect Access |
| `OK` | Se il login non prosegue, controllare che il popup sia stato chiuso da Decap e che l'utente abbia permessi di scrittura sul repository. Annotare eventuali stati HTTP GitHub, senza header di richiesta |

Per il collaudo reale creare una bozza IT/EN con una copertina autorizzata, quindi controllare il diff e la destinazione della pull request sul ramo di migrazione. Lasciare la prova in bozza o chiuderla. Il logout del CMS rimuove la sessione del pannello, il logout Access usa `/cdn-cgi/access/logout` e la revoca effettiva del consenso avviene in **GitHub → Settings → Applications → Authorized OAuth Apps**. La revoca reale spetta al proprietario. Per verificarla senza accedere al token, ripetere il flusso e verificare che GitHub richieda nuovamente il consenso.

## Audit npm e bundle eseguibile

| Controllo | Prima | Dopo |
| --- | ---: | ---: |
| `npm audit --omit=dev` | 8 alte | 0 |
| `npm audit` | 8 alte | 0 |
| `trim` installato nella catena npm | 0.0.1 | 0.0.3 |
| `trim` nel bundle ufficiale Decap 3.19.0 | 0.0.3 | 0.0.3 |

La release stabile di Decap reperita su npm è la 3.19.0. Il pacchetto ufficiale contiene un bundle già compilato con `trim@0.0.3`, mentre la risoluzione npm dei moduli installava 0.0.1. Da un'installazione pulita abbiamo verificato la sorgente dichiarata nella mappa, il ciclo lineare di rimozione degli spazi a destra nel JavaScript minificato e l'identità byte per byte con `dist/admin/decap.js`. Il risultato SHA-256 prima e dopo è `3f9252c1f45ed0ec9d7dcffc1fd3bc9427f311ecb66276d88645928f20773137`. L'override e il lockfile allineano la dipendenza installata alla correzione upstream. La suite verifica entrambe le superfici. Il codice ricevuto dal browser non richiede una patch locale. [Advisory GHSA-w5p7-h5w8-2hfq](https://github.com/advisories/GHSA-w5p7-h5w8-2hfq)

## Proposta per il minimo privilegio GitHub

| Opzione | Costi e compromessi |
| --- | --- |
| OAuth App esistente | Nessun nuovo costo o componente. `public_repo` può consentire lettura e scrittura anche su altri repository pubblici cui l'account ha accesso |
| GitHub App dedicata con token utente | Installazione selettiva su `TheRoomGarage` e permessi effettivi limitati dall'intersezione tra app e utente. Nessun servizio a pagamento richiesto per il progetto. Richiede callback compatibile, gestione della scadenza e collaudo delle operazioni Decap |
| GitHub App con token di installazione dietro un adapter | Token GitHub custoditi lato server e possibilità di applicare vincoli al ramo e alle cartelle. Più codice e responsabilità di manutenzione. Le operazioni sono attribuite all'app e l'adapter deve verificare esplicitamente l'identità e la scrittura autorizzata dell'editor |
| Passaggio a un altro CMS | Sveltia CMS può riusare parte della configurazione Git, ma vanno verificati il flusso editoriale, le anteprime e gli stessi limiti su OAuth GitHub. Un CMS con un'integrazione GitHub App propria riduce il lavoro OAuth ma richiede di collaudare schema e permessi. La sostituzione di Decap resta una scelta separata |

Procedura proposta:

1. Creare un'app dedicata e installarla solo su `Luigih91/TheRoomGarage`. Partire da **Metadata: read**, **Contents: read/write**, **Pull requests: read/write**. Mantenere gli altri permessi disattivati e aggiungerli solo se un'operazione effettivamente richiesta li dimostra necessari. Per un token utente utilizzare la callback separata prevista dal prototipo. GitHub App e OAuth App hanno impostazioni e tipi di token distinti.
2. In una fixture isolata, verificare Decap con un token utente GitHub App. Confermare gli endpoint per identità, lettura, ref, commit, contenuti, media e pull request. Il protocollo popup può trasportare un token, mentre il callback attuale richiede `public_repo`; resta da verificare la compatibilità degli endpoint, inclusi quelli di identità e delle bozze, con un token dell'app.
3. Se necessario, usare `api_root` verso un adapter sul Worker. Consegnare a Decap un riferimento di sessione revocabile, conservare i token a monte lato server, riesaminare `connect-src` e limitare il proxy a metodi e percorsi richiesti per il solo repository. Vincolare le scritture a file editoriali autorizzati, media ammessi, ref delle bozze e pull request verso il ramo di migrazione. Verificare accesso, identità e capacità di scrittura dell'utente a ogni operazione sensibile. Applicare protezione CSRF, scadenze, revoca e verifica esplicita contro scritture su `main`. Il confine sul repository da solo non impone un confine sul ramo.
4. Collaudare su staging privato, inclusi rifiuti su altri repository, tentativi di scrittura su `main`, scadenza, logout e revoca. Solo dopo il collaudo, il proprietario può migrare gli editor e revocare il consenso all'app precedente. Conservare una versione precedente del Worker per il rollback.

[GitHub Apps e OAuth Apps](https://docs.github.com/en/apps/creating-github-apps/about-creating-github-apps/differences-between-github-apps-and-oauth-apps) · [Token utente GitHub App](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/generating-a-user-access-token-for-a-github-app) · [Backend GitHub Decap](https://decapcms.org/docs/github-backend/)

## Collaudo eseguito

- Linux con Node 22.24.0 e npm 10.9.9: installazione pulita, 205 pagine Astro e 13 test Node riusciti, incluse convalida JWT, errori OAuth, PKCE e verifica del bundle. Dry-run Wrangler 4.172.1 riuscito con 551 asset e binding `ASSETS`.
- Chromium in locale: il vero bundle Decap ha mostrato il riferimento di errore del callback e, in un secondo tentativo, ha usato il token di test per invocare l'API intercettata. Provider, API e identità Cloudflare erano simulati. Il test ha esercitato cookie, redirect, CSP e comunicazione del popup nel browser.
- Decap con proxy locale in una copia isolata: anteprima bilingue, salvataggio senza perdita di campi, creazione di una bozza IT/EN con caricamento immagine, confronto dei byte salvati e logout anche dopo una ricarica. Le bozze via pull request e la revoca reale restano da collaudare con GitHub.
- Regressione Chromium: 53 URL a 390 e 1440 px, controlli mirati alle sei larghezze e zero violazioni axe nei campioni esaminati. I test online si sono limitati alle richieste anonime. La versione privata esistente ha reindirizzato a Cloudflare Access anche sugli endpoint OAuth.
