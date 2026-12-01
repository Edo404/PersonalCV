# Modello Word per i preventivi: piano di implementazione

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** generare con uno script Node un modello Word `.dotx` di una pagina A4 per i preventivi freelance di Edoardo, nello stile "bozza C" del suo sito.

**Architecture:** la cartella autonoma `preventivo/` ha un proprio `package.json`. La libreria `docx` costruisce il documento. Un passaggio successivo con `jszip` apre lo zip e fa tre cose:
- trasforma il file in template (content type `.dotx`);
- sostituisce un marcatore con la pillola arancione del totale, una forma arrotondata in linea con il testo e modificabile;
- trasforma i token `{{chiave}}` in controlli contenuto di Word.

Il telefono arriva da un file locale ignorato da git. La verifica finale usa Word via COM: apre il modello, conta le pagine ed esporta il PDF.

**Tech Stack:** Node 24 (ESM, `node:test`), `docx` 9.x, `jszip` 3.x, PowerShell + Word COM per la verifica.

**Spec:** `docs/superpowers/specs/2026-12-01-preventivo-word-design.md`

## Global Constraints
- Tutto in `preventivo/`; non toccare `src/`, `public/`, `package.json` della radice, `netlify.toml`, `scripts/`.
- Il telefono vero non deve mai comparire in file versionati. `preventivo/dati-locali.json`, `preventivo/*.dotx`, `preventivo/out/` e `preventivo/node_modules/` vanno in `.gitignore`.
- Nessun altro dato personale di Edoardo: niente email, codice fiscale o indirizzo. Il sito `edoardogamurrini.netlify.app` è ammesso.
- Colori esatti: testo `495057`, titoli `343A40`, metadati `6C757D`, filetti `E9ECEF`/`DEE2E6`, fascia `F5F5F5`, accento `FF8C00`, testo sulla pillola `FFFFFF`. Nessun altro colore.
- Font: titoli "Bricolage Grotesque" in grassetto; tutto il resto "Instrument Sans" (Regular, con Bold per l'enfasi). Corpo a 10 pt (20 half-point); se non sta in una pagina, si può scendere fino a 9,5 pt.
- Una pagina A4 con i contenuti d'esempio e 4 voci di prezzo; deve restare una anche con 6 voci.
- Testi in italiano, tono semplice, senza gergo tecnico e **senza trattini lunghi (—) né medi (–)**.
- Niente forme flottanti: la pillola è in linea con il testo (`wp:inline`).
- Commenti nel codice brevi e in inglese, tab per l'indentazione, come nel resto del repo.

## Review Focus
1. **Telefono assente o malformato in `dati-locali.json`:** lo script deve fermarsi con un messaggio in italiano che dice quale file creare, senza generare un modello senza numero. Test in Task 1.
2. **Telefono che finisce su git:** dopo la generazione `git status --porcelain preventivo/` non deve mostrare né il `.dotx` né `dati-locali.json`. Controllo in Task 1 e Task 3.
3. **Caratteri speciali nel telefono o nei testi (`&`, `<`, `+39`):** l'XML iniettato a mano (pillola e controlli contenuto) deve restare valido, quindi va fatto l'escape. Test in Task 2.
4. **Sei voci di prezzo:** il modello deve restare in una pagina. Verifica in Task 3, aggiungendo due righe dal COM prima di contare le pagine.
5. **Font non installati:** Word li sostituirebbe senza avvisare e il PDF verrebbe sbagliato. La verifica controlla i nomi dei font incorporati nel PDF. Task 3.

---

### Task 1: Base della cartella e lettura del telefono

**Files:**
- Create: `preventivo/package.json`, `preventivo/src/dati-locali.mjs`, `preventivo/dati-locali.example.json`, `preventivo/test/dati-locali.test.mjs`
- Modify: `.gitignore` (radice)

**Interfaces:**
- Produces: `loadLocalData(path: string) => { telefono: string }`. Lancia `Error` con messaggio in italiano se il file manca, non è JSON o `telefono` non è una stringa con almeno 6 cifre.

- [ ] **Step 1: Crea `preventivo/package.json`**
  `"type": "module"`, `"private": true`, dipendenze `docx@^9.16.2` e `jszip@^3.10.2`, script `"genera": "node genera-modello.mjs"` e `"test": "node --test test/"`. Poi `cd preventivo && npm install`.
  Crea `dati-locali.example.json` con `{ "telefono": "+39 000 000 0000" }`.
  Aggiungi a `.gitignore` della radice:
  ```
  # quote template: local data and generated files
  preventivo/node_modules/
  preventivo/dati-locali.json
  preventivo/*.dotx
  preventivo/out/
  ```

- [ ] **Step 2: Scrivi i test che falliscono** in `test/dati-locali.test.mjs` (file temporanei in `os.tmpdir()`):
  - `legge il telefono` con `{"telefono":"+39 333 123 4567"}` si aspetta `{ telefono: "+39 333 123 4567" }`;
  - `file mancante` si aspetta `throws` con un messaggio che contiene `dati-locali.json` e `dati-locali.example.json`;
  - `JSON non valido` si aspetta `throws` con un messaggio che contiene `JSON`;
  - `telefono troppo corto` con `{"telefono":"12"}` si aspetta `throws` con un messaggio che contiene `telefono`.

- [ ] **Step 3: Esegui** `npm test` → FAIL (modulo inesistente).

- [ ] **Step 4: Implementa `loadLocalData`** in `src/dati-locali.mjs` con `fs.readFileSync`. Il conteggio delle cifre si fa con `/\d/g`.

- [ ] **Step 5: Esegui** `npm test` → PASS. Poi `git status --porcelain` dalla radice: compaiono solo `.gitignore` e i file nuovi di `preventivo/`, senza `node_modules`.

- [ ] **Step 6: Commit** `Add quote template scaffold and local data loader`.

---

### Task 2: Generazione del documento e del template

**Files:**
- Create: `preventivo/src/tema.mjs`, `preventivo/src/contenuti.mjs`, `preventivo/src/documento.mjs`, `preventivo/src/template.mjs`, `preventivo/genera-modello.mjs`, `preventivo/test/genera.test.mjs`

**Interfaces:**
- Consumes: `loadLocalData` (Task 1).
- Produces:
  - `tema.mjs`: `COLORI` (le chiavi `testo, titoli, meta, filetto, filettoScuro, fascia, accento, bianco` con i valori di Global Constraints) e `FONT = { titoli: "Bricolage Grotesque", testo: "Instrument Sans" }`.
  - `contenuti.mjs`: `CONTENUTI`, un oggetto con tutti i testi d'esempio e i segnaposto come token `{{chiave}}`.
  - `documento.mjs`: `buildDocument({ telefono }) => docx.Document`.
  - `template.mjs`: `toTemplate(docxBuffer: Buffer) => Promise<Buffer>`, che applica tre trasformazioni: content type template, pillola al posto del marcatore `[[PILLOLA_TOTALE]]`, token `{{chiave}}` trasformati in controlli contenuto.
  - `genera-modello.mjs`: CLI che legge `dati-locali.json` e scrive `Preventivo-sito-web.dotx` nella cartella `preventivo/`. Accetta `--out <percorso>` per i test.

- [ ] **Step 1: Scrivi i test che falliscono** in `test/genera.test.mjs`. Generano il buffer in memoria con telefono `+39 333 & <123> 4567`, poi lo aprono con JSZip:
  - `è un template`: `[Content_Types].xml` contiene `application/vnd.openxmlformats-officedocument.wordprocessingml.template.main+xml` e non contiene `document.main+xml`;
  - `telefono presente e con escape`: `word/document.xml` contiene `+39 333 &amp; &lt;123&gt; 4567`;
  - `pillola in linea`: `document.xml` contiene `wp:inline`, `prst="roundRect"`, `FF8C00` e non contiene `wp:anchor` né `[[PILLOLA_TOTALE]]`;
  - `controlli contenuto`: nessun `{{` rimasto; almeno un `<w:sdt>` per ognuno dei tag `cliente`, `numero`, `data`, `validita`, `totale`;
  - `font e colori`: `document.xml` o `styles.xml` contiene `Bricolage Grotesque` e `Instrument Sans`; per ogni valore di `COLORI` c'è almeno un'occorrenza; nessun colore esadecimale fuori da `COLORI` in `document.xml` (cerca `w:color w:val="…"` e `w:fill="…"`, escludendo `auto`);
  - `niente trattini lunghi`: i testi di `CONTENUTI` serializzati non contengono `—` né `–`;
  - `nessun dato personale`: `document.xml` non contiene `@` né `gmail`;
  - `A4`: `w:pgSz` ha `w:w="11906" w:h="16838"`.

- [ ] **Step 2: Esegui** `npm test` → FAIL.

- [ ] **Step 3: Scrivi `CONTENUTI`** con i testi d'esempio (copy fisso):
  - testata: "Edoardo Gamurrini"; sotto `edoardogamurrini.netlify.app · {telefono}`; a destra "Preventivo n. {{numero}}" e "{{data}}";
  - apertura: "Il nuovo sito di" + `{{cliente}}` in arancione; frase d'esempio "Un sito di 5 pagine, chiaro e veloce anche da smartphone, con modulo di contatto." + "Valido fino al {{validita}}.";
  - "Per": `{{cliente_dati}}` (nome, indirizzo, P.IVA);
  - Cosa comprende: "Analisi · Design · Sviluppo · SEO di base · Pubblicazione";
  - Voci e prezzi, 4 righe d'esempio: Analisi e struttura dei contenuti € 200; Design delle pagine € 400; Sviluppo (5 pagine e modulo contatti) € 600; SEO di base e pubblicazione € 150. Totale `{{totale}}` = "€ 1.350". Le voci sono testo normale, non controlli contenuto: si cambiano scrivendo sopra;
  - `{{dicitura_fiscale}}`;
  - "Dominio e hosting sono intestati al cliente e pagati direttamente da lui.";
  - Tempi: "Consegna in circa 4 settimane dall'accettazione, se i materiali arrivano in tempo."; Pagamento: "50% all'accettazione, 50% alla pubblicazione."; Condizioni: "Due giri di revisioni inclusi. Le richieste extra si quotano a parte.";
  - Cosa mi serve da te: "Testi, foto, logo e gli accessi a dominio e hosting.";
  - Accettazione: "Per accettazione" + righe "Luogo e data" e "Firma del cliente" con linea sottile;
  - piè di pagina: "Edoardo Gamurrini · edoardogamurrini.netlify.app".

- [ ] **Step 4: Implementa `buildDocument`** in `documento.mjs`:
  - **Pagina e margini.** A4 con margini di circa 1,6 cm.
  - **Stili con nome**: `TitoloDocumento`, `TitoloSezione` (Bricolage Grotesque, bold, `343A40`, keepNext), `Barretta`, `Testo`, `Meta` (`6C757D`, 8,5 pt), `CellaPrezzo`.
  - **Fascia.** Una tabella a una cella con shading `F5F5F5`, senza bordi e allargata ai bordi della pagina con indent negativo pari al margine. Se Word la taglia, va bene anche alla larghezza dei margini.
  - **Barretta sotto i titoli.** Un paragrafo vuoto da 2 pt con bordo inferiore `FF8C00` da 3 pt e rientro destro tale che la barra sia lunga circa 1,1 cm.
  - **Tabella prezzi.** Due colonne, solo bordi orizzontali `E9ECEF`, importi allineati a destra, `cantSplit` sulle righe. Nella cella del totale c'è solo il testo `[[PILLOLA_TOTALE]]`.
  - **Tempi, Pagamento, Condizioni.** Una tabella a 3 colonne senza bordi.
  - **Token.** I `{{chiave}}` vanno ciascuno in un run separato, perché `toTemplate` li trova come run interi.

- [ ] **Step 5: Implementa `toTemplate`** in `template.mjs` (JSZip, sostituzioni su stringhe XML):
  - **Content type.** Cambia `document.main+xml` in `template.main+xml`.
  - **Pillola.** Sostituisce il paragrafo che contiene `[[PILLOLA_TOTALE]]` con un `w:r` che contiene `mc:AlternateContent` → `wp:inline` → `wps:wsp`, con:
    - geometria `roundRect` (`adj` 50000), riempimento `FF8C00`, nessuna linea;
    - `wps:txbx` con un paragrafo centrato che contiene il controllo contenuto `totale`, in bianco, bold, Instrument Sans;
    - dimensione di circa 2,6 × 0,7 cm e fallback VML `v:roundrect`;
    - namespace `wps`, `wp14`, `mc` dichiarati sul `w:document` se mancano.
  - **Controlli contenuto.** Ogni run il cui testo è `{{chiave}}` diventa:
    ```xml
    <w:sdt><w:sdtPr><w:alias w:val="chiave"/><w:tag w:val="chiave"/><w:showingPlcHdr/><w:text/></w:sdtPr>
    <w:sdtContent>[run originale con testo "[Etichetta]"]</w:sdtContent></w:sdt>
    ```
    L'etichetta leggibile viene da una mappa in `contenuti.mjs`, per esempio `cliente` → "Nome cliente". L'escape XML vale per tutto il testo inserito.

- [ ] **Step 6: Implementa la CLI** `genera-modello.mjs`:
  - `loadLocalData(resolve("dati-locali.json"))` → `Packer.toBuffer(buildDocument(...))` → `toTemplate` → scrittura del file;
  - in caso di errore stampa solo `err.message` ed esce con 1;
  - stampa il percorso del file scritto.

- [ ] **Step 7: Esegui** `npm test` → PASS. Poi `copy dati-locali.example.json dati-locali.json` e `npm run genera` → il file viene scritto. Infine `git status --porcelain preventivo/`: non devono comparire né `.dotx` né `dati-locali.json`.

- [ ] **Step 8: Commit** `Generate the one-page quote template as .dotx`.

---

### Task 3: Font, verifica in Word e rifinitura

**Files:**
- Create: `preventivo/verifica.ps1`, `preventivo/README.md`
- Modify (se la verifica lo richiede): `preventivo/src/documento.mjs`, `preventivo/src/contenuti.mjs`

**Interfaces:**
- Consumes: `Preventivo-sito-web.dotx` generato (Task 2).
- Produces: `verifica.ps1 [-VociExtra 0|2]`. Esegue questi passi:
  1. apre il `.dotx` con `Word.Application` (con `Documents.Add(template)`), invisibile;
  2. con `-VociExtra 2` aggiunge due righe alla tabella dei prezzi;
  3. stampa `Pagine: N` con `ComputeStatistics(2)`;
  4. esporta `out/preventivo-prova.pdf` con `ExportAsFixedFormat`, formato 17;
  5. chiude senza salvare;
  6. stampa `Font: ...`, cioè i nomi `/BaseFont` trovati nel PDF letto come testo latin1.

  Esce con 1 se le pagine non sono 1 o se nel PDF mancano `BricolageGrotesque` o `InstrumentSans`.

- [ ] **Step 1: Font.**
  - Controlla con `Get-ChildItem "$env:WINDIR\Fonts","$env:LOCALAPPDATA\Microsoft\Windows\Fonts"` se ci sono file `Bricolage*` e `Instrument*`. Al 2026-12-01 **non sono installati**.
  - Chiedi a Edoardo di scaricarli da fonts.google.com: "Bricolage Grotesque" e "Instrument Sans", pulsante "Get font" → "Download all". Poi deve installare dalla cartella `static/` almeno le istanze Regular e Bold (doppio clic → Installa).
  - Non scaricarli da solo: il download richiede il suo permesso.
  - Ricontrolla l'installazione prima di proseguire.

- [ ] **Step 2: Scrivi `verifica.ps1`** come da Interfaces. Usa `try/finally` per `Quit()` di Word e rilascia gli oggetti COM, così non restano processi `WINWORD.EXE` appesi.

- [ ] **Step 3: Esegui** `npm run genera; powershell -File verifica.ps1` → atteso `Pagine: 1` e font con `BricolageGrotesque` e `InstrumentSans`, uscita 0. Poi `powershell -File verifica.ps1 -VociExtra 2` → atteso `Pagine: 1`.

- [ ] **Step 4: Confronto visivo.**
  - Converti la prima pagina di `out/preventivo-prova.pdf` in immagine. Se manca un convertitore, apri il PDF nel pannello browser con `file:///` e fai uno screenshot.
  - Confrontala con la bozza C: `.superpowers/brainstorm/3842-1796134572/content/stile-preventivo.html`.
  - Controlla:
    - fascia grigia in alto;
    - nome del cliente in arancione;
    - barrette arancioni corte sotto i titoli;
    - pillola del totale arancione con testo bianco, in linea con il testo;
    - nessuna griglia pesante.
  - Se qualcosa non va, correggi `documento.mjs` o `template.mjs`, rigenera e ripeti gli Step 3 e 4.
  - Se la pillola in linea non si apre o non è modificabile in Word, fermati e chiedi a Edoardo prima di ripiegare su una cella arancione squadrata.

- [ ] **Step 5: Prova di compilazione.**
  - Apri il modello in Word in modo visibile e mostralo a Edoardo.
  - Controlla con lui che:
    - cliccando su "[Nome cliente]" si scriva sopra con il segnaposto che sparisce;
    - si possa aggiungere una riga di prezzo con Tab nell'ultima cella;
    - il totale nella pillola sia modificabile.

- [ ] **Step 6: Scrivi `README.md`** in italiano, breve:
  - prerequisiti (Node, font installati, `dati-locali.json` copiato dall'esempio con il proprio numero);
  - `npm install`, `npm run genera`, `npm test`, `verifica.ps1`;
  - come usarlo: doppio clic sul `.dotx`, compilare i campi, File → Esporta → PDF;
  - un avviso: il `.dotx` e `dati-locali.json` non vanno su git perché contengono il telefono.

- [ ] **Step 7: Esegui** `npm test` → PASS e `git status --porcelain` → solo file di `preventivo/` senza `.dotx`, `out/` e `dati-locali.json`.

- [ ] **Step 8: Commit** `Add Word verification script and README for the quote template`. Nessun push senza richiesta di Edoardo.
