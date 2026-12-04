# Lecture détaillée du rapport et du classeur

Chargé à la demande depuis SKILL.md.

## 1. Ce que le rapport du script contient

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
7. **Trajectoire** (fichiers de trimestre, onglet Historique) : marge, marge cumulée, coût des décisions actives avec contrôle de récurrence (✓ si le coût égale la somme des décisions prises depuis le T1), confiance moyenne et par segment, **score selon la formule des rapports** (marge cumulée + 5 000 € par point de confiance moyenne au-dessus de 70), et hausse de confiance de chaque segment, trimestre après trimestre.
8. **Décisions actives** (onglet Décisions) : coût par trimestre de décision et par segment.
9. **Comparaison avec un autre classeur** (`--comparer`) : pour chaque segment, l'écart d'achats est décomposé entre la **portée** (visiteurs) et chaque **taux de conversion** jusqu'à l'achat, avec la part de l'écart due à chacun.

## 2. Pièges

- **Le CA 12 mois de l'onglet Clients n'est pas le CA trimestriel de la synthèse.** Ne pas additionner les deux bases.
- **Les achats de l'entonnoir sont des commandes, pas des clients.** Un segment peut compter plus de clients que d'achats sur la période, ou l'inverse.
- **La somme des parts de marché ne fait pas 100 %** : chaque ligne est la part de l'entreprise dans un segment du marché, le reste appartient aux concurrents.
- **Une confiance moyenne identique partout au départ** (70 sur 100 selon l'énoncé) ne dit rien ; c'est son évolution d'un trimestre à l'autre qui compte. Comparer les fichiers successifs.
- **Les clients perdus ne sont plus des clients.** Dans un fichier de trimestre, les compter fausse l'effectif, la récence et la confiance du segment.
- **La confiance déclarée (onglet Clients) peut différer de quelques points de la synthèse** : la synthèse donne la confiance du segment retenue par le moteur, l'onglet Clients une déclaration client par client. Citer la synthèse (colonne « après ») pour le classement. Un écart de plus de 5 points mérite une vérification : lit-on bien la colonne « après » ?
- **Toutes les données ne se valent pas** (rappel du cours, annoncé comme question d'examen) : on retient celles qui prédisent le comportement, choisies grâce aux modèles scientifiques, à la littérature et à l'expérience. Une colonne n'est pas utile parce qu'elle existe.
- **Ne rien inventer** : ni la formule du marché, ni les effets des options. Le fichier décrit le passé, pas la réaction future.

## 3. Comparer deux trimestres

Lancer `--comparer` avec le fichier du trimestre précédent pour la décomposition portée / conversion, et `--json` sur chaque fichier pour comparer segment par segment : effectif, confiance, part de marché, taux de passage. Toute variation se cite avec les deux cellules (`T1!C5` → `T2!C5`).

## 4. Comparer les sept entreprises (fichiers de trimestre)

Le professeur donne aussi les classeurs des concurrents. Les lire tous révèle ce que le marché récompense, mieux qu'un seul fichier :

1. **Lancer le script sur chaque classeur** (`--json`) et mettre dans un tableau, par entreprise : rang, score, marge, coût des décisions, confiance par segment, nouveaux clients (onglet Lisez-moi), décisions de l'onglet Décisions.
2. **Rapprocher les décisions des résultats.** Exemple de lecture faite en 2026-2027 : les entreprises qui avaient choisi une même option de recrutement avaient toutes plus de nouveaux clients que celles qui ne l'avaient pas prise. Une association sur sept entreprises n'est pas une preuve : l'écrire « association observée », avec le contre-exemple éventuel.
3. **Tester la lecture du moteur.** Comparer la hausse de confiance d'un segment d'un trimestre à l'autre chez toutes les entreprises. Si elle se répète puis s'ajoute partout, les effets des décisions actives s'accumulent ; si une entreprise décroche, chercher la décision qui la distingue.
4. **Lire la rubrique « Ce que le marché a relevé » des rapports PDF.** Elle signale les choix contestables (par exemple un fichier de contacts achetés sans consentement, au regard de l'article L34-5 du Code des postes et des communications électroniques). C'est la source la plus directe sur ce que le professeur sanctionne.

## 5. Lire le rapport de marché avec le classeur

Le rapport PDF de chaque trimestre résume le classeur : rang, marge, confiance par segment avant et après, décisions actives, et parfois ce que le marché a relevé. Le classeur permet de **vérifier** chaque chiffre du rapport ; le rapport donne ce que le classeur ne dit pas (rang, formule du score, remarques).

## 6. Lire la décomposition portée / conversion

Achats = visiteurs × taux de passage successifs, donc ln(achats A / achats B) = ln(visiteurs A / B) + somme des ln(taux A / taux B). La colonne « part de l'écart » répartit l'écart total entre ces termes ; la somme fait 100 %. Quand l'écart total est petit, les parts peuvent dépasser 100 % ou être négatives : deux facteurs se compensent. Exemple fictif : A a 5 % de visiteurs en moins mais convertit 3 % mieux de la fiche au panier ; l'écart d'achats vient de la portée, et la conversion le réduit.
