import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { loadLocalData } from "../src/dati-locali.mjs";

const dir = mkdtempSync(join(tmpdir(), "preventivo-"));
const write = (name, data) => {
	const p = join(dir, name);
	writeFileSync(p, typeof data === "string" ? data : JSON.stringify(data));
	return p;
};
const OK = { telefono: "+39 333 123 4567", email: "mario.rossi@example.it" };

test("legge telefono ed email", () => {
	assert.deepEqual(loadLocalData(write("ok.json", OK)), OK);
});

test("file mancante", () => {
	assert.throws(() => loadLocalData(join(dir, "manca.json")), (err) =>
		err.message.includes("dati-locali.json") && err.message.includes("dati-locali.example.json"));
});

test("JSON non valido", () => {
	assert.throws(() => loadLocalData(write("rotto.json", "{telefono:")), /JSON/);
});

test("telefono troppo corto", () => {
	assert.throws(() => loadLocalData(write("corto.json", { ...OK, telefono: "12" })), /telefono/);
});

test("numero d'esempio rifiutato", () => {
	assert.throws(() => loadLocalData(write("esempio.json", { ...OK, telefono: "+39 000 000 0000" })), /esempio/);
});

test("email mancante o non valida", () => {
	assert.throws(() => loadLocalData(write("noemail.json", { telefono: OK.telefono })), /email/);
	assert.throws(() => loadLocalData(write("bademail.json", { ...OK, email: "mario" })), /email/);
});

test("email d'esempio rifiutata", () => {
	assert.throws(() => loadLocalData(write("esempioemail.json", { ...OK, email: "nome@example.com" })), /esempio/);
});
