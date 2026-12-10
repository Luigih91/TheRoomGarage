# Preparazione della migrazione di TheRoomGarage

L'inventario riproduce il commit `8e6e6826b0a98f77f0c4028d400fc94fb0e39bd2`. Conserva tutte le 14 schede e i relativi corpi IT/EN, le 12 varianti SPA, autori, categorie, ticker, calendari e riferimenti esterni. Le due schede aggiunte solo al seed sono `antonelli-mercedes-campioni-2026` e `test-abu-dhabi-2026-hadjar`. Le tre schede Garage Cinema non contengono file video. L'identità visiva originale è nel ramo e nella sua storia Git. Il manifest verifica 100 file, inclusi logo SVG in React, favicon, texture inline, layout responsive, CSS, Tailwind, Lenis, Framer Motion e componenti. Il dump di anteprima non è stato acquisito.

## Backup e prova di ripristino

Usare un clone con cronologia completa, Node, Python 3.10+ e utility GNU. Verificare che il ramo di migrazione sia attivo e pulito. Preparare una posizione privata fuori dal clone. Il bundle include il commit attivo e i suoi antenati, compresa la sorgente originale e gli archivi dei font. Salvare due copie del bundle con i checksum su supporti indipendenti. Cifrare eventuali export o raccolte da anteprima separatamente.

```sh
python3 migration/archive.py inventory | cmp - migration/inventory.json
bash migration/backup.sh create /percorso/privato/trg-backup
bash migration/backup.sh restore /percorso/privato/trg-backup /percorso/privato/trg-ripristino
```

Per ripristinare il codice originale, estrarre il commit indicato da `source_commit` in un worktree separato. Per ripristinare l'archivio editoriale, usare i record `seed` e `fallback` dell'inventario. Conservare separatamente varianti dello stesso slug. Per testare il server precedente, usare un database locale isolato dopo aver confrontato seed e dump. L'avvio del backend può scrivere nel database. Per dati eventualmente acquisiti fuori da Git, riportare nel manifest privato sito, commit di riferimento, fonte, data, hash, conteggi, schema e permessi. Ripristinare gli eventuali dump BSON in un database nuovo, poi verificare indici, documenti, allegati e link. Email e contatti rimangono in archivio cifrato ad accesso limitato.

### Fotografie

Il manifest raccoglie 13 URL Unsplash, 12 identificativi CDN e tutte le occorrenze nei file, comprese le copertine social e i riusi. `photo-availability.json` registra il controllo HTTP HEAD del 10 dicembre 2026. La pagina generale Unsplash ha risposto 401 dall'ambiente dell'audit. Identificativo CDN, parametri di ricerca e disponibilità HTTP non identificano con certezza la pagina della foto, l'autore o i permessi di riutilizzo. Ricercare ogni foto tramite la sorgente originale del progetto o tramite la pagina del fotografo, documentare licenza applicabile e diritti su marchi o persone, e ottenere autorizzazione all'archiviazione. Nessuna fotografia è stata scaricata. Documentare separatamente il diritto alla ripubblicazione.

Ripetere le verifiche di disponibilità e, dopo approvazione, usare un JSON privato con chiavi pari agli URL esatti del manifest. Ogni voce richiede `archive_authorized: true`, `photo_page`, `photographer`, `license`, `rights_evidence` e `approved_by`. L'approvazione è una decisione umana documentata. Lo script valida il perimetro e la completezza, scarica senza redirect e salva contenuti JPEG per SHA-256. Conservare manifest di download e foto approvate insieme. Distinguere le varianti con URL differenti anche se producono gli stessi byte.

```sh
python3 migration/archive.py probe > /percorso/privato/probe.json
python3 migration/archive.py download /percorso/privato/approvals.json /percorso/privato/foto > /percorso/privato/foto-manifest.json
```

### Font

`fonts/` contiene quattro ZIP con i WOFF2 restituiti dal foglio Google Fonts originale per un browser Chromium recente, compresi pesi, stili e subset restituiti nella risposta verificata. Ogni ZIP contiene CSS con percorsi relativi e licenza OFL. `fonts/manifest.json` registra URL sorgente e SHA-256 degli archivi e dei componenti. Estrarre ogni ZIP in una propria cartella durante un ripristino e importarne il CSS nel futuro sito. Gli ZIP sono copie d'archivio. Il frontend attuale continua a usare le sue impostazioni.

## Anteprima Emergent, senza pubblicazione né crediti aggiuntivi

I due siti non sono mai stati pubblicati secondo le informazioni del proprietario. Usare solo accessi di sviluppo già disponibili e autorizzati.

1. Se l'anteprima si apre, salvare schermate private di desktop e mobile, registrare gli URL risolti di media e font e osservare le richieste di lettura già usate dall'app. Acquisire separatamente lista e dettaglio degli articoli, episodi pubblicamente visibili nell'anteprima, feed, snapshot sportivi e possibili asset locali. Segnare paginazione, risposte parziali, errori e route non accessibili. Nei file HAR, escludere header auth, cookie, URL firmati e payload personali.
2. Se l'editor, il filesystem o un terminale di sviluppo sono ancora accessibili, cercare upload, file non tracciati, output generati, assets di design forniti in chat e binari non esportati da Git. Se il team ha già accesso legittimo al database di sviluppo tramite un terminale autorizzato, fare un export in sola lettura approvato, senza riprodurre le credenziali e senza avviare seed o script di pulizia. Considerare `articles`, `podcast_episodes`, cache e newsletter per TheRoomGarage, più sezioni, podcast, episodi e contatti per CLDivulgo. I record privati non vanno raccolti tramite endpoint pubblici.
3. Se gli accessi disponibili richiedono pubblicazione o crediti, usare i repository, precedenti download, asset di progettazione e snapshot locali già in possesso del proprietario. Registrare le lacune come irrecuperate fino a un export consentito. Git non dimostra l'assenza di modifiche o upload di anteprima e un export HTTP non equivale a un dump completo.

CLDivulgo ha un repository privato separato. Eseguire la stessa procedura nel suo perimetro, includendo il seed demo, le immagini Unsplash/Pexels, il favicon e le eventuali varianti di wordmark. Questi materiali privati non sono stati copiati qui. Conservare ogni record demo. Lo script CLDivulgo `remove_demo.py` non fa parte della procedura di migrazione.

## Piano tecnico Astro, React e Decap

1. **Importazione.** Creare due build Astro indipendenti, una per dominio, con schemi validati per articoli, autori, categorie, pagine e podcast. Importare i record per slug conservando date, ordine dei paragrafi, blocchi, lingua, cover, descrizione, categoria, featured, video/durata e citazioni. Tenere le varianti fallback come fonte archivistica e, dove servono al confronto, come fixture. Se un export di anteprima differisce dal seed, conservare entrambe le versioni e registrare quale mostrare dopo approvazione.
2. **URL e SEO.** Generare i percorsi elencati nell'inventario via Astro, con canonical per sito, metadata social e sitemap generata. Preservare incluso il feed RSS per categoria e il feed podcast nello stesso percorso `/api`, con GUID e link originali. Preservare slash e redirect tramite test. Rendere `404` esplicito per URL sconosciuti. Richiedere revisione se si introducono URL di lingua. Verificare utilizzatori documentati delle API e mantenere compatibilità con JSON statico o funzioni per query dinamiche.
3. **Grafica e interazione.** Riutilizzare tokens Tailwind, classi, layout, loghi, immagini autorizzate, CSS e gli stessi font. Portare i componenti React a isole Astro per navigazione mobile, selettore IT/EN, filtri, Garage Cinema, animazioni, newsletter e widget sportivi. Conservare Lenis e Framer Motion ove usati, evitando di idratare ogni articolo per intero. Sincronizzare la lingua tra isole e preservare la semantica dei contenuti. Controllare focus da tastiera, reduced motion, overflow e wrapping nei breakpoint effettivi.
4. **Decap.** Definire collezioni per articoli, sezioni, autori, media autorizzati e podcast. Mantenere campi IT/EN nello stesso record, slug controllati, anteprime con CSS condiviso e workflow editoriale con revisione. Autenticazione Git/OAuth gestita tramite endpoint approvato e permessi minimi. Tenere il backend editoriale e i contenuti privati separati per dominio. I segreti OAuth risiedono nel gestore dell'host. La cartella media accetta soltanto materiali con diritti documentati.
5. **Servizi minimi.** Snapshot JSON sportivo con job pianificato e ultima copia valida, attribuzione Jolpica e verifica delle condizioni prima di attivare altri provider. Preservare stati vuoti e datati, navigazione stagione e GP. Newsletter TheRoomGarage e contatti CLDivulgo tramite funzioni o fornitori con storage riservato. Mantenere il blocco newsletter dimostrativo di CLDivulgo finché non viene autorizzato un flusso reale. Ricerca CLDivulgo con indice statico, titoli, argomenti ed estratti.
6. **Rilascio reversibile.** Creare staging protetto e non indicizzabile. Conservare baseline e artefatti immobili per versione e dominio, più istruzioni di rollback. Qualsiasi pubblicazione, DNS o invio reale appartiene a una fase separata. In caso di rollback di form veri, conservare e riconciliare le scritture registrate dopo il cambio.

## Test di confronto

`compare.mjs` prepara screenshot e controlla risposte, titoli, heading, canonical e feed per 53 percorsi originali, due viewport e cinque feed. Eseguirlo da un ambiente di test temporaneo con Node e Playwright, copiando lo script e `inventory.json` nella directory in cui Playwright è installato. Servire la baseline CRA con backend locale seeded o API fixture del medesimo inventario. Usare gli stessi dati, origine canonica, immagini autorizzate o fixture approvate e browser per il confronto.

```sh
node compare.mjs capture http://127.0.0.1:3000 /percorso/privato/originale
node compare.mjs compare http://127.0.0.1:4321 /percorso/privato/astro /percorso/privato/originale/observed.json
```

Affiancare gli screenshot per controllare desktop/mobile su head, hero, card, articoli e widget. Il runner confronta in automatico metadati e struttura osservata. Eventuali correzioni SEO intenzionali richiedono un aggiornamento motivato dell'atteso, dopo aver esaminato la differenza. Per il collaudo futuro verificare anche corpi paragrafo per paragrafo IT/EN, cover e crop, focus e menu, ricerca CLDivulgo, video lightbox, RSS per GUID e link, newsletter e contatti fittizi, calendario/GP con cache valida o scaduta, animazioni a velocità normale e reduced motion. Ripetere i test con rete esterna indisponibile e verificare una pagina realmente inesistente con HTTP 404. La baseline visuale completa e il confronto con Astro richiedono gli ambienti di esecuzione e i dati descritti sopra.
