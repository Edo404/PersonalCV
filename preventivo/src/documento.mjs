import {
	AlignmentType,
	BorderStyle,
	Document,
	ExternalHyperlink,
	Footer,
	Paragraph,
	ShadingType,
	Table,
	TableCell,
	TableLayoutType,
	TableRow,
	TabStopType,
	TextRun,
	WidthType,
} from "docx";
import { COLORI, DIMENSIONI, FONT, LARGHEZZA_UTILE, PAGINA } from "./tema.mjs";
import { CONTENUTI as C } from "./contenuti.mjs";

const NESSUNO = { style: BorderStyle.NONE, size: 0, color: "auto" };
const SENZA_BORDI = { top: NESSUNO, bottom: NESSUNO, left: NESSUNO, right: NESSUNO, insideHorizontal: NESSUNO, insideVertical: NESSUNO };
const BARRETTA = 624; // about 1.1 cm

// {{key}} token in its own run, keeping the formatting of the surrounding text
const token = (key, opts = {}) => new TextRun({ text: `{{${key}}}`, ...opts });

const testo = (children, opts = {}) =>
	new Paragraph({ style: "Testo", children: typeof children === "string" ? [new TextRun(children)] : children, ...opts });

const meta = (children, opts = {}) =>
	new Paragraph({ style: "Meta", children: typeof children === "string" ? [new TextRun(children)] : children, ...opts });

// Section title followed by the short orange bar from the site
const titoloSezione = (text, larghezza = LARGHEZZA_UTILE) => [
	new Paragraph({ style: "TitoloSezione", children: [new TextRun(text)] }),
	new Paragraph({
		style: "Barretta",
		indent: { right: Math.max(0, larghezza - BARRETTA) },
		border: { bottom: { style: BorderStyle.SINGLE, size: 18, color: COLORI.accento, space: 1 } },
		children: [],
	}),
];

// Clickable contact link, same look as the surrounding meta text
const link = (text, url) => new ExternalHyperlink({ link: url, children: [new TextRun({ text, color: COLORI.meta })] });
const telUrl = (telefono) => "tel:" + telefono.replace(/[^\d+]/g, "");

function fascia({ telefono, email }) {
	const tab = [{ type: TabStopType.RIGHT, position: LARGHEZZA_UTILE }];
	return new Table({
		layout: TableLayoutType.FIXED,
		width: { size: PAGINA.larghezza, type: WidthType.DXA },
		columnWidths: [PAGINA.larghezza],
		indent: { size: -PAGINA.margine, type: WidthType.DXA },
		borders: SENZA_BORDI,
		rows: [
			new TableRow({
				children: [
					new TableCell({
						width: { size: PAGINA.larghezza, type: WidthType.DXA },
						shading: { type: ShadingType.CLEAR, color: "auto", fill: COLORI.fascia },
						margins: { top: 620, bottom: 480, left: PAGINA.margine, right: PAGINA.margine },
						children: [
							new Paragraph({
								tabStops: tab,
								children: [
									new TextRun({ text: C.nome, font: FONT.titoli, bold: true, size: 24, color: COLORI.titoli }),
									new TextRun({ text: "\t" + C.numero, size: DIMENSIONI.meta, color: COLORI.meta }),
									token("numero", { size: DIMENSIONI.meta, color: COLORI.meta }),
								],
							}),
							meta([
								link(C.sito, C.sitoUrl), new TextRun(" · "),
								link(email, `mailto:${email}`), new TextRun(" · "),
								link(telefono, telUrl(telefono)),
								new TextRun("\t"), token("data"),
							], { tabStops: tab }),
							new Paragraph({ style: "TitoloDocumento", spacing: { before: 520 }, children: [new TextRun(C.aperturaPrima)] }),
							new Paragraph({ style: "TitoloDocumento", children: [token("cliente", { color: COLORI.accento })] }),
							testo([new TextRun(C.frase + " " + C.validita), token("validita"), new TextRun(".")], { spacing: { before: 160 } }),
						],
					}),
				],
			}),
		],
	});
}

function tabellaPrezzi() {
	const larghezzaImporto = 2200;
	const filetto = { style: BorderStyle.SINGLE, size: 4, color: COLORI.filetto };
	const cella = (paragrafo, larghezza, bordi) =>
		new TableCell({
			width: { size: larghezza, type: WidthType.DXA },
			borders: { top: NESSUNO, left: NESSUNO, right: NESSUNO, bottom: bordi ? filetto : NESSUNO },
			margins: { top: 70, bottom: 70, left: 0, right: 0 },
			children: [paragrafo],
		});
	const riga = (voce, importo) =>
		new TableRow({
			cantSplit: true,
			children: [
				cella(testo(voce), LARGHEZZA_UTILE - larghezzaImporto, true),
				cella(testo(importo, { style: "CellaPrezzo" }), larghezzaImporto, true),
			],
		});
	return new Table({
		layout: TableLayoutType.FIXED,
		width: { size: LARGHEZZA_UTILE, type: WidthType.DXA },
		columnWidths: [LARGHEZZA_UTILE - larghezzaImporto, larghezzaImporto],
		borders: SENZA_BORDI,
		rows: [
			...C.prezzi.voci.map(([v, i]) => riga(v, i)),
			new TableRow({
				cantSplit: true,
				children: [
					cella(testo([new TextRun({ text: C.prezzi.totale, bold: true, color: COLORI.titoli, size: 22 })], { spacing: { before: 120 } }), LARGHEZZA_UTILE - larghezzaImporto, false),
					cella(new Paragraph({ alignment: AlignmentType.RIGHT, spacing: { before: 120 }, children: [new TextRun("[[PILLOLA_TOTALE]]")] }), larghezzaImporto, false),
				],
			}),
		],
	});
}

function colonne() {
	const gap = 360;
	const w = Math.floor((LARGHEZZA_UTILE - 2 * gap) / 3);
	const cells = [];
	C.colonne.forEach((col, i) => {
		cells.push(new TableCell({
			width: { size: w, type: WidthType.DXA },
			margins: { top: 0, bottom: 0, left: 0, right: 0 },
			children: [...titoloSezione(col.titolo, w), testo(col.testo)],
		}));
		if (i < 2) cells.push(new TableCell({ width: { size: gap, type: WidthType.DXA }, children: [new Paragraph({ children: [] })] }));
	});
	return new Table({
		layout: TableLayoutType.FIXED,
		width: { size: LARGHEZZA_UTILE, type: WidthType.DXA },
		columnWidths: [w, gap, w, gap, w],
		borders: SENZA_BORDI,
		rows: [new TableRow({ cantSplit: true, children: cells })],
	});
}

function firme() {
	const gap = 720;
	const w = Math.floor((LARGHEZZA_UTILE - gap) / 2);
	const linea = { style: BorderStyle.SINGLE, size: 4, color: COLORI.filettoScuro };
	const firma = (label) =>
		new TableCell({
			width: { size: w, type: WidthType.DXA },
			margins: { top: 0, bottom: 0, left: 0, right: 0 },
			children: [
				new Paragraph({ spacing: { before: 520 }, border: { bottom: { ...linea, space: 1 } }, children: [] }),
				meta(label, { spacing: { before: 60 } }),
			],
		});
	return new Table({
		layout: TableLayoutType.FIXED,
		width: { size: LARGHEZZA_UTILE, type: WidthType.DXA },
		columnWidths: [w, gap, w],
		borders: SENZA_BORDI,
		rows: [new TableRow({ cantSplit: true, children: [firma(C.accettazione.luogo), new TableCell({ width: { size: gap, type: WidthType.DXA }, children: [new Paragraph({ children: [] })] }), firma(C.accettazione.firma)] })],
	});
}

const STILI = [
	{ id: "Testo", name: "Testo", run: { font: FONT.testo, size: DIMENSIONI.corpo, color: COLORI.testo }, paragraph: { spacing: { after: 0, line: 276 } } },
	{ id: "Meta", name: "Meta", run: { font: FONT.testo, size: DIMENSIONI.meta, color: COLORI.meta }, paragraph: { spacing: { after: 0, line: 264 } } },
	{ id: "TitoloDocumento", name: "Titolo documento", run: { font: FONT.titoli, size: DIMENSIONI.titolo, bold: true, color: COLORI.titoli, characterSpacing: -10 }, paragraph: { spacing: { after: 0, line: 240 }, keepNext: true } },
	{ id: "TitoloSezione", name: "Titolo sezione", run: { font: FONT.titoli, size: DIMENSIONI.sezione, bold: true, color: COLORI.titoli, characterSpacing: -4 }, paragraph: { spacing: { before: 280, after: 40 }, keepNext: true } },
	{ id: "Barretta", name: "Barretta", run: { size: 4 }, paragraph: { spacing: { after: 120, line: 120 }, keepNext: true } },
	{ id: "CellaPrezzo", name: "Cella prezzo", basedOn: "Testo", run: { color: COLORI.titoli }, paragraph: { alignment: AlignmentType.RIGHT } },
];

export function buildDocument({ telefono, email }) {
	return new Document({
		creator: C.nome,
		title: "Preventivo sito web",
		styles: {
			default: { document: { run: { font: FONT.testo, size: DIMENSIONI.corpo, color: COLORI.testo } } },
			paragraphStyles: STILI,
		},
		sections: [
			{
				properties: {
					page: {
						size: { width: PAGINA.larghezza, height: PAGINA.altezza },
						margin: { top: 0, bottom: PAGINA.margine, left: PAGINA.margine, right: PAGINA.margine, footer: 420, header: 0 },
					},
				},
				footers: { default: new Footer({ children: [meta([new TextRun(C.piede), link(C.sito, C.sitoUrl)])] }) },
				children: [
					fascia({ telefono, email }),
					meta([new TextRun({ text: C.per + "  ", bold: true }), token("cliente_dati")], { spacing: { before: 280 } }),
					...titoloSezione(C.compreso.titolo),
					testo(C.compreso.testo),
					...titoloSezione(C.prezzi.titolo),
					tabellaPrezzi(),
					meta([token("dicitura_fiscale")], { spacing: { before: 80 } }),
					testo(C.costiCliente, { spacing: { before: 120 } }),
					new Paragraph({ children: [], spacing: { after: 0 } }),
					colonne(),
					...titoloSezione(C.materiali.titolo),
					testo(C.materiali.testo),
					...titoloSezione(C.accettazione.titolo),
					firme(),
				],
			},
		],
	});
}
