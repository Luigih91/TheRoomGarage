# The Room Garage — Audit dati Formula 1 e piano di correzione

Rapporto di analisi sui dati sportivi di TheRoomGarage.it e piano d'intervento per rendere le informazioni F1 accurate, attribuite e aggiornabili. Nessuna modifica è stata eseguita: questa fase è solo analisi.

## A chi si rivolge

Al proprietario della testata (area SPORT di CLDIVULGO), che deve decidere come portare i dati sportivi del sito a standard pubblicabile prima del go-live.

## Esito dell'analisi (stato attuale)

1. Gestione attuale dei dati F1
- Tutti i dati sportivi (F1 e altre serie) vivono in un unico file backend statico, scritto a mano nel codice.
- Il calendario F1 2026 è una lista fissa di 22 eventi. Il backend calcola "ultima gara" e "prossima gara" confrontando quelle date con la data del server; il countdown in homepage è calcolato dal browser sulla data del prossimo evento.
- Classifiche piloti/costruttori e "ultimo risultato" sono tabelle statiche inserite manualmente, ciascuna con un'etichetta di fonte testuale e una data di aggiornamento.
- Non esistono risultati per singolo evento: c'è solo un "ultimo risultato" complessivo; il calendario non ha esiti collegati.

2. Natura dei dati
- Statici e manuali al 100%. Nessun dato proviene da fonti esterne in automatico.
- Criticità grave: le tabelle F1 riportano "aggiornato al 26 settembre 2026", il WRC "4 ottobre 2026" — date future rispetto a oggi (luglio 2026). I risultati descrivono gare che, secondo il calendario pubblicato sul sito stesso, non si sono ancora disputate. Incoerenza interna e dati non verificabili.
- Le fonti sono citate solo come nome (es. "RaceFans · GPFans"), senza link e non ufficiali.
- Moto2, Moto3 e Formula Regional mostrano correttamente lo stato "dati in aggiornamento".

3. API o integrazioni esistenti
- Nessuna integrazione con provider di dati sportivi. Nessuna chiave o token sportivo presente in configurazione (presenti solo le variabili di piattaforma: database e URL del sito).
- Esiste già un endpoint interno che serve classifiche/calendari al frontend: la sorgente dati è sostituibile senza rifare il sito.

4. Fonti ufficiali o autorizzate valutabili
- jolpica-f1 (successore di Ergast): gratuito, open source, senza chiave. Copre calendario, risultati per gara e classifiche F1. Progetto community non affiliato a F1/FIA; termini per uso commerciale da verificare.
- OpenF1: gratuito per dati storici, a pagamento per il tempo reale; orientato a uso non commerciale; solo F1.
- Sportradar F1 API: dati ufficiali con licenza commerciale e prezzi su misura (trattativa con sales, trial disponibile).
- Formula1.com e FIA: nessuna API pubblica; scraping escluso per vincolo.
- MotoGP, WRC, WEC, WorldSBK: nessuna API gratuita equivalente; opzioni: provider a pagamento (Sportradar) oppure curatela manuale con citazione delle fonti ufficiali (fiawec.com, wrc.com, motogp.com, worldsbk.com).

## Funzionalità ed esperienza proposte

- F1: classifiche e risultati per singolo evento aggiornati automaticamente da fonte gratuita, con fonte e data di aggiornamento sempre visibili.
- Ogni dato non verificabile non viene mostrato come reale: appare lo stato "dati in aggiornamento".
- Le altre serie mantengono la struttura attuale, con dati solo se verificabili e fonti ufficiali linkate.

## Flusso utente

Il visitatore apre homepage o pagina categoria e vede classifiche, risultati e prossima gara con fonte e data visibili; dove un dato non è disponibile vede un'esplicita indicazione di aggiornamento in corso, mai un dato inventato.

## Fasi di implementazione

- Fase 1 (MVP, da costruire dopo approvazione): correzione di integrità. Rimozione o marcatura "dati in aggiornamento" di tutto ciò che è futuro o non verificabile, allineamento del "ultimo risultato" al calendario reale, aggiunta dei link alle fonti. Nessuna integrazione esterna.
- Fase 2: aggiornamento automatico F1 via jolpica-f1 (gratuito), con sincronizzazione schedulata e salvataggio su database, inclusi risultati per singolo Gran Premio.
- Fase 3: estensione alle altre serie — curatela manuale con fonti ufficiali oppure provider a pagamento, a seconda della scelta del proprietario.

## Stima consumo crediti

- Fase 1: intervento contenuto (pochi crediti).
- Fase 2: intervento medio (integrazione + task schedulato + verifica).
- Fase 3: variabile; un eventuale provider a pagamento comporta un abbonamento esterno non incluso nei crediti.
Non è possibile garantire un importo ECU esatto in anticipo: gli ordini di grandezza sopra sono la stima onesta possibile oggi.

## Assunzioni

- La priorità resta accuratezza dei dati su design e nuove funzionalità.
- Lo scraping di siti F1/FIA resta escluso in ogni fase.
- Il design e la struttura del sito non vengono toccati.
- La nota legale non viene aggiunta fino a esplicita richiesta.
