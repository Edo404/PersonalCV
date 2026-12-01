import JSZip from "jszip";
import { COLORI, FONT } from "./tema.mjs";
import { ETICHETTE } from "./contenuti.mjs";

const NS = {
	wp: "http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing",
	wps: "http://schemas.microsoft.com/office/word/2010/wordprocessingShape",
	mc: "http://schemas.openxmlformats.org/markup-compatibility/2006",
	v: "urn:schemas-microsoft-com:vml",
};

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// One run of text, matched without crossing into the next run
const RUN = String.raw`<w:r>((?:(?!<\/w:r>).)*?)`;

// Word content control showing "[Label]" until the user types over it
function contentControl(key, rPr) {
	const label = esc(`[${ETICHETTE[key] ?? key}]`);
	return `<w:sdt><w:sdtPr>${rPr}<w:alias w:val="${key}"/><w:tag w:val="${key}"/><w:showingPlcHdr/><w:text/></w:sdtPr>` +
		`<w:sdtContent><w:r>${rPr}<w:t xml:space="preserve">${label}</w:t></w:r></w:sdtContent></w:sdt>`;
}

// Inline orange rounded shape holding the total, with a VML fallback
function pill() {
	const rPr = `<w:rPr><w:rFonts w:ascii="${FONT.testo}" w:hAnsi="${FONT.testo}" w:cs="${FONT.testo}"/><w:b/><w:color w:val="${COLORI.bianco}"/><w:sz w:val="22"/></w:rPr>`;
	const content = `<w:txbxContent><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="0" w:after="0"/></w:pPr>${contentControl("totale", rPr)}</w:p></w:txbxContent>`;
	const cx = 1008000; // 2.8 cm
	const cy = 280800; // 0.78 cm
	return `<w:r><mc:AlternateContent><mc:Choice Requires="wps"><w:drawing>` +
		`<wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:effectExtent l="0" t="0" r="0" b="0"/>` +
		`<wp:docPr id="1001" name="Totale"/><wp:cNvGraphicFramePr/>` +
		`<a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="${NS.wps}">` +
		`<wps:wsp><wps:cNvSpPr/><wps:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm>` +
		`<a:prstGeom prst="roundRect"><a:avLst><a:gd name="adj" fmla="val 50000"/></a:avLst></a:prstGeom>` +
		`<a:solidFill><a:srgbClr val="${COLORI.accento}"/></a:solidFill><a:ln><a:noFill/></a:ln></wps:spPr>` +
		`<wps:txbx>${content}</wps:txbx>` +
		`<wps:bodyPr rot="0" vert="horz" wrap="none" lIns="108000" tIns="0" rIns="108000" bIns="0" anchor="ctr" anchorCtr="0"><a:spAutoFit/></wps:bodyPr>` +
		`</wps:wsp></a:graphicData></a:graphic></wp:inline></w:drawing></mc:Choice>` +
		`<mc:Fallback><w:pict><v:roundrect arcsize="0.5" fillcolor="#${COLORI.accento}" stroked="f" style="width:79.4pt;height:22.1pt">` +
		`<v:textbox inset="8.5pt,0,8.5pt,0">${content}</v:textbox></v:roundrect></w:pict></mc:Fallback>` +
		`</mc:AlternateContent></w:r>`;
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
	let out = ensureNamespaces(xml);
	out = out.replace(new RegExp(RUN + String.raw`\[\[PILLOLA_TOTALE\]\]((?:(?!<\/w:r>).)*?)<\/w:r>`, "s"), () => pill());
	out = out.replace(new RegExp(RUN + String.raw`<w:t[^>]*>\{\{(\w+)\}\}<\/w:t><\/w:r>`, "gs"), (whole, before, key) => {
		const rPr = before.match(/<w:rPr>.*<\/w:rPr>/s)?.[0] ?? "";
		return contentControl(key, rPr);
	});
	return out;
}

// Turns a .docx buffer into a real .dotx with pill and content controls
export async function toTemplate(docxBuffer) {
	const zip = await JSZip.loadAsync(docxBuffer);
	const ct = await zip.file("[Content_Types].xml").async("string");
	zip.file("[Content_Types].xml", ct.replace(
		"application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml",
		"application/vnd.openxmlformats-officedocument.wordprocessingml.template.main+xml",
	));
	const doc = await zip.file("word/document.xml").async("string");
	zip.file("word/document.xml", transformDocumentXml(doc));
	return zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" });
}
