---
name: fichier-clients-simulation
description: Diagnostique un classeur Excel de la simulation « De la donnée à la décision » (départ ou trimestre, le sien ou un concurrent) : segments, RFM, confiance, canaux, taux AARRR, trajectoire et score, avec les cellules citées. À utiliser dès qu'on fournit un de ces fichiers ou qu'on demande un diagnostic client.
license: MIT
---

# Diagnostic d'un fichier clients de simulation

Analyser les données d'abord, utiliser l'IA ensuite : ce skill fait le premier passage, chiffré et sourcé.

## Étape 1 : lancer le script (Node 18+, sans dépendance)

```bash
node scripts/analyse-classeur.mjs "<fichier>.xlsx" --sections entonnoir,synthese   # seulement ce qu'il faut
node scripts/analyse-classeur.mjs "<fichier>.xlsx"                                  # rapport complet (long)
node scripts/analyse-classeur.mjs "<le-notre>.xlsx" --comparer "<concurrent>.xlsx" --sections comparaison
node scripts/analyse-classeur.mjs "<fichier>.xlsx" --json                           # pour un autre outil
```

- **Sections** : `qualite`, `profil`, `entonnoir`, `synthese`, `trajectoire`, `decisions`, `comparaison`. Ne demander que celles dont la question a besoin : le rapport complet fait environ 10 Ko.
- Autres options : `--conservation-jours 183,730` (clients inactifs au-delà d'une durée de conservation), `--inclure-perdus`, `--ca-attendu 100000`.
- Les colonnes sont trouvées par leur en-tête, pas par leur lettre. Le script n'affiche **aucune ligne client individuelle** ; ne jamais en recopier hors de l'équipe.
- **Fichiers de trimestre** : clients perdus exclus du profil, confiance « après » de la synthèse, onglets Historique (trajectoire, coût récurrent vérifié, score = marge cumulée + 5 000 € par point de confiance moyenne exacte au-dessus de 70) et Décisions lus.

Le détail de chaque section, les pièges et la lecture des comparaisons sont dans `references/lecture-detaillee.md` : le lire seulement si une sortie surprend ou si l'on compare plusieurs trimestres ou entreprises.

## Étape 2 : interpréter, en séparant les statuts

| Statut | Exemple |
|---|---|
| Fait observé | « N clients sont dans le segment X (Clients!B2:B2001, filtre X). » |
| Calcul vérifié | « Réachat à 90 jours de X : r % (Entonnoir!C8/C7). » |
| Hypothèse | « Le faible réachat viendrait d'achats faits pour un tiers. » Toujours réfutable. |
| Recommandation provisoire | « Tester une option de rétention sur X. » Les humains tranchent. |

Questions, dans l'ordre :

1. **Segment cœur ?** Effectif, part du CA, part de marché : c'est la cible de la matrice.
2. **Son étape AARRR la plus faible ?** C'est là qu'une option peut rapporter.
3. **Canal d'arrivée, part d'abonnés newsletter ?** Une option e-mail ne touche que les abonnés.
4. **Face au concurrent du même profil (`--comparer`) : portée ou conversion ?** Si l'écart vient des visiteurs, une option de conversion ne le comblera pas.
5. **La durée de conservation efface-t-elle l'historique avant le prochain achat ?** Alors les options « selon son historique » perdent leur matière pour ces clients.
6. **Écart avec l'énoncé ?** Moins de 1 % : arrondis ; au-delà, question au professeur.

Ne rien inventer : ni la formule du marché, ni l'effet des options. Le fichier décrit le passé.

Rédaction : pas de tiret long dans les textes rendus (deux-points, virgule ou parenthèses).
