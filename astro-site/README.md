# The Room Garage — anteprima indipendente

```sh
npm ci
npm run build
npm test
npm run preview -- --host 127.0.0.1
```

Serve Node 22.23.4 o successivo. Il sito statico viene generato in `dist/`. Astro prerenderizza i permalink. Le pagine caricano soltanto il proprio ingresso React e il 404 è statico. Configurare il futuro host per servire `404.html` con HTTP 404 e mantenere i permalink senza riscrivere ogni URL verso la home. In anteprima sono attivi `noindex` nell'HTML, `robots.txt` restrittivo e un file `_headers` per gli host compatibili. Tenere privato l'ambiente di test.

I JSON bilingui in `content/articles/` sono copie di lavoro. Per gli originali e le varianti fallback consultare `../migration/inventory.json`. Le bozze con stato `draft` sono escluse da build e feed. Il campo `scheduled_at` registra una data editoriale, senza attivare pubblicazioni.

Il provider sportivo legge un calendario di riferimento versionato e mostra classifiche, risultati e nomi esplicitamente sintetici dove esistono fixture. I collegamenti alle fonti del calendario sono conservati. Il timestamp dello snapshot indica la data del riferimento di test, non una conferma degli eventi. Per un provider futuro, adattare la stessa interfaccia e verificare licenze commerciali e attribuzioni, incluso il limite non commerciale Jolpica. Garage Cinema mantiene le schede e il lightbox, il podcast mantiene pagina e feed, e il modulo newsletter è interattivo in modalità DEMO senza invio. L'anteprima non richiede MongoDB, crediti o servizi Emergent.

Per il collaudo browser, servire `dist/` con `npm run preview`, installare Chromium con `npx playwright install chromium` e lanciare `node tests/browser.mjs`. Si può indicare un Chromium esistente con `CHROMIUM_EXECUTABLE`. Il runner verifica i 53 URL in desktop e mobile, il menu, il selettore lingua, il lightbox, le sessioni GP, i feed, l'assenza di richieste esterne e il 404.

## Pannello editoriale e staging

Il pannello Decap viene servito da `/admin`, con bundle locale, anteprime bilingui e workflow editoriale GitHub sul solo ramo di migrazione. La build valida lo schema e rifiuta riferimenti multimediali fuori dal perimetro previsto. L'anteprima online richiede un Worker con Cloudflare Access e l'OAuth App GitHub del proprietario. Per configurazione, costi, test e prova locale consultare [Collaudo privato](../migration/private-staging.md). Per una verifica axe e un confronto dei byte JavaScript caricati in due anteprime, usare `node tests/quality.mjs <origine-nuova> <origine-baseline>`.

Per il Worker già configurato, seguire la [procedura PowerShell e rollback](../migration/deploy-windows.md) e consultare l'[audit delle dipendenze e del bundle distribuito](../migration/security-audit.md). La build genera gli hash degli script Astro usati dalla CSP del Worker. Dopo modifiche alla build, eseguire nuovamente `npm run build` prima dei test del Worker o di Wrangler.
