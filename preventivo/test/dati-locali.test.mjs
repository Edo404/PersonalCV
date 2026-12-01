import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { loadLocalData } from "../src/dati-locali.mjs";

const dir = mkdtempSync(join(tmpdir(), "preventivo-"));
const write = (name, text) => {
	const p = join(dir, name);
	writeFileSync(p, text);
	return p;
};

test("legge il telefono", () => {
	const p = write("ok.json", '{"telefono":"+39 333 123 4567"}');
	assert.deepEqual(loadLocalData(p), { telefono: "+39 333 123 4567" });
});

test("file mancante", () => {
	assert.throws(() => loadLocalData(join(dir, "manca.json")), (err) =>
		err.message.includes("dati-locali.json") && err.message.includes("dati-locali.example.json"));
});

test("JSON non valido", () => {
	const p = write("rotto.json", "{telefono:");
	assert.throws(() => loadLocalData(p), /JSON/);
});

test("telefono troppo corto", () => {
	const p = write("corto.json", '{"telefono":"12"}');
	assert.throws(() => loadLocalData(p), /telefono/);
});

test("numero d'esempio rifiutato", () => {
	const p = write("esempio.json", '{"telefono":"+39 000 000 0000"}');
	assert.throws(() => loadLocalData(p), /esempio/);
});
