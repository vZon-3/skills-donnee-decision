#!/usr/bin/env node
// analyse-classeur.mjs : lit un classeur de départ (ou de trimestre) du business game
// « De la donnée à la décision » et produit un diagnostic par segment, sourcé cellule par cellule.
//
// Usage : node analyse-classeur.mjs <fichier.xlsx> [--json] [--ca-attendu 100000] [--comparer autre.xlsx]
//           [--conservation-jours 183,730] [--inclure-perdus] [--sections entonnoir,trajectoire,...]
// Fichiers de trimestre : les clients au statut « Perdu » sont exclus du profil (sauf --inclure-perdus),
// la confiance lue est celle « après », et les onglets Historique et Décisions sont analysés.
//
// Aucune dépendance npm : le .xlsx est un zip, lu avec zlib (fourni par node), puis le XML
// des feuilles est parsé avec des expressions régulières. Le script n'affiche jamais de ligne
// client individuelle : seulement des agrégats.
// Licence MIT.

import { readFileSync } from 'node:fs';
import { inflateRawSync } from 'node:zlib';
import { basename } from 'node:path';

// ---------- 1. Lecture du zip ----------
function lireZip(buf) {
  // Fin du répertoire central : signature 0x06054b50, cherchée depuis la fin.
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error("Ce fichier n'est pas un .xlsx valide (zip illisible).");
  const n = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  const fichiers = new Map();
  for (let k = 0; k < n; k++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Error('Répertoire central du zip corrompu.');
    const methode = buf.readUInt16LE(p + 10);
    const tailleC = buf.readUInt32LE(p + 20);
    const lNom = buf.readUInt16LE(p + 28), lExtra = buf.readUInt16LE(p + 30), lCom = buf.readUInt16LE(p + 32);
    const offLocal = buf.readUInt32LE(p + 42);
    const nom = buf.toString('utf8', p + 46, p + 46 + lNom);
    fichiers.set(nom, { methode, tailleC, offLocal });
    p += 46 + lNom + lExtra + lCom;
  }
  return (nom) => {
    const f = fichiers.get(nom);
    if (!f) return null;
    const q = f.offLocal;
    const debut = q + 30 + buf.readUInt16LE(q + 26) + buf.readUInt16LE(q + 28);
    const brut = buf.subarray(debut, debut + f.tailleC);
    if (f.methode === 0) return brut.toString('utf8');
    if (f.methode === 8) return inflateRawSync(brut).toString('utf8');
    throw new Error(`Méthode de compression ${f.methode} non gérée pour ${nom}.`);
  };
}

// ---------- 2. Lecture du XML des feuilles ----------
const decoder = (s) => s
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'")
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
  .replace(/&amp;/g, '&');

function lireClasseur(chemin) {
  const lire = lireZip(readFileSync(chemin));
  const wb = lire('xl/workbook.xml');
  const rels = lire('xl/_rels/workbook.xml.rels') || '';
  const cibles = {};
  for (const m of rels.matchAll(/<Relationship\b[^>]*>/g)) {
    const id = /Id="([^"]+)"/.exec(m[0])?.[1], t = /Target="([^"]+)"/.exec(m[0])?.[1];
    if (id && t) cibles[id] = t.replace(/^\/?xl\//, '').replace(/^\//, '');
  }
  const partages = [];
  const ss = lire('xl/sharedStrings.xml');
  if (ss) for (const si of ss.matchAll(/<si>([\s\S]*?)<\/si>/g)) {
    partages.push(decoder([...si[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((x) => x[1]).join('')));
  }
  const feuilles = {};
  for (const m of wb.matchAll(/<sheet\b[^>]*>/g)) {
    const nom = decoder(/name="([^"]+)"/.exec(m[0])[1]);
    const rid = /r:id="([^"]+)"/.exec(m[0])[1];
    const xml = lire('xl/' + cibles[rid]);
    const cellules = {};
    for (const c of xml.matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const ref = /r="([A-Z]+\d+)"/.exec(c[1])?.[1];
      if (!ref) continue;
      const t = /t="([^"]+)"/.exec(c[1])?.[1];
      const corps = c[2] || '';
      let v = /<v>([\s\S]*?)<\/v>/.exec(corps)?.[1];
      if (t === 'inlineStr') v = [...corps.matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((x) => x[1]).join('');
      if (v === undefined) continue;
      if (t === 's') v = partages[+v];
      else if (t === 'str' || t === 'inlineStr') v = decoder(v);
      else if (t === 'b') v = v === '1';
      else if (t === 'e') v = { erreur: v };
      else if (v !== '' && !isNaN(+v)) v = +v;
      cellules[ref] = v;
    }
    feuilles[nom] = cellules;
  }
  return feuilles;
}

// ---------- 3. Outils ----------
const col = (ref) => ref.replace(/\d+/g, '');
const lig = (ref) => +ref.replace(/[A-Z]+/g, '');
const lettre = (i) => { let s = ''; i++; while (i > 0) { const r = (i - 1) % 26; s = String.fromCharCode(65 + r) + s; i = Math.floor((i - 1) / 26); } return s; };
const norm = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’']/g, "'").toLowerCase().trim();
const moy = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN);
const med = (a) => { if (!a.length) return NaN; const b = [...a].sort((x, y) => x - y); const m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };
const r1 = (x) => (Number.isFinite(x) ? Math.round(x * 10) / 10 : x);
const r2 = (x) => (Number.isFinite(x) ? Math.round(x * 100) / 100 : x);
const pct = (a, b) => (b ? (100 * a) / b : NaN);
const fr = (x, d = 1) => (Number.isFinite(x) ? x.toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d }) : 'n.d.');
const fr0 = (x) => (Number.isFinite(x) ? Math.round(x).toLocaleString('fr-FR') : 'n.d.');

function trouverFeuille(feuilles, ...motifs) {
  return Object.keys(feuilles).find((n) => motifs.some((m) => norm(n).includes(m)));
}

// Grille : { lignes: [[{ref, v}]] } indexée par numéro de ligne
function grille(cellules) {
  const g = {};
  for (const [ref, v] of Object.entries(cellules)) (g[lig(ref)] ??= {})[col(ref)] = v;
  return g;
}

// ---------- 4. Analyse ----------
function analyser(chemin, caAttendu, conservations = [183, 730]) {
  const feuilles = lireClasseur(chemin);
  const alertes = [];
  const out = { fichier: basename(chemin), feuilles: Object.keys(feuilles), alertes };

  // --- 4a. Clients ---
  const fC = trouverFeuille(feuilles, 'client');
  if (!fC) alertes.push('Onglet « Clients » introuvable.');
  else {
    const g = grille(feuilles[fC]);
    const lEntete = +Object.keys(g).sort((a, b) => a - b)[0];
    const entete = g[lEntete];
    const champs = {
      id: ['identifiant', 'id client', 'client'],
      segment: ['segment'],
      anciennete: ['anciennete'],
      commandes: ['commande'],
      panier: ['panier'],
      recence: ['jours depuis', 'recence', 'dernier achat'],
      canal: ['canal'],
      newsletter: ['newsletter'],
      confiance: ['confiance'],
    };
    const cols = {};
    for (const [k, motifs] of Object.entries(champs)) {
      cols[k] = Object.keys(entete).find((c) => motifs.some((m) => norm(entete[c]).includes(m)));
      if (!cols[k]) alertes.push(`Clients : colonne « ${k} » introuvable dans l'en-tête (ligne ${lEntete}).`);
    }
    // Colonnes propres aux fichiers de trimestre (absentes du fichier de départ) : pas d'alerte si elles manquent.
    const optionnelles = { statut: ['statut'], depuis: ['client depuis'], perduAu: ['perdu au'] };
    for (const [k, motifs] of Object.entries(optionnelles)) cols[k] = Object.keys(entete).find((c) => motifs.some((m) => norm(entete[c]).includes(m)));
    out.clients = { onglet: fC, ligneEntete: lEntete, colonnes: Object.fromEntries(Object.entries(cols).filter(([k, c]) => c || k in champs).map(([k, c]) => [k, c ? `${c} (${entete[c]})` : null])) };

    const lignes = Object.keys(g).map(Number).filter((r) => r > lEntete).sort((a, b) => a - b);
    const ids = new Map(); const qualite = { lignes: lignes.length, vides: {}, horsBornes: {}, doublons: 0, newsletterInconnues: 0 };
    const parSeg = {};
    const num = ['anciennete', 'commandes', 'panier', 'recence', 'confiance'];
    const bornes = { anciennete: [0, 600], commandes: [0, 1000], panier: [0, 10000], recence: [0, 3650], confiance: [0, 100] };
    const clients = [];
    for (const r of lignes) {
      const L = g[r]; const c = {};
      for (const k of Object.keys(cols)) c[k] = cols[k] ? L[cols[k]] : undefined;
      for (const k of Object.keys(champs)) if (cols[k] && (c[k] === undefined || c[k] === '')) (qualite.vides[k] ??= []).push(`${cols[k]}${r}`);
      for (const k of num) if (cols[k] && c[k] !== undefined && c[k] !== '') {
        if (typeof c[k] !== 'number' || c[k] < bornes[k][0] || c[k] > bornes[k][1]) (qualite.horsBornes[k] ??= []).push(`${cols[k]}${r}`);
      }
      if (c.id !== undefined) { if (ids.has(c.id)) qualite.doublons++; ids.set(c.id, r); }
      const nl = norm(c.newsletter);
      if (cols.newsletter && !['oui', 'non', 'true', 'false', '1', '0'].includes(nl)) qualite.newsletterInconnues++;
      c.nl = ['oui', 'true', '1'].includes(nl);
      c.r = r;
      clients.push(c);
    }
    // Fichier de trimestre : les clients perdus restent dans la base avec le statut « Perdu ».
    // Le profil par segment ne compte que les actifs (sauf --inclure-perdus) ; les flux sont rapportés à part.
    const flux = {};
    if (cols.statut) {
      for (const c of clients) {
        const F = (flux[c.segment ?? '(vide)'] ??= { actifs: 0, perdus: 0, perdusPar: {}, arrivees: {} });
        const perdu = norm(c.statut) === 'perdu';
        if (perdu) { F.perdus++; const q = c.perduAu || '?'; F.perdusPar[q] = (F.perdusPar[q] || 0) + 1; } else F.actifs++;
        if (cols.depuis) { const q = c.depuis || '?'; F.arrivees[q] = (F.arrivees[q] || 0) + 1; }
      }
      out.flux = { colonneStatut: `${fC}!${cols.statut}`, colonneDepuis: cols.depuis ? `${fC}!${cols.depuis}` : null, parSegment: flux, perdusInclus: inclurePerdus };
      if (!inclurePerdus) {
        const n = clients.length;
        for (let i = clients.length - 1; i >= 0; i--) if (norm(clients[i].statut) === 'perdu') clients.splice(i, 1);
        out.flux.lignesExclues = n - clients.length;
      }
    }
    for (const k of Object.keys(qualite.vides)) alertes.push(`Clients : ${qualite.vides[k].length} valeur(s) vide(s) pour « ${k} » (ex. ${qualite.vides[k].slice(0, 3).join(', ')}).`);
    for (const k of Object.keys(qualite.horsBornes)) alertes.push(`Clients : ${qualite.horsBornes[k].length} valeur(s) hors bornes ou non numériques pour « ${k} » (ex. ${qualite.horsBornes[k].slice(0, 3).join(', ')}).`);
    if (qualite.doublons) alertes.push(`Clients : ${qualite.doublons} identifiant(s) en double.`);
    if (qualite.newsletterInconnues) alertes.push(`Clients : ${qualite.newsletterInconnues} valeur(s) de newsletter ni « oui » ni « non ».`);
    out.qualite = { lignes: qualite.lignes, plage: lignes.length ? `${lettre(0)}${lignes[0]}:${Object.keys(entete).sort().at(-1)}${lignes.at(-1)}` : '', doublons: qualite.doublons };

    // Scores RFM en quintiles sur l'ensemble du fichier (1 = faible, 5 = fort).
    const quintile = (vals, x, inverse) => {
      const tri = [...vals].sort((a, b) => a - b);
      const rang = tri.filter((v) => v < x).length + tri.filter((v) => v === x).length / 2; // rang moyen pour les ex aequo
      const q = Math.min(5, Math.floor((rang / tri.length) * 5) + 1);
      return inverse ? 6 - q : q;
    };
    const valides = clients.filter((c) => [c.recence, c.commandes, c.panier].every((v) => typeof v === 'number'));
    const R = valides.map((c) => c.recence), F = valides.map((c) => c.commandes), M = valides.map((c) => c.commandes * c.panier);
    for (const c of valides) { c.sR = quintile(R, c.recence, true); c.sF = quintile(F, c.commandes); c.sM = quintile(M, c.commandes * c.panier); }

    for (const c of clients) {
      const s = c.segment ?? '(vide)';
      const S = (parSeg[s] ??= { n: 0, rec: [], cmd: [], pan: [], ca: [], anc: [], conf: [], nl: 0, canaux: {}, sR: [], sF: [], sM: [], lignesMin: c.r, lignesMax: c.r });
      S.n++; S.lignesMin = Math.min(S.lignesMin, c.r); S.lignesMax = Math.max(S.lignesMax, c.r);
      if (typeof c.recence === 'number') S.rec.push(c.recence);
      if (typeof c.commandes === 'number') S.cmd.push(c.commandes);
      if (typeof c.panier === 'number') S.pan.push(c.panier);
      if (typeof c.commandes === 'number' && typeof c.panier === 'number') S.ca.push(c.commandes * c.panier);
      if (typeof c.anciennete === 'number') S.anc.push(c.anciennete);
      if (typeof c.confiance === 'number') S.conf.push(c.confiance);
      if (c.nl) S.nl++;
      S.canaux[c.canal ?? '(vide)'] = (S.canaux[c.canal ?? '(vide)'] || 0) + 1;
      if (c.sR) { S.sR.push(c.sR); S.sF.push(c.sF); S.sM.push(c.sM); }
    }
    const total = clients.length;
    const caTotal12m = clients.reduce((a, c) => a + (typeof c.commandes === 'number' && typeof c.panier === 'number' ? c.commandes * c.panier : 0), 0);
    out.segments = Object.entries(parSeg).sort((a, b) => b[1].n - a[1].n).map(([seg, S]) => ({
      segment: seg,
      effectif: S.n,
      partClients: r1(pct(S.n, total)),
      recenceMoyenneJours: r1(moy(S.rec)), recenceMediane: med(S.rec),
      commandes12mMoyenne: r2(moy(S.cmd)),
      panierMoyenClients: r2(moy(S.pan)),
      ca12mEstime: Math.round(S.ca.reduce((a, b) => a + b, 0)),
      partCa12mEstime: r1(pct(S.ca.reduce((a, b) => a + b, 0), caTotal12m)),
      ancienneteMoyenneMois: r1(moy(S.anc)),
      confianceMoyenne: r1(moy(S.conf)), confianceMin: Math.min(...S.conf), confianceMax: Math.max(...S.conf),
      partConfianceSous50: r1(pct(S.conf.filter((x) => x < 50).length, S.conf.length)),
      abonnesNewsletter: S.nl, partNewsletter: r1(pct(S.nl, S.n)),
      canaux: Object.fromEntries(Object.entries(S.canaux).sort((a, b) => b[1] - a[1]).map(([k, v]) => [k, { n: v, part: r1(pct(v, S.n)) }])),
      rfm: { R: r2(moy(S.sR)), F: r2(moy(S.sF)), M: r2(moy(S.sM)) },
      inactifsAuDela: Object.fromEntries(conservations.map((j) => [j, { n: S.rec.filter((x) => x > j).length, part: r1(pct(S.rec.filter((x) => x > j).length, S.rec.length)) }])),
      source: `${fC}!${cols.segment}${lEntete + 1}:${cols.segment}${lignes.at(-1)} (filtre segment = « ${seg} »)`,
    }));
    out.totalClients = total;
    out.conservations = conservations;
    out.colonneRecence = cols.recence ? `${fC}!${cols.recence}${lEntete + 1}:${cols.recence}${lignes.at(-1)}` : null;
    out.ca12mEstimeTotal = Math.round(caTotal12m);
  }

  // --- 4b. Entonnoir ---
  const fE = trouverFeuille(feuilles, 'entonnoir', 'funnel', 'aarrr');
  if (!fE) alertes.push('Onglet « Entonnoir » introuvable.');
  else {
    const g = grille(feuilles[fE]);
    const rows = Object.keys(g).map(Number).sort((a, b) => a - b);
    const lEnt = rows.find((r) => Object.values(g[r]).some((v) => norm(v) === 'total') || norm(g[r].A).startsWith('etape'));
    const enteteE = g[lEnt] || {};
    const segCols = Object.keys(enteteE).filter((c) => c !== 'A');
    const etapes = [];
    for (const r of rows.filter((r) => r > lEnt)) {
      const L = g[r];
      if (!L.A || norm(L.A).startsWith('taux')) break;
      if (segCols.every((c) => typeof L[c] === 'number')) etapes.push({ etape: L.A, ligne: r, valeurs: Object.fromEntries(segCols.map((c) => [enteteE[c], { v: L[c], ref: `${c}${r}` }])) });
    }
    // Taux recalculés entre étapes successives, sauf « recommandations » rapportées aux achats (convention du fichier).
    const iAchat = etapes.findIndex((e) => norm(e.etape).startsWith('achat'));
    const taux = [];
    for (let i = 1; i < etapes.length; i++) {
      const recommandation = norm(etapes[i].etape).startsWith('recommandation');
      const base = recommandation && iAchat >= 0 ? etapes[iAchat] : etapes[i - 1];
      const t = { de: base.etape, vers: etapes[i].etape, valeurs: {} };
      for (const s of Object.keys(etapes[i].valeurs)) {
        const a = etapes[i].valeurs[s], b = base.valeurs[s];
        t.valeurs[s] = { taux: r1(pct(a.v, b.v)), calcul: `${a.ref}/${b.ref}` };
      }
      taux.push(t);
    }
    // Comparaison avec le tableau des taux affiché dans le fichier.
    const lTaux = rows.find((r) => norm(g[r].A).startsWith('taux'));
    if (lTaux) {
      const affiches = rows.filter((r) => r > lTaux && g[r].A);
      affiches.forEach((r, i) => {
        if (!taux[i]) return;
        taux[i].libelleFichier = g[r].A;
        for (const c of segCols) {
          const nomSeg = enteteE[c]; const v = g[r][c];
          const calc = taux[i].valeurs[nomSeg];
          if (!calc) continue;
          calc.affiche = v; calc.refAffiche = `${c}${r}`;
          if (typeof v === 'number' && Math.abs(v - calc.taux) > 0.15) alertes.push(`Entonnoir : taux affiché ${fE}!${c}${r} = ${v} % mais recalcul ${calc.calcul} = ${calc.taux} % (${nomSeg}, ${taux[i].de} → ${taux[i].vers}).`);
        }
      });
    }
    // Total = somme des segments ?
    const colTotal = segCols.find((c) => norm(enteteE[c]) === 'total');
    if (colTotal) for (const e of etapes) {
      const somme = segCols.filter((c) => c !== colTotal).reduce((a, c) => a + e.valeurs[enteteE[c]].v, 0);
      if (somme !== e.valeurs[enteteE[colTotal]].v) alertes.push(`Entonnoir : ${fE}!${colTotal}${e.ligne} = ${e.valeurs[enteteE[colTotal]].v} ≠ somme des segments ${somme} (${e.etape}).`);
    }
    // Étape la plus faible par segment, relativement à la moyenne des autres segments.
    const faibles = {};
    for (const s of segCols.map((c) => enteteE[c]).filter((s) => norm(s) !== 'total')) {
      let pire = null;
      for (const t of taux) {
        const autres = Object.keys(t.valeurs).filter((x) => x !== s && norm(x) !== 'total').map((x) => t.valeurs[x].taux);
        const ecart = t.valeurs[s].taux - moy(autres);
        const rel = ecart / moy(autres);
        if (!pire || rel < pire.ecartRelatif) pire = { etape: `${t.de} → ${t.vers}`, taux: t.valeurs[s].taux, moyenneAutres: r1(moy(autres)), ecartRelatif: r2(rel) };
      }
      faibles[s] = pire;
    }
    out.entonnoir = { onglet: fE, etapes, taux, etapeLaPlusFaible: faibles };
  }

  // --- 4c. Synthèse par segment ---
  const fS = trouverFeuille(feuilles, 'synthese', 'segment');
  if (!fS) alertes.push('Onglet « Synthèse par segment » introuvable.');
  else {
    const g = grille(feuilles[fS]);
    const rows = Object.keys(g).map(Number).sort((a, b) => a - b);
    const lEnt = rows.find((r) => norm(g[r].A) === 'segment');
    const ent = g[lEnt];
    const trouve = (...m) => Object.keys(ent).find((c) => m.some((x) => norm(ent[c]).includes(x)));
    // Fichiers de trimestre : deux colonnes « Confiance avant » et « Confiance après ». La confiance du
    // trimestre est celle d'après ; prendre la première colonne « confiance » lirait l'état précédent.
    const cCA = trouve("chiffre d'affaires", 'ca '), cPdm = trouve('part de marche'), cConf = trouve('confiance apres') ?? trouve('confiance'), cConfAvant = trouve('confiance avant'), cAch = trouve('achats'), cPan = trouve('panier'), cRea = trouve('reachat'), cDes = trouve('desabonnement');
    const lignesS = rows.filter((r) => r > lEnt && g[r].A);
    const segs = lignesS.map((r) => ({
      segment: g[r].A, ligne: r,
      ca: g[r][cCA], refCa: `${cCA}${r}`, pdm: g[r][cPdm], refPdm: `${cPdm}${r}`, confiance: g[r][cConf], refConf: `${cConf}${r}`,
      confianceAvant: cConfAvant && cConfAvant !== cConf ? g[r][cConfAvant] : undefined,
      achats: g[r][cAch], refAchats: `${cAch}${r}`, panier: g[r][cPan], refPanier: `${cPan}${r}`, reachat: g[r][cRea], desabonnement: cDes ? g[r][cDes] : undefined,
    }));
    const caTotal = segs.reduce((a, s) => a + (typeof s.ca === 'number' ? s.ca : 0), 0);
    const pdmTotal = segs.reduce((a, s) => a + (typeof s.pdm === 'number' ? s.pdm : 0), 0);
    const plageCa = `${fS}!${cCA}${lignesS[0]}:${cCA}${lignesS.at(-1)}`;
    // Le CA de 100 000 € n'est annoncé que pour la situation de départ : un fichier de trimestre
    // (avec un onglet Historique) n'est comparé que si --ca-attendu est donné explicitement.
    const fichierTrimestre = !!trouverFeuille(feuilles, 'historique');
    if (caAttendu && (!fichierTrimestre || caExplicite) && Math.abs(caTotal - caAttendu) > 0.5) alertes.push(`Synthèse : CA total ${plageCa} = ${fr0(caTotal)} € ≠ ${fr0(caAttendu)} € annoncés par l'énoncé (écart ${fr0(caTotal - caAttendu)} €, soit ${fr(pct(caTotal - caAttendu, caAttendu), 2)} %). ${Math.abs(caTotal - caAttendu) / caAttendu < 0.01 ? 'Écart faible, arrondis probables' : 'Écart supérieur à 1 % : la composition de la clientèle compte, pas seulement les arrondis'}. À signaler dans la note, pas à corriger.`);
    // Cohérence CA ≈ achats × panier
    for (const s of segs) if ([s.ca, s.achats, s.panier].every((x) => typeof x === 'number')) {
      const prod = s.achats * s.panier; const e = pct(s.ca - prod, s.ca);
      s.caRecalcule = Math.round(prod); s.ecartCaPct = r1(e);
      if (Math.abs(e) > 5) alertes.push(`Synthèse : ${s.segment}, CA ${s.refCa} = ${fr0(s.ca)} € mais achats × panier (${s.refAchats} × ${s.refPanier}) = ${fr0(prod)} € (écart ${fr(e)} %). Le CA de la synthèse ne se déduit pas de l'entonnoir : ne pas mélanger les deux bases.`);
    }
    // Rapprochement avec l'entonnoir et avec l'onglet Clients
    if (out.entonnoir) {
      const ach = out.entonnoir.etapes.find((e) => norm(e.etape).startsWith('achat'));
      for (const s of segs) {
        const v = ach?.valeurs[s.segment];
        if (v && typeof s.achats === 'number' && v.v !== s.achats) alertes.push(`Achats : ${fS}!${s.refAchats} = ${s.achats} ≠ ${out.entonnoir.onglet}!${v.ref} = ${v.v} (${s.segment}).`);
      }
    }
    if (out.segments) for (const s of segs) {
      const c = out.segments.find((x) => x.segment === s.segment);
      if (!c) { alertes.push(`Synthèse : segment « ${s.segment} » absent de l'onglet Clients.`); continue; }
      if (typeof s.panier === 'number' && Math.abs(c.panierMoyenClients - s.panier) / s.panier > 0.05) alertes.push(`Panier : ${s.segment}, synthèse ${fS}!${s.refPanier} = ${s.panier} € mais moyenne des clients = ${c.panierMoyenClients} € (écart > 5 %).`);
      if (typeof s.confiance === 'number' && Math.abs(c.confianceMoyenne - s.confiance) > 3) alertes.push(`Confiance : ${s.segment}, synthèse ${fS}!${s.refConf} = ${s.confiance} mais confiance déclarée moyenne des clients = ${c.confianceMoyenne} (écart > 3 points).`);
    }
    // Taille implicite de chaque segment du marché = CA / part de marché (l'énoncé, p. 2, dit que les segments pèsent la même valeur au départ).
    for (const s of segs) if (typeof s.ca === 'number' && typeof s.pdm === 'number' && s.pdm > 0) s.tailleSegment = Math.round(s.ca / (s.pdm / 100));
    const tailles = segs.map((s) => s.tailleSegment).filter(Number.isFinite);
    if (tailles.length > 1 && (Math.max(...tailles) - Math.min(...tailles)) / moy(tailles) > 0.03) alertes.push(`Synthèse : la taille implicite des segments (CA / part de marché) varie de ${fr0(Math.min(...tailles))} € à ${fr0(Math.max(...tailles))} €. Vérifier si les segments ont grandi ou rétréci, ou si la part de marché est arrondie.`);
    out.synthese = { onglet: fS, segments: segs, caTotal, plageCa, pdmTotal: r1(pdmTotal), plagePdm: `${fS}!${cPdm}${lignesS[0]}:${cPdm}${lignesS.at(-1)}` };
    if (pdmTotal < 99.5) out.synthese.notePdm = `La somme des parts de marché vaut ${fr(pdmTotal)} % : la synthèse donne la part de CETTE entreprise dans chaque segment du marché, le reste appartient aux concurrents.`;
  }

  // --- 4e. Historique (fichiers de trimestre) : trajectoire, score, accumulation de la confiance ---
  const fH = trouverFeuille(feuilles, 'historique');
  if (fH) {
    const g = grille(feuilles[fH]);
    const rows = Object.keys(g).map(Number).sort((a, b) => a - b);
    const lEnt = rows.find((r) => norm(g[r].A) === 'trimestre');
    if (lEnt) {
      const ent = g[lEnt];
      const c = (m) => Object.keys(ent).find((k) => norm(ent[k]).includes(m));
      const cMarge = c('marge du trimestre'), cCumul = c('marge cumulee'), cCout = c('cout des decisions'), cConfMoy = c('confiance moyenne'), cScore = c('score'), cBonus = c('bonus');
      const cConfSeg = Object.keys(ent).filter((k) => norm(ent[k]).startsWith('confiance ') && k !== cConfMoy).map((k) => ({ k, seg: String(ent[k]).replace(/^Confiance\s+/i, '') }));
      const lignesH = rows.filter((r) => r > lEnt && g[r].A);
      const trimestres = lignesH.map((r) => {
        const L = g[r];
        const conf = Object.fromEntries(cConfSeg.map(({ k, seg }) => [seg, L[k]]));
        // La colonne « Confiance moyenne » est arrondie à l'unité ; les rapports calculent le score avec la
        // moyenne exacte des segments (ex. 83,25). On la recalcule pour retrouver le score des rapports.
        const vals = Object.values(conf).filter((v) => typeof v === 'number');
        const confMoyExacte = vals.length ? vals.reduce((x, y) => x + y, 0) / vals.length : L[cConfMoy];
        // Formule annoncée dans les rapports à partir du T3 : score = marge cumulée + 5 000 € par point
        // de confiance moyenne au-dessus de 70 (moins 5 000 € par point en dessous).
        const scoreFormule = typeof L[cCumul] === 'number' && Number.isFinite(confMoyExacte) ? L[cCumul] + 5000 * (confMoyExacte - 70) : NaN;
        return { trimestre: L.A, ligne: r, marge: L[cMarge], cumul: L[cCumul], cout: L[cCout], confianceMoyenne: L[cConfMoy], confianceMoyenneExacte: r2(confMoyExacte), confiance: conf, score: cScore ? L[cScore] : undefined, bonus: cBonus ? L[cBonus] : undefined, scoreFormule };
      });
      // Hausse de confiance par segment d'un trimestre à l'autre, et différence avec la hausse précédente.
      // Une hausse qui se répète sans nouvelle décision sur le segment suggère que les effets s'accumulent.
      const deltas = trimestres.slice(1).map((t, i) => ({ trimestre: t.trimestre, hausse: Object.fromEntries(Object.keys(t.confiance).map((s) => [s, t.confiance[s] - trimestres[i].confiance[s]])) }));
      out.historique = { onglet: fH, trimestres, deltas, refs: { cout: cCout, confMoy: cConfMoy, cumul: cCumul } };
    }
  }

  // --- 4f. Décisions (fichiers de trimestre) : coût par trimestre de décision, contrôle de récurrence ---
  const fD = trouverFeuille(feuilles, 'decision');
  if (fD) {
    const g = grille(feuilles[fD]);
    const rows = Object.keys(g).map(Number).sort((a, b) => a - b);
    const lEnt = rows.find((r) => norm(g[r].A).startsWith('trimestre'));
    if (lEnt) {
      const ent = g[lEnt];
      const cCout = Object.keys(ent).find((k) => norm(ent[k]).startsWith('cout'));
      const cSeg = Object.keys(ent).find((k) => norm(ent[k]) === 'segment');
      const parTrim = {};
      for (const r of rows.filter((r) => r > lEnt && g[r].A)) {
        const q = g[r].A; const P = (parTrim[q] ??= { cout: 0, lignes: 0, segments: {} });
        if (typeof g[r][cCout] === 'number') P.cout += g[r][cCout];
        P.lignes++;
        if (cSeg) { const s = g[r][cSeg] ?? '?'; P.segments[s] = (P.segments[s] || 0) + (typeof g[r][cCout] === 'number' ? g[r][cCout] : 0); }
      }
      out.decisions = { onglet: fD, parTrimestre: parTrim, colonneCout: `${fD}!${cCout}` };
      // Contrôle : le coût des décisions de l'Historique doit égaler la somme des décisions prises jusque-là
      // (chaque décision reste active et coûte à chaque trimestre).
      if (out.historique) {
        let cumul = 0;
        const noms = Object.keys(parTrim);
        out.historique.trimestres.forEach((t, i) => {
          if (noms[i]) cumul += parTrim[noms[i]].cout;
          t.coutAttenduRecurrent = noms[i] ? cumul : undefined;
          if (noms[i] && typeof t.cout === 'number' && t.cout !== cumul) alertes.push(`Historique : coût des décisions ${fH}!${out.historique.refs.cout}${t.ligne} = ${fr0(t.cout)} € mais la somme des décisions des trimestres 1 à ${i + 1} (onglet ${fD}) vaut ${fr0(cumul)} €. La règle « chaque décision coûte à chaque trimestre » ne se vérifie pas ici : à signaler.`);
        });
      }
    }
  }
  return out;
}

// ---------- 4d. Comparaison avec un autre classeur (concurrent de même profil, ou trimestre précédent) ----------
// Achats = visiteurs × produit des taux de passage jusqu'à l'achat. L'écart d'achats se décompose
// en logarithme : ln(achats A / achats B) = ln(visiteurs A / B) + somme des ln(taux A / taux B).
function comparer(a, b) {
  const res = [];
  if (!a.entonnoir || !b.entonnoir) return res;
  const iAch = (o) => o.entonnoir.etapes.findIndex((e) => norm(e.etape).startsWith('achat'));
  for (const s of Object.keys(a.entonnoir.etapes[0]?.valeurs || {})) {
    if (norm(s) === 'total') continue;
    const va = a.entonnoir.etapes[0].valeurs[s], vb = b.entonnoir.etapes[0]?.valeurs[s];
    const achA = a.entonnoir.etapes[iAch(a)]?.valeurs[s], achB = b.entonnoir.etapes[iAch(b)]?.valeurs[s];
    if (!vb || !achA || !achB) continue;
    const trouveB = (t) => b.entonnoir.taux.find((x) => norm(x.de) === norm(t.de) && norm(x.vers) === norm(t.vers))?.valeurs[s];
    const contrib = [{ facteur: 'Portée (visiteurs)', portee: true, a: va.v, b: vb.v, refA: va.ref, refB: vb.ref, ln: Math.log(va.v / vb.v) }];
    for (const t of a.entonnoir.taux.slice(0, iAch(a))) {
      const k = a.entonnoir.taux.indexOf(t) + 1, ea = a.entonnoir.etapes, eb = b.entonnoir.etapes;
      const brutA = ea[k].valeurs[s].v / ea[k - 1].valeurs[s].v, brutB = eb[k]?.valeurs[s] && eb[k].valeurs[s].v / eb[k - 1].valeurs[s].v;
      const tb = trouveB(t);
      if (tb) contrib.push({ facteur: `Conversion ${t.de} → ${t.vers}`, a: t.valeurs[s].taux, b: tb.taux, refA: t.valeurs[s].calcul, refB: tb.calcul, ln: Math.log(brutA / brutB) }); // taux bruts, pas arrondis
    }
    const lnTot = Math.log(achA.v / achB.v);
    for (const c of contrib) c.partEcart = Math.abs(lnTot) > 1e-9 ? r1((100 * c.ln) / lnTot) : null;
    const apresAchat = a.entonnoir.taux.slice(iAch(a)).map((t) => { const tb = trouveB(t); return tb ? { passage: `${t.de} → ${t.vers}`, a: t.valeurs[s].taux, b: tb.taux } : null; }).filter(Boolean);
    res.push({ segment: s, achatsA: achA.v, achatsB: achB.v, ecartAchatsPct: r1(pct(achA.v - achB.v, achB.v)), contrib, apresAchat });
  }
  return res;
}

function renduComparaison(a, b, comp) {
  const L = ['', `## 8. Comparaison : ${a.fichier} (A) face à ${b.fichier} (B)`, ''];
  L.push("Achats = visiteurs × taux de passage successifs. L'écart d'achats se décompose donc en un effet de **portée** (A attire plus ou moins de visiteurs) et des effets de **conversion** (A transforme mieux ou moins bien). La colonne « part de l'écart » répartit l'écart en logarithme : la somme fait 100 %, une part négative joue en sens inverse de l'écart total.", '');
  for (const c of comp) {
    L.push(`### ${c.segment} : ${c.achatsA} achats pour A contre ${c.achatsB} pour B (${c.ecartAchatsPct > 0 ? '+' : ''}${fr(c.ecartAchatsPct)} %)`, '');
    L.push("| Facteur | A | B | Part de l'écart d'achats |", '|---|---:|---:|---:|');
    for (const f of c.contrib) L.push(`| ${f.facteur} | ${f.portee ? fr0(f.a) : fr(f.a) + ' %'} (${f.refA}) | ${f.portee ? fr0(f.b) : fr(f.b) + ' %'} (${f.refB}) | ${f.partEcart === null ? 'écart nul' : fr(f.partEcart) + ' %'} |`);
    if (c.apresAchat.length) L.push('', "Après l'achat (hors décomposition) : " + c.apresAchat.map((r) => `${r.passage} ${fr(r.a)} % contre ${fr(r.b)} %`).join(' ; ') + '.');
    const dom = [...c.contrib].sort((x, y) => Math.abs(y.ln) - Math.abs(x.ln))[0];
    L.push('', `Facteur qui pèse le plus : **${dom.facteur}** (${dom.a > dom.b ? 'en faveur de A' : 'en faveur de B'}). Lecture (hypothèse) : ${dom.portee ? "l'écart vient surtout de l'acquisition ; une option qui agit sur la conversion ne le comblera pas seule." : "l'écart vient surtout de la conversion ; attirer plus de visiteurs ne suffira pas."}`, '');
  }
  return L.join('\n');
}

// ---------- 5. Rendu Markdown ----------
function rendu(o) {
  const L = [];
  L.push(`# Diagnostic du classeur ${o.fichier}`, '');
  L.push(`Onglets : ${o.feuilles.join(' · ')}. Tous les chiffres ci-dessous sont des **calculs vérifiés** à partir des cellules citées ; les lectures en fin de rapport sont des **hypothèses** à discuter.`, '');
  L.push('## 1. Contrôle qualité', '');
  if (o.qualite) L.push(`- Onglet ${o.clients.onglet} : ${o.qualite.lignes} lignes clients (${o.qualite.plage}), ${o.qualite.doublons} identifiant(s) en double.`);
  if (o.clients) L.push(`- Colonnes reconnues : ${Object.entries(o.clients.colonnes).map(([k, v]) => `${k} = ${v ?? '**absente**'}`).join(' ; ')}.`);
  L.push('', '### Écarts et alertes', '');
  if (o.alertes.length) o.alertes.forEach((a) => L.push(`- ⚠️ ${a}`)); else L.push('- Aucun écart détecté.');
  if (o.synthese?.notePdm) L.push(`- ℹ️ ${o.synthese.notePdm} (${o.synthese.plagePdm})`);
  if (o.segments) {
    L.push('', '## 2. Profil par segment (onglet Clients)', '');
    L.push('| Segment | Effectif | % clients | Récence moy. (j) | Commandes 12 m | Panier moy. (€) | CA 12 m estimé (€) | % CA 12 m | Confiance moy. | % confiance < 50 | Newsletter | RFM (R/F/M, 1-5) |');
    L.push('|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|');
    for (const s of o.segments) L.push(`| ${s.segment} | ${s.effectif} | ${fr(s.partClients)} | ${fr(s.recenceMoyenneJours)} | ${fr(s.commandes12mMoyenne, 2)} | ${fr(s.panierMoyenClients, 2)} | ${fr0(s.ca12mEstime)} | ${fr(s.partCa12mEstime)} | ${fr(s.confianceMoyenne)} | ${fr(s.partConfianceSous50)} | ${s.abonnesNewsletter} (${fr(s.partNewsletter)} %) | ${fr(s.rfm.R, 2)} / ${fr(s.rfm.F, 2)} / ${fr(s.rfm.M, 2)} |`);
    L.push(`| **Total** | ${o.totalClients} | 100 | | | | ${fr0(o.ca12mEstimeTotal)} | 100 | | | | |`);
    L.push('', `CA 12 m estimé = commandes sur 12 mois × panier moyen, client par client (ce n'est pas le CA trimestriel de la synthèse). Scores RFM : quintiles calculés sur tout le fichier, 5 = récent / fréquent / gros montant.`);
    L.push('', '### Canal d\'arrivée (% du segment)', '');
    const canaux = [...new Set(o.segments.flatMap((s) => Object.keys(s.canaux)))];
    L.push(`| Segment | ${canaux.join(' | ')} |`, `|---|${canaux.map(() => '---:').join('|')}|`);
    for (const s of o.segments) L.push(`| ${s.segment} | ${canaux.map((c) => (s.canaux[c] ? fr(s.canaux[c].part) : '0')).join(' | ')} |`);
    L.push('', 'Sources : ' + o.segments.map((s) => s.source).join(' ; ') + '.');
    L.push('', '### Récence et durée de conservation des données', '');
    L.push(`Part des clients dont le dernier achat est plus ancien qu'une durée de conservation donnée (${o.colonneRecence}). Si la politique de données efface l'historique après N jours, ces clients reviennent sans historique : une option qui personnalise « selon son historique » ne les touche plus.`, '');
    L.push(`| Segment | ${o.conservations.map((j) => `inactifs depuis plus de ${j} j`).join(' | ')} |`, `|---|${o.conservations.map(() => '---:').join('|')}|`);
    for (const s of o.segments) L.push(`| ${s.segment} | ${o.conservations.map((j) => `${fr(s.inactifsAuDela[j].part)} % (${s.inactifsAuDela[j].n})`).join(' | ')} |`);
    L.push('', "Lecture : si cette part est forte pour le segment cœur, écrire le conflit entre la durée de conservation choisie et l'usage de l'historique, et dire comment l'équipe le traite (données déclarées par le client, durée plus longue justifiée, ou renoncement à l'option).");
    if (o.flux) {
      L.push('', '### Clients actifs, perdus et nouveaux (fichier de trimestre)', '');
      L.push(o.flux.perdusInclus ? `Le profil ci-dessus **inclut** les clients perdus (option --inclure-perdus).` : `Le profil ci-dessus ne compte que les clients **actifs** : ${o.flux.lignesExclues} ligne(s) au statut « Perdu » sont exclues (${o.flux.colonneStatut}). Les perdus restent dans la base mais ne sont plus des clients.`, '');
      const arr = [...new Set(Object.values(o.flux.parSegment).flatMap((f) => Object.keys(f.arrivees)))];
      L.push(`| Segment | Actifs | Perdus | ${arr.map((q) => `Arrivés : ${q}`).join(' | ')} |`, `|---|---:|---:|${arr.map(() => '---:').join('|')}|`);
      for (const [s, f] of Object.entries(o.flux.parSegment)) L.push(`| ${s} | ${f.actifs} | ${f.perdus} | ${arr.map((q) => f.arrivees[q] ?? 0).join(' | ')} |`);
      L.push('', 'Lecture : les nouveaux clients d\'un trimestre mesurent l\'acquisition ; les perdus mesurent la rétention. Un segment qui recrute mais perd autant ne grandit pas.');
    }
  }
  if (o.entonnoir) {
    const segs = Object.keys(o.entonnoir.taux[0]?.valeurs || {});
    L.push('', `## 3. Entonnoir AARRR (onglet ${o.entonnoir.onglet})`, '');
    L.push(`| Passage | ${segs.join(' | ')} |`, `|---|${segs.map(() => '---:').join('|')}|`);
    for (const t of o.entonnoir.taux) L.push(`| ${t.de} → ${t.vers} | ${segs.map((s) => `${fr(t.valeurs[s].taux)} % (${t.valeurs[s].calcul})`).join(' | ')} |`);
    L.push('', '### Étape la plus faible de chaque segment (écart relatif à la moyenne des autres segments)', '');
    for (const [s, p] of Object.entries(o.entonnoir.etapeLaPlusFaible)) L.push(`- **${s}** : ${p.ecartRelatif >= 0 ? 'aucune étape sous la moyenne des autres segments ; la moins avantageuse est ' : ''}${p.etape}, ${fr(p.taux)} % contre ${fr(p.moyenneAutres)} % en moyenne ailleurs (${p.ecartRelatif > 0 ? '+' : ''}${fr(p.ecartRelatif * 100, 0)} %).`);
  }
  if (o.synthese) {
    L.push('', `## 4. Synthèse par segment (onglet ${o.synthese.onglet})`, '');
    L.push('| Segment | Part de marché (%) | Confiance | CA (€) | Taille implicite du segment (CA / part) | Achats | Panier (€) | Achats × panier (€) | Écart CA (%) |', '|---|---:|---:|---:|---:|---:|---:|---:|---:|');
    for (const s of o.synthese.segments) L.push(`| ${s.segment} | ${fr(s.pdm)} (${s.refPdm}) | ${s.confiance}${typeof s.confianceAvant === 'number' ? ` (avant ${s.confianceAvant}, ${s.confiance - s.confianceAvant >= 0 ? '+' : ''}${s.confiance - s.confianceAvant})` : ''} (${s.refConf}) | ${fr0(s.ca)} (${s.refCa}) | ${fr0(s.tailleSegment)} | ${s.achats} | ${fr(s.panier, 2)} | ${fr0(s.caRecalcule)} | ${fr(Math.abs(s.ecartCaPct) < 0.05 ? 0 : s.ecartCaPct)} |`);
    L.push(`| **Total** | ${fr(o.synthese.pdmTotal)} | | ${fr0(o.synthese.caTotal)} (${o.synthese.plageCa}) | | | | | |`);
  }
  if (o.historique) {
    const H = o.historique, segs = Object.keys(H.trimestres[0]?.confiance || {});
    L.push('', `## 5. Trajectoire (onglet ${H.onglet})`, '');
    L.push(`| Trimestre | Marge | Marge cumulée | Coût des décisions actives | Confiance moyenne | Score selon la formule | ${segs.map((s) => `Confiance ${s}`).join(' | ')} |`, `|---|---:|---:|---:|---:|---:|${segs.map(() => '---:').join('|')}|`);
    for (const t of H.trimestres) L.push(`| ${t.trimestre} | ${fr0(t.marge)} | ${fr0(t.cumul)} | ${fr0(t.cout)}${t.coutAttenduRecurrent !== undefined ? (t.coutAttenduRecurrent === t.cout ? ' ✓' : ` (attendu ${fr0(t.coutAttenduRecurrent)})`) : ''} | ${t.confianceMoyenne}${t.confianceMoyenneExacte !== t.confianceMoyenne ? ` (exacte ${fr(t.confianceMoyenneExacte, 2)})` : ''} | ${fr0(t.scoreFormule)}${typeof t.score === 'number' && t.score !== t.scoreFormule && t.bonus ? ` (affiché ${fr0(t.score)})` : ''} | ${segs.map((s) => t.confiance[s]).join(' | ')} |`);
    L.push('', "Score selon la formule = marge cumulée + 5 000 € × (confiance moyenne − 70), avec la moyenne exacte des segments (l'Historique arrondit la confiance moyenne, les rapports non). C'est la formule affichée dans les rapports à partir du T3 ; elle s'applique aussi aux trimestres où le bonus n'était pas encore montré. Un point de confiance moyenne vaut donc 5 000 € au classement ; avec quatre segments, un point sur un seul segment vaut environ 1 250 €. ✓ : le coût des décisions actives égale la somme des décisions prises depuis le T1 (récurrence vérifiée).");
    if (H.deltas.length) {
      L.push('', '### Hausse de confiance par segment, trimestre après trimestre', '');
      L.push(`| Trimestre | ${segs.join(' | ')} |`, `|---|${segs.map(() => '---:').join('|')}|`);
      for (const d of H.deltas) L.push(`| ${d.trimestre} | ${segs.map((s) => `${d.hausse[s] >= 0 ? '+' : ''}${d.hausse[s]}`).join(' | ')} |`);
      L.push('', "Lecture (hypothèse, à vérifier sur les fichiers des concurrents) : si la hausse d'un trimestre égale à peu près celle du précédent plus quelque chose, les effets des décisions actives se répètent à chaque trimestre et ceux des nouvelles décisions s'y ajoutent. Un segment proche de 100 n'a plus de marge de progrès : le point de confiance s'y gagne ailleurs.");
    }
  }
  if (o.decisions) {
    const D = o.decisions;
    L.push('', `## 6. Décisions actives (onglet ${D.onglet})`, '');
    L.push('| Trimestre de la décision | Lignes | Coût par trimestre | Répartition par segment |', '|---|---:|---:|---|');
    for (const [q, P] of Object.entries(D.parTrimestre)) L.push(`| ${q} | ${P.lignes} | ${fr0(P.cout)} | ${Object.entries(P.segments).map(([s, v]) => `${s} ${fr0(v)}`).join(' ; ')} |`);
    L.push('', `Chaque décision reste active jusqu'à la fin et coûte à chaque trimestre (${D.colonneCout}).`);
  }
  L.push('', '## 7. À faire ensuite (méthode, pas décision)', '');
  L.push('- Séparer dans la note : *fait observé* (cellule citée), *calcul vérifié* (ce rapport), *hypothèse* (lecture), *recommandation provisoire*.');
  L.push('- Identifier le segment cœur (effectif, part de CA) et son étape la plus faible : c\'est là qu\'une option du trimestre peut rapporter.');
  L.push('- Ne jamais copier de ligne client individuelle hors de l\'équipe.');
  return L.join('\n');
}

// ---------- 6. CLI ----------
const args = process.argv.slice(2);
const avecValeur = ['--ca-attendu', '--comparer', '--conservation-jours', '--sections'];
const valeur = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
const fichier = args.find((a, i) => !a.startsWith('--') && !avecValeur.includes(args[i - 1]));
if (!fichier) { console.error('Usage : node analyse-classeur.mjs <fichier.xlsx> [--json] [--ca-attendu 100000] [--comparer autre.xlsx] [--conservation-jours 183,730] [--inclure-perdus] [--sections entonnoir,trajectoire]'); process.exit(1); }
const caExplicite = !!valeur('--ca-attendu');
const inclurePerdus = args.includes('--inclure-perdus');
const caAttendu = valeur('--ca-attendu') ? +valeur('--ca-attendu') : 100000;
const conservations = (valeur('--conservation-jours') ?? '183,730').split(',').map(Number).filter((x) => x > 0);
try {
  const o = analyser(fichier, caAttendu, conservations);
  const fB = valeur('--comparer');
  let b = null;
  if (fB) { b = analyser(fB, caAttendu, conservations); o.comparaison = { avec: b.fichier, segments: comparer(o, b) }; }
  if (args.includes('--json')) console.log(JSON.stringify(o, null, 2));
  else {
    let md = rendu(o) + (b ? renduComparaison(o, b, o.comparaison.segments) : '');
    // --sections qualite,profil,entonnoir,synthese,trajectoire,decisions,comparaison : n'imprime que ces
    // parties (le rapport complet est long ; une IA n'a souvent besoin que d'une ou deux sections).
    const voulues = valeur('--sections');
    if (voulues) {
      const num = { qualite: '1', profil: '2', entonnoir: '3', synthese: '4', trajectoire: '5', decisions: '6', comparaison: '8' };
      const garder = new Set(voulues.split(',').map((x) => num[norm(x)]).filter(Boolean));
      const [tete, ...parties] = md.split('\n## ');
      md = [tete.split('\n')[0], ...parties.filter((p) => garder.has(p.split('.')[0])).map((p) => '## ' + p)].join('\n\n');
    }
    console.log(md);
  }
} catch (e) { console.error('Erreur : ' + e.message); process.exit(2); }
