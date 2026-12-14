import { test, before } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import JSZip from "jszip";
import { Packer } from "docx";
import { buildProposte } from "../src/proposte/documento.mjs";
import { STORE_ID, toTemplate } from "../src/proposte/modello.mjs";
import { COLLEGATI, CONTENUTI } from "../src/proposte/contenuti.mjs";

// Client and reference-site names live in an untracked file: the repo is public
const VIETATE = new URL("../parole-vietate.local.json", import.meta.url);
const paroleVietate = ["gmail", ...(existsSync(VIETATE) ? JSON.parse(readFileSync(VIETATE, "utf8")) : [])];

let zip, ct, doc, rels;

before(async () => {
	const docx = await Packer.toBuffer(buildProposte({ telefono: "+39 333 & <123> 4567", email: "mario.rossi@example.it" }));
	zip = await JSZip.loadAsync(await toTemplate(docx));
	ct = await zip.file("[Content_Types].xml").async("string");
	doc = await zip.file("word/document.xml").async("string");
	rels = await zip.file("word/_rels/document.xml.rels").async("string");
});

test("è un template", () => {
	assert.ok(ct.includes("wordprocessingml.template.main+xml"));
	assert.ok(!ct.includes("document.main+xml"));
});

test("nessun segnaposto grezzo", () => {
	assert.ok(!doc.includes("{{"));
	assert.ok(!doc.includes("[[CERCHIO"));
	assert.ok(!doc.includes("IMG|"));
});

test("riquadri immagine", () => {
	assert.equal(doc.match(/<w:picture\/>/g).length, 33);
});

test("cerchi numerati", () => {
	assert.equal(doc.match(/prst="ellipse"/g).length, 9);
	assert.ok(!doc.includes("wp:anchor"));
});

test("campi condivisi collegati ai dati", async () => {
	const dati = await zip.file("customXml/item1.xml").async("string");
	for (const k of COLLEGATI) assert.ok(dati.includes(`<${k}/>`), `manca ${k} nei dati`);
	assert.ok((await zip.file("customXml/itemProps1.xml").async("string")).includes(STORE_ID));
	assert.ok(rels.includes('Target="../customXml/item1.xml"'));
	assert.ok(ct.includes("/customXml/itemProps1.xml"));
	const legati = doc.match(/<w:dataBinding /g).length;
	assert.equal(legati, 1 + 5 * 3 + 3 * 3);
});

test("controlli di testo", () => {
	for (const tag of ["cliente", "data", "p1_descr_1", "p3_colore_5", "materiale_3"]) {
		assert.ok(doc.includes(`<w:tag w:val="${tag}"/>`), `manca il controllo ${tag}`);
	}
});

test("niente dati di clienti o di siti di riferimento", () => {
	const low = (doc + JSON.stringify(CONTENUTI)).toLowerCase();
	for (const w of paroleVietate) assert.ok(!low.includes(w), w);
});

test("niente trattini lunghi", () => {
	const text = JSON.stringify(CONTENUTI);
	assert.ok(!text.includes("—") && !text.includes("–"));
});

test("A4", () => {
	assert.match(doc, /<w:pgSz[^>]*w:w="11906"[^>]*w:h="16838"/);
});
