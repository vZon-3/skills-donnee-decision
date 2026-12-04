---
name: matrice-risque-personnalisation
description: Remplit la matrice du risque (Fiche 1) d'une option de personnalisation ou d'automatisation selon les cinq principes (transparence, contrôle, explication, ouverture, recours humain), du point de vue d'un segment : notes de 1 à 5 ou NA, moyenne, lecture du risque, freins et repères juridiques. À utiliser pour noter, comparer ou justifier le risque d'une option.
license: MIT
---

# Matrice du risque de personnalisation

Une ligne par option : cinq notes, une moyenne, une lecture du risque, une justification d'une ligne par note. Le skill rend le jugement explicite et contestable ; il ne décide pas.

## Entrées

1. **Le segment cible** et ce qu'il attend (tableau des segments de l'énoncé, chiffres du fichier clients). La même option peut avoir des notes différentes selon le segment : c'est voulu.
2. **L'option exacte** : libellé, coût, ce que vit le client, garde-fou. En cas d'hésitation, noter avec et sans garde-fou sur deux lignes.
3. **La politique de données**, qui joue sur toutes les options qui utilisent des données.

## Méthode

| Principe | La question du client |
|---|---|
| Transparence | Est-ce que je sais quelles données sont utilisées, combien de temps et pourquoi ? |
| Contrôle | Puis-je régler, corriger ou refuser, simplement ? |
| Explication | Est-ce que je comprends pourquoi on me propose ceci, à ce prix, à ce moment ? |
| Ouverture | Me laisse-t-on sortir de ma case, sans me cibler sur ce qui me rend vulnérable ? |
| Recours humain | Puis-je parler à une personne si cela se passe mal ? |

1. **Noter de 1 à 5, ou NA** (NA se justifie aussi). Barème par principe : `references/bareme-et-reperes.md`, section 1.
2. **Une ligne par note** : `Principe : note. Ce que vit le segment → frein (psychologique, social, juridique) → repère légal éventuel.`
3. **Moyenne sans les NA**, sans arrondir avant de lire le seuil (2,96 est sous 3) : `node scripts/moyenne-matrice.mjs "Option" 3 2 4 NA 3` ou `--csv matrice.csv`.
4. **Règle de lecture** (énoncé, « Lire la matrice ») :

| Ce qu'on lit | Risque | Ce qu'on en fait |
|---|---|---|
| Une cellule à 1 ou 2 | point faible | garde-fou, ou option plus protectrice |
| Moyenne sous 3 | fort | renoncer, ou justifier par écrit pourquoi le gain vaut ce risque |
| Moyenne de 3 à moins de 4 | moyen | déployer avec un garde-fou ou une option plus protectrice |
| Moyenne de 4 ou plus | faible | déployer |

5. **Politique de données** : notée à part, sur transparence et contrôle seulement. Hiérarchie du cours : données partagées > cédées > captées.
6. **Proposer le garde-fou** qui ferait remonter la cellule la plus basse, et l'effet supposé sur la note.

**Avant de rendre, lire `references/regles-et-pieges.md`** : les quatre règles qui évitent les reproches les plus fréquents (recours humain lié au service client, garde-fou qui ne monte que ses principes, une matrice par segment servi, justification de toute cellule à 1 ou 2), les quatre questions qui repèrent une option piège, et ce que vaut un point de confiance au classement. Les pièges par type d'option et les repères RGPD, AI Act, DSA et Code de la consommation sont dans `references/bareme-et-reperes.md`, sections 2 à 4.

## Format de sortie

```markdown
### <Option> (segment : <segment>, garde-fou : oui/non)

| Transparence | Contrôle | Explication | Ouverture | Recours humain | Moyenne | Risque |
|---|---|---|---|---|---|---|
| 3 | 2 | 4 | NA | 3 | 3,00 | moyen, point faible : contrôle |

- Transparence : 3. <ce que vit le segment> → frein <...> → <repère>.
- (une ligne par principe)

Lecture : <action selon la règle>. Garde-fou proposé : <...>.
Ce qui ferait tomber cette notation : <hypothèse réfutable + scénario défavorable>.
```

Rédaction : pas de tiret long dans les textes rendus (deux-points, virgule ou parenthèses).
