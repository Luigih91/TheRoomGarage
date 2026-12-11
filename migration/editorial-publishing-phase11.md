# Fase 11 · Flusso editoriale e aggiornamento dello staging privato

## Audit e comportamento introdotto

Decap usa le etichette della pull request GitHub per **Bozze → In revisione → Pronto**. Queste etichette non aggiornano il JSON. Prima della fase 11, `editorial_status` ammetteva solo `demo`, `draft` e `review`: Astro escludeva soltanto `draft`, quindi un `review` già nel ramo base poteva comparire in pagina, sitemap e feed. Il merge di un articolo con `draft` lo lasciava invece invisibile. `published` non passava il contratto di build.

**Visibilità dopo la pubblicazione** descrive ora l'effetto sul sito privato una volta approvata e integrata la modifica. Per un nuovo articolo il valore iniziale è **Visibile dopo il merge** (`published`): il redattore usa normalmente solo le colonne Decap. Il pulsante di pubblicazione richiede la colonna **Pronto** e una visibilità valida. L'azione comporta il merge del ramo Decap sul ramo configurato. La versione privata diventa visibile con un deploy successivo. Lo stato **Ritirato** (`withdrawn`) rimuove l'articolo dalla build successiva dopo lo stesso flusso di approvazione. I valori `draft` e `review` restano leggibili per le bozze precedenti e sono esclusi.

Home, categorie, autori e permalink condividono la stessa selezione. Il filtro dei JSON avviene prima della compilazione dei moduli client. La verifica della build controlla route, bundle client, sitemap e feed. Il feed articoli e le sezioni indicizzano soltanto gli articoli pubblicati. Il podcast resta fuori dal nuovo flusso.

I 14 articoli originali conservano i permalink e l'indicazione **DEMO** nell'anteprima privata. Sono esclusi da sitemap e RSS editoriali. Il CMS respinge la modifica di visibilità delle demo e il comando di pubblicazione su una demo. Il validatore confronta l'inventario protetto con l'inventario di migrazione e blocca build con una demo mancante o riclassificata. Gli asset restano in archivio e gli URL diretti degli asset nello staging rimangono dietro Access. Lo staging e il repository hanno confini distinti: materiali riservati o inediti non dovrebbero essere caricati in un repository pubblico.

## Operazioni redazionali

1. **Creare e salvare.** Compilare i contenuti IT ed EN, selezionare la copertina e usare **Salva**. Decap apre una PR con base `migration-independent-hosting`. Una nuova bozza rimane nel ramo `cms/…` e non contribuisce alla build di staging.
2. **Revisionare e pubblicare.** Spostare la scheda in **In revisione**, verificare il diff e infine spostarla in **Pronto**. Il proprietario può confermare **Pubblica** in Decap quando autorizza il merge. L'etichetta **Pronto** indica lo stato redazionale. Se occorre una seconda approvazione indipendente, applicare la regola di revisione di GitHub sul ramo.
3. **Modificare un articolo pubblicato.** Aprire l'articolo, mantenere lo slug, salvare e approvare la nuova PR. Lo staging mostra la revisione precedente fino al rilascio del nuovo commit.
4. **Ritirare.** Selezionare **Ritirato**, salvare e approvare. La build successiva elimina route e riferimenti. Il JSON e le immagini restano disponibili per eventuale ripubblicazione e recupero.
5. **Eliminare definitivamente.** La cancellazione diretta resta disabilitata in Decap perché il backend può scrivere direttamente sul ramo base. Per un articolo non DEMO già ritirato, creare un ramo di lavoro da `migration-independent-hosting`, controllare l'esatto percorso e aprire una PR che rimuova solo il relativo JSON. La conferma è l'approvazione esplicita del diff da parte del proprietario. Conservare illustrazioni e altri asset. Per il recupero, annullare il commit di eliminazione tramite una nuova PR oppure ripristinare il file dalla cronologia GitHub e sottoporre la ripubblicazione allo stesso flusso.

## GitHub Actions e Cloudflare

Il file `.github/workflows/private-staging.yml.disabled` è un modello inattivo: GitHub Actions non lo esegue. Prevede solo push al ramo esatto del repository, ambiente dedicato, `GITHUB_TOKEN` in sola lettura, checkout senza persistenza delle credenziali, installazione da lockfile, validazione, build, test, controllo dell'output, audit e dry-run. Il deploy reale richiede inoltre la variabile dell'ambiente `TRG_PRIVATE_DEPLOY_ENABLED=true`. La concorrenza è serializzata per Worker, con il deploy in corso lasciato terminare. Prima del rilascio, il job salta le revisioni che il ramo ha già superato. Il comando usa lo stesso Worker, `--keep-vars` e la configurazione esistente. `keep_vars`, Access, JWT, OAuth, PKCE, CSP e noindex non sono stati modificati.

Dopo approvazione, prima di rinominare il modello in `.yml`:

1. Impostare le regole del ramo affinché le modifiche passino attraverso PR revisionate e impedire push diretti nella configurazione scelta. GitHub Actions reagisce a un push e non può distinguere autonomamente un merge approvato da un push diretto autorizzato. Se il piano o il numero di revisori non permette di applicare la regola, mantenere il rilascio manuale.
2. Creare l'ambiente GitHub `trg-private-staging`, limitare il ramo di deploy e, dove supportato, richiedere approvazione dell'ambiente. Configurare `CLOUDFLARE_API_TOKEN` e `CLOUDFLARE_ACCOUNT_ID` come secret dell'ambiente. Il token va limitato all'account di staging e a **Workers Scripts: Edit**, senza permessi DNS, Access o Zone. Verificare le capacità di restrizione del token: il permesso Cloudflare può coprire più script dello stesso account. Le variabili OAuth e Access restano nei binding del Worker.
3. Rinominare il modello mentre la variabile di deploy è assente o falsa, controllare il primo run di sola validazione e conservare il **Version ID** attivo. Attivare il deploy soltanto dopo l'approvazione.
4. Per il rollback, disabilitare il deploy automatico, controllare che non siano in corso altri rilasci e usare `npm.cmd exec -- wrangler rollback <VERSION_ID_PRECEDENTE> --name trg-private-staging`. Verificare nuovamente home, CMS, asset, Access e binding. La cronologia Git e la versione del Worker sono distinte.

Per traffico limitato, si possono utilizzare le quote gratuite disponibili di Cloudflare Workers, Zero Trust e GitHub Actions. I runner standard sono gratuiti per i repository pubblici. Nei repository privati, minuti e regole disponibili dipendono dal piano. L'abilitazione di una pipeline non richiede un servizio separato. Se le quote o le regole necessarie non sono disponibili, mantenere il rilascio manuale. [GitHub Actions e costi](https://docs.github.com/en/billing/concepts/product-billing/github-actions) · [Cloudflare Workers e limiti](https://developers.cloudflare.com/workers/platform/limits/)

## Proposta per la pubblicazione programmata

`scheduled_at` è informativo. Una fase separata può usare un workflow GitHub periodico, configurato dalla default branch solo dopo autorizzazione, oppure un trigger Cloudflare isolato. Si raccomanda di memorizzare un istante ISO 8601 con offset, mostrare l'ora **Europe/Rome** nel CMS e confrontare in UTC. Un'ora inesistente al cambio primaverile va rifiutata. Per un'ora duplicata al cambio autunnale occorre selezionare esplicitamente l'offset. Il job dovrebbe rileggere PR, base, SHA della testa, stato **Pronto**, approvazione corrente, visibilità e inventario DEMO prima del merge. Una cancellazione o un nuovo commit deve invalidare l'approvazione precedente. Usare l'atteso head SHA per l'idempotenza e definire una finestra di tolleranza oltre la quale occorre conferma manuale.

I cron GitHub dipendono dalla default branch e possono subire ritardi, quindi non sono adatti a garantire il minuto esatto. Un job ogni 15 minuti corrisponde a circa 2.880 esecuzioni mensili in un mese di 30 giorni. Valutare quota di minuti e operazioni prima dell'attivazione, oppure avviare build e deploy soltanto quando una PR approvata diventa esigibile. La soluzione richiede credenziali di scrittura GitHub ristrette al repository e regole di revisione compatibili. Nessuna schedulazione è abilitata. [GitHub Actions e schedule](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule)

## Verifica e prossimi passi

La build genera **205 pagine**. Su Linux con Node 22.24.0 e npm 10.9.9 sono riusciti **17 test Node**. Gli audit completo e di produzione rilevano **zero vulnerabilità**. Il dry-run Wrangler 4.172.1 include **552 asset** e il binding `ASSETS`.

La suite Node comprende i test di validazione, protezioni editoriali e regressioni Access/JWT, OAuth/PKCE, CSP e workerd. Il ciclo Astro è provato con sei build isolate per bozza nel ramo, revisione, pubblicazione, aggiornamento, ritiro e cancellazione. Comprende un articolo bilingue con immagine, homepage, categoria F1, sitemap, RSS e bundle client. La prova Chromium usa il bundle reale di Decap e un backend GitHub simulato per i salvataggi. La pubblicazione è simulata a livello di contenuto integrato in una copia isolata. La PR reale n. 1 resta aperta e non viene modificata.

Da PowerShell, nella radice di una copia pulita, usare Node 22.24.0 e npm 10.9.9:

```powershell
if (git status --porcelain) { throw 'Salva le modifiche locali prima di proseguire.' }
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
node tests/publishing-lifecycle.mjs
if ($LASTEXITCODE -ne 0) { throw 'Test del ciclo editoriale fallito.' }
node scripts/check-publishing-output.mjs
if ($LASTEXITCODE -ne 0) { throw 'Verifica della visibilità fallita.' }
npm.cmd audit
if ($LASTEXITCODE -ne 0) { throw 'Audit da verificare.' }
npm.cmd audit --omit=dev
if ($LASTEXITCODE -ne 0) { throw 'Audit di produzione da verificare.' }
$env:WRANGLER_SEND_METRICS = 'false'
npm.cmd exec -- wrangler deploy --dry-run --name trg-private-staging --keep-vars
if ($LASTEXITCODE -ne 0) { throw 'Dry-run fallito.' }
```

Per il collaudo reale dopo approvazione, distribuire prima la fase 11 sullo staging con la [guida Windows](deploy-windows.md). Verificare Access da anonimo e accedere a Decap. Aprire la PR n. 1 e confrontare base, slug, contenuto bilingue e asset. Se il JSON ha ancora `draft` o `review`, con il consenso del proprietario scegliere **Visibile dopo il merge** e salvare l'aggiornamento della stessa PR. Tornare in **Pronto**, controllare il diff e confermare la pubblicazione soltanto quando autorizzata. Con automazione ancora inattiva, distribuire manualmente l'ultima build del ramo privato e verificare la pagina, categoria e feed. Durante la fase 11 la PR n. 1 resta intatta.

## File della fase

- `astro-site/public/admin/` — configurazione, protezioni e inventario DEMO.
- `astro-site/astro.config.mjs`, `astro-site/scripts/` e renderer Astro — selezione degli articoli prima della compilazione, validazione, permalink, sitemap, RSS e testi di stato.
- `astro-site/tests/` — contratto editoriale, ciclo isolato e compatibilità Decap.
- `.github/workflows/private-staging.yml.disabled` — modello inattivo per GitHub Actions.
- `migration/editorial-publishing-phase11.md` — rapporto e procedure. Lo SHA del commit che contiene il rapporto è disponibile con `git log -1 -- migration/editorial-publishing-phase11.md`.
