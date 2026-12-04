---
name: journal-prompts-simulation
description: Documente chaque prompt envoyé à une IA qui a influencé une analyse ou une décision du business game « De la donnée à la décision » (prompt, réponse, gardé, modifié, rejeté, pourquoi), en version courte, rendue et technique. À utiliser dès qu'une réponse d'IA sert la matrice, la grille ou un choix, ou pour préparer le journal à rendre.
license: MIT
---

# Journal des prompts

L'énoncé autorise l'IA comme assistant, **à condition de documenter** : le prompt, la réponse, ce qui a été gardé, modifié ou rejeté, et pourquoi. Le professeur retire de la confiance quand ce n'est pas fait et en ajoute quand c'est bien fait. Le journal montre aussi que l'équipe a **analysé les données avant** de solliciter l'IA.

## Quand créer une entrée

- Dès qu'une réponse d'IA a changé, confirmé ou alimenté une note de matrice, une ligne de grille, un choix ou un chiffre de la fiche.
- Pas pour les usages sans influence (reformuler une phrase, corriger l'orthographe) : les regrouper en une ligne « usages mineurs ».
- **Au fil de l'eau**, pas la veille du rendu : le prompt exact et la réponse se perdent.

## Ce qu'il faut capturer au moment du prompt

1. Le **prompt exact**, copié, pas résumé. S'il est long, le mettre en annexe et citer l'ID.
2. La **plateforme et le modèle** tels qu'affichés (ou « non exposé »).
3. Les **sources fournies** à l'IA : fichiers, pages, versions. Pour un fichier, calculer son empreinte afin de prouver la version utilisée :
   ```bash
   node -e "const c=require('crypto'),f=require('fs');for(const p of process.argv.slice(1))console.log(c.createHash('sha256').update(f.readFileSync(p)).digest('hex').slice(0,16),p)" fichier1.xlsx enonce.pdf
   ```
4. La **réponse** (ou son lien), et ce que l'équipe en a fait.

## Version courte (fiche de décision, une ligne par prompt)

| ID | Question posée à l'IA | Ce qu'elle a répondu (en bref) | Gardé | Modifié | Rejeté | Pourquoi |
|---|---|---|---|---|---|---|
| P-T1-03 | Recalculer le réachat par segment à partir de l'onglet Entonnoir. | Taux par segment, avec un taux mal rapporté. | Les trois taux corrects | Le quatrième, recalculé (cellule citée) | Rien | Vérifié cellule par cellule ; une erreur trouvée. |

Règles : un verbe par colonne, au moins une colonne « Modifié » ou « Rejeté » remplie quand c'est vrai. Un journal où tout est « gardé » laisse penser que l'IA a décidé.

## Version rendue : consignes reformulées, traces originales conservées

Dans le document remis au professeur, chaque entrée présente la **consigne reformulée pour être lisible**, pas la saisie brute. Une phrase d'introduction le dit clairement : « Ce journal restitue les consignes réellement confiées aux assistants, reformulées pour être lisibles. Les traces originales sont conservées par l'équipe. »

Pour chaque entrée : « Consigne de travail reformulée : … », puis « Réponse obtenue : … » et « Notre traitement : ce qui a été retenu, modifié ou rejeté, et pourquoi ». Les prompts exacts restent dans les documents de travail de l'équipe, disponibles si le professeur les demande.

Version technique (une fiche par prompt, avec modèle, sources, SHA-256 et tests indépendants) : gabarit dans `references/gabarits.md`, champs expliqués dans `references/bonnes-pratiques.md`.

## Cinq règles que le cours valorise (détail : `references/bonnes-pratiques.md`)

- Peu de mots, beaucoup de contexte ; ne jamais demander « quelles décisions prendre ? ».
- Une réponse indépendante d'abord, la confrontation ensuite ; « changer de conseiller ».
- Vérifier toute affirmation d'IA sur les règles du jeu dans le document source, et noter ses erreurs.
- Pas de données clients individuelles dans une IA en ligne : des agrégats.
- La pensée critique ne se délègue pas : le journal montre qui a tranché, sur quel argument.

## Contrôle avant rendu

- [ ] Chaque chiffre de la fiche issu d'une IA a son entrée.
- [ ] Chaque entrée a un « pourquoi » qui n'est pas « c'était cohérent ».
- [ ] Au moins une entrée montre un rejet ou une modification motivés.
- [ ] La version rendue annonce des consignes reformulées ; les prompts exacts sont conservés dans les documents de travail, les sources ont une version.
- [ ] Le journal est accessible au professeur (lien ouvert ou fichier joint).

Rédaction : pas de tiret long dans les textes rendus (deux-points, virgule ou parenthèses).
