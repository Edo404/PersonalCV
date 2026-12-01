// Site palette (DESIGN.md) and fonts
export const COLORI = {
	testo: "495057",
	titoli: "343A40",
	meta: "6C757D",
	filetto: "E9ECEF",
	filettoScuro: "DEE2E6",
	fascia: "F5F5F5",
	accento: "FF8C00",
	bianco: "FFFFFF",
};

export const FONT = { titoli: "Bricolage Grotesque", testo: "Instrument Sans" };

// Sizes in half-points
export const DIMENSIONI = { corpo: 20, meta: 17, sezione: 23, titolo: 52 };

// A4 in twips, 1.6 cm margins
export const PAGINA = { larghezza: 11906, altezza: 16838, margine: 907 };
export const LARGHEZZA_UTILE = PAGINA.larghezza - 2 * PAGINA.margine;
