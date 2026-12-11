# Audit di sicurezza dello staging

Per lo stato aggiornato vedere [OAuth e sicurezza Decap, fase 08](oauth-security-phase08.md). I conteggi sotto sono storici. La verifica della fase 08 ha accertato che il bundle ufficiale 3.19.0 conteneva già `trim@0.0.3`, mentre la dipendenza npm installata era ancora alla 0.0.1.

Base Git `6a4875f`. Controlli del 10 dicembre 2026. `npm audit --omit=dev` conta pacchetti di produzione e toolchain installati nel progetto. Il browser riceve solo i chunk compilati da Astro e, su `/admin`, il bundle Decap precompilato. Il Worker distribuisce l'output statico e il proprio codice con `jose`. Il proxy locale Decap e Wrangler sono dipendenze di sviluppo.

| Audit npm | Prima | Dopo |
|---|---:|---:|
| Produzione | 8 alte, 5 moderate | 8 alte |
| Completo, incluso sviluppo | 11 alte, 5 moderate | 8 alte |

I conteggi includono pacchetti genitori a cui npm attribuisce la gravità della dipendenza. Nella catena residua otto righe dipendono da **un solo advisory diretto**, quello di `trim`. Gli advisory non sono stati esclusi dal report.

## Produzione, analisi per pacchetto

Legenda: T = [GHSA-w5p7-h5w8-2hfq](https://github.com/advisories/GHSA-w5p7-h5w8-2hfq). C1 = [GHSA-4x64-245j-54h4](https://github.com/advisories/GHSA-4x64-245j-54h4). C2 = [GHSA-2xp8-p559-r942](https://github.com/advisories/GHSA-2xp8-p559-r942). C3 = [GHSA-9j36-46c5-8qff](https://github.com/advisories/GHSA-9j36-46c5-8qff). Il termine «ereditato» indica l'assenza di un advisory autonomo per quella riga in questo audit.

| Pacchetto | Gravità e ID | Versione iniziale | Fix e stato | Esposizione |
|---|---|---|---|---|
| `trim` | Alta, T diretto | 0.0.1 | Fix upstream 0.0.3. **Residuo** finché il bundle ufficiale di Decap non lo incorpora o viene sostituito da una build riproducibile con la patch. | Presente nel bundle admin. Elaborazione Markdown, con rischio di blocco del browser su input patologici. Il CMS configurato usa campi testuali. |
| `remark-parse` | Alta, T ereditato | 6.0.3 in due rami | Il range npm termina a 8.0.3. Migrare a un parser successivo nel CMS richiede verificare la pipeline Markdown. **Residuo**. | Confezionato nel bundle admin. Il sito pubblico non usa questa pipeline. |
| `mdast-util-to-hast` | Alta, T ereditato | 4.0.0 in due rami | Il range npm termina a 6.0.2. Serve un aggiornamento a valle o un bundle riprodotto e testato con la correzione T. **Residuo**. | Conversione Markdown nel bundle admin, assente dal rendering editoriale Astro. |
| `remark-rehype` | Alta, T ereditato | 4.0.1 in due rami | Il range npm termina a 5.0.0. Aggiornamento a valle insieme al convertitore. **Residuo**. | Collegamento tra parser e conversione nel bundle admin. |
| `decap-cms-widget-markdown` | Alta, T ereditato | 3.15.0 | L'audit non propone una release corretta compatibile a livello widget. **Residuo**. | Widget incluso nel CMS, assente dalle collezioni configurate. |
| `decap-cms-widget-richtext` | Alta, T ereditato | 3.9.0 | L'audit non propone una release corretta compatibile a livello widget. **Residuo**. | Widget incluso nel CMS, assente dalle collezioni configurate. |
| `decap-cms-app` | Alta, T ereditato | 3.19.0 | Attendere un'app Decap con catena corretta oppure produrre un bundle sostitutivo verificato. **Residuo**. | Il bundle è caricato soltanto dal pannello protetto. |
| `decap-cms` | Alta, T ereditato | 3.19.0 | Ultima versione pubblicata verificata. La correzione della catena SVGO ha rimosso la componente moderata. **Residuo** per T. | La sourcemap del bundle conferma `trim`, `remark-parse`, `remark-rehype` e `mdast-util-to-hast`. Aggiornare solo `trim` in npm non correggerebbe i byte del bundle servito. |
| `css-what` | Moderata, C1 C2 C3 diretti | 7.0.0 e 6.2.2 | **Corretto** con override a 8.1.0, prima versione corretta comune. | Parser CSS nella toolchain SVG. Assente dalla sourcemap del bundle Decap. |
| `css-select` | Moderata, C1 C2 C3 ereditati | 6.0.0 e 4.3.0 | **Risolto nella catena** mantenendo le versioni e usando il parser 8.1.0. | Selettore usato dal tool SVG. Verificata la build. |
| `svgo` | Moderata, C1 C2 C3 ereditati | 4.1.0 e 2.8.4 | **Risolto nella catena** tramite `css-what` 8.1.0. | Ottimizzazione SVG in toolchain Astro/Decap. Il Worker serve gli asset senza elaborare SVG caricati. |
| `svgo-loader` | Moderata, C1 C2 C3 ereditati | 3.0.3 | **Risolto nella catena** tramite parser corretto. | Loader installato con Decap. Non riscontrato nella catena dei moduli serviti al browser. |
| `astro` | Moderata, C1 C2 C3 ereditati | 7.5.0 | **Risolto nella catena** tramite parser corretto. | La compilazione usa il parser aggiornato. In staging si distribuisce output statico, senza un server Astro esposto. |

L'indicazione automatica di downgrade di Decap a 3.16.0 non dimostra che il bundle corrispondente sia corretto per T. Non è stato applicato `npm audit fix --force`. Come contenimento si mantengono pannello privato, sole collezioni a testo semplice, CSP senza script inline sul pannello e build che valida il contenuto. Queste misure non sono una patch del bundle. Riesaminare il residuo prima di estendere l'accesso a collaboratori o di introdurre widget Markdown.

## Sviluppo

| Pacchetto | Gravità e ID | Installato prima | Correzione | Esposizione |
|---|---|---|---|---|
| `@hapi/joi` | Alta, [GHSA-6w3j-5fw6-r9vr](https://github.com/advisories/GHSA-6w3j-5fw6-r9vr), [GHSA-4528-x5fx-h6hg](https://github.com/advisories/GHSA-4528-x5fx-h6hg) | 17.1.1 | Alias npm verso il successore `joi@18.3.2`, verificato nel lockfile e con il proxy locale. Nessuna release successiva nel vecchio namespace. | Validazione del proxy di sviluppo, che non è parte del deploy. |
| `@decap/cli` | Alta, due advisory Joi ereditati | 0.2.0 | Risolta tramite alias al successore. | Processo proxy locale, testato con login, anteprima e scritture nella copia. |
| `decap-server` | Alta, due advisory Joi ereditati | 3.12.0 | Risolta nella stessa catena. | Solo collaudo locale, nessun bind pubblico. |

## Worker, Cloudflare Access e OAuth

- L'edge Cloudflare ha risposto anonimamente `302` verso il tenant Access configurato per home, admin, articolo, copertina, RSS e sitemap, mentre il Worker esistente serve ancora Hello World. Questo controllo reale riguarda la barriera attuale. Le verifiche sul nuovo codice sono locali.
- Il Worker verifica RS256 e JWKS del tenant, issuer, AUD, scadenza, età massima di 24 ore, subject, email e origine esatta. La policy Access decide chi può autenticarsi. In caso di configurazione mancante, token non valido o origine alternativa il Worker rifiuta la richiesta. `run_worker_first` applica il controllo prima degli asset e `preview_urls: false` disabilita gli URL preview del Worker. Dopo il deploy controllare nel pannello domini e route che rimanga soltanto l'host previsto.
- Ogni risposta usa `private, no-store`, `noindex`, `nosniff`, Referrer Policy e Permissions Policy. Il sito usa hash SHA-256 generati per gli script inline Astro. Il pannello permette script soltanto dalla stessa origine, HTTPS verso l'API GitHub, avatar e immagini GitHub e le risorse locali necessarie. Gli stili inline servono a React/Decap. Il callback usa un nonce CSP. Il Worker limita i media a tipi attesi. Evitare regole esterne che forzino la cache del sito o una distribuzione separata di `dist/`.
- OAuth inizia su origine esatta e usa PKCE S256. Il cookie `__Host-` con `Secure`, `HttpOnly`, `SameSite=Lax` contiene stato autenticato con HMAC, verificatore e scadenza di dieci minuti, legati all'identità Access. Il callback verifica stato e identità, cancella il cookie e scambia il codice via POST con GitHub. Il segreto resta nel Worker. Il codice OAuth effimero è parte dell'URL di callback previsto dal protocollo. Il token è consegnato a Decap via messaggio verificato del popup. Nessun token è inserito negli URL dal codice; non abilitare log dei payload, degli header o della query del callback.
- Viene richiesto e accettato soltanto `public_repo`. Se GitHub restituisce permessi più ampi, revocare il consenso all'app e riautorizzarla. Il permesso può coprire altri repository pubblici scrivibili dall'account, oltre a TheRoomGarage. Un collaboratore dedicato con accesso minimo riduce il perimetro. Una GitHub App installata su un solo repository potrebbe essere più granulare con un adattatore dedicato o backend separato. Non è stata introdotta perché il backend Decap attuale usa il flusso OAuth App e il relativo scope.
- Il provider impone la scadenza del proprio token. Il Worker rifiuta un valore di durata già scaduto se restituito e non riceve o usa un refresh token nel browser. Decap usa il token durante la sessione editoriale. Per rientrare dopo scadenza o revoca, eseguire il logout da Decap e rieffettuare l'accesso; per uscire dallo staging usare anche `/cdn-cgi/access/logout`. Per revocare il token si usa GitHub → Settings → Applications. La scadenza Access non revoca da sola l'autorizzazione GitHub.
- **Controllo importante sull'app creata.** Redirect URI e wildcard disabilitato sono coerenti. La voce GitHub «Expire user authorization tokens» è documentata per le **GitHub Apps**. Una GitHub App usa permessi granulari e non restituisce `public_repo` come un'OAuth App. Verificare che «The Room Garage - Staging CMS» sia elencata in *Developer settings → OAuth Apps*. Se compare in *GitHub Apps*, il CMS attuale richiede una OAuth App compatibile e la configurazione delle relative credenziali sull'account. Non dedurre il tipo dal nome o dalla sola casella di scadenza.

[GitHub OAuth e PKCE](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps) · [Scadenza token GitHub App](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/refreshing-user-access-tokens) · [Revoca e scadenza token](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/token-expiration-and-revocation)

## Collaudo e giudizio

- `npm ci` da dipendenze rimosse, build e otto test automatici riusciti. Verificati 53 permalink, 14 record IT/EN, cinque feed, 404, navigazione e interattività a 1440 e 390 px.
- Copertine e font in `dist` coincidono con la baseline `6a4875f`. Sei schermate campione di home, Suzuka e podcast ai due viewport coincidevano pixel per pixel. Axe ha restituito zero violazioni automatiche su quattro pagine campione ai due viewport.
- Decap con proxy locale e Joi aggiornato ha superato login locale, anteprima bilingue, salvataggio senza perdita di campi, nuova bozza e ricompilazione con bozza esclusa. Le scritture si sono svolte soltanto in una copia temporanea.
- Il Worker locale senza configurazione ha restituito 403 per home, admin, script del CMS, un'immagine, RSS, sitemap e inizio OAuth. Test con token e risposta OAuth di prova hanno verificato firma, issuer, AUD, scadenza, stato, scadenza del cookie, origine e rifiuto di scope più ampi. Chromium con identità Access simulata ha confermato che la CSP permette idratazione, lingua, menu, copertina e apertura dell'interfaccia di login Decap.
- `wrangler deploy --dry-run` ha preparato 229 asset ed è terminato senza upload. La preservazione dei binding risulta dal codice di Wrangler e dalla configurazione locale. Verificare le cinque voci dopo un futuro deploy effettivo.
- L'artefatto è idoneo a un **collaudo privato ristretto al proprietario**, previa conferma del tipo di OAuth App, presa in carico del residuo Decap e verifica delle policy/route effettive prima e dopo il primo deploy. Login OAuth reale e scritture sul GitHub del proprietario, token Access reali nel nuovo Worker e rollback online non sono stati eseguiti. Nessun deploy effettivo è stato effettuato.
