# Modello Word per i preventivi

Genera `Preventivo-sito-web.dotx`, un modello Word di una pagina A4 con lo stile del sito. Design: `docs/superpowers/specs/2026-12-01-preventivo-word-design.md`.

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

## Controlli
- `npm test`: verifica template, colori, font, campi, assenza di dati personali e del formato A4.
- `powershell -ExecutionPolicy Bypass -File verifica.ps1`: apre il modello in Word, controlla che stia in una pagina ed esporta `out/preventivo-prova.pdf` controllando i font incorporati. Con `-VociExtra 2` prova anche con 6 voci di prezzo.

## Attenzione
`dati-locali.json`, il `.dotx` generato, `out/` e i preventivi `.docx` o `.pdf` salvati in questa cartella sono ignorati da git perché contengono telefono, email o dati dei clienti: il repo è pubblico. Non aggiungerli a mano. Se in `dati-locali.json` restano il numero o l'email d'esempio, `npm run genera` si ferma.
