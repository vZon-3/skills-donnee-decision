# Indicateurs, scénarios, effet incrémental et leçons

Chargé à la demande depuis SKILL.md.

## Trois indicateurs de synthèse (cours, chapitre 2)

| Indicateur | Formule | Ce qu'il dit |
|---|---|---|
| Taux de passage | étape n / étape n − 1 | où le parcours se casse |
| Conversion globale | achats / visiteurs | l'efficacité de tout l'entonnoir |
| Valeur par visiteur | conversion globale × panier moyen | ce que rapporte un visiteur, pour comparer des segments de tailles différentes |
| CLV approchée | panier moyen × (1 + taux de réachat), ou le calcul donné par votre professeur | ce que vaut un client au-delà du premier achat |

Le professeur a laissé entendre que le segment au **CLV le plus élevé** mérite qu'on s'y concentre. Si sa formule exacte n'est pas dans vos fichiers, écrire l'approximation utilisée et la marquer « hypothèse ». Un segment au gros panier qui ne rachète pas et un segment au petit panier qui rachète souvent peuvent s'inverser selon l'horizon : calculer les deux lectures.

## Métrique, KPI et métrique de vanité (cours, chapitre 2)

- Une **métrique** mesure quelque chose ; un **KPI** est une métrique **reliée à un objectif**. Un KPI par étape AARRR, plusieurs métriques possibles.
- Une **métrique de vanité** monte sans que l'on sache quoi faire (exemple du cours : le nombre d'abonnés Instagram). Le professeur a prévenu qu'un piège de ce type était glissé dans un menu.
- La question qui tranche : **« si cette métrique bouge, est-ce que je sais quoi faire ? »** Si non, ce n'est pas un KPI.
- AIDA (attention, intérêt, désir, action) s'arrête à l'achat ; AARRR (Dave McClure) continue après, et l'ordre de ses étapes peut changer selon le modèle d'affaires.

## Lire une étape faible

L'étape la plus faible du segment cœur est la première candidate à une option. Mais vérifier deux choses avant de conclure : **le volume** (gagner 5 points sur une étape à 50 clients rapporte peu) et **la cause plausible** (un réachat faible peut venir d'achats faits pour un tiers ; aucune relance ne le changera). Écrire la cause comme une hypothèse réfutable.

Quand un seul passage baisse d'un trimestre à l'autre, lister les causes possibles avant d'agir, comme le cours l'a fait sur l'exemple d'un vendeur de bougies : confiance dans la page, prix, design ou appel à l'action, parcours, concurrents meilleurs, saison, effet de nouveauté qui s'épuise, mauvaise cible. « Sans le funnel, impossible de savoir où agir. »

**Ne pas confondre confiance et part de marché.** Une confiance très haute ne se convertit pas seule en clients : il faut aussi de la portée (acquisition). En 2026-2027, l'équipe qui avait la meilleure confiance du marché après le T2 restait dernière en marge, parce qu'elle recrutait moins que les autres. Vérifier les deux : confiance par segment **et** nouveaux clients (onglet Lisez-moi ou colonne « Client depuis »).

## La pression marketing, pas à pas

La pression marketing est le nombre de sollicitations reçues par client et par période, **tous scénarios cumulés** : chaque automatisation ajoutée s'additionne aux précédentes, qui restent actives.

1. **Compter les contacts par segment** : pour chaque scénario actif, combien de messages un client type du segment reçoit par mois (déclencheur × probabilité d'être concerné × messages par déclenchement).
2. **Lire les signaux de saturation** : taux de désabonnement e-mail par segment (synthèse), évolution de la confiance, plaintes. Un désabonnement qui monte d'un trimestre à l'autre est le signal le plus direct.
3. **Fixer un plafond par segment**, plus bas pour les segments qui attendent du respect et du contrôle, plus haut pour ceux qui cherchent les bonnes affaires, nul pour les non-abonnés. Le plafond est une **hypothèse de travail** : l'énoncé ne donne pas de seuil chiffré. Le justifier par le désabonnement observé et par « ce qu'ils attendent ».
4. **Arbitrer quand le plafond est dépassé** : priorité aux messages transactionnels et à ceux qui servent l'étape la plus faible ; supprimer les doublons entre scénarios ; laisser le client choisir la fréquence (le contrôle remonte dans la matrice).

Format de sortie :

| Segment | Contacts actuels / mois | Désabonnement (cellule) | Plafond proposé | Scénarios à retirer ou espacer | Justification |
|---|---|---|---|---|---|

## La carte des scénarios (livrable attendu au trimestre de la scénarisation)

Le cours demande que l'expérience soit **scénarisée avant d'être automatisée**. Une ligne par scénario :

| Scénario | Étape AARRR | Segment(s) | Déclencheur | Messages et délais | Condition de sortie | Priorité en cas de conflit |
|---|---|---|---|---|---|---|
| ex. post-achat | Rétention, recommandation | tous | commande validée | J0 confirmation, J+2 suivi, J+10 conseils, J+21 demande d'avis | avis déposé, désinscription | 2 (transactionnel d'abord) |

Puis **compter les messages reçus par un client type pendant une semaine chargée** (il achète, il a un panier ouvert, il est éligible à une réactivation…). C'est le test de « l'énigme des neuf messages » vue en cours : quand tous les scénarios se déclenchent en même temps, le client reçoit trop. La réponse du cours tient en trois mots : **un plafond, une hiérarchie, le choix du client**.

## Ce que les options d'envoi ont appris en 2026-2027 (associations observées, pas des causes)

- **Recruter avec consentement a mieux marché que d'acheter des contacts.** Les équipes qui ont pris un jeu-concours pour recruter des inscrits ont eu le plus de nouveaux clients. Une équipe qui a ajouté un fichier de contacts achetés n'a presque rien recruté de plus qu'une autre avec le jeu-concours seul, et le rapport de marché l'a relevé (article L34-5 du CPCE, risque de sanction CNIL).
- **Le contrôle laissé au client a accompagné les plus fortes hausses de confiance** : centre de préférences, conseils d'utilisation puis demande d'avis après l'achat. À l'inverse, les relances « jusqu'au rachat » ont accompagné une hausse plus faible.
- **La durée de conservation rattrape la réactivation.** Avec des données gardées 6 mois, les clients inactifs perdent leur historique : une relance après 90 jours sans achat arrive **avant** l'effacement. Croiser la récence du segment (skill `fichier-clients-simulation`) avec la politique de données.
- **Un segment qui achète pour un tiers rachète peu, quoi qu'on fasse.** Une relance unique n'a presque pas bougé le réachat d'un segment d'acheteurs de cadeaux. La rétention de ce type de segment passe plutôt par l'occasion (fêtes, anniversaires) que par la relance.

## Effet incrémental, pas CA attribué

Leçon du groupe témoin (cas « L'email qui marchait trop bien ») : un outil d'envoi s'attribue **toutes** les ventes qui suivent un message, y compris celles qui auraient eu lieu sans lui.

- **CA attribué** = ventes des clients qui ont reçu le message. Ce que montre le tableau de bord. Trompeur.
- **Effet incrémental** = (taux de conversion des exposés − taux de conversion du groupe témoin, tiré au hasard et non exposé) × nombre d'exposés. C'est le seul effet propre de l'action.
- **Coûts cachés** : une remise offerte à un client qui aurait acheté sans elle détruit de la marge ; la pression fait monter le désabonnement et baisser la confiance au trimestre suivant.
- **Conséquence pour les décisions** : face à une option de relance ou de scénario, demander « combien de ces ventes auraient eu lieu sans elle ? ». Un segment qui convertit déjà bien (fort taux ajout → achat) a peu à gagner d'une relance.
- **Les paniers abandonnés sont une valeur faciale, pas un gain possible.** « Paniers abandonnés × panier moyen » donne un montant impressionnant, mais la plupart de ces clients ne reviendront pas, et une partie de ceux qui reviennent l'auraient fait sans relance. Ne jamais l'écrire comme CA récupérable.
- **Comparer le repère de chiffre d'affaires aux seules ventes incrémentales.** Repère = coût trimestriel de l'option / panier moyen du segment = nombre d'achats **en plus, qui n'auraient pas eu lieu sans l'option**, pour que le CA supplémentaire égale le coût (le point mort en marge est plus élevé). Exemple fictif : une relance à 1 000 € par trimestre, sur un segment au panier de 40 €, doit provoquer 25 achats incrémentaux par trimestre ; si le segment abandonne 1 000 paniers, cela fait 2,5 % des paniers ramenés **en plus de ceux qui reviennent seuls**. Le calcul détaillé est dans le skill `grille-options-trimestre`.
- **Si le menu propose un groupe témoin ou une mesure**, c'est une option qui achète de l'information : elle vaut d'autant plus que les trimestres restants sont nombreux.
- **Une remise large paie des ventes qui auraient eu lieu sans elle.** Une promotion sur tout le site touche aussi les clients fidèles qui achètent au prix normal : son coût réel est la remise donnée à ceux-là, en plus du prix de l'option. Elle habitue aussi les clients à attendre la promotion.

## Pièges

- Confondre **achats** (commandes) et **clients**.
- Comparer des taux sans regarder les **volumes**.
- Ajouter des scénarios sans recompter la **pression cumulée**.
- Lire une hausse de ventes après une option comme son effet : sans groupe témoin, c'est une **corrélation**.
- Inventer l'effet chiffré d'une option : il est inconnu. Écrire « hypothèse » et ce qui la réfuterait.
