# Integrazione fase 13 · Registro storico delle eliminazioni

## Registro e proprietà

`astro-site/editorial/deleted-articles.json` è un registro Git append-only, fuori da `public` e da `dist`. Ogni evento ha slug, identificativo stabile `article:<slug>`, operazione `delete` o `restore`, data UTC dichiarata, commit sorgente e blob Git SHA-1 del JSON. Lo slug è l'identificativo permanente della scheda Decap. Il registro conserva metadati, senza testi o copie degli articoli. È leggibile nel repository pubblico, mentre il validatore blocca la distribuzione del file o del suo marcatore negli artefatti testuali. Per un archivio privato, trattare anche gli slug e il registro come metadati editoriali potenzialmente riservati.

Il primo evento registra retroattivamente `test-redazione-trg`:

| Campo | Valore |
| --- | --- |
| Sorgente | `54c99b298548340ad6f79a261887b9fa1977ab1c` |
| Blob | `cf244d69cdf51c942599fef21f42385f14205fae` |
| Commit eliminazione | `07a4f495a6efdcd68075d02dfa055c19136be301` |
| Data di eliminazione dal commit Git | `2026-12-11T18:04:03.000Z` |

La selezione Astro continua a escludere bozze, ritirati e cancellati. Il validatore confronta lo stato più recente del registro con l'inventario corrente. Quando uno slug è cancellato, rimane noto alla scansione anche se il JSON non esiste più. Quando è recuperato, torna distribuibile secondo il suo stato editoriale e le regole già presenti. Un secondo ritiro o eliminazione non riscrive il passato.

## Controllo Git e limiti

Il job `validate` prende la cronologia completa e verifica ogni commit sull'asse first-parent dal riferimento `fa5f0ff89fb28e48ab80046f11494cf28859be3e`, ultimo commit prima del registro. Il confronto verifica la corrispondenza tra file e operazioni, il blob effettivo, l'ascendenza del commit sorgente, la sequenza e il prefisso immutabile degli eventi. Per il bootstrap verifica anche il commit reale di eliminazione e la data e richiede la presenza della registrazione storica. Il controllo si ripete dal riferimento, quindi un push successivo non rende valido un commit errato introdotto prima. Il job deploy mantiene la dipendenza da validate e fa un secondo controllo degli artefatti.

Il controllo remoto opera dopo l'integrazione sul ramo perché il workflow continua a partire solo su push al ramo protetto. Blocca il rilascio, mentre un blocco obbligatorio del merge richiederebbe una verifica PR e una configurazione separata del ruleset. Eseguire il comando localmente prima del merge e verificare il diff. Il registro è un controllo contro omissioni e riscritture accidentali. Commit autorizzati che cambiano insieme codice di verifica, riferimento e workflow restano nel perimetro di fiducia degli amministratori. La cronologia precedente al riferimento è limitata al caso storico esplicitamente registrato. La data di un evento nuovo è dichiarata dall'operatore, mentre il commit che lo integra è verificabile nella cronologia Git.

## Flusso futuro e PR n. 8

Per un'eliminazione futura creare una PR che rimuova il solo JSON previsto e aggiunga un evento `delete` con il commit base che contiene il blob cancellato e la data UTC. Conservare media e asset. Fare entrare file e operazione nello stesso commit di integrazione. Il commit di integrazione futuro non viene scritto nel suo stesso contenuto: è reperibile dalla cronologia Git. Una seconda eliminazione dopo modifica deve riferire il nuovo blob.

La [PR n. 8](https://github.com/Luigih91/TheRoomGarage/pull/8) resta aperta e intatta. **Non integrarla nella forma attuale.** Dopo approvazione e integrazione del registro, e dopo aver scelto l'architettura riservata, il proprietario potrà autorizzare l'aggiornamento della PR di recupero. Aggiornare allora il ramo della PR sulla nuova base e aggiungere un evento `restore` per lo stesso identificativo e slug. Usare il commit `54c99b298548340ad6f79a261887b9fa1977ab1c`, il blob `cf244d69cdf51c942599fef21f42385f14205fae` e una nuova data UTC. Lasciare intatto l'evento `delete`. Il JSON e il nuovo evento devono entrare nella stessa integrazione, per esempio con squash merge. Nel diff approvato devono comparire solo il JSON e l'evento in append. Rifare build, validazione, prove di visibilità, controllo blob e approvazione. Se il contenuto è riservato, scegliere il repository di destinazione prima di aggiornare la PR pubblica.

Ordine consigliato: revisionare la PR del registro, validarla con il deploy disabilitato dal proprietario se vuole un collaudo senza rilascio, decidere l'architettura di riservatezza, collaudarla con dati fittizi, poi decidere se e dove recuperare l'articolo. [Audit delle alternative](https://github.com/Luigih91/TheRoomGarage/blob/a6677d9/migration/editorial-privacy-audit-phase13-3.md)

## Comandi di verifica

Dalla radice del repository, con cronologia completa e SHA candidato disponibile localmente:

```powershell
$base = 'fa5f0ff89fb28e48ab80046f11494cf28859be3e'
$head = (git rev-parse HEAD).Trim()
node astro-site/scripts/check-deletion-transitions.mjs $base $head
Set-Location astro-site
npm.cmd ci
npm.cmd run build
npm.cmd test
node tests/publishing-lifecycle.mjs
node scripts/check-publishing-output.mjs
npm.cmd audit
npm.cmd audit --omit=dev
npm.cmd exec -- wrangler deploy --dry-run --name trg-private-staging --keep-vars
```

## Esiti

Con Node 22.24.0 e npm 10.9.9: build di **205 pagine**, **26 test superati**, verifica CI del workflow con actionlint, ciclo editoriale e validatore degli artefatti superati. Audit npm completo e di produzione con **zero vulnerabilità**. Wrangler 4.172.1 ha completato il dry-run con **553 asset**. Le fixture Git coprono omissione di un evento, errori poi mascherati da un ripristino nello stesso push, riscrittura o perdita del registro, blob errato, eliminazione storica omessa, ripristino e seconda eliminazione. Le fixture di output coprono lo slug storico isolato nel bundle e il rifiuto di copie del registro, anche rinominate.
