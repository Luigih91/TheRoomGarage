# Fase 12.1 · Environment protetto per lo staging

Ramo di lavoro: `phase-12-1/protected-staging-deploy`. Destinazione: `migration-independent-hosting`. Base verificata: `2dd541a26e20cab82c809ea92af23beefc429e40`. Questo rapporto sostituisce le istruzioni della fase 12 che prevedevano un push diretto sul ramo di migrazione.

## Modifica e verifiche GitHub

Il solo job `deploy` di `.github/workflows/private-staging.yml` usa `environment: trg-private-staging`. I riferimenti a `CLOUDFLARE_API_TOKEN` e `CLOUDFLARE_ACCOUNT_ID` rimangono nel singolo passo Wrangler del job di rilascio. `validate` non dichiara un environment e non riceve i secret Cloudflare. Il deploy richiede il successo di `validate`, la variabile `TRG_PRIVATE_DEPLOY_ENABLED=true` e un commit senza il marcatore `[validate-only]`. Restano il checkout allo SHA esatto, `contents: read`, la serializzazione del rilascio, la verifica che lo SHA sia ancora la punta remota e il comando `wrangler deploy --name trg-private-staging --keep-vars`.

L'API GitHub ha confermato il ruleset sul solo ramo di migrazione, con protezione da cancellazione e force push, PR obbligatoria, zero approvazioni richieste e lista bypass vuota. L'environment ammette esclusivamente il ramo `migration-independent-hosting`, usa la protezione del ramo e ha il bypass amministratori disattivato. Lo spostamento dei secret dall'ambito repository all'ambiente e il valore `false` sono stati comunicati dal proprietario. La configurazione e i valori dei secret non sono stati cambiati.

Il workflow si avvia solo per push sul ramo autorizzato nel repository previsto. Le PR e i fork non hanno un trigger che consenta a questo workflow di richiedere l'environment. La protezione dell'ambiente delimita i ref, mentre l'autorizzazione a integrare modifiche dei workflow rimane un confine di fiducia. Con zero approvazioni obbligatorie e senza revisore dell'ambiente, una persona autorizzata a integrare una PR sul ramo può introdurre un workflow che richiede i secret dell'environment. Prima di ogni merge che tocca `.github/workflows/`, esaminare il diff e le azioni richiamate. Per una barriera indipendente valutare in futuro una revisione obbligatoria dei workflow o dell'environment, se compatibile con piano e numero di revisori. La fase 12.1 non cambia questi controlli.

## Compatibilità Decap

Il backend configurato usa una PR su `migration-independent-hosting`. Con **Pubblica**, Decap invoca l'API GitHub di merge della PR indicando lo SHA della testa e il metodo configurato. GitHub permette `squash` sul repository e nel ruleset. Una PR pronta, integrabile e pubblicata da un account con autorizzazione di scrittura può quindi essere integrata rispettando il ruleset. Decap elimina eventualmente il ramo della bozza `cms/…`, che è fuori dal ruleset del ramo di migrazione.

Il bundle Decap tenta in alcuni casi un aggiornamento diretto del ramo come fallback di un merge che riceve HTTP 405. Il ruleset senza bypass deve respingere quella scrittura. Se il merge via Decap viene respinto, verificare la PR e i suoi conflitti o requisiti su GitHub e, se approvata, usare il merge della PR su GitHub. Non allentare il ruleset. La compatibilità è stata verificata sul codice di Decap e sulla configurazione GitHub, senza eseguire un merge reale.

## Merge e primo rilascio

1. Il proprietario esamina la PR della fase 12.1 e conferma che `TRG_PRIVATE_DEPLOY_ENABLED` sia ancora `false`. Dopo approvazione, integra la PR verso `migration-independent-hosting`. Il push risultante deve far partire **Private staging**. Nella scheda Actions, controllare che lo SHA coincida con quello integrato, `validate` termini con successo e `deploy` risulti `skipped`. Verificare che il Version ID Cloudflare non cambi.
2. Quando pronto a un rilascio reale, annotare il Version ID del Worker attivo. Preparare una nuova PR approvabile verso `migration-independent-hosting`, oppure salvare, revisionare e portare in **Pronto** una modifica di prova tramite Decap. Evitare altre integrazioni durante il collaudo.
3. Solo dopo l'approvazione al rilascio, impostare manualmente `TRG_PRIVATE_DEPLOY_ENABLED=true`, quindi integrare la nuova PR. Con Decap, il comando **Pubblica** è l'azione che integra la PR. Il messaggio del commit integrato non deve contenere `[validate-only]` o marker che saltano CI. Verificare che entrambi i job riescano e che il nuovo Version ID sia quello del solo Worker `trg-private-staging`. Controllare Access da anonimo e contenuto da autenticato. Cambiare la variabile da sola non avvia il workflow.

## Rollback

Mettere la variabile a `false`, controllare le esecuzioni pendenti e attendere o fermare in sicurezza un eventuale rilascio già partito. La modifica della variabile non interrompe un passo in esecuzione. Dalla directory `astro-site`, con l'account Cloudflare autorizzato:

```powershell
npm.cmd exec -- wrangler deployments list --name trg-private-staging
$version = Read-Host 'Version ID precedente'
npm.cmd exec -- wrangler rollback $version --name trg-private-staging
npm.cmd exec -- wrangler deployments list --name trg-private-staging
```

Verificare Access e il contenuto ripristinato. Se il ramo contiene la modifica da annullare, aprire una PR di revert prima di riattivare l'automazione. Il rollback Cloudflare cambia la versione attiva, mentre la cronologia GitHub resta separata.

## Collaudo della fase

Il test del nuovo workflow è locale. Poiché il trigger è limitato ai push sul ramo di migrazione, aprire la PR da questo ramo di lavoro non avvia il workflow di deploy. Il controllo remoto `validate: success` e `deploy: skipped` resta da eseguire dopo il merge autorizzato, con la variabile a `false`.

Risultati con Node **22.24.0**, npm **10.9.9** e Wrangler **4.172.1**: build **206 pagine**, **17 test superati**, ciclo editoriale isolato e verifica di sitemap, RSS e visibilità superati. Audit completo e di produzione con **zero vulnerabilità**, dry-run riuscito con **555 asset** e binding `ASSETS`. `actionlint` non ha segnalato errori. Il controllo strutturale ha confermato trigger circoscritto, environment del solo job `deploy`, separazione dei riferimenti ai secret e requisito della variabile.
