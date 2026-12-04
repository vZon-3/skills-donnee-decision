# Bonnes pratiques et version technique du journal

Chargé à la demande depuis SKILL.md.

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
- **Changer de conseiller.** Le professeur l'a dit après un premier trimestre où presque toutes les équipes avaient pris les mêmes options : si tout le monde pose la même question à la même IA, tout le monde reçoit la même réponse. Varier les sources (autre IA, le professeur lui-même, qui joue le conseiller si on lui pose des questions précises, les données des concurrents).
- **Vérifier toute affirmation d'IA sur les règles du jeu dans le document source.** Erreurs réelles relevées en 2026-2027 : une IA a affirmé qu'on ne pouvait mettre qu'une lettre par case de la fiche (faux, le cumul était permis) ; une autre a recommandé un portefeuille calculé sur une lecture dépassée des règles, validé puis annulé. Ces erreurs, documentées avec leur correction, sont exactement ce que le journal doit montrer.
- **La pensée critique ne se délègue pas.** Le professeur l'a posé pour la présentation finale : « vous n'avez pas le droit d'utiliser l'IA pour votre pensée critique ». L'IA peut rassembler les faits, recalculer, contredire ; le jugement sur ce qui a marché, ce qu'on regrette et pourquoi revient aux humains. Le journal doit le rendre visible : qui a tranché, sur quel argument.

## Le journal sur toute la partie

Tenir un seul journal du T1 au T4, avec un ID par trimestre (P-T1-01, P-T2-01…). À la fin, il sert de matière à la présentation finale : il montre comment l'usage de l'IA a évolué (par exemple, des IA qui proposent des décisions au T1, des humains qui décident et des IA qui vérifient à partir du T2). Une ligne de bilan par trimestre suffit : ce que l'IA a apporté, l'erreur qu'elle a faite, ce que l'équipe a changé dans sa façon de l'utiliser.
