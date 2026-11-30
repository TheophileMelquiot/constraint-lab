# Packs pédagogiques privés

La version 1 du format prend en charge des TD ou TP papier, des questions ouvertes, des tableaux et des activités interactives facultatives. L’application valide le fichier avant de l’enregistrer. Un pack est un JSON UTF‑8 de 5 Mo maximum.

| Niveau | Champs |
| --- | --- |
| Pack | `schemaVersion` fixé à `1`, `id` stable, `version` entière croissante, `session`, `title`, `exercises`. `intro` et `toolbox` (liste de textes) sont facultatifs. |
| Exercice | `id` stable, `number` d’origine, `title`, `prompt`, `source`, `prerequisites` sous forme de liste d’identifiants de leçon, `questions`. Champs facultatifs `graph`, `table`, `context` (texte après le tableau) et `lab`. Pour une consigne de projet non numérotée, utiliser `kind: "project"` et omettre `number`. |
| Question | `id` stable, `number` d’origine, `prompt`, `help`, liste de un à quatre `hints`, `solution` sous forme de paragraphes, `checklist`, `correctionOrigin` valant `official` ou `generated`. `officialHint` est facultatif. |
| Graphe | `nodes` avec `id` entier de 1 à 999, `label` et coordonnées entières `x`, `y` dans un carré logique de 320 unités, comprises entre 18 et 302. `edges` liste les paires d’identifiants distincts et chaque arête apparaît une seule fois. |
| Tableau | `caption` et `rows` (liste de lignes de texte de même longueur). `headers` contient les en-têtes facultatifs et `rowHeaders: true` donne le rôle d’en-tête à la première cellule de chaque ligne. |

Les activités `lab` disponibles sont `latin` avec `order` (2 à 6), `packing` avec `sizes` et `capacity` pour deux bacs, et `sequence` avec `classes` (quota `count`, options binaires `options` pour A et B) et `windows` (`option` indexée à partir de 0, `width`, `max`). Les affectations sont sauvegardées avec le brouillon de l’exercice. Utiliser un nouvel identifiant d’exercice si ses anciennes affectations n’ont plus de sens avec les nouvelles données.

Les identifiants de packs, exercices et questions utilisent des lettres minuscules, chiffres et tirets. Les identifiants d’exercice doivent être uniques dans le pack et ceux des questions uniques dans chaque exercice. L’ordre des listes détermine l’ordre à l’écran.

## Préparer un nouveau pack depuis les PDF

1. Relever le numéro de session, la référence et la page pour chaque exercice. Comparer les fichiers pour repérer les doublons et relever les dépendances avant de découper en questions.
2. Transcrire les énoncés, hypothèses, notations et sous-questions dans leur langue originale. Vérifier visuellement les données extraites des figures et tableaux.
3. Rédiger l’aide et les indices en français, puis une correction et sa grille. Renseigner `official` uniquement lorsque le professeur a fourni la correction utilisée. Associer les prérequis déjà disponibles par identifiant.
4. Laisser le fichier dans `private/` et le transférer vers l’app Fichiers de l’iPhone. Importer le JSON dans **TD officiels** et contrôler l’exercice, les questions et leurs références.

Pour corriger ou compléter un pack, conserver les identifiants existants et augmenter `version`. L’import met à jour le contenu de ce pack et la progression reste associée aux mêmes identifiants. Donner un nouvel identifiant à une question dont le sujet change substantiellement.
