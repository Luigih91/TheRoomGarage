# Fase 13.1 · Validazione degli artefatti editoriali

## Causa

Il validatore confrontava il testo dei soli file `dist/_astro/*.js` con `JSON.stringify(slug)`. Quest'ultimo usa virgolette doppie. Il minificatore osservato può emettere template literal con backtick. Un contenuto ritirato in un chunk con una serializzazione diversa poteva quindi sfuggire al controllo. L'audit della fase 13 ha verificato l'assenza dell'articolo nei file reali con una ricerca indipendente.

Il proprietario ha completato la cancellazione reale con il merge della PR n. 6. Il [run Private staging n. 6](https://github.com/Luigih91/TheRoomGarage/actions/runs/48843195237) risulta riuscito dopo il commit `07a4f495a6efdcd68075d02dfa055c19136be301`. La verifica autenticata sul sito è stata effettuata dal proprietario. La fase 13.1 usa soltanto dati fittizi e build locali per il collaudo.

## Controllo introdotto

`check-publishing-output.mjs` continua a confrontare i permalink generati con l'inventario pubblicabile e a verificare sitemap e RSS. Delega la scansione ricorsiva di `dist` a `editorial-artifact-scan.mjs`.

- Per JavaScript, MJS e CJS, il parser analizza il valore delle stringhe. Copre delimitatori doppi, singoli e backtick, escape JavaScript, concatenazioni statiche e template con interpolazioni statiche. I chunk sono controllati anche fuori da `_astro`.
- La scansione include HTML con script inline, JSON, mappe sorgente, manifest, XML/RSS/Atom, SVG, CSS e gli altri formati testuali elencati nello scanner. Riconosce escape residui, codifica percentuale ed entità HTML. Gestisce anche le copie gzip e Brotli dei formati supportati.
- Un permalink editoriale interno o un oggetto articolo con identificatore e stato viene confrontato con l'inventario visibile. Questo intercetta anche un record cancellato, il cui slug è ormai assente dai sorgenti. Per gli slug ritirati ancora a inventario, il controllo considera anche gli identificatori esatti. Le sottostringhe di slug più lunghi, le menzioni in prosa e gli URL di altri siti non sono trattati come link all'articolo.
- Le demo restano disponibili dietro Access nelle pagine e nei chunk e sono escluse da sitemap e feed editoriali. Le risorse binarie restano intatte. Il parser Babel e il decoder delle entità sono già presenti nel lockfile npm.

## Pipeline e collaudo

Il workflow esistente esegue `node scripts/check-publishing-output.mjs` nel job `validate` e di nuovo in `deploy`, prima di Wrangler. `deploy` dipende inoltre da `validate`. Il nuovo test esegue proprio il comando usato da Actions su una copia temporanea: la build di prova pulita esce con codice 0, la copia contaminata con codice 1. Il ciclo Astro isolato verifica demo, bozza, revisione, pubblicazione bilingue, aggiornamento, ritiro e cancellazione. Dopo il ritiro inserisce un chunk contaminato nel risultato di una build reale e verifica che sia respinto.

Il workflow, i contenuti, gli asset e la configurazione Cloudflare sono invariati. Dopo un merge autorizzato, seguire **Private staging** sullo SHA integrato e verificare lo step `check-publishing-output.mjs`. Se la variabile di deploy è attiva, un merge riuscito può innescare il rilascio automatico. Per un collaudo di sola validazione il proprietario può mettere la variabile a `false` prima del merge e verificare `validate: success`, `deploy: skipped`. Le simulazioni negative rimangono in locale.

## Limiti

È un controllo statico degli artefatti generati, senza esecuzione del codice. Non ricostruisce valori calcolati a runtime, stringhe composte con codice arbitrario, archivi o dati binari. Uno slug cancellato e usato come stringa isolata, senza permalink o struttura editoriale, non è distinguibile da un valore ordinario senza un registro storico. Uno slug non visibile identico a un valore letterale usato per altri scopi è ambiguo e viene rifiutato a favore della protezione del contenuto. La garanzia primaria resta il filtro dell'inventario prima della compilazione. Il controllo aggiuntivo verifica ciò che è materializzato negli artefatti coperti.

## Risultati locali

Con Node 22.24.0 e npm 10.9.9: build di **205 pagine**, **21 test superati**, ciclo editoriale isolato e controllo finale di sitemap, RSS e permalink riusciti. Audit npm completo e di produzione con **zero vulnerabilità**. Nessuna PR di recupero è stata creata e nessun deploy è stato eseguito.
