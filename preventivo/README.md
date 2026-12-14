# Modello Word per i preventivi

Genera due modelli Word con lo stile del sito: `Preventivo-sito-web.dotx`, il preventivo di una pagina A4, e `Proposte-design.dotx`, la presentazione delle proposte di design (vedi sotto). Design: `docs/superpowers/specs/2026-12-01-preventivo-word-design.md`.

## Prima volta
1. Installa i font sul PC, scaricandoli da fonts.google.com: **Bricolage Grotesque** e **Instrument Sans** (pulsante "Get font", poi "Download all"). Dalla cartella `static/` di ognuno installa almeno Regular e Bold (per Bricolage: `BricolageGrotesque-Regular.ttf` e `BricolageGrotesque-Bold.ttf`) (doppio clic sul file, poi Installa). Senza questi font Word li sostituisce con altri e il PDF esce diverso.
2. Copia `dati-locali.example.json` in `dati-locali.json` e scrivi il tuo telefono e la tua email. Sito, email e telefono diventano link cliccabili nel PDF.
3. Dalla cartella `preventivo/`:
   ```
   npm install
   npm run genera
   ```

## Fare un preventivo
1. Doppio clic su `Preventivo-sito-web.dotx`: Word apre un documento nuovo e il modello resta com'è.
2. Clicca sui campi tra parentesi quadre, come `[Nome cliente]`, `[gg/mm/aaaa]` o il totale nella pillola, e scrivi.
3. Modifica le voci di prezzo scrivendoci sopra. Per aggiungere una riga clicca su una voce, poi tasto destro, Inserisci, Inserisci righe sotto; per toglierla, tasto destro e poi Elimina righe.
4. Controlla che non resti nessuna parentesi quadra, poi salva con File, Esporta, PDF e manda solo il PDF.

## Proposte di design (`Proposte-design.dotx`)
Un secondo modello, di 11 pagine A4, per presentare a un cliente tre direzioni di design: copertina, tre pagine per ogni proposta (presentazione, pagina intera da computer, pagina intera da smartphone) e una pagina finale con prossimi passi e materiali da chiedere. Stesso stile del preventivo.

Si genera con `npm run genera:proposte` (serve lo stesso `dati-locali.json`).

Per usarlo:
1. Doppio clic su `Proposte-design.dotx`: Word apre un documento nuovo.
2. Scrivi nei campi tra parentesi quadre. Nome del cliente, nome e frase di ogni proposta si scrivono una volta sola: Word li ripete da solo in copertina, nelle pagine della proposta e nella pagina finale.
3. Le immagini: clic sull'icona al centro di ogni riquadro grigio e scegli il file. Word adatta la foto al riquadro senza deformarla. Le misure pensate sono: parte alta da computer 16:10 (es. 1440×900), smartphone 375×812, la pagina intera da computer tagliata in 2 colonne e quella da smartphone in 5.
4. I colori: clic sul quadratino, poi Progettazione tabella, Sfondo, Altri colori, e scrivi il codice esadecimale.
5. Con due proposte invece di tre, cancella le pagine della terza e il suo riquadro in copertina e nella pagina finale.
6. File, Esporta, PDF, e manda solo il PDF.

## Controlli
- `npm test`: verifica template, colori, font, campi, assenza di dati personali e del formato A4.
- `powershell -ExecutionPolicy Bypass -File verifica-proposte.ps1`: apre il modello delle proposte in Word, controlla 11 pagine, 33 riquadri immagine, i segnaposto e che un campo condiviso si aggiorni in tutte le copie, ed esporta `out/proposte-prova.pdf`.
- `powershell -ExecutionPolicy Bypass -File verifica.ps1`: apre il modello in Word, controlla che stia in una pagina ed esporta `out/preventivo-prova.pdf` controllando i font incorporati. Con `-VociExtra 2` prova anche con 6 voci di prezzo.

## Attenzione
`parole-vietate.local.json` (ignorato da git) è un elenco facoltativo di nomi di clienti e siti di riferimento che non devono comparire nel modello delle proposte: se c'è, `npm test` li controlla.

`dati-locali.json`, il `.dotx` generato, `out/` e i preventivi `.docx` o `.pdf` salvati in questa cartella sono ignorati da git perché contengono telefono, email o dati dei clienti: il repo è pubblico. Non aggiungerli a mano. Se in `dati-locali.json` restano il numero o l'email d'esempio, `npm run genera` si ferma.
