import { test, before } from "node:test";
import assert from "node:assert/strict";
import JSZip from "jszip";
import { Packer } from "docx";
import { buildDocument } from "../src/documento.mjs";
import { toTemplate } from "../src/template.mjs";
import { COLORI } from "../src/tema.mjs";
import { CONTENUTI } from "../src/contenuti.mjs";

let ct, doc, styles, rels;

before(async () => {
	const docx = await Packer.toBuffer(buildDocument({ telefono: "+39 333 & <123> 4567", email: "mario.rossi@example.it" }));
	const zip = await JSZip.loadAsync(await toTemplate(docx));
	ct = await zip.file("[Content_Types].xml").async("string");
	doc = await zip.file("word/document.xml").async("string");
	styles = await zip.file("word/styles.xml").async("string");
	rels = (await Promise.all(Object.keys(zip.files).filter((f) => f.endsWith(".rels")).map((f) => zip.file(f).async("string")))).join("");
});

test("è un template", () => {
	assert.ok(ct.includes("application/vnd.openxmlformats-officedocument.wordprocessingml.template.main+xml"));
	assert.ok(!ct.includes("document.main+xml"));
});

test("telefono presente e con escape", () => {
	assert.ok(doc.includes("+39 333 &amp; &lt;123&gt; 4567"));
});

test("pillola in linea", () => {
	assert.ok(doc.includes("wp:inline"));
	assert.ok(doc.includes('prst="roundRect"'));
	assert.ok(doc.includes("FF8C00"));
	assert.ok(!doc.includes("wp:anchor"));
	assert.ok(!doc.includes("[[PILLOLA_TOTALE]]"));
});

test("controlli contenuto", () => {
	assert.ok(!doc.includes("{{"));
	for (const tag of ["cliente", "numero", "data", "validita", "totale"]) {
		assert.ok(doc.includes(`<w:tag w:val="${tag}"/>`), `manca il controllo ${tag}`);
	}
	assert.ok(doc.includes("<w:sdt>"));
});

test("font e colori", () => {
	const all = doc + styles;
	assert.ok(all.includes("Bricolage Grotesque"));
	assert.ok(all.includes("Instrument Sans"));
	const allowed = new Set(Object.values(COLORI).map((c) => c.toUpperCase()));
	for (const c of allowed) assert.ok(all.toUpperCase().includes(c), `colore ${c} non usato`);
	const used = [...doc.matchAll(/(?:w:color w:val|w:fill|w:val)="([0-9A-Fa-f]{6})"/g)].map((m) => m[1].toUpperCase());
	for (const c of used) assert.ok(allowed.has(c), `colore ${c} fuori palette`);
});

test("niente trattini lunghi", () => {
	const text = JSON.stringify(CONTENUTI);
	assert.ok(!text.includes("—") && !text.includes("–"));
});

test("contatti cliccabili", () => {
	assert.ok(doc.includes("<w:hyperlink"));
	assert.ok(rels.includes('Target="https://edoardogamurrini.netlify.app/"'));
	assert.ok(rels.includes('Target="mailto:mario.rossi@example.it"'));
	assert.ok(rels.includes('Target="tel:+393331234567"'));
	assert.ok(doc.includes("mario.rossi@example.it"));
});

test("nessun altro dato personale", () => {
	assert.ok(!doc.toLowerCase().includes("gmail"));
});

test("A4", () => {
	assert.match(doc, /<w:pgSz[^>]*w:w="11906"[^>]*w:h="16838"/);
});
