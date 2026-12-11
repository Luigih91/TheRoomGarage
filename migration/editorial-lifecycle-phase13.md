# Fase 13 · Collaudo del ciclo editoriale

## Cronologia verificata

| Operazione | Commit sul ramo di migrazione | Stato nel JSON | GitHub Actions |
| --- | --- | --- | --- |
| Prima pubblicazione, Revisione 2, PR n. 1 | `08fdb934b3dd390984af58c03ba9747517b7d737` | `published` | Pubblicazione precedente alla pipeline attiva |
| Aggiornamento alla Revisione 3, PR n. 3 | `72e60f604abccbea07130e6515f526b288b46fb4` | `published` | [Run n. 3](https://github.com/Luigih91/TheRoomGarage/actions/runs/48796526997), entrambi i job riusciti |
| Ritiro, PR n. 4 | `bcac8e74141668684a69e6b724f74eafc5afdf09` | `withdrawn` | [Run n. 4](https://github.com/Luigih91/TheRoomGarage/actions/runs/48810281684), entrambi i job riusciti |
| Ripubblicazione, PR n. 5 | `54c99b298548340ad6f79a261887b9fa1977ab1c` | `published` | [Run n. 5](https://github.com/Luigih91/TheRoomGarage/actions/runs/48811360496), entrambi i job riusciti |

Nei commit di ritiro e ripubblicazione è cambiato soltanto `editorial_status`. Il JSON ripubblicato è identico byte per byte alla Revisione 3 pre-ritiro. Il blob Git è `cf244d69cdf51c942599fef21f42385f14205fae`. La data con offset, la categoria `f1`, i titoli, i testi, i crediti, l'immagine e gli altri campi sono stati conservati. La copertina è `astro-site/public/media/immagine-chatgpt-10-dic-2026-22_13_35.png`, blob Git `3af365f1f4333924232e654b79fa17170aa73347`.

## Staging reale e build isolate

Il proprietario ha verificato il primo Version ID automatico `7cc8f926`, la Revisione 3, la conservazione nel pannello dopo il ritiro e il ritorno su staging in entrambe le lingue. Questa fase ha confermato i due job riusciti nei tre run via API GitHub. Le richieste anonime eseguite in questa fase su home, CMS, permalink, sitemap e feed hanno restituito HTTP 302 da Access. I test autenticati sul Worker sono quelli riportati dal proprietario.

Ho compilato separatamente i quattro snapshot storici con Node 22.24.0 e npm 10.9.9. Ho verificato la build di ciascuno in anteprima locale con Chromium e confrontato anche la build del ramo di cancellazione.

| Snapshot | Pagine | Home e categoria F1 | Permalink | Sitemap, RSS generale e F1, JS client |
| --- | ---: | --- | --- | --- |
| Revisione 2 | 206 | Presente | HTTP 200, titoli IT e EN | Presente |
| Revisione 3 | 206 | Presente | HTTP 200, titoli IT e EN | Presente |
| Ritirato | 205 | Assente | HTTP 404 | Assente |
| Ripubblicato | 206 | Presente | HTTP 200, titoli IT e EN | Presente |
| Cancellazione proposta | 205 | Assente | HTTP 404 | Assente |

Il cambio lingua usa lo stesso permalink e modifica lingua e titolo senza un URL inglese separato. Tutti gli snapshot escludono l'articolo dai feed Motorsport e Automotive. La copertina risponde HTTP 200 in tutte le anteprime, anche dopo ritiro e cancellazione, perché l'asset è conservato intenzionalmente. Sul Worker, l'URL diretto della copertina resta soggetto ad Access.

Anomalia del controllo automatico preesistente: la verifica del bundle cerca lo slug con le virgolette di `JSON.stringify`, mentre il minificatore osservato può racchiuderlo in backtick. Per questa fase ho invece cercato lo slug letterale in tutti i chunk JavaScript. L'assenza dopo ritiro e cancellazione è confermata da quel controllo indipendente. Il validatore e il workflow restano invariati per rispettare il perimetro della PR.

## Elimina e verifica dopo il merge

La [PR n. 6](https://github.com/Luigih91/TheRoomGarage/pull/6), ramo `phase-13/delete-editorial-test`, elimina solo `astro-site/content/articles/test-redazione-trg.json`. Build **205 pagine**, **17 test riusciti**, ciclo editoriale isolato e verifiche sitemap/RSS riusciti. Audit completo e di produzione con **zero vulnerabilità**. Asset, workflow, demo e ramo protetto non sono inclusi nel diff.

Dopo l'approvazione, integrare la PR n. 6 e controllare che il run corrisponda allo SHA del merge, con `validate` e `deploy` riusciti. Verificare che il Worker abbia un nuovo Version ID e che Access protegga ancora home, CMS e media da anonimo. Con accesso autenticato, controllare che l'articolo sia assente da home e categoria Formula 1, dal pannello Decap dopo ricarica, da sitemap e feed generale e F1. Aprire `/articolo/test-redazione-trg` e verificare HTTP 404. La copertina resta recuperabile e le 14 demo rimangono nel sito privato. Verificare la cancellazione reale prima di procedere al recupero.

## Recupero con PR separata

Usare come fonte **`54c99b298548340ad6f79a261887b9fa1977ab1c`**, che contiene la versione completa ripubblicata con stato `published`. Dalla radice della copia locale PowerShell, dopo la verifica della cancellazione:

```powershell
if (git status --porcelain) { throw 'Salva le modifiche locali prima di proseguire.' }
git fetch origin migration-independent-hosting
if ($LASTEXITCODE -ne 0) { throw 'Fetch fallito.' }
git switch -c phase-13/restore-editorial-test origin/migration-independent-hosting
if ($LASTEXITCODE -ne 0) { throw 'Creazione del ramo fallita.' }
$source = '54c99b298548340ad6f79a261887b9fa1977ab1c'
$article = 'astro-site/content/articles/test-redazione-trg.json'
$image = 'astro-site/public/media/immagine-chatgpt-10-dic-2026-22_13_35.png'
git restore --source=$source -- $article
if ($LASTEXITCODE -ne 0) { throw 'Ripristino fallito.' }
git add -- $article
if ($LASTEXITCODE -ne 0) { throw 'Staging fallito.' }
if ((git rev-parse ":${article}") -ne (git rev-parse "${source}:${article}")) { throw 'Il JSON ripristinato differisce dalla fonte.' }
if ((git rev-parse "HEAD:${image}") -ne (git rev-parse "${source}:${image}")) { throw 'Controlla la copertina prima di procedere.' }
git diff --cached --name-status
```

Il diff deve contenere soltanto l'aggiunta del JSON. Ripetere build e test da `astro-site`, poi creare il commit e fare push **del ramo di recupero**. Aprire una nuova PR verso `migration-independent-hosting` e far approvare il merge. Dopo il deploy automatico, controllare home, categoria, permalink, titoli IT/EN, sitemap e RSS. Il ripristino dello stesso blob conserva slug, testi, immagine referenziata, data, categoria, metadati e stato, senza ricreare l'articolo a mano.
