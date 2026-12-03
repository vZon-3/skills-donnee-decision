---
name: grille-options-trimestre
description: Remplit la grille d'analyse des options d'un trimestre du business game « De la donnée à la décision » (Fiche 2) et énumère les portefeuilles de décisions légaux. Calcule le coût de chaque option et garde-fou, le coût récurrent sur les trimestres restants, le respect de l'enveloppe, l'enveloppe non dépensée qui part dans la marge, les segments qui gagnent et ceux qui risquent de partir, la moyenne de matrice et le garde-fou. À utiliser dès qu'on demande de remplir la grille, de choisir entre des options dans une enveloppe, de lister ou comparer des portefeuilles, de vérifier qu'un choix tient dans le budget, ou de calculer ce qu'une décision coûtera jusqu'à la fin de la partie.
license: MIT
---

# Grille d'analyse des options et portefeuilles légaux

La grille se remplit **après la matrice du risque** et **avant la fiche de décision**. Elle met sur une ligne le coût, les segments et le risque de chaque option.

## Règles du jeu à appliquer (énoncé, « Les règles du marché » et « Le classement »)

- Chaque trimestre a son **enveloppe**, qui finance les seules **nouvelles** décisions, garde-fous compris. Aucune enveloppe ne permet d'acheter toutes les options.
- Une décision prise est **définitive** et **reste active jusqu'à la fin** : elle continue de coûter, sur la marge, hors enveloppe.
- Marge = chiffre d'affaires − coût de toutes les décisions actives.
- Classement final = marge cumulée + valeur de la clientèle (la marge d'un trimestre de plus avec la confiance laissée).
- Précisé à l'oral par le professeur dans au moins une classe : **l'enveloppe non dépensée s'ajoute à la marge**, elle n'est pas reportée. À vérifier dans vos propres notes de cours.

**Hypothèse de calcul à afficher** : une option à coût C choisie au trimestre t coûte C à chacun des trimestres t à 4, soit C × (5 − t) sur la partie. Le garde-fou est supposé récurrent comme l'option. Si le professeur dit autre chose, changer ce seul paramètre.

**Poids d'une option au classement** : la valeur de clientèle est la marge d'un trimestre de plus. Une option prise au T1 pèse donc environ **5 fois son coût trimestriel** (4 trimestres de coût + 1 trimestre de valeur de clientèle), une option prise au T3 environ 3 fois. Le script l'affiche (`--valeur-clientele non` pour l'enlever).

**Ne pas compter deux fois l'enveloppe non dépensée.** Marge = CA − coûts : ne pas acheter une option garde déjà l'argent dans la marge. Si le professeur verse en plus l'enveloppe non dépensée comme bonus, c'est une règle distincte à confirmer. Dans les deux cas, on ne l'ajoute jamais une seconde fois par-dessus l'économie de coût.

## Étape 1 : décrire le menu du trimestre

Écrire le menu en JSON (modèle complet du T1 : `references/menu-exemple-T1.json`, recopié de l'énoncé, p. 5) :

```json
{
  "trimestre": 1, "enveloppe": 10000, "trimestresTotal": 4,
  "decisionsPassees": 0,
  "facultatives": [ { "nom": "Relance du panier abandonné", "cout": 1000, "gardeFou": { "nom": "une seule relance", "cout": 100 } } ],
  "obligatoires": [ { "decision": "Service client", "options": [ { "nom": "Un conseiller", "cout": 1500 } ] } ]
}
```

- **facultatives** : chacune est absente, présente sans garde-fou, ou présente avec garde-fou.
- **obligatoires** : exactement une option par décision.
- **decisionsPassees** : total par trimestre des décisions des trimestres précédents (première ligne de la grille, « déjà payées sur la marge »).

Les menus des trimestres 2 à 4 sont dévoilés en cours : ne jamais les inventer. Recopier le libellé et le coût exacts, avec la page ou la diapositive.

## Étape 2 : énumérer et filtrer

```bash
node scripts/portefeuilles.mjs references/menu-exemple-T1.json            # résumé + 15 portefeuilles les moins chers
node scripts/portefeuilles.mjs menu.json --csv tous.csv                   # tous les portefeuilles légaux, pour un tableur
node scripts/portefeuilles.mjs menu.json --exiger "Service client=Un conseiller aidé par l'IA générative, qui relit et valide" --exclure "Prix dynamique individuel"
```

Le script donne : le nombre de combinaisons, le nombre de portefeuilles légaux (≤ enveloppe), pour chacun le coût du trimestre, l'enveloppe non dépensée, le coût récurrent jusqu'à la fin, le coût cumulé avec les décisions passées. Il **ne classe pas** les portefeuilles selon un score de rentabilité : les effets des options sont inconnus et le classement par score fictif est interdit. Il trie par coût et laisse le choix aux humains.

## Étape 3 : remplir la grille, une ligne par option envisagée

| Option envisagée | Coût (garde-fou compris) | Coût jusqu'à la fin | Segments qui y gagnent | Segments qui risquent de partir | Moyenne de la matrice | Garde-fou ou option protectrice | Choix |
|---|---|---|---|---|---|---|---|
| Décisions passées, déjà payées sur la marge | total / trimestre | | | | | | |
| ... | | | | | | | oui / non |
| **Total des options retenues** | ≤ enveloppe | | | | | | |
| **Enveloppe non dépensée** | enveloppe − total | | | | | | |

Pour chaque ligne :

- **Segments qui y gagnent** : s'appuyer sur la synthèse par segment et sur l'étape AARRR la plus faible de chaque segment (voir le skill `fichier-clients-simulation`), et sur « ce qu'ils attendent » dans l'énoncé.
- **Segments qui risquent de partir** : nommer le frein (psychologique, social, juridique) et la cellule basse de la matrice (voir le skill `matrice-risque-personnalisation`).
- **Moyenne de la matrice** : reprendre la moyenne de ligne. **Une moyenne sous 3 se justifie par écrit.**
- **Règle de poids** (énoncé) : une option qui fait fuir un segment pèse lourd si ce segment est le cœur de la clientèle ; la retenir seulement si ce qu'elle rapporte ailleurs compense la confiance perdue.

## Étape 4 : les repères de chiffre d'affaires, à la place des « gains possibles »

Pour chaque option (et chaque surcoût d'une option obligatoire face à la moins chère) :

**Repère = coût trimestriel / panier moyen du segment visé = nombre d'achats en plus, par trimestre, pour que le chiffre d'affaires supplémentaire égale le coût de l'option.**

**Ce repère n'est pas un point mort.** Le classement porte sur la marge, et une vente supplémentaire ne rapporte en marge qu'une partie de son prix. Le vrai point mort serait coût / (panier moyen × taux de marge contributive), donc plus élevé que le repère. Si le cas ne donne pas le taux de marge, l'écrire : « repère de chiffre d'affaires brut, le point mort en marge est plus élevé et inconnu faute de taux de marge ». Ne jamais présenter le repère comme le nombre d'achats qui « rentabilise » l'option.

```bash
node scripts/portefeuilles.mjs menu.json --paniers "Segment A=50,Segment B=25"
```

Exemple fictif : une option à 1 100 € par trimestre, sur un segment au panier de 50 €, doit provoquer au moins 22 achats **incrémentaux** par trimestre pour couvrir son coût en chiffre d'affaires ; sur un segment au panier de 25 €, 44. Écrire ce repère dans la colonne « segments qui y gagnent ». Il rend la discussion vérifiable : au rapport du trimestre suivant, a-t-on vu ces achats en plus ?

- **Achats incrémentaux, pas attribués** : seulement ceux qui n'auraient pas eu lieu sans l'option (voir la leçon du groupe témoin dans le skill `aarrr-pression-marketing`).
- **Les paniers abandonnés sont une valeur faciale.** « N paniers abandonnés × panier moyen » n'est pas du CA récupérable : le repère se compare à une petite fraction de ces paniers, et seulement à ceux qui ne seraient pas revenus seuls.
- Le panier moyen se lit dans la synthèse par segment (cellule à citer).

## Étape 5 : retenir 2 ou 3 portefeuilles structurellement différents

Pas trois variantes du même. Pour chacun : coût du trimestre, coût jusqu'à la fin, poids au classement, logique par segment, garde-fous, repères de chiffre d'affaires.

**Pour chaque option retenue, écrire deux phrases** (sinon la ligne de la grille ne se défend pas) :

| Option retenue | Hypothèse réfutable (« fausse si… », avec l'indicateur et la cellule à surveiller au prochain rapport) | Scénario défavorable (ce qui se passe si l'hypothèse tombe, y compris si un concurrent au même profil fait le même choix) |
|---|---|---|
| ex. option X | « Fausse si le taux de passage visé ne dépasse pas son niveau de départ (onglet Entonnoir, cellule du segment) au prochain rapport. » | « Le concurrent du même profil prend la même option ; l'effet est partagé et nous payons le coût sans atteindre le seuil. » |

## Garde-fous de raisonnement

- **Ne pas chercher à dépenser l'enveloppe.** Chaque euro non dépensé va dans la marge ; chaque euro engagé coûte encore aux trimestres suivants.
- **Coûts certains, effets supposés.** Les coûts sont dans l'énoncé ; les effets par segment sont des hypothèses, à marquer comme telles.
- **Se différencier.** Le portefeuille le moins cher ou le plus « évident » est aussi celui que choisiront les autres équipes et les IA génériques.
- **Audit indépendant** : faire recalculer les totaux par une autre personne ou une autre IA, sans lui donner les vôtres.

## Rédaction des textes à rendre

Pas de tiret long dans les textes destinés au professeur. Utiliser les deux-points pour annoncer (« Portefeuille A : 5 000 € »), la virgule pour enchaîner (« avec garde-fou, soit 2 300 € ») et les parenthèses pour une incise. Le demi-tiret reste admis pour un intervalle (T1–T4).
