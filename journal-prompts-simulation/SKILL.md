---
name: journal-prompts-simulation
description: Documente chaque prompt envoyé à une IA (Claude, ChatGPT, Codex, Gemini, Copilot...) qui a influencé une analyse ou une décision, au format exigé par le cours et le business game « De la donnée à la décision », avec le prompt exact, la réponse, ce qui a été gardé, modifié ou rejeté, et pourquoi. Produit une version courte pour la fiche de décision et une version technique (modèle, sources, empreinte SHA-256, tests indépendants). À utiliser dès qu'on parle de journal des prompts, de documenter l'usage de l'IA, de préparer la partie 4 de la fiche de décision, ou juste après qu'une réponse d'IA a été utilisée pour la matrice, la grille ou un choix.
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

## Version technique (annexe, une fiche par prompt)

Champs, dans cet ordre (gabarit prêt à copier : `references/gabarits.md`) :

`ID · date et heure · trimestre · question · ID du débat · plateforme · modèle et version · agent ou rôle · prompt exact · paramètres disponibles · sources (version, SHA-256) · format demandé · réponse ou lien · tests indépendants · gardé · modifié · rejeté · motif · destination (matrice, grille, fiche, officiel)`

- **Tests indépendants** : ce qui a été vérifié sans l'IA (recalcul, relecture de l'énoncé, autre IA à l'aveugle). C'est la colonne qui rapporte le plus de confiance.
- **Destination** : où la réponse a atterri. Si nulle part, le dire.

## Bonnes pratiques que le cours valorise

- **Peu de mots, beaucoup de contexte** : fournir les fichiers et l'énoncé plutôt que d'écrire un long prompt.
- **Ne jamais demander directement « quelles décisions prendre ? »** Le professeur a constaté que l'IA se trompe alors lourdement. Demander une lecture de données, une objection, un recalcul.
- **Une réponse indépendante d'abord, la confrontation ensuite** : si plusieurs IA ou membres travaillent, chacun répond seul avant de lire les autres, sinon tout le monde converge vers la même réponse moyenne.
- **Noter les erreurs de l'IA** : une hallucination repérée et rejetée montre l'esprit critique attendu.
- **Ne pas coller de données clients individuelles** dans une IA en ligne sans nécessité ; préférer des agrégats.

## Contrôle avant rendu

- [ ] Chaque chiffre de la fiche issu d'une IA a son entrée.
- [ ] Chaque entrée a un « pourquoi » qui n'est pas « c'était cohérent ».
- [ ] Au moins une entrée montre un rejet ou une modification motivés.
- [ ] La version rendue annonce des consignes reformulées ; les prompts exacts sont conservés dans les documents de travail, les sources ont une version.
- [ ] Le journal est accessible au professeur (lien ouvert ou fichier joint).

## Rédaction des textes à rendre

Pas de tiret long dans les textes destinés au professeur. Utiliser les deux-points pour annoncer (« Portefeuille A : 5 000 € »), la virgule pour enchaîner (« avec garde-fou, soit 2 300 € ») et les parenthèses pour une incise. Le demi-tiret reste admis pour un intervalle (T1–T4).
