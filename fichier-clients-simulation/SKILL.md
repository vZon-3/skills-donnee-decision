---
name: fichier-clients-simulation
description: Lit et diagnostique un classeur Excel de la simulation marketing « De la donnée à la décision » (onglets Clients, Entonnoir, Synthèse par segment), situation de départ ou fichier de trimestre, le sien ou celui d'un concurrent. Contrôle la qualité, calcule par segment les effectifs, le RFM, la confiance moyenne, les canaux d'arrivée et les abonnés newsletter, recalcule les taux AARRR, cite chaque cellule et signale les écarts (CA total différent de 100 000 €, taux affichés faux, achats incohérents). À utiliser dès qu'on donne un fichier *-situation-de-depart.xlsx ou un fichier de résultats de trimestre, qu'on demande « quel est notre segment cœur », « que disent nos données », un diagnostic client, une comparaison avec un concurrent, ou avant de remplir la matrice et la grille.
license: MIT
---

# Diagnostic d'un fichier clients de simulation

Le cours le répète : **analyser les données d'abord, utiliser l'IA ensuite**. Ce skill fait le premier passage, chiffré et sourcé, pour que l'équipe raisonne ensuite sur des faits.

## Étape 1 : lancer le script

```bash
node scripts/analyse-classeur.mjs "<chemin>/MON-EQUIPE-situation-de-depart.xlsx"
node scripts/analyse-classeur.mjs "<fichier>.xlsx" --json          # pour un autre outil
node scripts/analyse-classeur.mjs "<fichier>.xlsx" --ca-attendu 100000
node scripts/analyse-classeur.mjs "<le-notre>.xlsx" --comparer "<concurrent-meme-profil>.xlsx"
node scripts/analyse-classeur.mjs "<fichier>.xlsx" --conservation-jours 180,730   # durées de conservation à tester
```

- Node 18 ou plus, **aucune dépendance** : le .xlsx est dézippé avec `zlib` et le XML lu directement. Fonctionne sous Windows, macOS et Linux, dans Claude Code comme dans Codex.
- Les colonnes sont trouvées par leur en-tête (segment, commandes, panier, récence, canal, newsletter, confiance), pas par leur lettre : le script tient si l'ordre change dans les fichiers des trimestres suivants.
- Le script **n'affiche aucune ligne client individuelle**, seulement des agrégats. Ne jamais recopier de ligne client hors de l'équipe.

Sans node : ouvrir le classeur dans un tableur et reproduire les calculs de l'étape 2 à la main, en notant les cellules.

## Étape 2 : ce que le rapport contient

1. **Contrôle qualité** : nombre de lignes et plage, identifiants en double, cellules vides, valeurs hors bornes (confiance hors 0-100, nombres négatifs), valeurs de newsletter inattendues.
2. **Écarts signalés** (à mentionner dans la note, jamais à « corriger » en silence) :
   - CA total de la synthèse différent du CA annoncé par l'énoncé (100 000 € par trimestre au départ) ;
   - taux de passage affichés qui ne correspondent pas au recalcul ;
   - colonne Total de l'entonnoir différente de la somme des segments ;
   - achats de la synthèse différents de ceux de l'entonnoir ;
   - CA de la synthèse différent d'achats × panier ;
   - panier ou confiance de la synthèse éloignés de la moyenne des clients ;
   - taille implicite des segments (CA / part de marché) qui diffère d'un segment à l'autre.
3. **Profil par segment**, depuis l'onglet Clients : effectif et part, récence moyenne, commandes sur 12 mois, panier moyen, CA 12 mois estimé (commandes × panier), confiance moyenne et part sous 50, abonnés newsletter, canaux d'arrivée, scores RFM moyens (quintiles sur tout le fichier, 5 = meilleur).
4. **Entonnoir AARRR** : taux de passage recalculés avec la formule (ex. `C7/C6`) ; recommandations rapportées aux achats, comme dans le fichier ; étape la plus faible de chaque segment par rapport à la moyenne des autres segments.
5. **Synthèse par segment** : part de marché, confiance, CA, achats et panier avec leur cellule.
6. **Récence et durée de conservation** : part des clients de chaque segment inactifs depuis plus de N jours (par défaut 183 et 730, soit 6 mois et 2 ans ; réglable avec `--conservation-jours`).
7. **Comparaison avec un autre classeur** (`--comparer`) : pour chaque segment, l'écart d'achats est décomposé entre la **portée** (visiteurs) et chaque **taux de conversion** jusqu'à l'achat, avec la part de l'écart due à chacun.

## Étape 3 : interpréter, en séparant les statuts

Rédiger la note avec quatre statuts distincts :

| Statut | Exemple de formulation |
|---|---|
| Fait observé | « N clients sur 2 000 sont dans le segment X (Clients!B2:B2001, filtre sur X). » |
| Calcul vérifié | « Réachat à 90 jours de X : r % (Entonnoir!C8/C7). » |
| Hypothèse | « Le faible réachat viendrait d'achats faits pour un tiers. » Toujours réfutable. |
| Recommandation provisoire | « Tester d'abord une option qui agit sur la rétention de X. » Les humains tranchent. |

Questions à se poser, dans cet ordre :

1. **Quel est le segment cœur ?** Effectif, part du CA, part de marché. C'est la cible de la matrice du risque.
2. **Quelle est son étape AARRR la plus faible ?** C'est là qu'une option peut rapporter ; une étape déjà forte rapporte peu à améliorer.
3. **Par quel canal arrive-t-il ? Est-il abonné à la newsletter ?** Une option e-mail ne touche que les abonnés ; une publicité Instagram touche surtout les segments arrivés par Instagram.
4. **Que révèle la comparaison avec les concurrents ?** Lancer le script avec `--comparer` sur le fichier d'un concurrent au même profil : il vise le même segment, et le cours prévient que prendre les mêmes décisions revient à se partager les mêmes clients. **Séparer la portée de la conversion** : si l'écart d'achats vient surtout des visiteurs, le retard est un retard d'acquisition, et une option de conversion ne le comblera pas ; s'il vient d'un taux, c'est l'inverse. Un taux identique chez tous les vendeurs d'un segment est un trait du segment, pas un avantage ou un retard de l'équipe.
5. **La durée de conservation des données est-elle compatible avec la récence du segment ?** Si une part importante du segment cœur n'a pas acheté depuis plus longtemps que la durée de conservation envisagée, son historique sera effacé avant son prochain achat. Toute option « selon son historique » (recommandations, réachat, prix) perd alors sa matière pour ces clients. Écrire ce conflit dans la grille et dire comment l'équipe le traite : données que le client déclare lui-même, durée plus longue justifiée, ou renoncement.
6. **Que dit l'écart avec l'énoncé ?** Un CA total à quelques centaines d'euros de 100 000 € vient sans doute d'arrondis ; un écart de plus de 1 % mérite une question au professeur.

## Pièges

- **Le CA 12 mois de l'onglet Clients n'est pas le CA trimestriel de la synthèse.** Ne pas additionner les deux bases.
- **Les achats de l'entonnoir sont des commandes, pas des clients.** Un segment peut compter plus de clients que d'achats sur la période, ou l'inverse.
- **La somme des parts de marché ne fait pas 100 %** : chaque ligne est la part de l'entreprise dans un segment du marché, le reste appartient aux concurrents.
- **Une confiance moyenne identique partout au départ** (70 sur 100 selon l'énoncé) ne dit rien ; c'est son évolution d'un trimestre à l'autre qui compte. Comparer les fichiers successifs.
- **Ne rien inventer** : ni la formule du marché, ni les effets des options. Le fichier décrit le passé, pas la réaction future.

## Comparer deux trimestres

Lancer `--comparer` avec le fichier du trimestre précédent pour la décomposition portée / conversion, et `--json` sur chaque fichier pour comparer segment par segment : effectif, confiance, part de marché, taux de passage. Toute variation se cite avec les deux cellules (`T1!C5` → `T2!C5`).

## Lire la décomposition portée / conversion

Achats = visiteurs × taux de passage successifs, donc ln(achats A / achats B) = ln(visiteurs A / B) + somme des ln(taux A / taux B). La colonne « part de l'écart » répartit l'écart total entre ces termes ; la somme fait 100 %. Quand l'écart total est petit, les parts peuvent dépasser 100 % ou être négatives : deux facteurs se compensent. Exemple fictif : A a 5 % de visiteurs en moins mais convertit 3 % mieux de la fiche au panier ; l'écart d'achats vient de la portée, et la conversion le réduit.

## Rédaction des textes à rendre

Pas de tiret long dans les textes destinés au professeur. Utiliser les deux-points pour annoncer (« Portefeuille A : 5 000 € »), la virgule pour enchaîner (« avec garde-fou, soit 2 300 € ») et les parenthèses pour une incise. Le demi-tiret reste admis pour un intervalle (T1–T4).
