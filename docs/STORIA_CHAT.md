# Storico delle chat di Website_PersonalPortfolio
Ultimo aggiornamento: 2026-12-14

Riunisce ciò che è stato deciso nelle tre chat del progetto e che non è già spiegato negli altri documenti, soprattutto alternative scartate e motivi. Se un punto contrasta con `CLAUDE.md`, `PROJECT_CLAUDE.md` o `DESIGN.md`, valgono quelli. La repo è pubblica: niente telefono, dati di clienti o segreti in questo file.

## Come lavora Edoardo
- Risposte e documenti in italiano; commit e commenti nel codice in inglese.
- Per i cambi di design o le nuove funzioni vuole prima una proposta con alternative e una raccomandazione, poi dà l'ok. Le richieste puntuali si eseguono subito.
- Prima vede il risultato in locale, poi chiede il push. Il push su `master` pubblica il sito: farlo solo quando lo chiede, e verificare il deploy sul sito live.
- A fine sessione si aggiornano `CLAUDE.md` (diario tecnico, al massimo circa 200 righe) e `PROJECT_CLAUDE.md` (sapere generale, mai sfoltito).
- Non inventare fatti su di lui, sui clienti o sui siti: se mancano, chiederli.

## Le tre chat
| Chat | Periodo | Argomento |
|---|---|---|
| PersonalPortfolio | 2026-09-29 → 2026-12-01 | Restyling, bilingue, SEO, CV, progetti, documentazione |
| PersonalCV preventivo template | 2026-12-01 | Modello Word del preventivo |
| Progetti di default, viaserlas.com | 2026-12-02 → 2026-12-14 | Vista Progetti, foto cliccabili, viaserlas.com, passaggio al Project |

## Chat 1: PersonalPortfolio

### Certificazioni
- Collegamento a LinkedIn: scartati API (solo partner), scraping (vietato) e servizi a pagamento. Alternativa proposta e non realizzata: script `import-certs` che legge `Certifications.csv` dall'export dei dati LinkedIn. Credly coprirebbe poche certificazioni. Edoardo preferisce indicare a mano cosa aggiungere.
- Claude Academy: Claude Code in action (6 ottobre 2026), Claude Code 101 (25 settembre 2026), Claude 101 (23 settembre 2026). I badge a tutta card sono stati provati e annullati: restano 270×200 come gli altri. Logo Claude senza margini, 18×18 px.
- Filtri: i loghi filtrano per ente; con un tag attivo le 12 sotto-certificazioni compaiono direttamente, altrimenti "Project Management" troverebbe poco.

### Hero
- La vecchia hero era "troppo AI slop". Tre direzioni: A titolo animato e mazzo di certificazioni (scelta), B tipografia editoriale, C tema groove. Scelta A con cenni di C; poi Edoardo ha fatto togliere battito del mazzo e sequencer.
- Ruoli scelti da Edoardo: Software Analyst, AI Software Developer, Product Builder.
- "Riduci movimento" è stato controllato solo nel codice, non in un browser.

### Navbar e lingue
- Lo stile a pillola viene da screenshot forniti da Edoardo (navbar kint), con la sua foto al posto del logo e i colori del portfolio.
- All'inizio la lingua era salvata nel browser; con il prerender è passata all'URL, perché Google indicizzi entrambe le versioni.
- Scartati react-i18next (circa 20 KB) e componenti duplicati per lingua.

### Font e bottoni
- Inter sostituito da Bricolage Grotesque e Instrument Sans, su richiesta di font "meno classici". L'eccezione per Inter in `.impeccable/config.json` è quindi obsoleta.
- Impeccable è installato come plugin di Claude Code: si aggiorna dal gestore plugin, non con `npx impeccable update`.

### SEO
- Il primo posto su Google non è garantibile, ma il nome è poco comune. Oltre al codice contano Search Console, i link dai profili LinkedIn e GitHub e, in futuro, un dominio proprio.
- Dal sottotitolo è stata tolta la frase sull'obiettivo di costruire la propria azienda, che resta in "Chi sono".
- Search Console: la proprietà "Dominio" non si può verificare su `netlify.app`; usata "Prefisso URL", con un secondo token che ha sostituito il primo. Sitemap inviata il 2026-10-06: "Impossibile recuperare" subito dopo l'invio è normale.

### CV, struttura e "Chi sono"
- La sezione Esperienza era nata dopo i progetti; è stata anticipata perché i recruiter cercano prima ruoli e aziende. Gli sfondi sono stati invertiti per mantenere l'alternanza.
- "Apri CV" in "Chi sono" è diventato "Collegati" (LinkedIn), dato che il PDF si scarica dalla timeline. Logo in un cerchio bianco.
- Il testo italiano di "Chi sono" è una traduzione dall'inglese; tolto "d'epoca" / "classic" riferito a orologi e auto.

### Code review del 2026-10-06
- Due difetti corretti: i link della lingua bloccavano Ctrl/Cmd-click e rotellina; il prerender usava `String.replace` con una stringa, rischioso con `$&`.

## Chat 2: modello Word del preventivo
- Uso: Edoardo è freelance a suo nome, per piccole attività e professionisti. Modifica il Word e manda solo il PDF, quindi i font servono solo sul suo PC.
- Tre bozze: A essenziale, B fascia scura, C come la hero ("Il nuovo sito di [cliente]" in arancione). Scelta la C.
- Pillole: scelta la pillola solo sul totale, perché le forme flottanti di Word si spostano aggiungendo righe.
- Una sola pagina invece delle due proposte, con Tempi, Pagamento e Condizioni su tre colonne e fino a circa 6 voci di prezzo.
- Regime fiscale non deciso (forse prestazione occasionale): resta `[Dicitura fiscale]`. Pagamento 50/50 solo come esempio. Dominio, hosting e manutenzione li paga il cliente: basta una riga.
- Sito, email e telefono fissi e cliccabili. Telefono ed email stanno in `preventivo/dati-locali.json`, mai nella repo.
- Note tecniche: `ExportAsFixedFormat` blocca Word su questo PC, quindi si usa `SaveAs2`; il nome del font deve essere "Bricolage Grotesque" (con "14pt" Word ripiega su Cambria); margine superiore a zero per la fascia grigia, quindi un'eventuale seconda pagina parte dal bordo.
- Rimandato: messaggi d'errore più precisi se `dati-locali.json` ha una codifica sbagliata.

## Modello delle proposte di design (2026-12-08)
Nato nella chat di un altro progetto dal PDF con tre proposte per un cliente. Regola valida per tutti i clienti: nei materiali che ricevono non si nominano i siti a cui le proposte si ispirano. Uso e misure delle immagini sono in `preventivo/README.md`.

## Chat 3: Progetti di default e viaserlas.com
- La sezione si apre sui Progetti, al contrario di prima; il bottone Progetti è diventato il primo.
- Il sito è viaserlas.com, non .ch. Descrizione scritta leggendo la home: club svizzero nato tra St. Moritz e l'Engadina, giri sui passi alpini, "Designed by kint.ch". Realizzato con kint a novembre 2026.
- La foto dei progetti apre il sito; il link della foto è nascosto a tastiera e lettori di schermo perché ripete quello del titolo.
- Proposte ancora senza risposta: titolo "Progetti & Certificazioni", clic sul mazzo che apre le Certificazioni, descrizione di viaserlas.com più corta, repo private dietro "Vedi il codice".

## Cosa non è nella repo
Questi file esistono solo sul PC di Edoardo (`C:\_EDOARDO\z_webProjects\PersonalCV`); un ambiente cloud non li vede.
- `preventivo/dati-locali.json`: telefono ed email. In cloud copiare `dati-locali.example.json` e usare dati finti, senza committarli.
- `preventivo/*.dotx`, `preventivo/out/`: si rigenerano con `npm run genera` e `npm run genera:proposte`.
- `preventivo/parole-vietate.local.json`: nomi da non far comparire nei modelli.
- `verifica.ps1` e `verifica-proposte.ps1` richiedono Word su Windows, con i due font installati: non girano in cloud.
- `.impeccable/` e `.superpowers/`: configurazioni e bozze locali, non necessarie.
- Le istruzioni globali di Edoardo (`~/.claude/CLAUDE.md` e regole per i prompt): le parti utili qui sono riassunte in "Come lavora Edoardo".
