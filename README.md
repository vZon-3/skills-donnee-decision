# Skills pour le business game « De la donnée à la décision »

Cinq skills (fichiers `SKILL.md` au format Agent Skills) pour Claude Code, Claude.ai et Codex, écrits pour la simulation du module S0023 (Marketing Automation & Data-Driven Marketing, Excelia). Ils sont **génériques** : aucune donnée ni aucun choix d'équipe, seulement la méthode. Chaque équipe les applique à ses propres fichiers.

Le cours le dit : analyser les données d'abord, l'IA ensuite, et ne jamais lui demander directement les décisions. Ces skills suivent cette règle : ils calculent, sourcent, contredisent et documentent, et laissent le choix aux humains.

| Skill | Ce qu'il fait | Outil fourni |
|---|---|---|
| [`fichier-clients-simulation`](fichier-clients-simulation/SKILL.md) | Lit un classeur de départ ou de trimestre (onglets Clients, Entonnoir, Synthèse par segment) : contrôle qualité, effectifs, RFM, confiance, canaux, newsletter, taux AARRR, écarts, avec les cellules citées. Compare avec un concurrent (portée ou conversion) et repère les clients inactifs au-delà d'une durée de conservation. | `scripts/analyse-classeur.mjs` (node, sans dépendance) |
| [`matrice-risque-personnalisation`](matrice-risque-personnalisation/SKILL.md) | Note une option selon les cinq principes (transparence, contrôle, explication, ouverture, recours humain) pour un segment, calcule la moyenne sans NA, applique la règle de lecture, relie chaque note aux trois freins et au RGPD, à l'AI Act et au DSA. Règles sur le recours humain, les garde-fous et le second segment. | `scripts/moyenne-matrice.mjs`, barème et repères juridiques |
| [`grille-options-trimestre`](grille-options-trimestre/SKILL.md) | Remplit la grille d'analyse des options, énumère et filtre les portefeuilles légaux, calcule enveloppe, non-dépensé, coût récurrent, poids au classement et repères de chiffre d'affaires en achats (ce ne sont pas des points morts en marge). | `scripts/portefeuilles.mjs`, menu du T1 en JSON |
| [`aarrr-pression-marketing`](aarrr-pression-marketing/SKILL.md) | Diagnostic de l'entonnoir et de la pression marketing (T2, T3) : taux de passage, étape la plus faible, lien option → étape, plafond de contacts, effet incrémental face au CA attribué. | Aucun |
| [`journal-prompts-simulation`](journal-prompts-simulation/SKILL.md) | Documente chaque prompt au format demandé (prompt, réponse, gardé, modifié, rejeté, pourquoi), en version courte et en version technique. | gabarits Markdown et tableur |

## Prérequis

- Pour les scripts : [Node.js](https://nodejs.org) 18 ou plus. Aucune installation de paquet (`npm install` inutile).
- Vérifier : `node --version`.

## Installation

Télécharger le dépôt (bouton **Code → Download ZIP**, ou `git clone`), puis copier les dossiers des skills voulus.

### Claude Code

Skills personnels, disponibles dans tous les projets :

```powershell
# Windows (PowerShell), depuis le dossier du dépôt
New-Item -ItemType Directory -Force "$HOME\.claude\skills" | Out-Null
Copy-Item -Recurse -Force fichier-clients-simulation, matrice-risque-personnalisation, grille-options-trimestre, aarrr-pression-marketing, journal-prompts-simulation "$HOME\.claude\skills\"
```

```bash
# macOS / Linux
mkdir -p ~/.claude/skills && cp -R fichier-clients-simulation matrice-risque-personnalisation grille-options-trimestre aarrr-pression-marketing journal-prompts-simulation ~/.claude/skills/
```

Ou seulement pour un projet : copier les dossiers dans `.claude/skills/` à la racine du projet. Relancer Claude Code ; les skills se déclenchent seuls selon leur description, ou à la demande (« utilise le skill matrice-risque-personnalisation »).

### Codex (CLI OpenAI)

Codex lit les skills au même format dans `~/.codex/skills/` (ou `$CODEX_HOME/skills/`) :

```bash
mkdir -p ~/.codex/skills && cp -R fichier-clients-simulation matrice-risque-personnalisation grille-options-trimestre aarrr-pression-marketing journal-prompts-simulation ~/.codex/skills/
```

L'emplacement peut varier selon la version de Codex : vérifier sa documentation. À défaut, ajouter au fichier `AGENTS.md` du projet une ligne par skill, par exemple : « Pour remplir la matrice du risque, suis `skills/matrice-risque-personnalisation/SKILL.md`. »

### Claude.ai (application web ou de bureau)

1. Zipper **un dossier de skill** (le zip doit contenir le dossier, avec `SKILL.md` dedans) :
   ```powershell
   Compress-Archive -Path matrice-risque-personnalisation -DestinationPath matrice-risque-personnalisation.zip
   ```
2. Dans Claude.ai : **Paramètres → Capacités → Skills → Importer un skill**, choisir le zip. L'exécution de code doit être activée pour les scripts.
3. Recommencer pour chaque skill.

## Exemples d'usage

```bash
node fichier-clients-simulation/scripts/analyse-classeur.mjs "MON-EQUIPE-situation-de-depart.xlsx"
node matrice-risque-personnalisation/scripts/moyenne-matrice.mjs "Relance du panier" 4 2 NA 3 3
node grille-options-trimestre/scripts/portefeuilles.mjs grille-options-trimestre/references/menu-exemple-T1.json --top 10 --paniers "Segment A=50,Segment B=25"
node fichier-clients-simulation/scripts/analyse-classeur.mjs "NOTRE-fichier.xlsx" --comparer "CONCURRENT-fichier.xlsx"
```

Dans Claude Code ou Codex, il suffit souvent de demander : « Diagnostique notre fichier de départ », « Remplis la matrice pour la relance de panier, du point de vue de tel segment », « Liste les portefeuilles qui tiennent dans l'enveloppe sans prix dynamique », « Ajoute ce prompt au journal ».

## Limites

- Les **notes de matrice** sont des jugements argumentés, pas des mesures. Les **effets des options** sur le marché sont inconnus : aucun skill ne les invente.
- Les **repères juridiques** sont pédagogiques, pas un avis juridique.
- Les **menus des trimestres 2 à 4** ne sont pas inclus : ils sont dévoilés en cours. Les saisir dans le JSON de la grille.
- Les scripts n'affichent **aucune ligne client individuelle**. Ne publiez pas vos fichiers clients.

## Contribuer

Une erreur, une amélioration ? Ouvrez une *issue* ou une *pull request*. Chaque skill suit la méthode du skill officiel [`skill-creator`](https://github.com/anthropics/skills/tree/main/skills/skill-creator) d'Anthropic : une description qui dit quand le déclencher, des instructions courtes, les détails dans `references/`, le code déterministe dans `scripts/`.

## Licence

[MIT](LICENSE) : libre d'utiliser, de modifier et de redistribuer, en gardant la mention de copyright.

## Rédaction des textes à rendre

Tous les skills appliquent la même règle : pas de tiret long dans les textes destinés au professeur. Deux-points pour annoncer, virgule pour enchaîner, parenthèses pour une incise ; le demi-tiret reste admis pour un intervalle (T1–T4).
