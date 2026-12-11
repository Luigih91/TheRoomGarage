# Distribuire lo staging privato da Windows

Questa guida usa il Worker esistente **trg-private-staging** e l'URL [trg-private-staging.luigih91.workers.dev](https://trg-private-staging.luigih91.workers.dev/). Il deploy sostituisce Hello World solo su quell'host di staging. Il sito resta DEMO e noindex. Prima di procedere, leggere il [residuo di sicurezza Decap](security-audit.md) e confermare il tipo di applicazione GitHub sotto *Settings → Developer settings → OAuth Apps*. La scadenza a otto ore è un'impostazione di GitHub Apps. Il backend attuale richiede un'OAuth App con scope `public_repo`. Se l'app già creata compare invece sotto *GitHub Apps*, fermare il collaudo del CMS finché il proprietario non ha configurato un'OAuth App compatibile. Il dominio, il tenant Access e la callback esatta sono coerenti con il codice del Worker.

## 1. Preparare il PC e scaricare il ramo

Usare [Git per Windows](https://git-scm.com/download/win), [Node.js](https://nodejs.org/en/download) **22.24.0** e **npm 10.9.9**, le versioni usate per build, test e dry-run della fase 07. Aprire PowerShell. `npm.cmd` evita di richiedere modifiche alla policy di esecuzione PowerShell.

Per una copia già presente, aprire PowerShell nella radice di `TheRoomGarage` ed eseguire:

```powershell
if (git status --porcelain) { throw 'La copia locale ha modifiche. Salvale prima di aggiornare.' }
git switch migration-independent-hosting
if ($LASTEXITCODE -ne 0) { throw 'Cambio ramo fallito.' }
git pull --ff-only origin migration-independent-hosting
if ($LASTEXITCODE -ne 0) { throw 'Aggiornamento fast-forward fallito.' }
git log -1 --oneline
```

Per una nuova copia:

```powershell
git clone --branch migration-independent-hosting --single-branch https://github.com/Luigih91/TheRoomGarage.git
Set-Location TheRoomGarage
```

In entrambi i casi, dalla radice del repository:

```powershell
if ((git branch --show-current) -ne 'migration-independent-hosting') { throw 'Ramo errato.' }
Set-Location astro-site
node --version
npm.cmd --version
npm.cmd ci
if ($LASTEXITCODE -ne 0) { throw 'Installazione fallita.' }
npm.cmd run build
if ($LASTEXITCODE -ne 0) { throw 'Build fallita.' }
npm.cmd test
if ($LASTEXITCODE -ne 0) { throw 'Test falliti.' }
npm.cmd audit --omit=dev
$env:WRANGLER_SEND_METRICS = 'false'
npm.cmd exec -- wrangler deploy --dry-run --name trg-private-staging --keep-vars
if ($LASTEXITCODE -ne 0) { throw 'Dry-run fallito.' }
```

L'audit npm segnala il residuo Decap documentato e al momento restituisce un codice diverso da zero. Confrontare il risultato con il [residuo documentato](security-audit.md) e fermarsi se emergono nuove segnalazioni prima del deploy. Il dry-run deve terminare con `--dry-run: exiting now` e mostrare il binding `ASSETS`.

## 2. Collegarsi a Cloudflare e registrare la versione precedente

Dalla stessa finestra:

```powershell
npm.cmd exec -- wrangler login
npm.cmd exec -- wrangler whoami
npm.cmd exec -- wrangler deployments list --name trg-private-staging
```

`login` apre Cloudflare nel browser. Accedere nel browser con l'account proprietario, concedere le autorizzazioni richieste e tornare a PowerShell. In `whoami` controllare che l'account sia quello del Worker esistente. Nel pannello Cloudflare aprire *Workers & Pages → trg-private-staging → Deployments* e salvare per il rollback l'identificativo **Version ID** della versione Hello World, non quello del deployment.

In *Settings → Variables and Secrets*, controllare soltanto la presenza di `STAGING_ORIGIN`, `ACCESS_ISSUER`, `ACCESS_AUD`, `GITHUB_CLIENT_ID` e `GITHUB_CLIENT_SECRET` nella produzione del Worker esistente. Il segreto deve essere di tipo **Secret**. Verificare che Access continui a proteggere tutto l'host e che gli URL preview alternativi siano disattivati. Non copiare valori o segreti nel terminale, nel repository o in chat.

## 3. Deploy da eseguire quando decidi di avviare il collaudo

```powershell
npm.cmd exec -- wrangler deploy --name trg-private-staging --keep-vars
npm.cmd exec -- wrangler deployments list --name trg-private-staging
```

Il file `wrangler.jsonc` punta allo stesso nome, contiene `keep_vars: true`, `preview_urls: false` e nessun valore di configurazione. Il codice della versione Wrangler bloccata conferma che il deploy con `keep_vars` conserva i binding `plain_text` e `json` e che la procedura di deploy mantiene anche `secret_text` e `secret_key`. Il flag nel comando è una conferma esplicita. Non usare `--env`, `--var`, `--secrets-file`, `secret put` o un nome diverso. La verifica del codice e il dry-run non possono controllare il contenuto dell'account remoto. Dopo il deploy verificare nel pannello che le cinque voci siano presenti, senza rivelare i valori, che gli URL preview restino disattivati e che non siano apparse route o domini aggiuntivi.

## 4. Controllare prima l'accesso, poi il CMS

1. In una finestra anonima aprire l'URL staging e, separatamente, `/admin`, `/articolo/dentro-la-notte-di-suzuka`, `/media/trofeo.webp`, `/brand/lockup.webp`, `/api/rss.xml` e `/sitemap.xml`. Ognuno deve mostrare Access oppure rifiutare l'accesso senza restituire il contenuto. Ripetere con un account non ammesso, se disponibile. Se una risorsa è visibile anonimamente, fermarsi e fare rollback.
2. Accedere con il proprio account ammesso e verificare home, articolo, immagini e feed. Controllare che la risposta abbia `Cache-Control: private, no-store`, `X-Robots-Tag: noindex, nofollow` e la CSP. Per ispezionare gli header in Edge o Chrome usare F12 → Rete → ricarica → seleziona il documento → Intestazioni di risposta.
3. Aprire `/admin` e accedere con GitHub. Nel consenso deve apparire l'app dedicata. Se GitHub rifiuta l'autorizzazione, controllare tipo di app, callback esatta, scope e appartenenza dell'account al repository. Se l'app aveva consensi più ampi, revocarli dalle impostazioni GitHub prima di riprovare. Non leggere o condividere token, cookie o il codice della callback.
4. Creare una bozza di prova e controllare l'anteprima IT/EN. Salvare e verificare su GitHub che la pull request punti a `migration-independent-hosting` e che il diff contenga i campi previsti. Lasciare la prova in bozza o chiuderla, senza modificarne la base verso `main`. Solo una revisione sul ramo di migrazione e un nuovo deploy aggiornano il sito privato. Provare logout Decap, logout Access con `/cdn-cgi/access/logout` e nuovo accesso.

## 5. Rollback

Dal pannello *Deployments* selezionare la versione precedente e scegliere **Rollback**. In alternativa, sostituire `VERSION_ID_PRECEDENTE` con l'identificativo già annotato:

```powershell
npm.cmd exec -- wrangler rollback VERSION_ID_PRECEDENTE --name trg-private-staging
npm.cmd exec -- wrangler deployments list --name trg-private-staging
```

Controllare di nuovo Access in anonima, con account ammesso e sulle cinque voci di configurazione. Al primo rilascio, il rollback riporta a Hello World dietro la policy esistente. Il rollback Cloudflare cambia la versione distribuita, mentre le bozze GitHub restano separate.

La procedura è compatibile con le quote gratuite per un collaudo a basso traffico. Puoi seguirla con Codex sul PC locale: Codex può eseguire preparazione, build, dry-run e controlli locali; autenticazione e consenso avvengono nel tuo browser. L'eventuale deploy reale resta un'operazione distinta che puoi autorizzare quando i controlli preliminari sono completati. Nessuna condivisione di password, segreti o token è necessaria.

[Configurazione Wrangler e keep_vars](https://developers.cloudflare.com/workers/wrangler/configuration/) · [Rollback Worker](https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/)
