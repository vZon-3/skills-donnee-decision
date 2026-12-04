---
name: aarrr-pression-marketing
description: Diagnostique un entonnoir AARRR par segment (taux de passage, conversion, CLV, étape faible, KPI contre métrique de vanité) et la pression marketing (contacts par client, désabonnement, carte des scénarios, plafond), avec l'effet incrémental. À utiliser pour les décisions de funnel, de scénarios d'e-mails et d'automatisation.
license: MIT
---

# Entonnoir AARRR et pression marketing

Indicateurs, pression pas à pas, carte des scénarios, effet incrémental, leçons 2026-2027 et pièges : `references/indicateurs-et-lecons.md`. Le lire pour une décision de scénario, de liste d'envoi ou de relance.

## Étape 1 : les taux de passage

Le script du skill `fichier-clients-simulation` les calcule avec les cellules : `node ../fichier-clients-simulation/scripts/analyse-classeur.mjs fichier.xlsx --sections entonnoir`.

| Étape AARRR | Étape du fichier type | Taux |
|---|---|---|
| Acquisition | Visiteurs → fiches vues | vues / visiteurs |
| Activation | Fiches vues → paniers → achats | ajouts / vues ; achats / ajouts |
| Rétention | Achats → réachats à 90 jours | réachats / achats |
| Recommandation | Achats → parrainages et avis | recommandations / achats |
| Revenu | Achats × panier moyen | CA, panier, CA par visiteur |

Ajouter la conversion globale (achats / visiteurs) et une CLV approchée (panier × (1 + réachat), marquée « hypothèse » si le professeur n'a pas donné sa formule). Un KPI est une métrique reliée à un objectif : « si elle bouge, est-ce que je sais quoi faire ? ». Sinon, c'est une métrique de vanité.

## Étape 2 : l'étape la plus faible

Comparer chaque taux à la moyenne des autres segments (faiblesse propre) et au trimestre précédent (tendance). Avant de conclure, vérifier **le volume** et **la cause plausible** (un réachat faible peut venir d'achats pour un tiers). Une confiance haute ne fait pas une part de marché : regarder aussi les nouveaux clients.

## Étape 3 : relier les options aux étapes

| Option | Étape AARRR touchée | Segments concernés (canal, newsletter) | Mécanisme supposé | Risque pour la confiance | Mesure de l'effet |
|---|---|---|---|---|---|

Repères : publicité → acquisition ; relance de panier → activation ; réachat et post-achat → rétention ; parrainage et avis → recommandation ; prix, coffrets → revenu. **Une option e-mail ne touche que les abonnés.** Une option qui ne touche pas l'étape faible du segment cœur doit se justifier autrement.

## Étape 4 : la pression et la carte des scénarios

Compter les messages par segment et par mois, **tous scénarios cumulés** (les anciens restent actifs) ; lire le désabonnement ; fixer un plafond par segment (hypothèse de travail, à justifier). Faire la carte des scénarios (déclencheur, messages et délais, sortie, priorité) et compter ce que reçoit un client type pendant une semaine chargée. Réponse du cours au trop-plein : **un plafond, une hiérarchie, le choix du client**.

## Étape 5 : effet incrémental, pas CA attribué

Effet incrémental = (conversion des exposés − conversion d'un groupe témoin) × exposés. Le CA attribué par un outil d'envoi compte aussi les ventes qui auraient eu lieu sans lui. Toujours demander : « combien de ces ventes auraient eu lieu sans l'option ? ». Les paniers abandonnés sont une valeur faciale, pas du CA récupérable.

Ne jamais inventer l'effet chiffré d'une option : écrire « hypothèse » et ce qui la réfuterait.

Rédaction : pas de tiret long dans les textes rendus (deux-points, virgule ou parenthèses).
