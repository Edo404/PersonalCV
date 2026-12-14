# PersonalCV, portfolio di Edoardo Gamurrini
Cartella: `C:\_EDOARDO\z_webProjects\PersonalCV` · Ultimo aggiornamento: 2026-12-14

Documenti collegati: `CLAUDE.md` (parte tecnica e diario delle sessioni), `DESIGN.md` (sistema visivo), `docs/STORIA_CHAT.md` (storico delle chat e alternative scartate), `preventivo/README.md` (modelli Word).

## Scopo e contesto
- Sito portfolio personale, una sola pagina, di **Edoardo Gamurrini**: Software Analyst / IT Consultant in Italia, con interesse per AI, Project e Product Management.
- Pubblico: recruiter, hiring manager, potenziali clienti e collaboratori. Il sito deve far capire in pochi secondi chi è, cosa ha fatto, cosa sa fare e come contattarlo.
- Obiettivi misurabili:
  1. essere il **primo risultato su Google** cercando "Edoardo Gamurrini";
  2. essere **leggibile dagli agenti AI** (ChatGPT, Claude, Perplexity…) anche senza eseguire JavaScript;
  3. restare **leggero e professionale**, con un tocco personale (batteria, groove, orologi, auto).
- Indirizzi:
  - sito: https://edoardogamurrini.netlify.app/ (italiano) e https://edoardogamurrini.netlify.app/en/ (inglese);
  - repo: https://github.com/Edo404/PersonalCV, branch `master`;
  - profili: LinkedIn https://www.linkedin.com/in/edoardo-gamurrini/, GitHub https://github.com/Edo404.
- Pubblicazione: Netlify, piano gratuito, deploy automatico a ogni push su `master` (tempo tipico 30-60 secondi).

## Requisiti e funzionalità

### Struttura della pagina (ordine attuale)
1. **Navbar a pillola**: foto (torna in cima) · Chi sono · Esperienza · Certificazioni & Progetti · CTA "Contattami" · selettore lingua. Su mobile le sezioni stanno in un menu ⋮.
2. **Hero**: "Ciao, sono Edoardo Gamurrini!", ruolo che cambia a tempo (Software Analyst / AI Software Developer / Product Builder), sottotitolo, due bottoni (Certificazioni & Progetti, Contattami). Su desktop a destra c'è un mazzo delle ultime certificazioni che si apre a ventaglio e si inclina col mouse; su mobile il mazzo è nascosto.
3. **Chi sono**: foto, testo personale (lavoro, batteria, finanza personale, orologi e auto) e bottone "Collegati" con logo LinkedIn che apre il profilo.
4. **Esperienza e formazione**: breve introduzione; timeline verticale (IT Consultant in Avvale, Laurea in Informatica a Urbino, Frontend Developer in kint, stage in Websolute) con linea che diventa arancione scorrendo e un punto per voce; nomi delle aziende cliccabili verso i loro siti; competenze e lingue; bottone "Scarica il CV (PDF)".
5. **Certificazioni & Progetti**:
   - filtro Progetti / Certificazioni, con i **Progetti mostrati di default**;
   - card con immagine, titolo, descrizione, tag, loghi degli enti e bottone ("Vedi certificato" o "Vedi il codice" con icona GitHub);
   - nei progetti titolo e foto aprono il sito realizzato;
   - viaserlas.com e kint.ch non hanno "Vedi il codice": le repo sono private (https://github.com/kint-studio/viaserlas e https://github.com/kint-studio/kint-website-official) e da fuori danno 404;
   - tag e loghi cliccabili: filtrano per tema o per ente, con una pillola "✕" per togliere il filtro;
   - "Career Essentials in Project Management" raggruppa 12 sotto-certificazioni PMI/LinkedIn, visibili con il bottone freccia.
6. **Contatti**: form (nome, email, oggetto, messaggio) gestito da Netlify Forms, link LinkedIn e GitHub.
7. **Footer** e **banner cookie** (Accetta / Rifiuta, riapribile dal bottone 🍪).

### Contenuti
- **Certificazioni (21)**: 3 Claude Academy (Claude Code in action, Claude Code 101, Claude 101), Career Essentials in Project Management (Microsoft e LinkedIn) con 12 sotto-certificazioni, Private Equity and Venture Capital (Bocconi), Product Management Basics e Product Analytics (Pendo.io), Scrum: The Basics (PMI), Microsoft PL-400.
- **Progetti (5)**, in quest'ordine: viaserlas.com (sito del Via Serlas Drivers Club, club svizzero di appassionati di Porsche, realizzato con kint a novembre 2026), kint.ch (ottobre 2026), studioroccaromana.it (luglio 2022, revisionato a novembre 2026), Personal Portfolio (questo sito), Expense Tracker (React, novembre 2025).
- **CV**: la fonte è `public/_EG_CV_ENG.pdf`, solo in inglese. Telefono ed email del PDF **non** vanno pubblicati sul sito.

### Lingue
- Italiano su `/` (lingua predefinita), inglese su `/en/`. Ogni testo visibile esiste in entrambe le lingue.
- Il selettore porta all'altra URL mantenendo la sezione corrente (`/#projects` → `/en/#projects`).
- Restano in una sola lingua, per scelta: titoli ufficiali dei corsi, ruoli rotanti della hero (inglese), privacy policy (italiano), CV PDF (inglese).

### SEO e agenti AI
- Ogni lingua è una pagina HTML statica completa: crawler e agenti vedono tutto il contenuto senza JavaScript.
- Head completo: title e description con nome e ruoli, canonical, collegamenti tra lingue (hreflang), anteprima social (Open Graph/Twitter con `og-image.png`), dati strutturati JSON-LD `ProfilePage` + `Person` (ruolo, Italia, foto, profili, competenze, certificazioni, datore di lavoro attuale, università).
- File per crawler: `robots.txt` (consente esplicitamente i crawler AI), `sitemap.xml`, `llms.txt` (riassunto in inglese per agenti AI).
- Google Search Console: proprietà "Prefisso URL" verificata con meta tag, sitemap inviata il 6 ottobre 2026.
- Il nome completo "Edoardo Gamurrini" deve restare in title, h1, inizio del testo About, alt della foto e dati strutturati.

### Accessibilità e movimento
- Animazioni leggere e motivate; con "riduci movimento" del sistema il ruolo resta fisso e le transizioni sono disattivate.
- Navigazione da tastiera: focus arancione visibile, menu che si chiudono con Esc o con un click fuori.
- Limite noto e accettato: il testo bianco sui bottoni arancioni ha contrasto basso (circa 2,3:1), scelta esplicita di Edoardo.

## Architettura e stack
- **React 19 + Vite 7**, JavaScript, nessun router né libreria UI. CSS puro in un solo file globale.
- **Dati separati dal codice**: certificazioni e progetti in `src/data/items.js`, CV in `src/data/resume.js`, testi dell'interfaccia nei dizionari `src/i18n/it.js` / `en.js`.
- **i18n fatto in casa**: contesto React con `t("chiave")`. La lingua è decisa dall'URL, non salvata nel browser.
- **Prerender a build time** con `react-dom/server`: la build produce `dist/index.html` (it) e `dist/en/index.html` (en), poi il browser "aggancia" l'HTML (hydration). Nella stessa build si generano `robots.txt`, `sitemap.xml` e `llms.txt` dagli stessi dati del sito.
- **Hosting statico Netlify** (gratuito): nessun server, nessuna funzione. Netlify Forms per il form contatti.
- **Font self-hosted** (Fontsource): Bricolage Grotesque per i titoli, Instrument Sans per il resto. Icone Font Awesome 4.7 da CDN.
- **Controlli automatici**: `check:i18n` (completezza traduzioni e dati) e `check:seo` (output della build).
- **Strumento collaterale `preventivo/`**: due modelli Word `.dotx` per il lavoro da freelance di Edoardo, con lo stile del sito: il preventivo di una pagina e la presentazione di tre proposte di design (11 pagine). Vive nel repo ma è isolato: dipendenze proprie, nessun impatto su build Netlify e controlli; telefono, email e preventivi compilati restano fuori da git perché il repo è pubblico. Dettagli in `preventivo/README.md` e nello spec del 2026-12-01.

## Scelte di implementazione generali (con motivo)
- **Prerender invece di SPA pura**: senza HTML statico gli agenti AI vedevano una pagina vuota e Google indicizzava in ritardo. Scelto `react-dom/server` perché non aggiunge dipendenze e gira sul piano gratuito. Scartati il browser headless in build (lento e fragile) e la migrazione ad Astro/Next (eccessiva).
- **Due URL per le lingue invece di un toggle**: Google indicizza entrambe le versioni e i link condivisi mostrano sempre la stessa lingua. Per questo la scelta della lingua non è più ricordata nel browser.
- **i18n senza librerie**: due lingue e una pagina non giustificano i circa 20 KB di react-i18next.
- **Dati unici per sito, JSON-LD e llms.txt**: aggiungendo una certificazione o una voce di CV si aggiornano da soli pagina, dati strutturati e riassunto per gli agenti.
- **Esperienza prima delle certificazioni**: i recruiter cercano prima ruoli e aziende; le certificazioni fanno da prova a supporto.
- **Sfondi alternati** (grigio, bianco, grigio, bianco, scuro): ogni sezione si distingue senza linee o riquadri in più.
- **Nessuna informazione personale sensibile**: solo il Paese (Italia), niente città, telefono o email nei metadati o in pagina.
- **Leggerezza**: animazioni solo con transform/opacity e senza librerie di animazione; font self-hosted invece di Google Fonts; immagini dei progetti ritagliate e compresse.

## Convenzioni
- Testi: sempre in entrambe le lingue con le stesse chiavi; niente testo scritto direttamente nei componenti.
- Descrizioni delle certificazioni: IT "Certificazione <titolo> di <ente>, conseguita a <mese> <anno>", EN "<titolo> Certification by <ente> taken on <Month> <Year>".
- Descrizioni dei progetti: una frase con tipo di sito, cliente o scopo e data ("realizzato a <mese> <anno>").
- Titoli dei corsi = nomi ufficiali, mai tradotti. Tag in inglese come chiavi, con etichetta italiana nel dizionario.
- Testo "Chi sono": testo semplice, niente grassetti né emoji. Niente trattini lunghi nei testi visibili.
- Nuove voci di CV: una o due frasi, parole chiave concrete, nessun fatto assente dal PDF.
- Lavoro su `master` con commit piccoli e descrittivi; si fa push (cioè si pubblica) solo quando Edoardo lo chiede.

## Decisioni e cambi di rotta
| Data | Decisione | Motivo |
|---|---|---|
| 2025-03 | Prima versione in HTML/CSS/JS vanilla su Netlify | Avvio del portfolio |
| 2026-09-29 | Migrazione a React + Vite mantenendo identico il design | Base più manutenibile |
| 2026-10-06 | Aggiunte le 3 certificazioni Claude Academy in cima, logo Claude | Nuove certificazioni |
| 2026-10-06 | Tag e loghi delle card cliccabili come filtri | Navigare 21 certificazioni |
| 2026-10-06 | Collegamento automatico a LinkedIn scartato | API non disponibile per profili personali; lo scraping viola i termini d'uso |
| 2026-10-06 | Nuova hero: ruolo rotante e mazzo di certificazioni | La vecchia era troppo generica |
| 2026-10-06 | Rimossi il "battito" del mazzo e lo step-sequencer di barre | Richiesta di Edoardo |
| 2026-10-06 | Navbar a pillola scura e sito bilingue IT/EN | Stile da un riferimento fornito da Edoardo |
| 2026-10-06 | Font Bricolage Grotesque + Instrument Sans, bottoni a pillola | Il font di sistema era troppo classico |
| 2026-10-06 | Prerender, due URL per lingua, SEO e file per agenti AI | Obiettivo primo posto su Google e leggibilità per gli agenti |
| 2026-10-06 | Nuova sezione "Esperienza e formazione" dal CV, posta dopo "Chi sono" | CV leggibile in pagina, ordine pensato per i recruiter |
| 2026-10-06 | Testo bianco sui bottoni arancioni; mazzo nascosto su mobile; niente grassetti ed emoji in About | Richieste di Edoardo |
| 2026-10-06 | Verifica Search Console con proprietà "Prefisso URL" | La proprietà "Dominio" richiede un record DNS, impossibile su netlify.app |
| 2026-10-10 | Nomi delle aziende nella timeline collegati ai loro siti | Contesto per chi legge (sessione separata di Edoardo) |
| 2026-11-03 | Nuovo progetto kint.ch in cima; studioroccaromana.it secondo, con screenshot e data di revisione aggiornati | Lavori recenti in evidenza |
| 2026-12-01 | Documentazione divisa in PROJECT_CLAUDE.md, CLAUDE.md e DESIGN.md | Protocollo di sessione di Edoardo |
| 2026-12-01 | Modello Word per i preventivi in `preventivo/` (sessione separata) | Preventivi freelance con lo stile del sito, senza dati personali nel repo pubblico |
| 2026-12-02 | Sezione Certificazioni & Progetti aperta sui Progetti, bottone Progetti per primo | Richiesta di Edoardo: i lavori realizzati in primo piano |
| 2026-12-02 | Foto dei progetti cliccabili verso il sito; nuovo progetto viaserlas.com in cima | Richiesta di Edoardo |
| 2026-12-08 | Secondo modello Word, `Proposte-design.dotx` | Riusare per i prossimi clienti la presentazione di tre direzioni di design |
| 2026-12-14 | Chat riunite nel Project Website_PersonalPortfolio | Richiesta di Edoardo: un solo posto con contesto, repo e documenti |
| 2026-12-14 | Tolto "Vedi il codice" (e "Source" in llms.txt) da viaserlas.com e kint.ch | Repo private di kint-studio: il bottone portava a un 404 |
