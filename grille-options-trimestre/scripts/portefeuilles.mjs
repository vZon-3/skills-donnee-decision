#!/usr/bin/env node
// portefeuilles.mjs : énumère les portefeuilles légaux d'un trimestre et calcule leurs coûts.
// Usage : node portefeuilles.mjs menu.json [--csv sortie.csv] [--top 15]
//           [--exiger "Décision=Option"]... [--exclure "Nom d'option ou de décision"]...
//           [--recurrence oui|non] [--valeur-clientele oui|non]
//           [--paniers "Segment A=50,Segment B=25"]   repères de CA brut en achats par trimestre
// Ne classe pas par rentabilité : les effets des options sont inconnus. Tri par coût.
// Licence MIT. Aucune dépendance.
import { readFileSync, writeFileSync } from 'node:fs';

const a = process.argv.slice(2);
const fichier = a[0];
if (!fichier) { console.error('Usage : node portefeuilles.mjs menu.json [--csv sortie.csv] [--top 15] [--exiger "Décision=Option"] [--exclure "Nom"]'); process.exit(1); }
const opt = (k) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : undefined; };
const tous = (k) => a.flatMap((x, i) => (x === k ? [a[i + 1]] : []));
const norm = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’']/g, "'").toLowerCase().trim();

const menu = JSON.parse(readFileSync(fichier, 'utf8'));
const t = menu.trimestre ?? 1, T = menu.trimestresTotal ?? 4, env = menu.enveloppe;
const recurrent = (opt('--recurrence') ?? 'oui') !== 'non';
const trimestresRestants = recurrent ? T - t + 1 : 1; // trimestre en cours compris
// Poids au classement : coûts des trimestres restants + la valeur de clientèle, qui est la marge
// d'un trimestre de plus (énoncé, « Le classement »). Hypothèse : l'option coûte aussi ce trimestre-là.
const avecVC = (opt('--valeur-clientele') ?? 'oui') !== 'non';
const poids = trimestresRestants + (avecVC && recurrent ? 1 : 0);
const paniers = (opt('--paniers') ?? '').split(',').map((x) => x.split('=')).filter((x) => x.length === 2 && +x[1] > 0).map(([k, v]) => [k.trim(), +v]);
const passees = menu.decisionsPassees ?? 0;
const exiger = tous('--exiger').map((x) => x.split('=').map(norm));
const exclure = tous('--exclure').map(norm);

// Choix possibles pour chaque facultative : absente, sans garde-fou, avec garde-fou.
const axes = [];
for (const f of menu.facultatives ?? []) {
  const ch = [{ dec: f.nom, lib: 'non', cout: 0 }, { dec: f.nom, lib: 'oui, sans garde-fou', cout: f.cout }];
  if (f.gardeFou) ch.push({ dec: f.nom, lib: `oui, avec garde-fou (${f.gardeFou.nom})`, cout: f.cout + f.gardeFou.cout });
  axes.push(ch);
}
for (const o of menu.obligatoires ?? []) axes.push(o.options.map((x) => ({ dec: o.decision, lib: x.nom, cout: x.cout })));

let combinaisons = 0; const legaux = []; let horsEnveloppe = 0, filtres = 0;
const rec = (i, acc) => {
  if (i === axes.length) {
    combinaisons++;
    const cout = acc.reduce((s, c) => s + c.cout, 0);
    const ok = exiger.every(([d, o]) => acc.some((c) => norm(c.dec) === d && (norm(c.lib) === o || norm(c.lib).startsWith(o))))
      && !exclure.some((e) => acc.some((c) => c.cout > 0 && (norm(c.lib) === e || (norm(c.dec) === e && c.lib !== 'non'))));
    if (!ok) { filtres++; return; }
    if (cout > env) { horsEnveloppe++; return; }
    legaux.push({ choix: acc, cout });
    return;
  }
  for (const c of axes[i]) rec(i + 1, [...acc, c]);
};
rec(0, []);
legaux.sort((x, y) => x.cout - y.cout);

const eur = (x) => `${Math.round(x).toLocaleString('fr-FR')} €`;
const nbAuto = (p) => p.choix.filter((c) => (menu.facultatives ?? []).some((f) => f.nom === c.dec) && c.lib !== 'non').length;
console.log(`# Portefeuilles du trimestre ${t} (enveloppe ${eur(env)})`);
console.log(`Source du menu : ${menu.source ?? fichier}`);
console.log(`Récurrence : ${recurrent ? `chaque option coûte à chaque trimestre de ${t} à ${T}, soit × ${trimestresRestants} (vérifié dans l'onglet Historique des fichiers de trimestre, édition 2026-2027)` : 'désactivée (coût unique)'}. Poids au classement : × ${poids}${avecVC && recurrent ? ' (trimestres restants + valeur de clientèle)' : ''}. Décisions passées : ${eur(passees)} par trimestre.`);
console.log(`Enveloppe non dépensée : elle ne rapporte rien (constaté au rapport du T1, édition 2026-2027 : marge = CA − coût des décisions actives, sans bonus ni report). Ne pas payer une option évite seulement son coût. Score de classement affiché à partir du T3 : marge cumulée + 5 000 € par point de confiance moyenne au-dessus de 70.`);
console.log(`Combinaisons : ${combinaisons}. Écartées par filtre : ${filtres}. Hors enveloppe : ${horsEnveloppe}. **Légales : ${legaux.length}.**`);
if (!legaux.length) process.exit(0);
const min = legaux[0], max = legaux.at(-1);
console.log(`Coût du trimestre : de ${eur(min.cout)} à ${eur(max.cout)}. Enveloppe non dépensée (ne rapporte rien) : de ${eur(env - max.cout)} à ${eur(env - min.cout)}.`);
const parNb = {}; for (const p of legaux) parNb[nbAuto(p)] = (parNb[nbAuto(p)] || 0) + 1;
console.log(`Répartition par nombre d'automatisations retenues : ${Object.entries(parNb).map(([k, v]) => `${k} → ${v}`).join(' ; ')}.`);
console.log('');
const top = +(opt('--top') ?? 15);
console.log(`| # | Portefeuille | Coût T${t} | Non dépensé | Coût jusqu'à la fin (× ${trimestresRestants}) | Poids au classement (× ${poids}) | Total actif par trimestre |`);
console.log('|---|---|---:|---:|---:|---:|---:|');
legaux.slice(0, top).forEach((p, i) => {
  const desc = p.choix.filter((c) => c.lib !== 'non').map((c) => (c.lib.startsWith('oui') ? `${c.dec} (${c.lib.replace('oui, ', '')})` : `${c.dec} : ${c.lib}`)).join(' ; ');
  console.log(`| ${i + 1} | ${desc} | ${eur(p.cout)} | ${eur(env - p.cout)} | ${eur(p.cout * trimestresRestants)} | ${eur(p.cout * poids)} | ${eur(p.cout + passees)} |`);
});
if (legaux.length > top) console.log(`\n… ${legaux.length - top} autres. Utiliser --csv pour tout exporter, --exiger / --exclure pour filtrer.`);

// Repères de CA brut par option : achats EN PLUS par trimestre pour que le CA supplémentaire égale le coût = coût / panier moyen.
if (paniers.length) {
  console.log('');
  console.log("## Repères de chiffre d'affaires brut (achats incrémentaux à obtenir chaque trimestre)");
  console.log("Repère = coût trimestriel / panier moyen du segment, arrondi au supérieur. Ce n'est pas un point mort : la marge d'une vente est inférieure à son prix, le point mort en marge est donc plus élevé (il exige un taux de marge, rarement fourni). Ce sont des achats qui n'auraient pas eu lieu sans l'option : à comparer aux ventes incrémentales (groupe témoin), jamais au CA attribué ni à la valeur faciale des paniers abandonnés.");
  console.log('');
  console.log(`| Option | Coût / trimestre | ${paniers.map(([k, v]) => `${k} (panier ${v} €)`).join(' | ')} |`);
  console.log(`|---|---:|${paniers.map(() => '---:').join('|')}|`);
  const lignesSeuil = [];
  for (const f of menu.facultatives ?? []) {
    lignesSeuil.push([f.nom, f.cout]);
    if (f.gardeFou) lignesSeuil.push([`${f.nom} + ${f.gardeFou.nom}`, f.cout + f.gardeFou.cout]);
  }
  for (const o of menu.obligatoires ?? []) {
    const min = Math.min(...o.options.map((x) => x.cout));
    for (const x of o.options) if (x.cout > min) lignesSeuil.push([`${o.decision} : ${x.nom} (surcoût face à l'option la moins chère)`, x.cout - min]);
  }
  for (const [nom, c] of lignesSeuil) console.log(`| ${nom} | ${eur(c)} | ${paniers.map(([, v]) => Math.ceil(c / v)).join(' | ')} |`);
}

const fcsv = opt('--csv');
if (fcsv) {
  const decs = axes.map((ax) => ax[0].dec);
  const lignes = [[...decs, `cout_T${t}`, 'non_depense', `cout_jusqu_a_T${T}`, 'poids_classement', 'total_actif_par_trimestre'].join(';')];
  for (const p of legaux) lignes.push([...p.choix.map((c) => `"${c.lib.replace(/"/g, '""')}"`), p.cout, env - p.cout, p.cout * trimestresRestants, p.cout * poids, p.cout + passees].join(';'));
  writeFileSync(fcsv, '﻿' + lignes.join('\n'));
  console.log(`\nCSV écrit : ${fcsv} (${legaux.length} lignes, séparateur ;).`);
}
