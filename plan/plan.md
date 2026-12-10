# Piano — Note Legali, Privacy & Cookie Policy, e prossimi passi dati live

The Room Garage aggiunge le pagine legali richieste per un progetto editoriale personale e non commerciale: una pagina «Note legali» e una pagina «Privacy & Cookie Policy» conformi al GDPR (Reg. UE 2016/679), al Codice Privacy italiano e alle Linee guida cookie del Garante del 10 giugno 2021. In parallelo resta pronta l'attivazione dei dati live per MotoGP, WEC e Rally, in attesa della API key.

## Per chi è

- Il proprietario del progetto, per trasparenza e adempimenti di base verso lettori e iscritti.
- I lettori del sito, che potranno capire natura del progetto, uso dei marchi di terzi e fonti dei dati.
- Gli iscritti alla newsletter, che troveranno finalità, diritti GDPR e modalità di revoca del consenso.

## Funzionalità principali ed esperienza

**Pagina «Note legali» (/note-legali)**
- Testo integrale Legge n. 62 del 7.03.2001 (testata giornalistica), già presente nel footer.
- Natura del progetto: personale, indipendente, amatoriale, divulgativo, attualmente senza finalità commerciali.
- Assenza di affiliazione ufficiale con Formula 1, FIA, team e campionati; marchi di terzi dei rispettivi titolari, usati a fini identificativi.
- Fonti dei dati sportivi: Jolpica-F1 (licenza CC BY-NC-SA 4.0) per la F1; link alle classifiche ufficiali per le altre serie; nota che l'accesso tecnico ai dati non equivale a certificazione di conformità legale.
- Rimando alla Privacy & Cookie Policy.

**Pagina «Privacy & Cookie Policy» (/privacy)**
- Titolare del trattamento: il progetto The Room Garage, contatto info@theroomgarage.it (come fornito).
- Unico dato personale raccolto: indirizzo email e consenso della newsletter «The Paddock Dispatch» — finalità di invio, base giuridica consenso (art. 6.1.a GDPR), conservazione fino a revoca, nessuna comunicazione a terzi né trasferimento fuori UE.
- Diritti dell'interessato (artt. 15–22 GDPR: accesso, rettifica, cancellazione, limitazione, portabilità, opposizione), revoca del consenso in ogni momento, reclamo al Garante per la protezione dei dati personali.
- Cookie policy: il sito usa esclusivamente storage tecnici (preferenza lingua IT/EN) e nessun cookie di profilazione, analytics o terze parti; elenco puntuale con nome, finalità e durata; di conseguenza nessun banner cookie è richiesto (Linee guida Garante 2021). Se in futuro verranno aggiunti servizi di terze parti, policy e consenso andranno aggiornati prima dell'attivazione.
- Nota trasparente: le pagine sono informative e non costituiscono certificazione legale né consulenza.

**Collegamenti reali**
- Il footer oggi ha voci finte («Privacy & Cookie Policy» e «Contatti di redazione» puntano a #top): la voce Privacy punterà alla pagina reale, e sarà aggiunta la voce «Note legali». Nessun contatto inventato.
- Le due pagine entrano nella navigazione del sito e nella sitemap.

## Flusso utente

1. Il lettore scorre in fondo a una pagina qualsiasi e trova le note nel footer più i link «Note legali» e «Privacy & Cookie Policy».
2. Apre la pagina legale di interesse e legge testi chiari, in italiano, con la stessa veste grafica sobria del sito.
3. L'iscritto alla newsletter scopre come esercitare diritti o revocare il consenso scrivendo a info@theroomgarage.it.

## UI/UX

- Stessa identità dark cinematografica già approvata: tipografia display/mono, accenti rossi, reveal discreti, nessun componente o animazione nuova.
- Pagine testuali sobrie e leggibili: titoli gerarchici corretti, sezioni con bordo rosso laterale come in «Chi siamo», responsive mobile-first.
- Testi legali in italiano (riferimento normativo italiano); la versione inglese del sito mostrerà gli stessi testi italiani.

## Fasi di implementazione

**Fase 1 — MVP (realizzata ora): pagine legali**
- Creazione di /note-legali e /privacy con i contenuti sopra descritti.
- Footer: link reali alle due pagine; voce «Contatti di redazione» rimossa o resa coerente (nessun contatto fittizio).
- Sitemap aggiornata con le nuove rotte.
- Verifica in anteprima: rendering desktop/mobile, link funzionanti, testi esatti.

**Fase 2 — Dati e confronto (quando possibile)**
- Attivazione OCB per MotoGP/Moto2/Moto3, WEC e WRC: l'utente registrerà l'account, inserirà la API key tramite card sicura e confermerà i diritti di pubblicazione; solo allora il modulo già predisposto si attiverà senza nuovo codice, con validazione del mapper su una risposta reale.
- Confronto Piloti: nella pagina di ogni GP, confronto testa a testa tra due piloti a scelta sulla stessa sessione (solo dati Jolpica-F1 già licenziati).

**Fase 3 — In stand-by (esplicitamente rimandata dall'utente)**
- Immagine di condivisione OG 1200x630 dedicata al brand.

## Ipotesi assunte

- «Fase 1 e 2» è interpretato così: pagine legali subito; poi attivazione OCB (appena disponibile la chiave) e Confronto Piloti; immagine OG in stand-by come fase 3.
- Titolare del trattamento indicato come progetto The Room Garage con email info@theroomgarage.it, esattamente come fornito; nessun nome di persona o altro contatto inventato.
- Il sito non usa analytics né cookie di profilazione/terze parti: unico storage è la preferenza lingua; questo sarà verificato durante la build e la cookie policy rifletterà solo ciò che esiste davvero.
- La newsletter è l'unico trattamento di dati personali del sito.
- Testi legali solo in italiano; non rappresentano consulenza legale né garanzia di conformità automatica.
- OCB: nessuna chiamata autenticata finché chiave e diritti non sono confermati; nessun costo esterno attivato.
- Nessun deploy senza approvazione esplicita.
