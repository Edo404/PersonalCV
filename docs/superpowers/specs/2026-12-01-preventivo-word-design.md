# Modello Word per i preventivi dei siti web: design

Data: 2026-12-01 · Stato: approvato · Aggiornato: 2026-12-01, email aggiunta come contatto e sito, email e telefono resi cliccabili (richiesta di Edoardo dopo la prova). L'email sta in `dati-locali.json` come il telefono.

## Scopo e motivo
Edoardo lavora come freelance a suo nome e realizza siti web per piccole attività e professionisti, per esempio uno studio di fisioterapia o un negozio. Gli serve un modello Word da cui partire per ogni preventivo:
- duplica il modello e lo compila per il singolo cliente;
- esporta in PDF e manda al cliente **solo il PDF**.

Il preventivo deve avere lo stile del portfolio (https://edoardogamurrini.netlify.app/), così che cliente e sito si riconoscano come la stessa persona, e deve restare **semplice e pulito**.

## Obiettivi
- Un modello Word `.dotx` di **una sola pagina A4**: con doppio clic Word apre un documento nuovo e il modello resta intatto.
- Uno stile riconoscibile come quello del sito: arancione `#ff8c00` come unico accento, grigi del sito, Bricolage Grotesque per i titoli e Instrument Sans per il testo, un elemento a pillola.
- Una compilazione rapida: si sostituiscono i segnaposto del cliente e si cambiano o tolgono righe della tabella, senza combattere con l'impaginazione. I dati fissi di Edoardo (nome, sito, telefono) sono già nel modello.
- Testi d'esempio già scritti in tono semplice e professionale, senza gergo tecnico, così che a ogni preventivo cambino solo i dati.

## Non obiettivi
- Calcoli automatici dei totali in Word: Edoardo scrive i numeri a mano.
- Un regime fiscale specifico. Forse farà prestazione occasionale ma non ha deciso, quindi resta solo una riga segnaposto `[Dicitura fiscale]`.
- Una versione inglese e una fattura: si fa solo il preventivo in italiano.
- Generare il PDF automaticamente: l'export lo fa Edoardo da Word.
- Altri dati personali oltre a telefono ed email: niente codice fiscale o indirizzo di Edoardo.

## Anti-obiettivi (fallimenti anche se "funziona")
- Forme o caselle di testo flottanti che si spostano quando si aggiungono righe.
- Un aspetto da modulo burocratico: bordi pesanti, griglie piene, troppi colori.
- Il numero di telefono nei file versionati. Il repo è pubblico su GitHub e il sito, per scelta, non pubblica il telefono.
- Violazioni dei divieti di `DESIGN.md`: niente gradienti o glow, nessun accento diverso dall'arancione, niente trattini lunghi nei testi, nessun font di sistema o Inter come scelta voluta.

## Vincoli
- **Font.** Il PDF incorpora i font, quindi Bricolage Grotesque e Instrument Sans servono solo sul PC di Edoardo (Windows), installati come TTF. Fontsource fornisce solo woff/woff2, che Word non usa. I TTF ufficiali (licenza OFL) stanno su Google Fonts/GitHub e scaricarli richiede il permesso di Edoardo. Prima di chiederlo, controllare se sono già installati. Per Word sono preferibili le istanze statiche (Regular, SemiBold, Bold) rispetto ai file variabili.
- **Telefono fisso ma fuori da GitHub.** Lo script legge il numero da un file locale ignorato da git, `preventivo/dati-locali.json`. Accanto c'è un `dati-locali.example.json` versionato con un numero finto. Anche il `.dotx` generato contiene il numero, quindi è ignorato da git. Se il file locale manca, lo script si ferma con un messaggio chiaro (scelta mia).
- **Isolamento dal sito.** Tutto sta in `preventivo/` nella radice del repo, fuori da `public/` e senza toccare la build Netlify, i `package.json` del sito e i controlli `check:*`. Le dipendenze dello script vanno nel `package.json` della cartella `preventivo/`, così il sito resta senza nuove dipendenze.

## Approcci considerati
**Come si genera il file**
- **Scelto:** uno script Node che genera il `.dotx` e resta nel repo. Si può rilanciare per cambiare un colore o una sezione, invece di rifare tutto a mano.
- Scartato: convertire in Word l'HTML della bozza, perché si perdono stili e impaginazione.
- Scartato: costruire il file a mano in Word comandando il PC, perché è lento e non ripetibile.

**Come si rendono le pillole del sito** (scelta di Edoardo: opzione 2)
1. Forme arrotondate vere per il totale e per le voci di "Cosa comprende": più fedele alla bozza, ma fragile da modificare.
2. **Scelta:** un'unica pillola sul totale, ancorata in linea nella sua cella. "Cosa comprende" diventa una riga di testo con separatori `·` e la fascia grigia di apertura è lo sfondo di una cella di tabella. Ogni cosa si modifica scrivendo.
3. Nessuna forma, con il totale come numero grande in arancione: è la più robusta ma perde il segno a pillola.

**Stile visivo** (scelta di Edoardo: bozza C "Come la hero", fra A Essenziale e B Fascia scura)

## Il design deciso

### Una sola pagina A4 (decisione di Edoardo)
Tutto il preventivo sta in una pagina. Per riuscirci le sezioni sono brevi: Tempi, Pagamento e Condizioni stanno su tre colonne affiancate (scelta mia). Il contenuto scorre senza interruzioni forzate, i titoli restano attaccati al testo che segue e le righe della tabella non si spezzano. Con i testi d'esempio e fino a circa 6 voci di prezzo la pagina deve restare una; se un preventivo eccezionale sfora, una seconda pagina è accettabile (scelta mia).
```
┌────────────────────────────────────────────┐
│ ░ Edoardo Gamurrini     Preventivo n. · data│  fascia #f5f5f5 a tutta larghezza
│ ░ sito · telefono                           │
│ ░ Il nuovo sito di                          │  titolo grande Bricolage
│ ░ [Nome cliente]   ← arancione               │
│ ░ Una frase sul progetto · valido fino al … │
├────────────────────────────────────────────┤
│ Per: [cliente, indirizzo, P.IVA]            │  metadati piccoli
│ Cosa comprende                              │  titolo + barretta arancione
│ Analisi · Design · Sviluppo · SEO di base … │
│ Voci e prezzi                               │
│ voce ................................ € 200 │  righe separate da filetti #e9ecef
│ Totale ......................... ( € 1.350 )│  pillola arancione, testo bianco
│ [Dicitura fiscale]                          │
│ Dominio e hosting: intestati e pagati       │  una riga
│ direttamente dal cliente.                   │
│ Tempi        │ Pagamento    │ Condizioni     │  tre colonne brevi
│ Cosa mi serve da te: testi, foto, logo…     │  una o due righe
│ Accettazione: luogo e data ____ firma ____  │
│ piè di pagina: Edoardo Gamurrini ·          │
│   edoardogamurrini.netlify.app              │
└────────────────────────────────────────────┘
```
Il riferimento visivo è la bozza C in `.superpowers/brainstorm/3842-1796134572/content/stile-preventivo.html`. La cartella è locale e ignorata da git: se manca, valgono questo documento e `DESIGN.md`.

### Contenuti
- **Testata (nella fascia):** "Edoardo Gamurrini" a sinistra con sotto, in piccolo, il sito e il **numero di telefono scritto fisso** (decisione di Edoardo). A destra numero del preventivo e data.
- **Apertura:** "Il nuovo sito di" seguito da `[Nome cliente]` in arancione, poi una frase sul progetto e la validità.
- **Destinatario:** una riga di metadati con nome, indirizzo ed eventuale partita IVA del cliente.
- **Sezioni brevi con testo d'esempio:**
  - Cosa comprende;
  - Voci e prezzi;
  - Costi a carico del cliente (una riga);
  - Tempi;
  - Pagamento (esempio: 50% all'accettazione, 50% alla pubblicazione);
  - Condizioni (esempio: due giri di revisioni inclusi, extra quotati a parte, validità di 30 giorni);
  - Cosa mi serve da te;
  - Accettazione.
- **Accettazione:** luogo e data, firma del cliente. Firmato e rimandato, il preventivo vale come accordo. Niente clausole legali complesse.

### Stile in Word
- **Colori** da `DESIGN.md`: testo `#495057`, titoli `#343a40`, metadati `#6c757d`, filetti `#e9ecef`/`#dee2e6`, fascia `#f5f5f5`, accento `#ff8c00`.
- **Stili Word con nome** (titolo documento, titolo di sezione, testo, metadati, cella prezzo), così che le modifiche manuali restino coerenti. I titoli di sezione hanno la barretta arancione corta, come sul sito.
- **Corpo** in Instrument Sans a circa 9,5-10,5 pt, quanto basta per stare in una pagina; titoli in Bricolage Grotesque Bold con tracking leggermente negativo, se Word lo consente.
- **Tabella dei prezzi** senza bordi verticali, con un filetto sottile tra le righe e gli importi allineati a destra. Aggiungere o togliere una riga deve essere banale.
- **Segnaposto** tra parentesi quadre (`[Nome cliente]`, `[€ 0]`, `[gg/mm/aaaa]`), ben visibili, perché Edoardo non se ne dimentichi nessuno. Il modo di renderli visibili lo decide il builder; un'opzione sono i controlli contenuto di Word.

### File
```
preventivo/
  package.json               dipendenze solo per lo script
  genera-modello.mjs         crea il .dotx
  dati-locali.example.json   esempio versionato, telefono finto
  dati-locali.json           telefono vero, ignorato da git
  Preventivo-sito-web.dotx   generato, ignorato da git (contiene il telefono)
  README.md                  come rigenerarlo, installare i font, compilarlo ed esportarlo
```

## Lasciato al builder
- La libreria di generazione (per esempio `docx` su npm) e come ottenere un `.dotx` vero: il content type del template va cambiato se la libreria produce solo `.docx`.
- Come costruire la pillola del totale (forma in linea o immagine) purché non si sposti, e i dettagli di spaziature e misure.
- La scrittura definitiva dei testi d'esempio, secondo le convenzioni: tono semplice, niente trattini lunghi.
- La verifica: aprire il `.dotx` in Word, creare un preventivo d'esempio, esportarlo in PDF, controllare che stia in una pagina e confrontarlo con la bozza C. Controllare che i font nel PDF siano quelli giusti e non sostituti.
