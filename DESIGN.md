# Design system: portfolio di Edoardo Gamurrini
Ultimo aggiornamento: 2026-12-14 · Fonte: `src/index.css` (unico file di stile) e componenti in `src/components/`.

## Principi
- **Leggero e professionale, con personalità.** Fondo chiaro, un solo accento arancione, tipografia moderna non classica, movimento motivato e misurato.
- **Linguaggio "pillola".** Navbar, bottoni, filtri e tag usano angoli completamente arrotondati: è il segno riconoscibile del sito.
- **Le sezioni si alternano** per sfondo invece di usare linee o riquadri.
- **Il contenuto viene prima**: immagini reali (badge, screenshot dei progetti, foto), niente illustrazioni finte.
- **Modifiche al design solo su richiesta esplicita di Edoardo.**

## Colori (variabili su `:root`)
| Token | Valore | Uso |
|---|---|---|
| `--secondary` | `#ff8c00` | Accento unico: CTA, bottoni primari, opzione attiva dei filtri, linea della timeline, dot attivi, nome in h1, link in hover |
| `--secondary-dark` | `#e67e00` | Hover dei bottoni primari |
| `--secondary-light` | `#ffb347` | Definito ma oggi non usato da nessuna regola; non usarlo per testi |
| `--gray-900` | `#212529` | Navbar, filtro a pillola, tendine, bordo dei bottoni secondari, footer |
| `--gray-800` | `#343a40` | Titoli, sezione Contatti |
| `--gray-700` | `#495057` | Testo corrente |
| `--gray-600` | `#6c757d` | Metadati (date e luoghi della timeline) |
| `--gray-300/400` | `#dee2e6` / `#ced4da` | Traccia della timeline, separatori, bordo dei dot inattivi |
| `--gray-200` | `#e9ecef` | Pill dei tag, bordo delle card su fondo bianco |
| `--primary-gray` | `#f5f5f5` | Sfondo di Hero ed Esperienza |
| `--primary-light` | `#ffffff` | Sfondo di Chi sono e Certificazioni & Progetti, card, testo sui bottoni arancioni |

- **Alternanza degli sfondi:** Hero grigio → Chi sono bianco → Esperienza grigio → Certificazioni & Progetti bianco → Contatti scuro (`--gray-800`) → footer `--gray-900`.
- **Selezione del testo:** arancione al 25%. **Focus:** outline 2px `--secondary`, offset 3px.
- **Contrasto noto:** testo bianco su `#ff8c00` ≈ 2,3:1, sotto la soglia WCAG; è una scelta esplicita di Edoardo. Se si vuole migliorare, scurire l'arancione dei soli bottoni, non tornare al testo scuro senza chiederlo.

## Tipografia
- **Titoli (h1-h4):** Bricolage Grotesque variabile con optical size (`--font-display`), peso 700, tracking -0.02em, `text-wrap: balance`.
- **Testo, bottoni, form, navbar:** Instrument Sans variabile (`--font-body`).
- Font self-hosted con Fontsource, importati in `src/main.jsx`. Fallback: Segoe UI / system-ui. Mai Google Fonts via link, mai tornare al font di sistema o a Inter.
- **Scala:**
  - h1 hero 3.5rem (2.5rem sotto 768px); ruolo della hero 1.5rem (1.3rem su mobile), peso 600 per il ruolo;
  - h3 della timeline 1.3rem; testo 1rem;
  - navbar 0.95rem; metadati timeline 0.9rem; tag 0.8rem.
- **Misura delle righe:** sottotitolo hero max 46ch, testi della timeline max 62ch, introduzione Esperienza max 60ch.
- Icone: **Font Awesome 4.7** da CDN, usate come glifi unicode dentro `<i className="fa">`.

## Layout
- Contenitore massimo 1200px. Sezioni con padding 5rem 2rem; hero alta quanto lo schermo (`min-height: 100dvh`).
- **Un solo breakpoint: 768px.** Sotto: hero e Chi sono a una colonna, navbar con menu ⋮, mazzo della hero nascosto, competenze a una colonna.
- Griglia delle card: `repeat(auto-fill, minmax(300px, 1fr))`, gap 2rem.
- Titoli di sezione di Esperienza e Certificazioni & Progetti centrati, con sottolineatura arancione 60×4px.

## Componenti

### Navbar a pillola (`Header.jsx`)
- Pillola fissa centrata in alto (top 1rem), sfondo `--gray-900`, bordo bianco all'8%, ombra `0 12px 30px rgba(33,37,41,.25)`.
- Ordine: foto 38px · separatore · voci (testo `--gray-200`, hover arancione) · CTA "Contattami" arancione · separatore · lingua (bandiera SVG + codice + freccia).
- Tendine scure con raggio 16px; voce attiva in arancione.
- Mobile: foto · ⋮ · CTA · bandiera; le sezioni compaiono solo dal ⋮.
- Nessun effetto allo scroll.

### Bottoni
- Base comune: raggio 999px, altezza minima 48px, peso 600, bordo 1.5px, nessun sollevamento in hover, `scale(0.97)` al click.
- **Primario** (`.btn`, `.submit-btn`, `.nav-cta`, accetta cookie): sfondo `--secondary`, **testo bianco**, hover `--secondary-dark`.
- **Secondario** (`.btn-outline`): trasparente con bordo `--gray-900`, hover pieno scuro con testo chiaro.
- **Tondo** (`.btn-career`, espande le sotto-certificazioni): 48×48, bordo scuro, hover pieno scuro con freccia arancione.
- **Logo nel bottone** (`.btn-logo`): cerchio bianco 26px con il logo di marca, usato da "Collegati" con LinkedIn.
- Icone nei bottoni: GitHub su "Vedi il codice", download su "Scarica il CV".
- Mai angoli squadrati su nuovi bottoni.

### Filtro Progetti / Certificazioni
- Pillola scura come la navbar, opzioni trasparenti con testo chiaro, opzione attiva arancione con testo bianco.
- Ordine: Progetti a sinistra, attivo di default; Certificazioni a destra.

### Tag e loghi degli enti
- Pill grigie `--gray-200`, 0.8rem; sono bottoni (hover `--gray-300`).
- Filtro attivo: pillola arancione con "✕"; se è un ente, il logo sta in un cerchio bianco con il nome accanto.

### Card (certificazioni e progetti)
- Raggio 10px, bordo `--gray-200` (necessario sul fondo bianco), ombra leggera; hover: sale di 10px e l'immagine zooma a 1.1.
- Area immagine alta 200px con `object-fit: cover`. Badge certificati 270×200, badge quadrati 200×200.
- Nei progetti con un sito esterno la foto è un link al sito (stesso indirizzo del titolo), senza stili aggiuntivi: resta lo zoom in hover della card.

### Timeline "Esperienza e formazione" (`Resume.jsx`)
- Linea verticale 2px: traccia `--gray-300`, riempimento arancione che segue lo scroll (`--progress` da 0 a 1, riferito al centro dello schermo).
- Dot 14px per voce: bianco con bordo grigio, poi arancione e leggermente ingrandito quando la linea lo raggiunge.
- Per ogni voce: metadati (periodo · luogo), ruolo (h3), azienda come link (stesso colore del testo, arancione in hover), una o due frasi.
- Sotto: competenze e lingue in griglia a 2 colonne con separatore in alto, poi bottone secondario per il PDF.

### Hero (`Hero.jsx`)
- Due colonne (1.15fr / 0.85fr). Mazzo di 4 certificazioni scelte a mano in `DECK_TITLES` (le 3 Claude Academy e Microsoft PL-400, voluta anche se più vecchia), non le 4 più recenti, 340px di larghezza, inclinazioni e offset diversi per carta.
- Hover: ventaglio con perno in basso. Inclinazione 3D che segue il mouse (massimo ±6°).

### Banner cookie
- Riquadro scuro in basso al centro (raggio 15px), bottoni a pillola (accetta arancione, rifiuta con contorno chiaro); bottone 🍪 tondo e scuro per riaprirlo.

## Movimento
- **Ruolo della hero:** cambia ogni 2,4s (una battuta a 100 BPM) con scorrimento verticale, curva `cubic-bezier(0.16, 1, 0.3, 1)` in 0,6s.
- **Entrata del testo hero:** fade dal basso di 20px in 0,8s, ritardi 0,2 / 0,4 / 0,6s.
- **Card:** dissolvenza di 300ms quando cambia il filtro. **Mazzo:** ventaglio in 0,6s, inclinazione in 0,3s.
- **Timeline:** il riempimento segue lo scroll senza ritardi; i dot cambiano in 0,3s.
- Solo `transform` e `opacity` per le animazioni, nessuna libreria. Con `prefers-reduced-motion` il ruolo resta fisso e le transizioni sono disattivate.
- **Rimossi su richiesta, da non reintrodurre:** il "battito" del mazzo e la striscia di barre stile step-sequencer in fondo alla hero.

## Immagini
- Cartella `public/postsPics/`. Foto profilo `edoardo-gamurrini.png`; favicon `title-img.png`; loghi degli enti `*-png.png`; bandiere in `public/flags/`.
- **Screenshot dei progetti:** la card è circa 1.9:1 su desktop e 1.55:1 su mobile, con ritaglio centrale. Prima di inserirli, ritagliarli sul contenuto utile (titoli, elementi principali) togliendo i margini vuoti, perché il testo ai bordi verrebbe tagliato su mobile. Formati: JPG (circa 85% di qualità) o WebP, di qualche centinaio di KB al massimo.
- **Anteprima social** `public/og-image.png` 1200×630: foto, nome, ruolo e URL del sito su fondo chiaro. Va rigenerata se cambia il dominio.
- Le bandiere sono SVG perché le emoji delle bandiere non si vedono su Windows.

## Da non fare
- Gradienti, effetti glow, colori d'accento diversi dall'arancione.
- Angoli squadrati su bottoni, filtri o pill.
- Grassetti o emoji nel testo "Chi sono".
- Trattini lunghi nei testi visibili.
- Font di sistema, Inter o Google Fonts via link.
- Reintrodurre le animazioni rimosse o aggiungerne di decorative senza uno scopo.
