import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
	AlignmentType,
	BorderStyle,
	Document,
	ExternalHyperlink,
	Footer,
	ImageRun,
	LevelFormat,
	PageNumber,
	Paragraph,
	ShadingType,
	Table,
	TableCell,
	TableLayoutType,
	TableRow,
	TabStopType,
	TextRun,
	VerticalAlign,
	WidthType,
} from "docx";
import { COLORI, DIMENSIONI, FONT, LARGHEZZA_UTILE, PAGINA } from "../tema.mjs";
import { CONTENUTI as C, COLORI_ESEMPIO, IMMAGINI, NUMERO_PROPOSTE } from "./contenuti.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const mm = (v) => Math.round(v * 56.6929); // twips
const px = (v) => Math.round((v * 96) / 25.4); // docx-js pixels at 96 dpi

const NESSUNO = { style: BorderStyle.NONE, size: 0, color: "auto" };
const SENZA_BORDI = { top: NESSUNO, bottom: NESSUNO, left: NESSUNO, right: NESSUNO, insideHorizontal: NESSUNO, insideVertical: NESSUNO };
const CELLA_SENZA_BORDI = { top: NESSUNO, bottom: NESSUNO, left: NESSUNO, right: NESSUNO };
const BARRETTA = 624;
const ZERO = { top: 0, bottom: 0, left: 0, right: 0 };

const token = (key, opts = {}) => new TextRun({ text: `{{${key}}}`, ...opts });
// Orange circle with a number, drawn by the template step
const cerchio = (n, diametro) => new TextRun({ text: `[[CERCHIO:${n}:${diametro}]]` });

const par = (style) => (children, opts = {}) =>
	new Paragraph({ style, children: typeof children === "string" ? [new TextRun(children)] : children, ...opts });
const testo = par("Testo");
const meta = par("Meta");

const titoloSezione = (text, larghezza = LARGHEZZA_UTILE) => [
	new Paragraph({ style: "TitoloSezione", children: [new TextRun(text)] }),
	new Paragraph({
		style: "Barretta",
		indent: { right: Math.max(0, larghezza - BARRETTA) },
		border: { bottom: { style: BorderStyle.SINGLE, size: 18, color: COLORI.accento, space: 1 } },
		children: [],
	}),
];

const link = (text, url) => new ExternalHyperlink({ link: url, children: [new TextRun({ text, color: COLORI.meta })] });
const telUrl = (telefono) => "tel:" + telefono.replace(/[^\d+]/g, "");

// Picture placeholder; the template step wraps it in a picture content control
function immagine(tipo, chiave) {
	const { w, h } = IMMAGINI[tipo];
	return new Paragraph({
		spacing: { before: 0, after: 0 },
		children: [
			new ImageRun({
				type: "png",
				data: readFileSync(resolve(here, "segnaposto", `${tipo}.png`)),
				transformation: { width: px(w), height: px(h) },
				altText: { name: `IMG|${chiave}`, description: "Immagine", title: "Immagine" },
			}),
		],
	});
}

const cella = (children, larghezza, opts = {}) =>
	new TableCell({ width: { size: larghezza, type: WidthType.DXA }, margins: ZERO, borders: CELLA_SENZA_BORDI, children, ...opts });
const vuota = (larghezza) => cella([new Paragraph({ children: [] })], larghezza);

// Borderless fixed table; null in a row is an empty gap column
function griglia(larghezze, righe, opts = {}) {
	const totale = larghezze.reduce((a, b) => a + b, 0);
	return new Table({
		layout: TableLayoutType.FIXED,
		width: { size: totale, type: WidthType.DXA },
		columnWidths: larghezze,
		borders: SENZA_BORDI,
		...opts,
		rows: righe.map((celle) => new TableRow({ cantSplit: true, children: celle.map((c, i) => (c === null ? vuota(larghezze[i]) : c)) })),
	});
}

function intestazione({ telefono, email }, destraAlto, destraBasso) {
	const tab = [{ type: TabStopType.RIGHT, position: LARGHEZZA_UTILE }];
	return [
		new Paragraph({
			tabStops: tab,
			children: [
				new TextRun({ text: C.nome, font: FONT.titoli, bold: true, size: 24, color: COLORI.titoli }),
				new TextRun({ text: "\t", size: DIMENSIONI.meta }),
				...destraAlto,
			],
		}),
		meta([
			link(C.sito, C.sitoUrl), new TextRun(" · "),
			link(email, `mailto:${email}`), new TextRun(" · "),
			link(telefono, telUrl(telefono)),
			new TextRun("\t"), ...destraBasso,
		], { tabStops: tab }),
	];
}

// Full-width grey band at the top of a page
function fascia(children) {
	return new Table({
		layout: TableLayoutType.FIXED,
		width: { size: PAGINA.larghezza, type: WidthType.DXA },
		columnWidths: [PAGINA.larghezza],
		indent: { size: -PAGINA.margine, type: WidthType.DXA },
		borders: SENZA_BORDI,
		rows: [new TableRow({ children: [new TableCell({
			width: { size: PAGINA.larghezza, type: WidthType.DXA },
			shading: { type: ShadingType.CLEAR, color: "auto", fill: COLORI.fascia },
			margins: { top: 620, bottom: 420, left: PAGINA.margine, right: PAGINA.margine },
			borders: CELLA_SENZA_BORDI,
			children,
		})] })],
	});
}

const salto = () => new Paragraph({ pageBreakBefore: true, spacing: { before: 0, after: 0, line: 20, lineRule: "exact" }, children: [] });
const metaDestra = (text) => new TextRun({ text, size: DIMENSIONI.meta, color: COLORI.meta });

function copertina(dati) {
	const gap = mm(5);
	const w = Math.floor((LARGHEZZA_UTILE - 2 * gap) / 3);
	const scheda = (n) => cella([
		immagine("scheda", `p${n}_scheda`),
		new Paragraph({ spacing: { before: 160 }, children: [cerchio(n, 7), new TextRun({ text: "  " }), token(`p${n}_nome`, { font: FONT.titoli, bold: true, size: 24, color: COLORI.titoli })] }),
		meta([token(`p${n}_frase`)], { spacing: { before: 80 } }),
	], w);
	const schede = [];
	for (let n = 1; n <= NUMERO_PROPOSTE; n++) { schede.push(scheda(n)); if (n < NUMERO_PROPOSTE) schede.push(null); }
	return [
		fascia([
			...intestazione(dati, [metaDestra(C.tipo)], [token("data")]),
			new Paragraph({ style: "TitoloDocumento", spacing: { before: 520 }, children: [new TextRun(C.copertina.apertura)] }),
			new Paragraph({ style: "TitoloDocumento", children: [token("cliente", { color: COLORI.accento })] }),
			testo(C.copertina.lead, { style: "Lead" }),
		]),
		...titoloSezione(C.copertina.proposte),
		griglia(schede.map((_, i) => (i % 2 ? gap : w)), [schede]),
		...titoloSezione(C.copertina.leggere),
		...C.copertina.paragrafi.map((t, i) => testo(t, { spacing: { before: i ? 120 : 0 } })),
	];
}

function colori(n) {
	const w = mm(17), gap = mm(2.5);
	const larghezze = [], campioni = [], nomi = [];
	COLORI_ESEMPIO.forEach((fill, i) => {
		if (i) { larghezze.push(gap); campioni.push(null); nomi.push(null); }
		larghezze.push(w);
		campioni.push(cella([new Paragraph({ spacing: { before: 0, after: 0, line: mm(9), lineRule: "exact" }, children: [] })], w,
			{ shading: { type: ShadingType.CLEAR, color: "auto", fill } }));
		nomi.push(cella([new Paragraph({ style: "Piccolo", children: [token(`p${n}_colore_${i + 1}`)] })], w));
	});
	return griglia(larghezze, [campioni, nomi]);
}

function presentazione(dati, n) {
	const P = C.proposta;
	const wd = mm(140), gapV = mm(5), wt = LARGHEZZA_UTILE - wd - gapV;
	const sx = mm(99), gapD = mm(7), dx = LARGHEZZA_UTILE - sx - gapD;
	return [
		salto(),
		fascia([
			meta(P.di(n, NUMERO_PROPOSTE)),
			new Paragraph({ style: "TitoloDocumento", spacing: { before: 120 }, children: [cerchio(n, 11), new TextRun("  "), token(`p${n}_nome`)] }),
			testo([token(`p${n}_frase`)], { style: "Lead" }),
		]),
		new Paragraph({ spacing: { before: 280, after: 0 }, children: [] }),
		griglia([wd, gapV, wt], [[
			cella([immagine("desktop", `p${n}_desktop`), meta(P.computer, { spacing: { before: 60 } })], wd, { verticalAlign: VerticalAlign.BOTTOM }),
			null,
			cella([immagine("telefono", `p${n}_telefono`), meta(P.smartphone, { spacing: { before: 60 } })], wt, { verticalAlign: VerticalAlign.BOTTOM }),
		]]),
		griglia([sx, gapD, dx], [[
			cella([
				...titoloSezione(P.come, sx),
				...[1, 2, 3].map((d) => testo([token(`p${n}_descr_${d}`)], { spacing: { after: 120 } })),
				...titoloSezione(P.colori, sx),
				colori(n),
			], sx),
			null,
			cella([
				new Paragraph({ spacing: { before: 340, after: 0 }, children: [] }),
				immagine("sezione", `p${n}_sezione`),
				meta([token(`p${n}_didascalia`)], { spacing: { before: 60 } }),
			], dx),
		]]),
	];
}

function paginaIntera(dati, n, titolo, tipo, colonne, gap) {
	const w = mm(IMMAGINI[tipo].w);
	const larghezze = [], celle = [];
	for (let i = 1; i <= colonne; i++) {
		if (i > 1) { larghezze.push(gap); celle.push(null); }
		larghezze.push(w);
		celle.push(cella([immagine(tipo, `p${n}_${tipo}_${i}`)], w));
	}
	return [
		salto(),
		new Paragraph({ spacing: { before: 620, after: 0 }, children: [] }),
		...intestazione(dati, [metaDestra(C.proposta.breve(n)), token(`p${n}_nome`, { size: DIMENSIONI.meta, color: COLORI.meta })], []),
		...titoloSezione(titolo),
		meta(C.proposta.lettura, { spacing: { after: 160 } }),
		griglia(larghezze, [celle], { alignment: AlignmentType.CENTER }),
	];
}

function chiusura(dati) {
	const Z = C.chiusura;
	const gap = mm(5);
	const w = Math.floor((LARGHEZZA_UTILE - 2 * gap) / 3);
	const riquadro = (n) => cella([
		new Paragraph({ children: [cerchio(n, 7)] }),
		new Paragraph({ spacing: { before: 100 }, children: [token(`p${n}_nome`, { font: FONT.titoli, bold: true, size: 24, color: COLORI.titoli })] }),
		meta([token(`p${n}_frase`)], { spacing: { before: 60 } }),
	], w, { shading: { type: ShadingType.CLEAR, color: "auto", fill: COLORI.fascia }, margins: { top: mm(4), bottom: mm(4), left: mm(4), right: mm(4) } });
	const riquadri = [];
	for (let n = 1; n <= NUMERO_PROPOSTE; n++) { riquadri.push(riquadro(n)); if (n < NUMERO_PROPOSTE) riquadri.push(null); }
	return [
		salto(),
		fascia([
			...intestazione(dati, [metaDestra(C.tipo)], [token("data")]),
			new Paragraph({ style: "TitoloDocumento", spacing: { before: 520 }, children: [new TextRun(Z.prima)] }),
			new Paragraph({ style: "TitoloDocumento", children: [new TextRun({ text: Z.seconda, color: COLORI.accento })] }),
		]),
		new Paragraph({ spacing: { before: 360, after: 0 }, children: [] }),
		griglia(riquadri.map((_, i) => (i % 2 ? gap : w)), [riquadri]),
		...titoloSezione(Z.mescolare.titolo),
		testo(Z.mescolare.testo),
		...titoloSezione(Z.passi.titolo),
		...Z.passi.voci.map((v) => testo(v, { numbering: { reference: "passi", level: 0 }, spacing: { after: 60 } })),
		...titoloSezione(Z.materiali.titolo),
		...[1, 2, 3].map((i) => testo([token(`materiale_${i}`)], { numbering: { reference: "punti", level: 0 }, spacing: { after: 60 } })),
	];
}

const STILI = [
	{ id: "Testo", name: "Testo", run: { font: FONT.testo, size: DIMENSIONI.corpo, color: COLORI.testo }, paragraph: { spacing: { after: 0, line: 276 } } },
	{ id: "Lead", name: "Lead", basedOn: "Testo", run: { size: 22 }, paragraph: { spacing: { before: 200 } } },
	{ id: "Meta", name: "Meta", run: { font: FONT.testo, size: DIMENSIONI.meta, color: COLORI.meta }, paragraph: { spacing: { after: 0, line: 264 } } },
	{ id: "Piccolo", name: "Piccolo", basedOn: "Meta", run: { size: 14 }, paragraph: { spacing: { before: 40 } } },
	{ id: "TitoloDocumento", name: "Titolo documento", run: { font: FONT.titoli, size: DIMENSIONI.titolo, bold: true, color: COLORI.titoli, characterSpacing: -10 }, paragraph: { spacing: { after: 0, line: 240 }, keepNext: true } },
	{ id: "TitoloSezione", name: "Titolo sezione", run: { font: FONT.titoli, size: DIMENSIONI.sezione, bold: true, color: COLORI.titoli, characterSpacing: -4 }, paragraph: { spacing: { before: 280, after: 40 }, keepNext: true } },
	{ id: "Barretta", name: "Barretta", run: { size: 4 }, paragraph: { spacing: { after: 120, line: 120 }, keepNext: true } },
];

const elenco = (reference, format, text) => ({
	reference,
	levels: [{ level: 0, format, text, alignment: AlignmentType.LEFT,
		style: { paragraph: { indent: { left: 300, hanging: 300 } }, run: { color: COLORI.accento, font: FONT.testo } } }],
});

export function buildProposte(dati) {
	const pagine = [...copertina(dati)];
	for (let n = 1; n <= NUMERO_PROPOSTE; n++) {
		pagine.push(...presentazione(dati, n));
		pagine.push(...paginaIntera(dati, n, C.proposta.paginaComputer, "colonna-desktop", 2, mm(10)));
		pagine.push(...paginaIntera(dati, n, C.proposta.paginaSmartphone, "colonna-mobile", 5, mm(4)));
	}
	pagine.push(...chiusura(dati));
	return new Document({
		creator: C.nome,
		title: C.tipo,
		styles: {
			default: { document: { run: { font: FONT.testo, size: DIMENSIONI.corpo, color: COLORI.testo } } },
			paragraphStyles: STILI,
		},
		numbering: { config: [elenco("passi", LevelFormat.DECIMAL, "%1."), elenco("punti", LevelFormat.BULLET, "•")] },
		sections: [{
			properties: {
				page: {
					size: { width: PAGINA.larghezza, height: PAGINA.altezza },
					margin: { top: 0, bottom: PAGINA.margine, left: PAGINA.margine, right: PAGINA.margine, footer: 420, header: 0 },
				},
			},
			footers: { default: new Footer({ children: [meta([
				new TextRun(C.piede), link(C.sito, C.sitoUrl),
				new TextRun("\t"), new TextRun({ children: [PageNumber.CURRENT] }), new TextRun(" / "), new TextRun({ children: [PageNumber.TOTAL_PAGES] }),
			], { tabStops: [{ type: TabStopType.RIGHT, position: LARGHEZZA_UTILE }] })] }) },
			children: pagine,
		}],
	});
}
