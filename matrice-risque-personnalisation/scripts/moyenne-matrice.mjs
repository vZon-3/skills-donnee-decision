#!/usr/bin/env node
// moyenne-matrice.mjs : moyenne d'une ligne de matrice sans les NA, et lecture du risque.
// Usage : node moyenne-matrice.mjs "<option>" <note1> <note2> ... (1 à 5 ou NA)
//         node moyenne-matrice.mjs --csv fichier.csv   (option;note1;note2;... une ligne par option, en-tête facultatif)
// Licence MIT. Aucune dépendance.
import { readFileSync } from 'node:fs';

function ligne(option, notes) {
  const propres = notes.map((n) => String(n).trim().toUpperCase().replace(',', '.'));
  const erreurs = propres.filter((n) => n !== 'NA' && !(+n >= 1 && +n <= 5));
  if (erreurs.length) throw new Error(`${option} : note(s) invalide(s) ${erreurs.join(', ')} (attendu 1 à 5 ou NA).`);
  const chiffres = propres.filter((n) => n !== 'NA').map(Number);
  if (!chiffres.length) return { option, notes: propres, moyenne: null, risque: 'non évaluable (que des NA)', pointsFaibles: [] };
  const moyenne = chiffres.reduce((a, b) => a + b, 0) / chiffres.length;
  const risque = moyenne < 3 ? 'fort : renoncer, ou justifier par écrit pourquoi le gain vaut ce risque'
    : moyenne < 4 ? 'moyen : déployer avec un garde-fou ou une option plus protectrice'
    : 'faible : déployer';
  const pointsFaibles = propres.map((n, i) => (n !== 'NA' && +n <= 2 ? `colonne ${i + 1} = ${n}` : null)).filter(Boolean);
  return { option, notes: propres, calcul: `(${chiffres.join(' + ')}) / ${chiffres.length}`, moyenne: Math.round(moyenne * 100) / 100, risque, pointsFaibles };
}

const a = process.argv.slice(2);
let lignes = [];
try {
if (a[0] === '--csv') {
  const txt = readFileSync(a[1], 'utf8').trim().split(/\r?\n/);
  for (const l of txt) {
    const c = l.split(/[;\t]/);
    if (c.slice(1).every((x) => isNaN(+x.replace(',', '.')) && x.trim().toUpperCase() !== 'NA')) continue; // en-tête
    lignes.push(ligne(c[0], c.slice(1).filter((x) => x.trim() !== '')));
  }
} else if (a.length >= 2) lignes.push(ligne(a[0], a.slice(1)));
else { console.error('Usage : node moyenne-matrice.mjs "<option>" 3 2 4 NA 3   |   --csv fichier.csv'); process.exit(1); }
} catch (e) { console.error('Erreur : ' + e.message); process.exit(2); }

for (const l of lignes) {
  console.log(`${l.option} : ${l.notes.join(' | ')} → moyenne ${l.moyenne === null ? 'n.d.' : String(l.moyenne).replace('.', ',')} ${l.calcul ? `= ${l.calcul}` : ''}`);
  console.log(`  risque ${l.risque}`);
  if (l.pointsFaibles.length) console.log(`  point(s) faible(s) à 1 ou 2 : ${l.pointsFaibles.join(', ')} → garde-fou ou option plus protectrice`);
}
