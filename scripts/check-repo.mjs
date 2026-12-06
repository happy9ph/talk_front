// Controles statiques du depot : parite des dictionnaires et absence de secrets exposes.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

let failed = false;
const fail = (m) => { console.error("✗ " + m); failed = true; };

// 1. Parite des cles entre dictionnaires
const flat = (o, p = "") => Object.entries(o).flatMap(([k, v]) => typeof v === "object" && v ? flat(v, `${p}${k}.`) : [`${p}${k}`]);
const langs = ["fr", "en", "sw", "ny"];
const keys = Object.fromEntries(langs.map((l) => [l, new Set(flat(JSON.parse(readFileSync(`dictionaries/${l}.json`, "utf8"))))]));
for (const l of langs) for (const k of keys.fr) if (!keys[l].has(k)) fail(`dictionaries/${l}.json : cle manquante "${k}"`);
for (const l of langs) for (const k of keys[l]) if (!keys.fr.has(k)) fail(`dictionaries/${l}.json : cle en trop "${k}"`);

// 2. Aucune variable NEXT_PUBLIC_* ressemblant a un secret, aucun .env versionne
const walk = (d) => readdirSync(d).flatMap((f) => {
  if (["node_modules", ".next", ".git"].includes(f)) return [];
  const p = join(d, f);
  return statSync(p).isDirectory() ? walk(p) : [p];
});
for (const f of walk(".")) {
  if (/(^|\/)\.env(\.[^e].*)?$/.test(f) && !f.endsWith(".example")) fail(`fichier d'environnement present : ${f}`);
  if (!/\.(ts|tsx|mjs|js|json|md|example)$/.test(f) || f.endsWith("package-lock.json") || f.endsWith("check-repo.mjs")) continue;
  const txt = readFileSync(f, "utf8");
  for (const m of txt.matchAll(/NEXT_PUBLIC_[A-Z0-9_]*(KEY|SECRET|TOKEN|PASSWORD)[A-Z0-9_]*/g)) fail(`${f} : variable publique suspecte ${m[0]}`);
  if (/AIza[0-9A-Za-z_-]{30,}/.test(txt)) fail(`${f} : cle API Google detectee`);
}

if (failed) process.exit(1);
console.log(`✓ dictionnaires alignes (${keys.fr.size} cles x ${langs.length} langues), aucun secret expose`);
