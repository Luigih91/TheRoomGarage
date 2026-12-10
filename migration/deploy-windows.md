# Distribuire lo staging privato da Windows

Questa guida usa il Worker esistente **trg-private-staging** e l'URL [trg-private-staging.luigih91.workers.dev](https://trg-private-staging.luigih91.workers.dev/). Il deploy sostituisce Hello World solo su quell'host di staging. Il sito resta DEMO e noindex. Prima di procedere, leggere il [residuo di sicurezza Decap](security-audit.md) e confermare il tipo di applicazione GitHub sotto *Settings → Developer settings → OAuth Apps*. La scadenza a otto ore è un'impostazione di GitHub Apps. Il backend attuale richiede un'OAuth App con scope `public_repo`. Se l'app già creata compare invece sotto *GitHub Apps*, fermare il collaudo del CMS finché il proprietario non ha configurato un'OAuth App compatibile. Il dominio, il tenant Access e la callback esatta sono coerenti con il codice del Worker.

## 1. Preparare il PC e scaricare il ramo

Installare [Git per Windows](https://git-scm.com/download/win) e [Node.js LTS](https://nodejs.org/en/download), versione 22.23.4 o superiore. Aprire una nuova finestra PowerShell. I comandi `npm.cmd` usano l'eseguibile Windows senza modificare la policy di esecuzione PowerShell. La build del progetto imposta la variabile Astro tramite Node, con la stessa procedura su Windows e Linux.

```powershell
git --version
node --version
npm.cmd --version
git clone --branch migration-independent-hosting --single-branch https://github.com/Luigih91/TheRoomGarage.git
Set-Location TheRoomGarage\astro-site
git branch --show-current
git status --short
git log -1 --oneline
npm.cmd ci
npm.cmd run build
npm.cmd test
npm.cmd audit --omit=dev
$env:WRANGLER_SEND_METRICS = 'false'
npm.cmd exec -- wrangler deploy --dry-run --name trg-private-staging --keep-vars
```

La riga del ramo deve dire `migration-independent-hosting` e quella dello stato deve essere vuota. L'audit npm restituisce un codice diverso da zero finché rimangono segnalazioni e mostra il residuo Decap documentato. Non lanciare aggiornamenti forzati. Il dry-run deve terminare con `--dry-run: exiting now` e mostrare il binding `ASSETS`. Se build, test o dry-run falliscono, fermarsi prima del deploy.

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

1. In una finestra anonima aprire l'URL staging e, separatamente, `/admin`, `/articolo/dentro-la-notte-di-suzuka`, `/media/trofeo.webp`, `/api/rss.xml` e `/sitemap.xml`. Ognuno deve mostrare Access oppure rifiutare l'accesso senza restituire il contenuto. Ripetere con un account non ammesso, se disponibile. Se una risorsa è visibile anonimamente, fermarsi e fare rollback.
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
