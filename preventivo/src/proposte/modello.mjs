import JSZip from "jszip";
import { COLORI, FONT } from "../tema.mjs";
import { COLLEGATI, ETICHETTE } from "./contenuti.mjs";

const NS = {
	wp: "http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing",
	wps: "http://schemas.microsoft.com/office/word/2010/wordprocessingShape",
	mc: "http://schemas.openxmlformats.org/markup-compatibility/2006",
	v: "urn:schemas-microsoft-com:vml",
};
const DATI_NS = "urn:edoardogamurrini:proposte";
export const STORE_ID = "{6A1F3C2E-8B4D-4E7A-9C51-2D7F0B3E9A14}";

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const etichetta = (key) => `[${ETICHETTE[key] ?? key}]`;
const RUN = String.raw`<w:r>((?:(?!<\/w:r>).)*?)`;

// Text content control showing "[Label]"; repeated fields are bound to one shared value
function contentControl(key, rPr) {
	const binding = COLLEGATI.includes(key)
		? `<w:dataBinding w:prefixMappings="xmlns:ns0='${DATI_NS}'" w:xpath="/ns0:dati[1]/ns0:${key}[1]" w:storeItemID="${STORE_ID}"/>`
		: "";
	return `<w:sdt><w:sdtPr>${rPr}<w:alias w:val="${esc(ETICHETTE[key] ?? key)}"/><w:tag w:val="${key}"/><w:showingPlcHdr/>${binding}<w:text/></w:sdtPr>` +
		`<w:sdtContent><w:r>${rPr}<w:t xml:space="preserve">${esc(etichetta(key))}</w:t></w:r></w:sdtContent></w:sdt>`;
}

let idForma = 2000;
// Inline orange circle with a white number, with a VML fallback
function cerchio(n, diametro) {
	const emu = Math.round(diametro * 36000);
	const pt = (diametro * 72) / 25.4;
	const sz = diametro > 9 ? 34 : 20;
	const rPr = `<w:rPr><w:rFonts w:ascii="${FONT.titoli}" w:hAnsi="${FONT.titoli}" w:cs="${FONT.titoli}"/><w:b/><w:color w:val="${COLORI.bianco}"/><w:sz w:val="${sz}"/></w:rPr>`;
	const content = `<w:txbxContent><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/></w:pPr><w:r>${rPr}<w:t>${n}</w:t></w:r></w:p></w:txbxContent>`;
	const id = idForma++;
	return `<w:r><w:rPr><w:position w:val="${diametro > 9 ? -10 : -6}"/></w:rPr><mc:AlternateContent><mc:Choice Requires="wps"><w:drawing>` +
		`<wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${emu}" cy="${emu}"/><wp:effectExtent l="0" t="0" r="0" b="0"/>` +
		`<wp:docPr id="${id}" name="Numero ${n}"/><wp:cNvGraphicFramePr/>` +
		`<a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="${NS.wps}">` +
		`<wps:wsp><wps:cNvSpPr/><wps:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${emu}" cy="${emu}"/></a:xfrm>` +
		`<a:prstGeom prst="ellipse"><a:avLst/></a:prstGeom>` +
		`<a:solidFill><a:srgbClr val="${COLORI.accento}"/></a:solidFill><a:ln><a:noFill/></a:ln></wps:spPr>` +
		`<wps:txbx>${content}</wps:txbx>` +
		`<wps:bodyPr rot="0" vert="horz" wrap="square" lIns="0" tIns="0" rIns="0" bIns="0" anchor="ctr" anchorCtr="1"><a:noAutofit/></wps:bodyPr>` +
		`</wps:wsp></a:graphicData></a:graphic></wp:inline></w:drawing></mc:Choice>` +
		`<mc:Fallback><w:pict><v:oval fillcolor="#${COLORI.accento}" stroked="f" style="width:${pt.toFixed(1)}pt;height:${pt.toFixed(1)}pt">` +
		`<v:textbox inset="0,0,0,0">${content}</v:textbox></v:oval></w:pict></mc:Fallback>` +
		`</mc:AlternateContent></w:r>`;
}

// Picture content control around a placeholder image: click the icon to insert a picture
function pictureControl(key, run) {
	return `<w:sdt><w:sdtPr><w:alias w:val="Immagine"/><w:tag w:val="${key}"/><w:picture/></w:sdtPr><w:sdtContent>${run}</w:sdtContent></w:sdt>`;
}

function ensureNamespaces(xml) {
	return xml.replace(/<w:document\b([^>]*)>/, (whole, attrs) => {
		let extra = "";
		for (const [prefix, uri] of Object.entries(NS)) {
			if (!attrs.includes(`xmlns:${prefix}=`)) extra += ` xmlns:${prefix}="${uri}"`;
		}
		return `<w:document${attrs}${extra}>`;
	});
}

export function transformDocumentXml(xml) {
	idForma = 2000;
	let out = ensureNamespaces(xml);
	out = out.replace(new RegExp(RUN + String.raw`<w:t[^>]*>\[\[CERCHIO:(\d+):([\d.]+)\]\]<\/w:t><\/w:r>`, "gs"), (w, b, n, d) => cerchio(n, Number(d)));
	out = out.replace(new RegExp(RUN + String.raw`<w:t[^>]*>\{\{(\w+)\}\}<\/w:t><\/w:r>`, "gs"), (whole, before, key) => {
		const rPr = before.match(/<w:rPr>.*<\/w:rPr>/s)?.[0] ?? "";
		return contentControl(key, rPr);
	});
	out = out.replace(/<w:r>(?:(?!<\/w:r>).)*?name="IMG\|([\w-]+)"(?:(?!<\/w:r>).)*?<\/w:r>/gs, (run, key) =>
		pictureControl(key, run.replace(`name="IMG|${key}"`, `name="Immagine ${key}"`)));
	return out;
}

function datiXml() {
	const campi = COLLEGATI.map((k) => `<${k}/>`).join("");
	return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<dati xmlns="${DATI_NS}">${campi}</dati>`;
}

// Turns a .docx buffer into a .dotx with circles, content controls and the shared data part
export async function toTemplate(docxBuffer) {
	const zip = await JSZip.loadAsync(docxBuffer);
	let ct = await zip.file("[Content_Types].xml").async("string");
	ct = ct.replace(
		"application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml",
		"application/vnd.openxmlformats-officedocument.wordprocessingml.template.main+xml",
	);
	if (!/Extension="xml"/.test(ct)) ct = ct.replace("</Types>", `<Default Extension="xml" ContentType="application/xml"/></Types>`);
	ct = ct.replace("</Types>", `<Override PartName="/customXml/itemProps1.xml" ContentType="application/vnd.openxmlformats-officedocument.customXmlProperties+xml"/></Types>`);
	zip.file("[Content_Types].xml", ct);

	zip.file("customXml/item1.xml", datiXml());
	zip.file("customXml/itemProps1.xml",
		`<?xml version="1.0" encoding="UTF-8" standalone="no"?>\n<ds:datastoreItem ds:itemID="${STORE_ID}" xmlns:ds="http://schemas.openxmlformats.org/officeDocument/2006/customXml"><ds:schemaRefs/></ds:datastoreItem>`);
	zip.file("customXml/_rels/item1.xml.rels",
		`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/customXmlProps" Target="itemProps1.xml"/></Relationships>`);
	const relsPath = "word/_rels/document.xml.rels";
	const rels = await zip.file(relsPath).async("string");
	zip.file(relsPath, rels.replace("</Relationships>",
		`<Relationship Id="rIdDatiProposte" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/customXml" Target="../customXml/item1.xml"/></Relationships>`));

	const doc = await zip.file("word/document.xml").async("string");
	zip.file("word/document.xml", transformDocumentXml(doc));
	return zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" });
}
