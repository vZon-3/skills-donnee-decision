---
name: grille-options-trimestre
description: Remplit la grille d'analyse des options (Fiche 2) et la fiche de décision d'un trimestre de « De la donnée à la décision » : portefeuilles légaux, fiche par segment avec cumul (A+B), enveloppe, coût récurrent, poids au classement, repères de CA. À utiliser pour choisir des options dans une enveloppe ou vérifier un budget.
license: MIT
---

# Grille d'analyse des options et fiche de décision

La grille se remplit **après la matrice du risque** et **avant la fiche de décision**.

## Les règles qui comptent (détail et sources : `references/regles-et-fiches.md`, section 1)

- Marge = CA − coût de toutes les décisions actives. **L'enveloppe non dépensée ne rapporte rien** (constaté au rapport du T1, édition 2026-2027).
- Une décision est définitive et **coûte à chaque trimestre jusqu'à la fin** : une option à coût C prise au trimestre t coûte C × (5 − t).
- **Score affiché à partir du T3 = marge cumulée + 5 000 € par point de confiance moyenne au-dessus de 70.** Un point sur un seul segment vaut environ 1 250 €.
- Poids d'une option au classement : environ 5 fois son coût trimestriel au T1, 3 fois au T3 (trimestres restants + valeur de clientèle).
- Ni dépenser pour dépenser, ni économiser pour économiser : chaque euro non engagé se justifie par un risque évité.

## Étape 1 : lire la fiche Excel, puis décrire le menu

Les règles de saisie **changent d'un trimestre à l'autre** (T1 : options facultatives et obligatoires ; T2, T3 : décisions × segments, coût par segment, cumul « A+B » possible ; T4 : une décision par ligne). Relire la consigne en tête de fiche et la formule de la cellule de coût avant tout calcul ; ne jamais croire une IA sur ces règles sans vérifier ; ne jamais toucher aux colonnes de code. Tableau et erreurs vues en 2026-2027 : `references/regles-et-fiches.md`, section 2.

Recopier le menu en JSON, libellés et coûts exacts, avec la page ou la diapositive. Ne jamais inventer un menu non encore dévoilé.

- Menu d'entreprise (modèle : `references/menu-exemple-T1.json`) : `facultatives` (absente, sans ou avec garde-fou), `obligatoires` (une option par décision), `decisionsPassees` (coût par trimestre déjà engagé).
- Menu par segment (modèle fictif : `references/menu-segments-exemple.json`, choix : `references/choix-exemple.json`).

## Étape 2 : calculer

```bash
node scripts/portefeuilles.mjs menu.json --top 10                       # menu d'entreprise : portefeuilles légaux, triés par coût
node scripts/portefeuilles.mjs menu.json --exiger "Décision=Option" --exclure "Option" --csv tous.csv
node scripts/portefeuilles.mjs menu.json --paniers "Segment A=50,Segment B=25"   # repères de CA
node scripts/fiche-segments.mjs menu.json --choix choix.json --segment-coeur "Segment A" --paniers "Segment A=60"
```

Les scripts ne classent jamais par rentabilité : les effets des options sont inconnus. Ils comptent, contrôlent (enveloppe, lettres inconnues, cumuls, cases vides) et trient par coût.

## Étape 3 : remplir la grille, une ligne par option

| Option envisagée | Coût (garde-fou compris) | Coût jusqu'à la fin | Segments qui y gagnent | Segments qui risquent de partir | Moyenne de la matrice | Garde-fou ou option protectrice | Choix |
|---|---|---|---|---|---|---|---|
| Décisions passées, déjà payées sur la marge | total / trimestre | | | | | | |
| **Total des options retenues** | ≤ enveloppe | | | | | | |
| **Enveloppe non dépensée** | ne rapporte rien : dire quel risque elle évite | | | | | | |

- **Gagnent** : synthèse par segment, étape AARRR la plus faible (skill `fichier-clients-simulation`), « ce qu'ils attendent » (énoncé), et le **repère de CA** : coût trimestriel / panier moyen = achats **incrémentaux** à obtenir (ce n'est pas un point mort en marge ; détail en section 3 de la référence).
- **Risquent de partir** : frein et cellule basse de la matrice (skill `matrice-risque-personnalisation`).
- **Moyenne sous 3** : se justifie par écrit. Une option qui fait fuir le segment cœur ne se garde que si elle rapporte assez ailleurs.

## Étape 4 : retenir 2 ou 3 portefeuilles structurellement différents

Pour chaque option retenue, deux phrases : une **hypothèse réfutable** (« fausse si… », avec l'indicateur et la cellule à surveiller au prochain rapport) et un **scénario défavorable** (y compris si le concurrent du même profil fait le même choix). Se différencier : le portefeuille évident est celui des autres équipes et des IA génériques. Faire recalculer les totaux par une autre personne ou une autre IA. Modèle et garde-fous de raisonnement : sections 4 et 5 de la référence.

Rédaction : pas de tiret long dans les textes rendus (deux-points, virgule ou parenthèses).
