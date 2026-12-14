# PersonalCV: note tecniche e diario delle sessioni

Portfolio di Edoardo Gamurrini · repo https://github.com/Edo404/PersonalCV (branch `master`) · live https://edoardogamurrini.netlify.app/ (it) e `/en/` (en). Netlify: ogni push su `master` builda e pubblica (30-60 s).

**Leggere anche:** `PROJECT_CLAUDE.md` (scopo, requisiti, architettura, decisioni) e `DESIGN.md` (colori, font, componenti, movimento). Regola generale: **non cambiare il design senza richiesta esplicita**.

## Stack e comandi
React 19 + Vite 7 (JavaScript), CSS unico `src/index.css`, i18n fatto in casa, prerender con `react-dom/server`, font Fontsource (Bricolage Grotesque, Instrument Sans), Font Awesome 4.7 da CDN, Netlify Forms.
```bash
npm run dev         # http://localhost:5173, NON prerenderizzato (createRoot): ok per lavorare, non per SEO/idratazione
npm run build       # vite build + SSR build (dist-ssr) + scripts/prerender.mjs → dist/index.html, dist/en/index.html, robots.txt, sitemap.xml, llms.txt
npm run preview     # http://localhost:4173, serve dist: provare / e /en/
npm run check:i18n  # chiavi IT/EN uguali, label italiana per ogni tag, description {it,en}, campi CV completi
npm run check:seo   # dopo build: title, canonical, hreflang, h1, JSON-LD, form Netlify, token Search Console, file crawler
```
Dopo ogni modifica a testi o dati: `check:i18n` → `build` → `check:seo`, poi verifica visiva in `preview`.

## File
```
index.html            template: <!--app-head--> e <!--app-html--> riempiti dal prerender; copia nascosta del form Netlify "contact"
netlify.toml          build "npm run build", publish "dist" (dist/en/index.html servito su /en/)
public/               og-image.png 1200×630 · _EG_CV_ENG.pdf · privacyPolicy.txt (solo IT) · flags/it.svg, en.svg · postsPics/
scripts/              check-i18n.mjs · prerender.mjs · check-seo.mjs
docs/superpowers/     spec e piani storici (navbar+i18n, SEO del 2026-10-06; preventivo Word del 2026-12-01)
docs/STORIA_CHAT.md   storico dettagliato delle 3 chat: richieste, alternative scartate, stato dei file solo locali
preventivo/           modelli Word .dotx per preventivi e proposte di design, staccati dal sito (package.json proprio, README, test, verifica.ps1)
.claude/launch.json   configurazioni "dev" (5173) e "preview" (4173, sito buildato) per il pannello browser
src/main.jsx          lingua da langFromPath(location.pathname); hydrateRoot se #root ha già markup, altrimenti createRoot; import font
src/entry-server.jsx  render(lang) con renderToString (usato solo dal prerender)
src/seo.js            SITE_URL, GOOGLE_SITE_VERIFICATION, PERSON, ISSUERS, AI_CRAWLERS; headTags(), jsonLd(), robotsTxt(), sitemapXml(), llmsTxt()
src/App.jsx           Header, <main>(Hero, About, Resume, Projects, Contact), CookieBanner, footer
src/data/items.js     certificazioni e progetti (ordine = ordine in pagina) + mappa logos
src/data/resume.js    timeline (dal più recente) e skills, testi {it,en}
src/i18n/             it.js, en.js (stesse chiavi; en.tags vuoto) · LanguageContext.jsx ({lang,t}, LANGUAGES) · paths.js (LANG_PATHS, langFromPath)
src/components/       Header, Hero, About, Resume, Projects, ProjectCard, Contact, CookieBanner
src/utils/            scroll.js (scrollToSection) · analytics.js (GA con ID placeholder UA-XXXXX-Y)
```

## Procedure
**Certificazione o progetto** in `src/data/items.js`:
- campi: `type` ("certification"|"project"), `title` (nome ufficiale, univoco: è la key React e serve a `DECK_TITLES`), `description` `{it,en}`, `image` `/postsPics/...`, `imageStyle` opzionale (`certImg` 270×200, `badgeImg` 200×200), `tags` (chiavi inglesi), `logos`, `link` (bottone; se manca, la card non ha bottone e llms.txt non scrive "Source"), `titleLink` (titolo cliccabile; se inizia con `#` fa scroll interno; per i progetti con `titleLink` http anche la foto diventa un link, con `tabIndex -1` e `aria-hidden`), `parent`/`sub` per le sotto-certificazioni;
- progetto nuovo: leggere il sito (se non risponde, chiedere a Edoardo tipo di attività, data e se è fatto con kint; non inventare), ordine dal più recente;
- tag nuovo → etichetta in `it.js` → `tags`;
- ente nuovo → voce in `logos` (items.js) **e** nome ufficiale in `ISSUERS` (seo.js);
- certificazione nuova da mettere nel mazzo della hero → aggiornare `DECK_TITLES` in `Hero.jsx`.

**Testi**: solo nei dizionari, entrambe le lingue, letti con `t("sezione.chiave")`. Eccezioni volute: `ROLES` della hero e titoli dei corsi.

**CV**: aggiornare `src/data/resume.js` (`kind` work/education, `role`, `place`, `period`, `summary` tutti `{it,en}`, `org`, `url`) e, se cambia il PDF, `public/_EG_CV_ENG.pdf` con lo stesso nome.
- Il lavoro con "oggi"/"present" nel periodo diventa `worksFor` nel JSON-LD, le voci `education` diventano `alumniOf`.
- Se cambiano azienda attuale o numero di lauree, aggiornare le asserzioni in `check-seo.mjs`.

**Screenshot dei progetti**: ritagliare sul contenuto prima di inserirli (la card su mobile è circa 1.55:1 e taglia i bordi).
- Su Windows: Edge headless per leggere WebP e ritagliare via HTML, poi System.Drawing in PowerShell per salvare JPG al 85%.
- System.Drawing non legge WebP; i PNG sì (ritaglio + ridimensionamento a 1400 px con `DrawImage`).
- Le immagini allegate in chat non arrivano su disco: chiedere a Edoardo di salvarle in `public/postsPics/`, poi spostare l'originale fuori da `public/` dopo la conversione.

**Dominio proprio** (se arriverà):
- cambiare `SITE_URL` in seo.js e `SITE` in check-seo.mjs;
- rigenerare `og-image.png`, che contiene l'URL;
- creare una nuova proprietà Search Console e un nuovo token.

**Pubblicare**: push su `master` solo quando Edoardo lo chiede.
1. Prima `git fetch` e controllare commit remoti: Edoardo lavora anche da altre sessioni. In quel caso fare rebase su origin/master, rifare build e controlli, poi push.
2. Per verificare il deploy, ciclo `curl` sul sito live finché compare il contenuto nuovo. Attenzione: React mette `<!-- -->` tra testo e variabili nell'HTML prerenderizzato, quindi cercare stringhe di attributi (`href=...`) più che testo composto.

## Vincoli tecnici da non rompere
- **Lingua dall'URL** (`/` it, `/en/` e `/en` en). Nessun `localStorage` per la lingua. I link del selettore sono `<a href hreflang>`, mantengono l'hash e lasciano al browser Ctrl/Cmd/Shift/Alt-click e i click non primari.
- **Prerender** (`prerender.mjs`): inserire head e HTML con funzioni di sostituzione (`replace(marker, () => html)`), così `$&` o `$'` nei testi non corrompono la pagina. Il title "dev-only" del template viene rimosso; deve restare un solo `<title>`. `dist-ssr` è temporaneo e ignorato da git.
- **Idratazione**: lo stato iniziale deve essere uguale su server e client. Niente `window`, `localStorage` o date variabili nel render; usarli solo negli effetti.
- **Form Netlify**: modificando campi in `Contact.jsx`, aggiornare anche la copia nascosta in `index.html`. Invio con POST nativo, senza fetch.
- **Filtri** (`Projects.jsx`):
  - `activeFilter` = `{ type, tag: null | {kind:"tag"|"logo", value} }`, iniziale `type: "project"` (Progetti di default, bottone Progetti per primo); `shownFilter` è in ritardo di 300ms per la dissolvenza;
  - un tag presente su tutte le card della sezione equivale a "mostra tutto";
  - con un tag attivo le `sub` sono visibili e la freccia del parent è nascosta.
- **Navbar**: `openMenu` = `null | "sections" | "language"`, chiusura con click fuori (`pointerdown`) ed Esc.
- **Timeline** (`Resume.jsx`): listener di scroll passivo + `requestAnimationFrame`, scrive `--progress` e la classe `is-active` sui dot, senza stato React.
- **Hero**: `ROLE_INTERVAL_MS` 2400; inclinazione del mazzo con variabili CSS, senza stato React; `.hero-visual` nascosto sotto 768px. Il "battito" del mazzo e lo step-sequencer sono stati rimossi: non reintrodurli.
- **Cookie**: `localStorage["cookiePreference"]` (`accepted`/`declined`); banner dopo 1s.
- **SEO**:
  - il nome "Edoardo Gamurrini" resta in title, h1, inizio About, alt della foto e JSON-LD;
  - il meta `google-site-verification` non va rimosso, altrimenti Search Console revoca la verifica;
  - in seo.js solo "IT" come Paese, nessuna email.
- **Stile**: tab nei file JS/JSX, componenti `export default function`, commenti brevi in inglese. Tutto lo stile in `src/index.css`, breakpoint unico 768px.

## Note di ambiente (Windows, Git Bash)
- Avvisi "LF will be replaced by CRLF": normali.
- Per le modifiche su più righe preferire script `node` o lo strumento Edit: `sed` con `\n` nel testo sostitutivo e il `\n` dentro template literal hanno già causato errori.
- `/tmp` in Git Bash non coincide con il `/tmp` visto da Node: usare percorsi assoluti dello scratchpad.
- Edge headless (`msedge --headless=new --screenshot`):
  - va bene per screenshot desktop;
  - su mobile la larghezza minima della finestra falsa il layout: usare il pannello browser con preset mobile;
  - non scorre alle ancore di una SPA.
- I server `npm run dev` / `vite preview` avviati in background si fermano dopo circa 10 minuti.

# Diario delle sessioni
Ultimo aggiornamento: 2026-12-14

## Prossimi passi e problemi aperti
- **Modello `Proposte-design.dotx`**: provare a mano in Word l'inserimento di una foto in un riquadro (finora verificato solo via script).
- **Mazzo della hero**: mostra certificazioni ma porta a `#projects`, che ora si apre sui Progetti. Valutare se il click sul mazzo debba selezionare le Certificazioni.
- **Titolo della sezione**: navbar, hero e h2 dicono ancora "Certificazioni & Progetti"; da decidere se invertire in "Progetti & Certificazioni".
- **Descrizione di viaserlas.com** più lunga delle altre: eventualmente togliere "con galleria video e modulo per i nuovi driver".
- **Form contatti non verificato dopo il prerender**: inviare un messaggio di prova dal sito live e controllare Netlify → Forms.
- **Search Console**: controllare che la sitemap passi da "Impossibile recuperare" a "Riuscita"; se resta in errore, rimuoverla e reinviarla, poi usare Controllo URL su `/` e `/en/` e seguire "Pagine" e "Rendimento".
- **A carico di Edoardo**: link al sito da LinkedIn (info di contatto, "In primo piano") e dal campo "Website" del profilo GitHub.
- **Google Analytics**: `analytics.js` ha ancora l'ID placeholder `UA-XXXXX-Y` (Universal Analytics, dismesso), quindi accettare i cookie non traccia nulla. Decidere se configurare GA4 (aggiornando banner e privacy policy) o togliere il tracciamento.
- **Contrasto**: testo bianco su arancione circa 2,3:1, accettato da Edoardo; eventuale proposta di arancione più scuro solo per i bottoni.
- **Screenshot kint.ch**: su mobile la frase a destra è leggermente tagliata; si può ritagliare come quello di studioroccaromana.
- **`.impeccable/`** (locale, non tracciata): contiene un'eccezione obsoleta per Inter; si può cancellare.
- **`DECK_TITLES`** della hero va aggiornato a mano quando arrivano nuove certificazioni.

## Sessioni (la più recente in cima)

### 2026-12-14: "Vedi il codice" nascosto su viaserlas.com e kint.ch
- Richiesta: togliere il bottone dai due progetti con repo private (404 per i visitatori), lasciando titolo e foto verso il sito; togliere anche "Source" in llms.txt; conservare gli indirizzi delle repo nella documentazione.
- Modifiche e file toccati: `src/data/items.js` (tolto `link` dai due progetti); `src/components/ProjectCard.jsx` (bottone solo se `item.link` esiste); `src/seo.js` ("Source" in llms.txt solo se c'è `link`); `PROJECT_CLAUDE.md`.
- Repo private, non più linkate dal sito: https://github.com/kint-studio/viaserlas e https://github.com/kint-studio/kint-website-official. Se diventano pubbliche, basta rimettere `link` in items.js.
- Comandi ed esiti: `check:i18n`, `build`, `check:seo` ok; in preview (Playwright, desktop e mobile) i due progetti non hanno bottone, titolo e foto aprono il sito, gli altri tre progetti sono invariati.

### 2026-12-14: verifica del contesto nel Project
- Richiesta: controllo in sola lettura del contesto, poi correzione dei soli documenti.
- Modifiche e file toccati: `DESIGN.md` (il mazzo usa 4 certificazioni scelte a mano, PL-400 voluta); `PROJECT_CLAUDE.md` (sitemap inviata il 6 ottobre 2026); nota di superamento in cima a spec e piano navbar-i18n del 2026-10-06; punto aperto "Repo private" esteso a `kint-website-official`.
- Comandi ed esiti: in cloud `npm ci`, `check:i18n`, `build`, `check:seo` e `npm test` in `preventivo/` ok.
- Scelte tecniche: "fai push" vuol dire push diretto su `master`, senza PR. L'ambiente cloud non raggiunge il sito live finché Edoardo non apre la rete: fino ad allora il deploy va dichiarato non verificato.

### 2026-12-14: passaggio al Project Website_PersonalPortfolio
- Richiesta: riunire le 3 chat della sezione Website_PersonalPortfolio in un Project con tutto il contesto, la repo e i file .md.
- Modifiche e file toccati: nuovo `docs/STORIA_CHAT.md`; committato il modello delle proposte rimasto fuori da git; nomi di clienti e siti di riferimento spostati dal test a `preventivo/parole-vietate.local.json` (ignorato), perché la repo è pubblica; ripristinato il titolo "Controlli" nel README di `preventivo/`.
- Comandi ed esiti: `npm test` in `preventivo/` ok.
- Scelte tecniche: il Project lavora sulla repo GitHub, quindi conta solo ciò che è pubblicato. Si crea con il comando `/send-to-project`, che può lanciare solo Edoardo.

### 2026-12-08: modello Word per le proposte di design (sessione di un altro progetto)
- Nuovo `Proposte-design.dotx` (11 pagine A4, 33 riquadri immagine, campi condivisi) ricavato da un PDF di tre proposte per un cliente: `preventivo/genera-proposte.mjs`, `src/proposte/`, `test/proposte.test.mjs`, `verifica-proposte.ps1`, comando `npm run genera:proposte`.
- Esiti: 25 test ok; Word conferma pagine, riquadri, font e aggiornamento dei campi condivisi.

### 2026-12-02: Progetti di default, foto cliccabili, viaserlas.com
- Richieste: sezione Certificazioni & Progetti aperta sui Progetti; nuovo progetto viaserlas.com (prima indicato come .ch) con screenshot fornito, descrizione dal sito e "Vedi il codice" verso github.com/kint-studio/viaserlas; foto dei progetti cliccabili verso il sito.
- Modifiche e file toccati:
  - `src/components/Projects.jsx`: filtro iniziale `project`, bottone Progetti per primo;
  - `src/components/ProjectCard.jsx` + `src/index.css` (`.project-image a`): foto dei progetti con `titleLink` http avvolta in un link (`tabIndex -1`, `aria-hidden`); Personal Portfolio escluso (`#home`);
  - `public/postsPics/viaserlas.jpg` (ritaglio 1681×885 dello screenshot PNG, ridotto a 1400×737, JPG 85%, 75 KB); `src/data/items.js`: viaserlas.com primo progetto, "realizzato con kint a novembre 2026";
  - `.claude/launch.json`: configurazione "preview" sulla porta 4173.
- Comandi ed esiti: `check:i18n`, `build`, `check:seo` ok; verifiche nel pannello browser (preview); commit 4e8e3a1, 0cd3d63, 051185e con push (inclusi i 7 commit locali del preventivo); deploy verificati con `curl`.
- Scelte tecniche: viaserlas.ch non si risolveva (DNS) e la repo è privata; Edoardo ha corretto il dominio in .com, letto con un subagent web-fetch (solo la home, le sottopagine sono ancore). L'originale PNG dello screenshot è stato spostato fuori da `public/` per non pubblicarlo.

### 2026-12-01: modello Word per i preventivi (sessione separata)
- Commit 206ed8e … 5461402: spec e piano in `docs/superpowers/`, cartella `preventivo/` con script Node che genera `Preventivo-sito-web.dotx` (una pagina A4, stile del sito), dati personali in `dati-locali.json` ignorato da git, test `npm test`, `verifica.ps1` (Word: una pagina, font incorporati), README. Sito, email e telefono cliccabili nel PDF.

### 2026-12-01: documentazione di progetto
- Richieste: creare `PROJECT_CLAUDE.md` e `CLAUDE.md` secondo il protocollo di sessione (project funzionale, claude tecnico), aggiornare il design e il resto del contesto, poi push.
- Modifiche e file toccati: nuovo `PROJECT_CLAUDE.md` (scopo, requisiti, architettura, scelte, convenzioni, decisioni dal 2025), nuovo `DESIGN.md` (token, tipografia, componenti, movimento, immagini, divieti), `CLAUDE.md` riscritto in note tecniche più diario. Contenuto del vecchio CLAUDE.md redistribuito nei tre file senza perdite.
- Comandi ed esiti: `git fetch` (nessun commit remoto nuovo), push su `master`.

### 2026-11-03: progetti
- Richieste: nuovo screenshot di studioroccaromana.it; nuovo progetto kint.ch; ordine e date dei progetti.
- Modifiche e file toccati:
  - `public/postsPics/studioroccaromana.jpg` (ritagliato 1390×941, JPG 85%, circa 100 KB) al posto del `.webp`;
  - `public/postsPics/kint.webp`;
  - `src/data/items.js`: progetti nell'ordine kint.ch, studioroccaromana.it, Personal Portfolio, Expense Tracker. kint.ch "realizzato a ottobre 2026", titolo verso https://kint.ch/, bottone verso github.com/kint-studio/kint-website-official. studioroccaromana.it "revisionato a novembre 2026".
- Comandi ed esiti: check e build ok a ogni passo. Un push è stato rifiutato per un commit remoto di Edoardo (1410479): risolto con rebase, nuovi check e push. Ogni deploy è stato verificato sul sito live con `curl`.
- Scelte tecniche: lo screenshot di studioroccaromana tagliava il titolo su mobile, per questo è stato ritagliato sul contenuto.

### 2026-10-10: link alle aziende (sessione separata di Edoardo)
- Commit 1410479: campo `url` in `src/data/resume.js`, nome azienda come link in `Resume.jsx` (`.timeline-org a`: colore del testo, arancione in hover), `url` anche nel JSON-LD.

### 2026-10-06: restyling, bilingue, SEO, CV
- Richieste e modifiche, in ordine:
  - certificazioni Claude Academy (badge catturati dalle pagine di verifica, logo `claude-png.png`);
  - tag e loghi cliccabili come filtri;
  - nuova hero (ruolo rotante, mazzo, poi rimossi battito e sequencer);
  - navbar a pillola e i18n IT/EN (`src/i18n/`, `public/flags/`);
  - font Fontsource e bottoni a pillola;
  - prerender, due URL, SEO e file per agenti (`seo.js`, `entry-server.jsx`, `prerender.mjs`, `check-seo.mjs`, `og-image.png`; foto rinominata `edoardo-gamurrini.png`);
  - sezione "Esperienza e formazione" (`resume.js`, `Resume.jsx`), poi spostata prima delle certificazioni con sfondi alternati;
  - testo bianco sui bottoni arancioni, mazzo nascosto su mobile, About senza grassetti ed emoji, bottone "Collegati" LinkedIn, icona GitHub su "Vedi il codice";
  - screenshot aggiornato di Personal Portfolio;
  - correzioni dalla code review (modifier-click sui link lingua, sostituzioni letterali nel prerender);
  - meta tag Search Console (token per la proprietà "Prefisso URL").
- Spec e piani: `docs/superpowers/specs|plans/2026-10-06-*`.
- Comandi ed esiti: `check:i18n`, `build` e `check:seo` ok; verifiche visive con Edge headless e pannello browser; detector Impeccable pulito; deploy Netlify verificati sul sito live.
- Scelte tecniche: i18n senza librerie; lingua dall'URL; prerender con `react-dom/server` invece di headless/Astro; dati unici che alimentano pagina, JSON-LD e llms.txt; nessuna nuova dipendenza tranne i due pacchetti di font.

### 2026-09-29: avvio
- Clone del repo in `C:\_EDOARDO\z_webProjects\PersonalCV` e lettura di CLAUDE.md. Il sito era già stato migrato a React + Vite (commit 2c57f0a) da una sessione precedente.
- Valutato il collegamento automatico delle certificazioni a LinkedIn: scartato perché l'API non è disponibile per profili personali e lo scraping viola i termini d'uso.
