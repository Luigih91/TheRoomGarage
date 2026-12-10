# The Room Garage — anteprima indipendente

```sh
npm ci
npm run build
npm test
npm run preview -- --host 127.0.0.1
```

Serve Node 22.12 o successivo. Il sito statico viene generato in `dist/`. Astro prerenderizza i permalink e React idrata i componenti originali adattati. Configurare il futuro host per servire `404.html` con HTTP 404 e mantenere i permalink senza riscrivere ogni URL verso la home. In anteprima sono attivi `noindex` nell'HTML, `robots.txt` restrittivo e un file `_headers` per gli host compatibili. Tenere privato l'ambiente di test.

I JSON bilingui in `content/articles/` sono copie di lavoro. Per gli originali e le varianti fallback consultare `../migration/inventory.json`. Il percorso `/admin/` mostra lo stato del CMS. Il relativo schema Decap predispone campi, workflow di bozza, percorsi anteprima, media e calendario editoriale. Login, OAuth, registrazione del renderer di anteprima e job per la pubblicazione programmata richiedono una fase successiva. Le bozze con stato `draft` sono escluse da build e feed. Il campo `scheduled_at` registra una data editoriale, senza attivare pubblicazioni.

Il provider sportivo legge un calendario di riferimento versionato e mostra classifiche, risultati e nomi esplicitamente sintetici dove esistono fixture. I collegamenti alle fonti del calendario sono conservati. Il timestamp dello snapshot indica la data del riferimento di test, non una conferma degli eventi. Per un provider futuro, adattare la stessa interfaccia e verificare licenze commerciali e attribuzioni, incluso il limite non commerciale Jolpica. Garage Cinema mantiene le schede e il lightbox, il podcast mantiene pagina e feed, e il modulo newsletter è interattivo in modalità DEMO senza invio. L'anteprima non richiede MongoDB, crediti o servizi Emergent.

Per il collaudo browser, servire `dist/` con `npm run preview`, installare Chromium con `npx playwright install chromium` e lanciare `node tests/browser.mjs`. Si può indicare un Chromium esistente con `CHROMIUM_EXECUTABLE`. Il runner verifica i 53 URL in desktop e mobile, il menu, il selettore lingua, il lightbox, le sessioni GP, i feed, l'assenza di richieste esterne e il 404.
