# Gabarits du journal des prompts

## 1. Version courte (à coller dans la fiche de décision)

```markdown
| ID | Question posée à l'IA | Réponse (en bref) | Gardé | Modifié | Rejeté | Pourquoi |
|---|---|---|---|---|---|---|
| P-T<n>-01 | | | | | | |
| P-T<n>-02 | | | | | | |
| Usages mineurs | reformulation, orthographe | sans objet | sans objet | sans objet | sans objet | sans influence sur les choix |
```

## 2. Version technique (annexe, une fiche par prompt)

```markdown
### P-T<n>-<nn> · <titre court>

- **Date et heure** : AAAA-MM-JJ HH:MM
- **Trimestre** : T<n>
- **Question** : <ce que l'équipe cherchait à savoir>
- **ID du débat** : <si la réponse répond à une autre entrée, sinon : aucun>
- **Plateforme** : <Claude.ai / Claude Code / ChatGPT / Codex / ...>
- **Modèle et version** : <tel qu'affiché, ou « non exposé »>
- **Agent ou rôle** : <extracteur, calculateur, contradicteur, auditeur, synthèse...>
- **Prompt exact** :
  > <copier ici, sans résumer>
- **Paramètres disponibles** : <température, mode, outils activés, ou « non exposés »>
- **Sources fournies** : <fichier · version ou date · SHA-256 (16 premiers caractères)>
- **Format demandé** : <tableau, JSON, liste...>
- **Réponse** : <lien ou extrait ; texte intégral en annexe si long>
- **Tests indépendants** : <recalcul, relecture de l'énoncé p. X, autre IA à l'aveugle...>
- **Gardé** : <...>
- **Modifié** : <... et comment>
- **Rejeté** : <...>
- **Motif** : <pourquoi, avec la source qui tranche>
- **Destination** : <matrice ligne X / grille ligne Y / fiche partie Z / nulle part>
```

## 3. Version tableur (une ligne par prompt)

En-têtes, séparateur `;` :

```
ID;Date;Trimestre;Question;ID_debat;Plateforme;Modele;Role;Prompt_exact;Parametres;Sources_SHA256;Format;Reponse;Tests_independants;Garde;Modifie;Rejete;Motif;Destination
```

## 4. Exemple rempli (fictif, pour montrer le niveau attendu)

| ID | Question posée à l'IA | Réponse (en bref) | Gardé | Modifié | Rejeté | Pourquoi |
|---|---|---|---|---|---|---|
| P-T1-04 | Contredire notre note « Contrôle = 4 » pour la relance de panier, du point de vue du segment cible. | Le SMS après l'e-mail ne laisse pas choisir le canal ; note proposée 2. | L'argument du canal imposé | Note ramenée à 3, pas 2 | La référence à un article de loi inexistant | Le garde-fou « une seule relance » retire le SMS ; l'article cité n'existe pas dans le RGPD (vérifié). |
