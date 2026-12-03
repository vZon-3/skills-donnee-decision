---
name: aarrr-pression-marketing
description: Diagnostique un entonnoir AARRR (acquisition, activation, rétention, recommandation, revenu) par segment et la pression marketing (nombre de contacts par client, désabonnement), pour préparer les décisions de funnel, de scénarios d'e-mails et d'automatisation (trimestres 2 et 3 du business game « De la donnée à la décision », ou tout cas de marketing automation). Calcule les taux de passage, trouve l'étape la plus faible, relie chaque option à l'étape qu'elle touche, propose un plafond de contacts par segment et rappelle la différence entre effet incrémental (groupe témoin) et CA attribué. À utiliser dès qu'on parle d'entonnoir, de funnel, de taux de conversion, de réachat, de relance, de liste d'envoi, de fréquence d'envoi, de pression marketing, de désabonnement, de scénario post-achat ou de réactivation.
license: MIT
---

# Entonnoir AARRR et pression marketing

## Étape 1 : les taux de passage

Partir des volumes de l'onglet Entonnoir (ou de tout tableau d'étapes). Si le skill `fichier-clients-simulation` est installé, son script fait ce calcul avec les cellules : `node ../fichier-clients-simulation/scripts/analyse-classeur.mjs fichier.xlsx`.

| Étape AARRR | Étape du fichier type | Taux à calculer |
|---|---|---|
| Acquisition | Visiteurs → fiches produit vues | vues / visiteurs |
| Activation | Fiches vues → ajouts au panier → achats | ajouts / vues ; achats / ajouts |
| Rétention | Achats → réachats à 90 jours | réachats / achats |
| Recommandation (*referral*) | Achats → parrainages et avis | recommandations / achats |
| Revenu | Achats × panier moyen ; CA de la synthèse | CA, panier, CA par visiteur |

Toujours écrire la formule et les cellules (`C8/C7`), recalculer les taux affichés et signaler un écart.

## Étape 2 : l'étape la plus faible

Pour chaque segment, comparer chaque taux :

1. **à la moyenne des autres segments** (écart relatif) : c'est la faiblesse propre au segment ;
2. **au trimestre précédent** (fichiers successifs) : c'est la tendance, qui dit si les décisions passées agissent.

L'étape la plus faible du segment cœur est la première candidate à une option. Mais vérifier deux choses avant de conclure : **le volume** (gagner 5 points sur une étape à 50 clients rapporte peu) et **la cause plausible** (un réachat faible peut venir d'achats faits pour un tiers ; aucune relance ne le changera). Écrire la cause comme une hypothèse réfutable.

## Étape 3 : relier les options aux étapes

Pour chaque option du menu, remplir ce tableau. Une option qui ne touche pas l'étape faible du segment cœur doit se justifier autrement.

| Option | Étape AARRR touchée | Segments concernés (canal, newsletter) | Mécanisme supposé | Risque pour la confiance (matrice) | Mesure de l'effet |
|---|---|---|---|---|---|
| ex. relance de panier | Activation (ajout → achat) | abonnés joignables par e-mail ou SMS | rappel | contrôle, réactance | taux ajout → achat, avec groupe témoin |

Repères : une publicité agit surtout sur l'acquisition ; une relance de panier sur l'activation ; un e-mail de réachat ou un scénario post-achat sur la rétention ; un programme de parrainage sur la recommandation ; un prix dynamique ou une montée en gamme sur le revenu. **Une option e-mail ne touche que les abonnés** : regarder la part d'abonnés newsletter du segment.

## Étape 4 : la pression marketing et le plafond de contacts

La pression marketing est le nombre de sollicitations reçues par client et par période, **tous scénarios cumulés** : chaque automatisation ajoutée s'additionne aux précédentes, qui restent actives.

1. **Compter les contacts par segment** : pour chaque scénario actif, combien de messages un client type du segment reçoit par mois (déclencheur × probabilité d'être concerné × messages par déclenchement).
2. **Lire les signaux de saturation** : taux de désabonnement e-mail par segment (synthèse), évolution de la confiance, plaintes. Un désabonnement qui monte d'un trimestre à l'autre est le signal le plus direct.
3. **Fixer un plafond par segment**, plus bas pour les segments qui attendent du respect et du contrôle, plus haut pour ceux qui cherchent les bonnes affaires, nul pour les non-abonnés. Le plafond est une **hypothèse de travail** : l'énoncé ne donne pas de seuil chiffré. Le justifier par le désabonnement observé et par « ce qu'ils attendent ».
4. **Arbitrer quand le plafond est dépassé** : priorité aux messages transactionnels et à ceux qui servent l'étape la plus faible ; supprimer les doublons entre scénarios ; laisser le client choisir la fréquence (le contrôle remonte dans la matrice).

Format de sortie :

| Segment | Contacts actuels / mois | Désabonnement (cellule) | Plafond proposé | Scénarios à retirer ou espacer | Justification |
|---|---|---|---|---|---|

## Étape 5 : effet incrémental, pas CA attribué

Leçon du groupe témoin (cas « L'email qui marchait trop bien ») : un outil d'envoi s'attribue **toutes** les ventes qui suivent un message, y compris celles qui auraient eu lieu sans lui.

- **CA attribué** = ventes des clients qui ont reçu le message. Ce que montre le tableau de bord. Trompeur.
- **Effet incrémental** = (taux de conversion des exposés − taux de conversion du groupe témoin, tiré au hasard et non exposé) × nombre d'exposés. C'est le seul effet propre de l'action.
- **Coûts cachés** : une remise offerte à un client qui aurait acheté sans elle détruit de la marge ; la pression fait monter le désabonnement et baisser la confiance au trimestre suivant.
- **Conséquence pour les décisions** : face à une option de relance ou de scénario, demander « combien de ces ventes auraient eu lieu sans elle ? ». Un segment qui convertit déjà bien (fort taux ajout → achat) a peu à gagner d'une relance.
- **Les paniers abandonnés sont une valeur faciale, pas un gain possible.** « Paniers abandonnés × panier moyen » donne un montant impressionnant, mais la plupart de ces clients ne reviendront pas, et une partie de ceux qui reviennent l'auraient fait sans relance. Ne jamais l'écrire comme CA récupérable.
- **Comparer le repère de chiffre d'affaires aux seules ventes incrémentales.** Repère = coût trimestriel de l'option / panier moyen du segment = nombre d'achats **en plus, qui n'auraient pas eu lieu sans l'option**, pour que le CA supplémentaire égale le coût (le point mort en marge est plus élevé). Exemple fictif : une relance à 1 000 € par trimestre, sur un segment au panier de 40 €, doit provoquer 25 achats incrémentaux par trimestre ; si le segment abandonne 1 000 paniers, cela fait 2,5 % des paniers ramenés **en plus de ceux qui reviennent seuls**. Le calcul détaillé est dans le skill `grille-options-trimestre`.
- **Si le menu propose un groupe témoin ou une mesure**, c'est une option qui achète de l'information : elle vaut d'autant plus que les trimestres restants sont nombreux.

## Pièges

- Confondre **achats** (commandes) et **clients**.
- Comparer des taux sans regarder les **volumes**.
- Ajouter des scénarios sans recompter la **pression cumulée**.
- Lire une hausse de ventes après une option comme son effet : sans groupe témoin, c'est une **corrélation**.
- Inventer l'effet chiffré d'une option : il est inconnu. Écrire « hypothèse » et ce qui la réfuterait.

## Rédaction des textes à rendre

Pas de tiret long dans les textes destinés au professeur. Utiliser les deux-points pour annoncer (« Portefeuille A : 5 000 € »), la virgule pour enchaîner (« avec garde-fou, soit 2 300 € ») et les parenthèses pour une incise. Le demi-tiret reste admis pour un intervalle (T1–T4).
