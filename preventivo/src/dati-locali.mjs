import { readFileSync } from "node:fs";

// Reads phone and email from the git-ignored local file
export function loadLocalData(path) {
	let text;
	try {
		text = readFileSync(path, "utf8");
	} catch {
		throw new Error(
			`Manca il file ${path}. Copia dati-locali.example.json in dati-locali.json e scrivi il tuo telefono e la tua email.`
		);
	}
	let data;
	try {
		data = JSON.parse(text);
	} catch {
		throw new Error(`Il file ${path} non è un JSON valido.`);
	}
	const telefono = data?.telefono;
	if (typeof telefono !== "string" || (telefono.match(/\d/g) ?? []).length < 6) {
		throw new Error(`Nel file ${path} il campo "telefono" manca o ha meno di 6 cifre.`);
	}
	// Reject the all-zero number of dati-locali.example.json
	if (/^0+$/.test(telefono.replace(/\D/g, "").replace(/^(00)?39/, ""))) {
		throw new Error(`Nel file ${path} c'è ancora il numero d'esempio: scrivi il tuo numero di telefono.`);
	}
	const email = data?.email;
	if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
		throw new Error(`Nel file ${path} il campo "email" manca o non è un indirizzo valido.`);
	}
	if (email.endsWith("@example.com")) {
		throw new Error(`Nel file ${path} c'è ancora l'email d'esempio: scrivi la tua email.`);
	}
	return { telefono, email };
}
