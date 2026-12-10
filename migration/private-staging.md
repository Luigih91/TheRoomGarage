# Collaudo privato di The Room Garage

La nuova app si distribuisce come asset statici con un Worker Cloudflare davanti a tutti gli URL. Cloudflare Access autentica il visitatore. Il Worker verifica autonomamente il JWT Access con le chiavi pubbliche del tenant, un issuer e un'audience fissati, la scadenza, l'identità e l'origine di staging. Se una verifica fallisce, risponde 403 prima di leggere sia l'HTML sia immagini, feed, JavaScript e pannello. Tutte le risposte hanno `Cache-Control: private, no-store` e `X-Robots-Tag`. La build è sempre DEMO e noindex. Una copia dei file statici caricata direttamente su Pages senza quel controllo sarebbe pubblica.

## Attivazione da parte del proprietario

1. Nell'account Cloudflare selezionare un progetto Workers separato, con nome `trg-private-staging` o un nome concordato. Usare esclusivamente il suo `workers.dev`, senza aggiungere route, custom domain o DNS. Lasciare disattivati i Preview URLs alternativi. L'URL ha la forma `https://<worker>.<sottodominio-account>.workers.dev`.
2. Nella gestione del dominio `workers.dev` attivare **Cloudflare Access** per quell'host e per tutte le route. Impostare una policy Allow sugli indirizzi nominativi autorizzati al collaudo, con OTP via e-mail o un identity provider già approvato. Escludere policy Bypass o Everyone. Dal dettaglio dell'applicazione recuperare issuer e audience (AUD). La configurazione è fail-closed anche se un Worker vuoto o con variabili mancanti viene inizializzato prima che Access sia attivo.
3. Per il pannello creare, nell'account GitHub del proprietario, una **OAuth App separata per staging**. Come Homepage URL usare l'origine privata; come Authorization callback URL usare esattamente `https://<worker>.<sottodominio-account>.workers.dev/oauth/callback`. Usare un collaboratore con i permessi minimi necessari e autenticazione a due fattori. Decap richiede `public_repo` per il workflow su questo repository pubblico. Il consenso OAuth riguarda anche gli altri repository pubblici sui quali l'account ha diritti di scrittura: controllare le autorizzazioni dell'account e revocare l'app a fine collaudo se non serve più. Non richiedere lo scope più ampio `repo`. Access protegge lo staging, mentre la visibilità del repository GitHub resta governata dalle sue impostazioni.
4. Nell'ambiente del Worker configurare le variabili indicate sotto. Il segreto GitHub va impostato come **Secret** e non come variabile pubblica. Il proxy OAuth usa un callback esatto, PKCE S256, uno stato di sessione in cookie Secure/HttpOnly con vita breve e abbina il callback all'identità Access. Il token è trasmesso solo al popup del pannello sulla stessa origine e usato da Decap nel browser. Eseguire il logout da Decap e Access su dispositivi condivisi.
5. Con un checkout del solo ramo `migration-independent-hosting` e Node compatibile, entrare in `astro-site/`, eseguire `npm ci`, `npm run build` e `npm test`. Per validare il pacchetto senza caricarlo usare `npx wrangler deploy --dry-run`. Dopo aver configurato Access e le variabili, il proprietario può eseguire `npx wrangler deploy` in un ambiente già autenticato nel proprio account. La configurazione disabilita gli URL preview del Worker. Il deploy è manuale e non collega automaticamente PR, rami o `main` al provider.
6. In finestra anonima provare home, `/admin`, una copertina, `/api/rss.xml` e un deep link articolo. Tutti devono condurre alla challenge Access o restituire un rifiuto, senza contenuto privato. Verificare anche la negazione con un account fuori policy. Accedere come proprietario autorizzato, verificare gli URL e condividere soltanto l'URL `workers.dev` con i collaudatori ammessi. Se un percorso è accessibile senza login, sospendere il collaudo e correggere host, policy e audience.

| Nome | Dove trovarlo e dove impostarlo |
|---|---|
| `STAGING_ORIGIN` | Origine HTTPS esatta `workers.dev`, senza slash finale. Variabile del Worker. |
| `ACCESS_ISSUER` | `https://<team>.cloudflareaccess.com`, senza slash finale. Variabile del Worker. |
| `ACCESS_AUD` | Audience dell'applicazione Access per l'host di staging. Variabile del Worker. |
| `GITHUB_CLIENT_ID` | ID della OAuth App di staging. Variabile del Worker. |
| `GITHUB_CLIENT_SECRET` | Segreto della stessa OAuth App. Secret del Worker. |

## Flusso editoriale

Accedere prima a Cloudflare Access, poi a GitHub dal pannello `/admin`. Creare una nuova scheda con uno slug permanente, copertina raster locale, credito, testi e metadati in italiano e inglese. La preview nel pannello mostra entrambe le versioni. Il campo `draft` esclude il documento da HTML e feed, anche se il file è sul ramo. Il workflow Decap su GitHub salva la bozza mediante pull request verso `migration-independent-hosting`. Verificare sempre base e diff su GitHub. Cambiare lo stato editoriale in `review` o `demo` per includere la scheda nella build privata. Solo il proprietario decide se approvare la richiesta verso il ramo di migrazione. Ricompilare e ridistribuire lo staging da quel ramo. Lo stato `scheduled_at` è un promemoria e non pianifica una pubblicazione. Per controllare una bozza esclusa dalla build usare l'anteprima redazionale, senza creare deployment pubblici per i rami di lavoro.

Il validatore confronta i JSON con lo schema Decap a ogni build, verifica forma dei campi, riferimenti locali, slug, categorie e fonti HTTPS. Se un campo archivistico manca dallo schema, la build si ferma prima che venga prodotta una versione incoerente. Il pannello controlla il nome del file al salvataggio per impedire rinomine accidentali. Nella collezione Podcast, caricare un MP3 autorizzato e inserire lunghezza effettiva in byte e durata, oltre a titolo e descrizione bilingui. Il feed resta dimostrativo fino all'approvazione.

### Collaudo in isolamento

Per provare l'editor senza GitHub, fare una copia temporanea contenente `astro-site/` e `migration/` senza `.git`, `node_modules` o file di ambiente. Installare con `npm ci` nella copia. Dalla radice della copia eseguire `node astro-site/node_modules/decap-server/dist/index.js`. Da `astro-site/` della copia eseguire `PUBLIC_DECAP_MODE=local npm run dev -- --host localhost --port 4342`. Aprire `http://localhost:4342/admin`. Il proxy scrive solo nel filesystem della copia. In modalità locale Decap usa il salvataggio semplice e non crea pull request. Non usare questa configurazione sullo staging. Con Playwright e Chromium, `node tests/cms-local.mjs <copia-temporanea>` esercita le schermate del pannello e controlla i JSON salvati. Il collaudo locale non equivale a login GitHub reale, scrittura mediante OAuth o verifica dell'Access Cloudflare in produzione.

Prima dell'apertura privata, rieseguire l'audit dei pacchetti e verificare sul ramo gli avvisi applicabili alla toolchain e al bundle del CMS. I campi di testo non usano widget Markdown o HTML. Il runtime del sito serve asset statici e non espone un servizio di ottimizzazione immagini.

## Costi e rollback

Workers e Access hanno livelli gratuiti soggetti alle quote e condizioni dell'account. GitHub OAuth Apps e Decap non aggiungono un canone per questa configurazione. Il costo previsto per un collaudo a basso traffico entro quote è **€0**, escluso qualsiasi piano già in uso o eventuale superamento quote. Confermare i limiti correnti prima di attivare e mantenere il piano gratuito. Nessun servizio newsletter, provider sportivo a pagamento o acquisto DNS è necessario. Per tornare indietro usare il rollback di versione del Worker o ridistribuire il commit precedente, mantenendo la stessa app Access. Per chiudere l'anteprima disabilitare la route `workers.dev` e revocare l'OAuth App o il consenso.

- [Cloudflare — workers.dev e protezione Access](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/)
- [Cloudflare — convalida dei token Access](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/validating-json/)
- [Cloudflare — limiti Workers](https://developers.cloudflare.com/workers/platform/limits/)
- [GitHub — OAuth Apps e PKCE](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps)

## Verifiche della fase 4

- Compilazione statica e sette test automatici riusciti. Chromium ha verificato tutti i 53 URL in 1440 e 390 px, lingua, navigazione, lightbox, sessioni GP, animazioni, 404 e cinque feed.
- Decap con proxy locale ha caricato i contenuti da una copia isolata. La prova ha salvato una modifica SEO di Suzuka conservando tutti gli altri campi preesistenti, visualizzato l'anteprima inglese e creato una nuova bozza bilingue con copertina. La nuova build ha recepito il SEO e omesso la route della bozza.
- Wrangler ha validato il pacchetto in dry-run. Il Worker locale senza configurazione ha restituito 403 per home, admin, script del CMS, immagine, RSS e inizio OAuth. Verifica delle firme e callback GitHub testati con chiavi di prova e risposta token simulata.
- Axe non ha rilevato violazioni automatiche su home, Suzuka, podcast e GP 1 a entrambe le larghezze. Rimane utile il collaudo umano con tecnologie assistive.
- JavaScript HTTP a cache fredda rispetto a `6b0ff72`, misurato in Chromium locale: 174387 → 146851 byte sulla home, 174387 → 137166 su Suzuka e 174387 → 0 sul 404. Le pagine interattive idratano il solo ingresso della route, con codice condiviso ove opportuno.
- L'audit npm di produzione, dopo l'aggiornamento di Astro, riporta 13 segnalazioni dipendenti, di cui 8 alte e 5 moderate, nessuna critica. Gli avvisi residui riguardano il bundle Decap e strumenti di elaborazione come SVGO. Riesaminare il perimetro e gli aggiornamenti prima dell'attivazione, senza considerare il risultato un audit di sicurezza completo.
