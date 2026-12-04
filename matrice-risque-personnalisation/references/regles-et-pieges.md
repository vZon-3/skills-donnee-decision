# Règles de notation, options pièges et rigueur

Chargé à la demande depuis SKILL.md.

## 1. Quatre règles qui évitent les reproches les plus fréquents

1. **Le recours humain des automatisations dépend du service client retenu.** Ne pas mettre NA par défaut sur les recommandations, la relance, le prix ou le réachat : la question « puis-je parler à une personne si cela se passe mal ? » s'y pose (contester un prix, demander « comment le saviez-vous ? »). Noter selon l'option de service client choisie dans la même matrice : chatbot seul → 1 ; un humain aux horaires de bureau → recours réel mais borné, autour de 3 (moins pour un segment qui achète le soir, hypothèse à déclarer) ; humains plus disponibles → 4 ou 5. C'est ce qui relie les lignes de la matrice entre elles. Un NA reste possible quand il s'argumente en une phrase.
2. **Un garde-fou ne fait monter que les principes qu'il touche.** L'énoncé dit qu'un garde-fou laisse au client « de la transparence ou du contrôle ». Faire la correspondance avant de changer une note :

   | Garde-fou type | Principes qui peuvent monter | Principes qui ne bougent pas |
   |---|---|---|
   | expliquer la suggestion, expliquer le but | explication, transparence | contrôle, ouverture, recours humain |
   | une seule relance | contrôle (moins d'insistance), au plus d'un point | explication, ouverture |
   | le client choisit la fréquence | contrôle | ouverture, recours humain |

   Une moyenne qui franchit le seuil de 3 grâce à un principe que le garde-fou ne touche pas est une note gonflée : le correcteur la repère.
3. **Un second segment servi = une seconde matrice** (énoncé, « Lire la matrice »). Si une option est justifiée dans la grille par un autre segment que la cible, la ligne de matrice de ce segment doit exister. Sinon la fiche de décision cite une ligne qui n'existe pas. Garder **une seule matrice par segment** : les mêmes notes dans tous les livrables.
4. **Toute cellule à 1 ou 2 sur une option retenue se justifie par écrit**, même si la moyenne dépasse 3 : « Cellule <principe> = 2 : <ce qui reste faible>. Nous gardons l'option parce que <gain attendu, segment, seuil>. Garde-fou impossible ou insuffisant parce que <...>. »

## 2. Repérer une option piège dans un menu

Chaque menu de trimestre contient des options tentantes qui abîment la confiance ou exposent juridiquement (le professeur l'annonce : « piège », « je l'ai fait exprès »). Avant de noter, passer chaque option à ces quatre questions :

1. **Le client peut-il sortir aussi facilement qu'il est entré ?** Résiliation par courrier, relances sans fin, case pré-cochée : contrôle à 1.
2. **Le client a-t-il consenti à ce contact ou à cet usage ?** Contacts achetés, cookies tiers, données achetées : transparence et contrôle bas, frein juridique.
3. **Une personne répond-elle de ce qui part ?** Agent IA autonome, chatbot seul : recours humain à 1.
4. **L'option dit-elle vrai ?** Avis filtrés, campagne « responsable » sans preuve, prix personnalisé non signalé : transparence et explication basses.

Une option qui coche une de ces cases peut rester rentable à court terme : c'est exactement le « piège du premier trimestre » décrit par l'énoncé. Dans l'édition 2026-2027, la confiance n'a jamais baissé dans le moteur, mais le professeur retire des points à la main selon le raisonnement, et le rapport de marché signale ces choix. Les exemples types et leurs repères légaux sont dans `references/bareme-et-reperes.md`, section 4.

## 3. Pourquoi la matrice compte en euros

À partir du T3, le score de classement affiché vaut **marge cumulée + 5 000 € par point de confiance moyenne au-dessus de 70**. Un point de confiance sur un segment vaut donc environ 1 250 € (quatre segments). Une option qui fait perdre la confiance d'un segment cœur coûte au classement, même si elle rapporte du CA. La matrice n'est pas un exercice de conformité : elle estime le risque sur une part du score qui, en fin de partie, peut séparer plusieurs rangs (en 2026-2027, le bonus de confiance a fait passer une équipe de la 7e à la 5e place au T3). Le skill `grille-options-trimestre` en fait le calcul.

## 4. Règles de rigueur

- **Les notes sont des jugements argumentés, pas des mesures.** Ne jamais présenter une note comme un effet du moteur de simulation, que personne ne connaît.
- **Séparer** fait observé (énoncé, page ; fichier, cellule), hypothèse (comment le segment réagira) et recommandation provisoire.
- **Noter du point de vue du segment, pas de l'entreprise.** « Ça rapporte » n'est pas un argument de matrice ; il va dans la grille d'analyse des options.
- **Chercher la cellule basse.** Une matrice sans aucun 1 ou 2 est suspecte : le contradicteur doit pouvoir dire quelle cellule il attaquerait.
- **Ne pas aligner la réponse moyenne.** Si plusieurs IA ou membres notent, chacun note seul d'abord, puis on confronte les écarts de plus d'un point.
- **Les repères juridiques sont pédagogiques**, pas un avis juridique. Citer l'article, pas une interprétation inventée.
