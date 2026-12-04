#!/usr/bin/env node
// fiche-segments.mjs : calcule et contrôle une fiche de décision « par segment » (décisions × segments,
// une ou plusieurs lettres par case, coût par segment), comme aux trimestres 2 et 3 du business game
// « De la donnée à la décision ».
// Usage : node fiche-segments.mjs menu.json --choix choix.json
//           [--segment-coeur "Nom"] [--paniers "Segment A=60,Segment B=25"] [--recurrence oui|non]
//           [--valeur-clientele oui|non]
// Le menu décrit les options (lettre, libellé, coût par segment) ; le fichier de choix recopie la fiche :
// { "<code ou nom de décision>": { "<segment>": "A+B", ... }, ... }.
// Ne classe rien et n'invente aucun effet : il compte, contrôle et rend les repères de CA brut.
// Licence MIT. Aucune dépendance.
import { readFileSync } from 'node:fs';

const a = process.argv.slice(2);
const opt = (k) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : undefined; };
const fMenu = a.find((x, i) => !x.startsWith('--') && !['--choix', '--segment-coeur', '--paniers', '--recurrence', '--valeur-clientele'].includes(a[i - 1]));
const fChoix = opt('--choix');
if (!fMenu || !fChoix) { console.error('Usage : node fiche-segments.mjs menu.json --choix choix.json [--segment-coeur "Nom"] [--paniers "Segment A=60"]'); process.exit(1); }
const norm = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’']/g, "'").toLowerCase().trim();
const eur = (x) => `${Math.round(x).toLocaleString('fr-FR')} €`;

const menu = JSON.parse(readFileSync(fMenu, 'utf8'));
const choix = JSON.parse(readFileSync(fChoix, 'utf8'));
const t = menu.trimestre ?? 2, T = menu.trimestresTotal ?? 4, env = menu.enveloppe;
const segments = menu.segments;
const cumul = menu.cumulAutorise !== false, vide = menu.caseVideAutorisee !== false;
const recurrent = (opt('--recurrence') ?? 'oui') !== 'non';
const restants = recurrent ? T - t + 1 : 1;
const poids = restants + (recurrent && (opt('--valeur-clientele') ?? 'oui') !== 'non' ? 1 : 0);
const coeur = opt('--segment-coeur');
const paniers = Object.fromEntries((opt('--paniers') ?? '').split(',').map((x) => x.split('=')).filter((x) => x.length === 2 && +x[1] > 0).map(([k, v]) => [norm(k), +v]));

const alertes = [];
const parSeg = Object.fromEntries(segments.map((s) => [s, 0]));
const lignes = [];
for (const d of menu.decisions) {
  const saisie = choix[d.code] ?? choix[d.nom] ?? Object.entries(choix).find(([k]) => norm(k) === norm(d.nom) || norm(k) === norm(d.code))?.[1] ?? {};
  const ligne = { decision: d.nom, cases: {} };
  for (const s of segments) {
    const brut = String(saisie[s] ?? Object.entries(saisie).find(([k]) => norm(k) === norm(s))?.[1] ?? '').toUpperCase().replace(/\s/g, '');
    const lettres = brut ? brut.split('+').filter(Boolean) : [];
    if (!lettres.length && !vide) alertes.push(`${d.nom} / ${s} : case vide, alors que la fiche demande une lettre.`);
    if (lettres.length > 1 && !cumul) alertes.push(`${d.nom} / ${s} : cumul « ${brut} » saisi, alors que la fiche n'annonce pas de cumul. À confirmer avec le professeur.`);
    if (new Set(lettres).size !== lettres.length) alertes.push(`${d.nom} / ${s} : lettre répétée dans « ${brut} ».`);
    let cout = 0; const libs = [];
    for (const l of new Set(lettres)) {
      const o = d.options[l];
      if (!o) { alertes.push(`${d.nom} / ${s} : lettre « ${l} » inconnue (options : ${Object.keys(d.options).join(', ')}).`); continue; }
      cout += o.cout; libs.push(`${l} ${o.nom}`);
    }
    ligne.cases[s] = { saisie: brut || '(vide)', cout, libs };
    parSeg[s] += cout;
  }
  lignes.push(ligne);
}
const total = Object.values(parSeg).reduce((x, y) => x + y, 0);
if (total > env) alertes.push(`Total ${eur(total)} au-dessus de l'enveloppe de ${eur(env)} : la fiche sera refusée.`);

console.log(`# Fiche par segment, trimestre ${t} (enveloppe ${eur(env)})`);
console.log(`Source du menu : ${String(menu.source ?? fMenu).replace(/\.$/, '')}. Cumul ${cumul ? 'autorisé' : 'non annoncé'} ; case vide ${vide ? 'autorisée' : 'interdite'}.`);
console.log('');
console.log(`| Décision | ${segments.join(' | ')} |`);
console.log(`|---|${segments.map(() => '---').join('|')}|`);
for (const L of lignes) console.log(`| ${L.decision} | ${segments.map((s) => `${L.cases[s].saisie} : ${eur(L.cases[s].cout)}`).join(' | ')} |`);
console.log(`| **Coût par segment** | ${segments.map((s) => `**${eur(parSeg[s])}**`).join(' | ')} |`);
console.log('');
console.log(`- Total du trimestre : **${eur(total)}** ; enveloppe : ${eur(env)} ; reste : ${eur(env - total)} (le reste ne rapporte rien).`);
console.log(`- Coût jusqu'à la fin (× ${restants}) : ${eur(total * restants)} ; poids au classement (× ${poids}, trimestres restants + valeur de clientèle) : ${eur(total * poids)}.`);
if (menu.decisionsPassees) console.log(`- Décisions passées : ${eur(menu.decisionsPassees)} par trimestre ; total actif à partir de ce trimestre : ${eur(menu.decisionsPassees + total)} par trimestre.`);
console.log(`- Répartition du budget : ${segments.map((s) => `${s} ${total ? Math.round((100 * parSeg[s]) / total) : 0} %`).join(' ; ')}.`);
if (coeur) {
  const k = segments.find((s) => norm(s) === norm(coeur));
  if (!k) alertes.push(`Segment cœur « ${coeur} » absent du menu.`);
  else console.log(`- Segment cœur (${k}) : ${eur(parSeg[k])}, soit ${total ? Math.round((100 * parSeg[k]) / total) : 0} % du budget. Un budget égal sur tous les segments est un saupoudrage : le justifier, ou concentrer.`);
}
const cumuls = lignes.flatMap((L) => segments.filter((s) => L.cases[s].saisie.includes('+')).map((s) => `${L.decision} / ${s} (${L.cases[s].saisie})`));
if (cumuls.length) console.log(`- Cumuls saisis : ${cumuls.join(' ; ')}.`);
const vides = lignes.flatMap((L) => segments.filter((s) => L.cases[s].saisie === '(vide)').map((s) => `${L.decision} / ${s}`));
if (vides.length) console.log(`- Cases vides (rien sur ce segment) : ${vides.join(' ; ')}.`);
if (Object.keys(paniers).length) {
  console.log('');
  console.log("## Repères de chiffre d'affaires brut par segment");
  console.log("Repère = coût trimestriel mis sur le segment / panier moyen du segment = achats incrémentaux à obtenir chaque trimestre pour que le CA supplémentaire égale ce coût. Ce n'est pas un point mort en marge (plus élevé, faute de taux de marge), et seuls comptent les achats qui n'auraient pas eu lieu sans les options.");
  console.log('');
  console.log('| Segment | Coût / trimestre | Panier | Achats incrémentaux à obtenir |');
  console.log('|---|---:|---:|---:|');
  for (const s of segments) { const p = paniers[norm(s)]; if (p) console.log(`| ${s} | ${eur(parSeg[s])} | ${p} € | ${Math.ceil(parSeg[s] / p)} |`); }
}
console.log('');
if (alertes.length) { console.log('## Alertes'); alertes.forEach((x) => console.log(`- ⚠️ ${x}`)); } else console.log('Aucune alerte : lettres connues, enveloppe respectée.');
