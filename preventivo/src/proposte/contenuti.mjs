// Example copy for the design proposals; {{key}} tokens become Word content controls
export const NUMERO_PROPOSTE = 3;

export const CONTENUTI = {
	nome: "Edoardo Gamurrini",
	sito: "edoardogamurrini.netlify.app",
	sitoUrl: "https://edoardogamurrini.netlify.app/",
	tipo: "Proposte di design",
	copertina: {
		apertura: "Il nuovo sito di",
		lead: "Tre proposte di design per scegliere insieme la direzione del nuovo sito.",
		proposte: "Le proposte",
		leggere: "Come leggerle",
		paragrafi: [
			"Sono anteprime fatte con i testi e le foto di oggi. Per ogni proposta trovi tre pagine: la presentazione, la pagina intera vista da computer e la pagina vista da smartphone.",
			"Tutte e tre funzionano bene su smartphone. Colori, caratteri e testi si possono ancora cambiare.",
		],
	},
	proposta: {
		di: (n, tot) => `Proposta ${n} di ${tot}`,
		breve: (n) => `Proposta ${n} · `,
		computer: "Da computer",
		smartphone: "Da smartphone",
		come: "Com'è",
		colori: "Colori",
		paginaComputer: "La pagina intera, da computer",
		paginaSmartphone: "La pagina intera, da smartphone",
		lettura: "Si legge dall'alto in basso, una colonna dopo l'altra.",
	},
	chiusura: {
		prima: "E adesso",
		seconda: "scegli tu",
		mescolare: {
			titolo: "Si possono mescolare",
			testo: "Se ti piace un pezzo di una e un pezzo di un'altra, dimmelo: per esempio i colori di una proposta con l'impaginazione di un'altra. Anche i commenti su un dettaglio aiutano.",
		},
		passi: {
			titolo: "Prossimi passi",
			voci: [
				"Scegli la proposta, o i pezzi che ti piacciono.",
				"Sistemo la direzione scelta con i testi definitivi e le tue correzioni.",
				"Poi costruisco il sito vero.",
			],
		},
		materiali: { titolo: "Cosa mi serve da te" },
	},
	piede: "Edoardo Gamurrini · ",
};

// Example swatches, to recolour in Word with Shading
export const COLORI_ESEMPIO = ["F8F9FA", "E9ECEF", "ADB5BD", "6C757D", "343A40"];

// Placeholder labels shown inside the content controls
export const ETICHETTE = {
	data: "gg/mm/aaaa",
	cliente: "Nome cliente",
	materiale_1: "Primo materiale da chiedere, per esempio le foto nuove",
	materiale_2: "Secondo materiale, per esempio un codice o un dato",
	materiale_3: "Una domanda da far confermare",
};
for (let n = 1; n <= NUMERO_PROPOSTE; n++) {
	Object.assign(ETICHETTE, {
		[`p${n}_nome`]: `Nome proposta ${n}`,
		[`p${n}_frase`]: `Una frase che descrive la proposta ${n}`,
		[`p${n}_descr_1`]: "Come si apre la pagina e che carattere ha",
		[`p${n}_descr_2`]: "Come sono presentate le sezioni principali",
		[`p${n}_descr_3`]: "Un dettaglio da notare, per esempio su smartphone",
		[`p${n}_didascalia`]: "La sezione mostrata",
	});
	for (let c = 1; c <= 5; c++) ETICHETTE[`p${n}_colore_${c}`] = `Colore ${c}`;
}

// Fields repeated on several pages: bound to one value, typed once
export const COLLEGATI = ["cliente", ...Array.from({ length: NUMERO_PROPOSTE }, (_, i) => [`p${i + 1}_nome`, `p${i + 1}_frase`]).flat()];

// Picture placeholders: file in segnaposto/, box size in mm
export const IMMAGINI = {
	scheda: { w: 55, h: 52 },
	desktop: { w: 138, h: 86 },
	telefono: { w: 33, h: 71.5 },
	sezione: { w: 72, h: 78 },
	"colonna-desktop": { w: 84, h: 215 },
	"colonna-mobile": { w: 31.5, h: 205 },
};
