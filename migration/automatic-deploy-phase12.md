# Fase 12 · Deploy automatico dello staging privato

## Audit e configurazione

Base di partenza `08fdb934b3dd390984af58c03ba9747517b7d737`. Il riquadro di pubblicazione Decap integra le modifiche approvate in `migration-independent-hosting` e il push risultante può avviare Actions. Il workflow attivo `.github/workflows/private-staging.yml` sostituisce il modello `.yml.disabled`. Il workflow e questo rapporto sono gli unici file della fase.

Il modello precedente combinava controlli e deploy nello stesso job. Il nuovo workflow usa due job:

- **validate** usa Node 22.24.0, npm 10.9.9 e il lockfile. Esegue `npm ci`, build con validazione del contenuto, test Node e ciclo editoriale isolato, audit completi e di produzione, controllo di sitemap/RSS/visibilità e dry-run Wrangler con le dipendenze fissate. Il job non riceve i secret Cloudflare.
- **deploy** dipende dal successo di `validate` e richiede `TRG_PRIVATE_DEPLOY_ENABLED == 'true'`. Il marcatore `[validate-only]` nel messaggio del commit di testa disabilita comunque il deploy per quel run. Il job ricompila lo stesso SHA in un runner separato, ricontrolla l'output e verifica la punta remota immediatamente prima del passo di deploy. Il Worker è fissato a `trg-private-staging` e il comando include `--keep-vars`. Sono serializzati i job di deploy dello stesso Worker, con `cancel-in-progress: false`.

Il trigger accetta solo push sul ramo di migrazione nel repository previsto. Non ci sono trigger da fork, pull request esterne, `pull_request_target` o `workflow_run`. `GITHUB_TOKEN` dispone di `contents: read`, checkout senza persistenza delle credenziali, autosalvataggio cache disattivato. Checkout 7.0.1 e Setup Node 7.2.0 sono fissate alle SHA ufficiali e usano il runtime Node 24 delle Actions. I comandi del progetto usano Node 22. Non viene caricato un artifact della build privata sul repository pubblico. Il bundle è ricompilato dal lockfile sullo stesso SHA. Il codice e la configurazione Cloudflare esistenti restano invariati.

### Credenziali e limiti di fiducia

I secret *repository* `CLOUDFLARE_API_TOKEN` e `CLOUDFLARE_ACCOUNT_ID` sono referenziati esclusivamente nell'ultimo passo. Nessun segreto di runtime viene passato alle opzioni Wrangler. Il token dichiarato dall'utente, con **Script Workers: Modifica** e limitato all'account, corrisponde al permesso richiesto per il deploy Worker. La fase 12 non valida il token contro Cloudflare e non aggiunge scope, inclusi Access, DNS o Zone. Un eventuale errore di autorizzazione al rilascio va diagnosticato prima di cambiare i permessi. `--keep-vars` preserva le variabili esistenti e la versione fissata di Wrangler mantiene i binding segreti durante il deploy.

I repository secret sono disponibili ai workflow che un utente con scrittura sui rami attendibili può introdurre. La separazione dei job elimina il passaggio delle credenziali al job di validazione di questo workflow. Il ruleset di `main` non protegge il ramo di migrazione. Prima di abilitare il deploy, verificare gli utenti con accesso in scrittura, revisionare le modifiche ai workflow e valutare un ambiente GitHub protetto per spostare i secret dietro un vincolo di ramo e, dove disponibile, un revisore. La regola attuale accetta anche push diretti di utenti autorizzati. Decap fornisce il merge della PR, mentre la presenza di un'approvazione GitHub indipendente dipende dalle regole del ramo e dai revisori configurati. Un controllo della punta riduce i rilasci obsoleti, con una finestra residua se il ramo cambia durante l'upload. La concorrenza Actions non comprende deploy o rollback manuali.

### Avvio manuale

Il workflow usa `push`. `workflow_dispatch` richiede la presenza del workflow nel ramo predefinito e **Run workflow** non è un'opzione per questa configurazione. Il cambio di variabile non genera un run. Un nuovo push mirato, anche con commit vuoto, avvia il workflow senza toccare `main`. Il commit iniziale porta `[validate-only]`: il job di deploy deve risultare saltato anche se la variabile venisse cambiata prima dell'esecuzione.

## Primo rilascio dopo approvazione

1. Aprire il primo run nel tab **Actions** e verificare `validate: success`, `deploy: skipped`. Nel pannello Cloudflare, annotare il **Version ID** attivo e verificare che Access continui a richiedere autenticazione per home, CMS e asset.
2. Quando autorizzato, impostare manualmente la repository variable `TRG_PRIVATE_DEPLOY_ENABLED` a `true`. Lasciare intatti gli altri segreti. Da una copia pulita, in PowerShell, eseguire:

```powershell
git switch migration-independent-hosting
git pull --ff-only origin migration-independent-hosting
git commit --allow-empty -m "Run approved private staging deployment"
git push origin HEAD:refs/heads/migration-independent-hosting
```

3. Controllare che il run corrisponda al nuovo SHA, che entrambi i job riescano, e annotare la nuova versione Cloudflare. Da anonimo verificare che home, CMS e una risorsa rispondano con Access. Con un account ammesso verificare sito, cambio lingua e pagina articolo.

## Collaudo editoriale successivo, da autorizzare

- Aprire in Decap un articolo già pubblicato, modificare una frase mantenendo lo slug, salvare e controllare che la PR punti al ramo di migrazione. Spostarla in **In revisione**, poi **Pronto**. Dopo revisione, **Pubblica** avvia tramite Decap il merge della PR verso il ramo di migrazione. Una semplice transizione di colonna non esegue il merge. Il push risultante deve avviare Actions e aggiornare lo staging.
- Per il ritiro, selezionare **Ritirato**, approvare la nuova PR e attendere il run. Con sessione Access verificare assenza da homepage e categorie, permalink 404, assenza da sitemap e feed RSS generale e di sezione.
- Per l'eliminazione, aprire una PR separata che rimuova solo il JSON dell'articolo già ritirato. Tenere immagini e asset. Dopo approvazione e merge, verificare l'assenza del contenuto. Per recuperarlo, aprire una PR che annulli il commit di eliminazione e controllare lo stato di visibilità prima di un ulteriore rilascio.

## Rollback

Mettere manualmente la variabile a `false`, controllare le esecuzioni in corso e annullare eventuali deploy pendenti prima di procedere. Una modifica della variabile non interrompe un passo già avviato. Da `astro-site` con un account Cloudflare autorizzato:

```powershell
npm.cmd exec -- wrangler deployments list --name trg-private-staging
$version = Read-Host 'Version ID precedente'
npm.cmd exec -- wrangler rollback $version --name trg-private-staging
npm.cmd exec -- wrangler deployments list --name trg-private-staging
```

Verificare Access da anonimo e contenuto da autenticato. Il rollback non annulla i merge GitHub. Correggere il ramo con una PR di revert prima di riattivare l'automazione, se il commit che ha causato il problema è ancora in testa.

## Costi e riferimenti

I runner standard GitHub-hosted sono gratuiti per il repository pubblico con le condizioni di GitHub. Il workflow non archivia la build come artifact. Workers e Zero Trust restano sulle quote del piano esistente. Per Workers Free, Cloudflare documenta 100.000 richieste al giorno, soggette anche a limiti di CPU, asset e altre risorse. Senza rollout non vengono consumate risorse aggiuntive per il Worker. [Costi GitHub Actions](https://docs.github.com/en/billing/concepts/product-billing/github-actions) · [Limiti Workers](https://developers.cloudflare.com/workers/platform/limits/) · [Requisiti di workflow_dispatch](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#workflow_dispatch)

## Verifiche della fase

Il commit di attivazione è `445fc0884160a2a2e1971dbd3a0480ea01c09fe2`. La verifica locale con Node 22.24.0, npm 10.9.9 e Wrangler 4.172.1 ha completato `npm ci`, build di **206 pagine**, **17 test**, ciclo editoriale isolato, verifica di sitemap, RSS e visibilità, audit completo e di produzione con **zero vulnerabilità**, e dry-run con **555 asset** e binding `ASSETS`. `actionlint` non ha segnalato errori.

La modalità con variabile `false` è quella indicata dal proprietario. La sessione GitHub ha ricevuto HTTP 403 dalla lettura delle repository variables. Il marcatore `[validate-only]` sul commit iniziale garantisce il blocco del deploy indipendentemente da quella lettura. Non sono state modificate variabili, credenziali, regole GitHub o configurazioni Cloudflare.

Il [primo run GitHub Actions](https://github.com/Luigih91/TheRoomGarage/actions/runs/48781946230), avviato dal push di attivazione, è terminato con **validate: success** e **deploy: skipped**. I log confermano 206 pagine, 17 test, zero vulnerabilità nei due audit e dry-run con 555 asset. Nei log del job non compaiono le variabili `CLOUDFLARE_API_TOKEN` o `CLOUDFLARE_ACCOUNT_ID`. Nessun passo ha chiamato il deploy autenticato. Prima e dopo il run, home, CMS e una risorsa del Worker hanno restituito HTTP 302 da anonimo. Il Version ID attivo va verificato dal proprietario nel pannello Cloudflare: questa sessione ha verificato l'assenza di un deploy da Actions e il comportamento anonimo, mentre il pannello richiede accesso all'account.
