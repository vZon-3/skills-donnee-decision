---
name: matrice-risque-personnalisation
description: Remplit la matrice du risque de personnalisation d'une option d'IA ou d'automatisation marketing (recommandations, relance, prix dynamique, chatbot, ciblage publicitaire, politique de données, scénarios d'e-mails...) selon les cinq principes transparence, contrôle, explication, ouverture et recours humain, du point de vue d'un segment de clients. Note de 1 à 5 ou NA, moyenne sans NA, règle de lecture (sous 3, de 3 à 4, 4 et plus), lien avec les freins psychologique, social et juridique et avec le RGPD et l'AI Act. À utiliser dès qu'on demande de noter, évaluer ou comparer le risque pour la confiance d'une option de personnalisation, de remplir la « Fiche 1 » ou la « matrice du risque » du business game « De la donnée à la décision », ou de justifier une moyenne de matrice.
license: MIT
---

# Matrice du risque de personnalisation

Ce skill produit une ligne de matrice par option : cinq notes, une moyenne, une lecture du risque et une justification d'une ligne par note. Il ne décide pas à la place de l'équipe : il rend le jugement explicite et contestable.

## Entrées à réunir avant de noter

1. **Le segment cible** et ce qu'il attend. Prendre la description du segment dans l'énoncé (tableau des segments) et, si possible, ses chiffres dans le fichier clients (canal d'arrivée, abonnement newsletter, confiance déclarée, réachat). Sans segment, demander lequel : la même option peut obtenir des notes différentes selon le segment, c'est voulu.
2. **L'option exacte** : libellé, coût, ce que vit le client, garde-fou éventuel. Un garde-fou change les notes : noter l'option avec et sans garde-fou sur deux lignes séparées si l'équipe hésite.
3. **La politique de données retenue ou envisagée**, car elle joue sur toutes les options qui utilisent des données.

## Méthode

Pour chaque principe, se mettre à la place du segment et répondre à sa question (énoncé, fiche 1) :

| Principe | La question du client |
|---|---|
| Transparence | Est-ce que je sais quelles données sont utilisées, combien de temps et pourquoi ? |
| Contrôle | Puis-je régler, corriger ou refuser, simplement ? |
| Explication | Est-ce que je comprends pourquoi on me propose ceci, à ce prix, à ce moment ? |
| Ouverture | Me laisse-t-on sortir de ma case, sans me cibler sur ce qui me rend vulnérable ? |
| Recours humain | Puis-je parler à une personne si cela se passe mal ? |

1. **Noter de 1 (pas du tout) à 5 (tout à fait), ou NA** si le principe ne concerne vraiment pas l'option. NA n'est pas une échappatoire : un NA se justifie aussi en une ligne. Les grilles de notation détaillées sont dans `references/bareme-et-reperes.md`.
2. **Écrire une justification d'une ligne par note**, au format : `Principe : note. Ce que vit le segment → frein touché (psychologique / social / juridique) → repère légal s'il y en a un.`
3. **Calculer la moyenne sans les NA.** Exemple de l'énoncé : 4, 2, NA, 3, NA donne (4 + 2 + 3) / 3 = 3. Pour éviter les erreurs, utiliser `scripts/moyenne-matrice.mjs` (voir plus bas). Ne pas arrondir avant de lire le seuil : 2,96 est sous 3.
4. **Appliquer la règle de lecture** (énoncé, « Lire la matrice ») :

| Ce qu'on lit | Risque pour la confiance | Ce qu'on en fait |
|---|---|---|
| Une cellule à 1 ou 2 | point faible | ajouter un garde-fou, ou choisir une option plus protectrice |
| Moyenne sous 3 | fort | renoncer, ou justifier par écrit dans la fiche de décision pourquoi le gain vaut ce risque |
| Moyenne de 3 à moins de 4 | moyen | déployer avec un garde-fou ou une option plus protectrice |
| Moyenne de 4 ou plus | faible | déployer |

5. **Cas particulier de la politique de données** : dans la fiche 1, elle se note à part, sur deux principes seulement (transparence et contrôle). Rappeler la hiérarchie du cours : données partagées > cédées > captées.
6. **Proposer le garde-fou** qui ferait remonter la cellule la plus basse, et dire de combien la note bougerait selon vous (hypothèse).

## Format de sortie

```markdown
### <Option> (segment : <segment>, garde-fou : oui/non)

| Transparence | Contrôle | Explication | Ouverture | Recours humain | Moyenne | Risque |
|---|---|---|---|---|---|---|
| 3 | 2 | 4 | NA | 3 | 3,00 | moyen, point faible : contrôle |

- Transparence : 3. <ce que vit le segment> → frein <...> → <repère>.
- Contrôle : 2. ...
- Explication : 4. ...
- Ouverture : NA. <pourquoi le principe ne concerne pas l'option>.
- Recours humain : 3. ...

Lecture : <action selon la règle>. Garde-fou proposé : <...>.
Ce qui ferait tomber cette notation : <hypothèse réfutable + scénario défavorable>.
```

## Règles de rigueur

- **Les notes sont des jugements argumentés, pas des mesures.** Ne jamais présenter une note comme un effet du moteur de simulation, que personne ne connaît.
- **Séparer** fait observé (énoncé, page ; fichier, cellule), hypothèse (comment le segment réagira) et recommandation provisoire.
- **Noter du point de vue du segment, pas de l'entreprise.** « Ça rapporte » n'est pas un argument de matrice ; il va dans la grille d'analyse des options.
- **Chercher la cellule basse.** Une matrice sans aucun 1 ou 2 est suspecte : le contradicteur doit pouvoir dire quelle cellule il attaquerait.
- **Ne pas aligner la réponse moyenne.** Si plusieurs IA ou membres notent, chacun note seul d'abord, puis on confronte les écarts de plus d'un point.
- **Les repères juridiques sont pédagogiques**, pas un avis juridique. Citer l'article, pas une interprétation inventée.

## Calcul automatique

```bash
node scripts/moyenne-matrice.mjs "Relance panier" 3 2 4 NA 3
# ou plusieurs lignes depuis un CSV : option;transparence;controle;explication;ouverture;recours
node scripts/moyenne-matrice.mjs --csv matrice.csv
```

Le script rend la moyenne sans NA, le niveau de risque et les cellules à 1 ou 2.

## Références

- `references/bareme-et-reperes.md` : barème par principe (que vaut un 1, un 3, un 5), lien avec les trois freins, repères RGPD, AI Act, DSA et droit de la consommation, pièges fréquents par type d'option.
