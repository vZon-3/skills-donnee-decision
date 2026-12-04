# Règles du jeu, fiches de décision et repères

Chargé à la demande depuis SKILL.md. Les autres skills renvoient ici pour les règles de marge, de coût et de score.

## 1. Règles du jeu à appliquer (énoncé, « Les règles du marché » et « Le classement »)

- Chaque trimestre a son **enveloppe**, qui finance les seules **nouvelles** décisions, garde-fous compris. Aucune enveloppe ne permet d'acheter toutes les options.
- Une décision prise est **définitive** et **reste active jusqu'à la fin** : elle continue de coûter, sur la marge, hors enveloppe.
- Marge = chiffre d'affaires − coût de toutes les décisions actives.
- Classement final = marge cumulée + valeur de la clientèle (la marge d'un trimestre de plus avec la confiance laissée).

**Ce que les rapports de marché ont établi (édition 2026-2027, à revérifier sur vos rapports) :**

- **L'enveloppe non dépensée ne rapporte rien.** Rapport du T1 : marge du trimestre = CA − coût des décisions actives, au centime près, sans bonus pour l'argent non engagé, et rien n'est reporté. Une rumeur d'oral disait le contraire : elle était fausse. Ne pas dépenser n'a qu'un effet, éviter un coût.
- **Les coûts sont bien récurrents.** L'onglet Historique des fichiers de trimestre montre un coût des décisions égal à la somme de toutes les décisions prises depuis le T1 (exemple fictif : 5 000 € au T1, puis 5 000 + 4 800 = 9 800 € au T2). Une option à coût C choisie au trimestre t coûte donc C × (5 − t) sur la partie. Le skill `fichier-clients-simulation` le vérifie (coche ✓ dans la trajectoire).
- **Le score de classement est affiché à partir du T3 :** score = marge cumulée + 5 000 € par point de confiance moyenne au-dessus de 70 (moins 5 000 € par point en dessous). Un point de confiance moyenne vaut 5 000 € ; avec quatre segments, un point sur un seul segment vaut environ 1 250 €. La confiance n'est donc pas un « plus » moral : elle se convertit en euros au classement, et une option qui rapporte peu de CA mais beaucoup de confiance peut être la meilleure.
- **Le professeur peut ajouter des points de confiance à la main** selon la qualité du raisonnement et de la présentation finale. Ce bonus n'apparaît dans aucune formule : ne pas le compter dans un calcul, mais le viser par la qualité des livrables.

**Poids d'une option au classement** : la valeur de clientèle est la marge d'un trimestre de plus. Une option prise au T1 pèse donc environ **5 fois son coût trimestriel** (4 trimestres de coût + 1 trimestre de valeur de clientèle), une option prise au T3 environ 3 fois. Le script l'affiche (`--valeur-clientele non` pour l'enlever).

**Le piège du sous-investissement.** Une équipe prudente qui garde la moitié de l'enveloppe du T1 « pour la marge » ne gagne rien : l'argent non dépensé ne rapporte pas. Dans l'édition 2026-2027, les trois premiers du T1 avaient engagé près de 90 % de l'enveloppe et gagné bien plus de CA que leur surcoût. Chaque euro non engagé doit donc se justifier par un risque évité (une moyenne de matrice sous 3, un piège juridique), pas par l'économie elle-même.

## 2. Lire la fiche de décision avant tout calcul

La fiche Excel de chaque trimestre fixe les règles de saisie, et elles **changent d'un trimestre à l'autre**. Dans l'édition 2026-2027 :

| Trimestre | Structure | Saisie | Coût |
|---|---|---|---|
| T1 | options facultatives (avec ou sans garde-fou) et décisions obligatoires, pour toute l'entreprise | une option par décision obligatoire | coût fixe par option |
| T2, T3 | cinq décisions **× quatre segments** | une lettre A, B ou C par case ; **plusieurs lettres possibles (« A+B »)** ; au T3, une case vide signifie « rien sur ce segment » | coût **par segment** : une option prise sur les quatre segments coûte quatre fois |
| T4 | trois décisions pour toute l'entreprise | une lettre par décision (le cumul n'est pas annoncé : le demander) | coût fixe, payé une fois (dernier trimestre) |

Trois erreurs vues en 2026-2027 :

1. **Ne pas voir le cumul.** Une équipe a mis une seule lettre par case au T2 alors que la fiche acceptait « A+B » ; un concurrent du même profil a cumulé trois options d'acquisition sur son segment cœur et lui a pris des parts. Relire la phrase de consigne en tête de fiche, et tester une saisie « A+B » sur la formule de coût.
2. **Croire une IA sur la règle de saisie.** Une IA a affirmé qu'on ne pouvait mettre qu'une lettre par case. C'était faux. Toute affirmation sur la fiche se vérifie dans la fiche elle-même (consigne et formule de la cellule de coût).
3. **Modifier la fiche.** Ne jamais toucher à la colonne « Code » ni à la ligne « Code entreprise » : elles servent à l'import dans la console du professeur. Si vous modifiez une formule de coût pour qu'elle accepte un cumul, la console, elle, ne lit que les lettres : faire confirmer le cumul par le professeur.

## 3. Les repères de chiffre d'affaires, à la place des « gains possibles »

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

## 4. Retenir 2 ou 3 portefeuilles structurellement différents

Pas trois variantes du même. Pour chacun : coût du trimestre, coût jusqu'à la fin, poids au classement, logique par segment, garde-fous, repères de chiffre d'affaires.

**Pour chaque option retenue, écrire deux phrases** (sinon la ligne de la grille ne se défend pas) :

| Option retenue | Hypothèse réfutable (« fausse si… », avec l'indicateur et la cellule à surveiller au prochain rapport) | Scénario défavorable (ce qui se passe si l'hypothèse tombe, y compris si un concurrent au même profil fait le même choix) |
|---|---|---|
| ex. option X | « Fausse si le taux de passage visé ne dépasse pas son niveau de départ (onglet Entonnoir, cellule du segment) au prochain rapport. » | « Le concurrent du même profil prend la même option ; l'effet est partagé et nous payons le coût sans atteindre le seuil. » |

## 5. Garde-fous de raisonnement

- **Ni dépenser pour dépenser, ni économiser pour économiser.** L'argent non dépensé ne rapporte rien ; chaque euro engagé coûte encore aux trimestres suivants. La question est toujours : qu'est-ce que cette option change dans le CA ou la confiance, et que coûte-t-elle jusqu'à la fin ?
- **Coûts certains, effets supposés.** Les coûts sont dans l'énoncé ; les effets par segment sont des hypothèses, à marquer comme telles.
- **Se différencier.** Le portefeuille le moins cher ou le plus « évident » est aussi celui que choisiront les autres équipes et les IA génériques. Au T1 2026-2027, presque toutes les équipes ont pris les mêmes options, et le professeur l'a dit : « la confiance n'a bougé pour personne parce que personne n'a pris des décisions différentes ».
- **Concentrer quand c'est permis.** Quand la fiche est par segment, le professeur incite à viser un segment plutôt qu'à saupoudrer. Commencer par ce que chaque segment coûte et rapporte, en confiance et en argent (CLV, réachat, part de marché, confiance déjà haute ou basse).
- **Un segment proche de 100 de confiance ne progresse plus.** Le point de confiance (5 000 € de moyenne) se gagne alors sur les segments les plus bas.
- **Audit indépendant** : faire recalculer les totaux par une autre personne ou une autre IA, sans lui donner les vôtres.
