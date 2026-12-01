import { writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { Packer } from "docx";
import { loadLocalData } from "./src/dati-locali.mjs";
import { buildDocument } from "./src/documento.mjs";
import { toTemplate } from "./src/template.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const outIndex = process.argv.indexOf("--out");
const out = outIndex > -1 ? resolve(process.argv[outIndex + 1]) : resolve(here, "Preventivo-sito-web.dotx");

try {
	const dati = loadLocalData(resolve(here, "dati-locali.json"));
	const docx = await Packer.toBuffer(buildDocument(dati));
	writeFileSync(out, await toTemplate(docx));
	console.log(`Modello scritto in ${out}`);
} catch (err) {
	console.error(err.message);
	process.exit(1);
}
