# Packs pédagogiques privés

La version 1 du format prend en charge des TD ou TP papier, des questions ouvertes et un graphe de coloration facultatif. L’application valide le fichier avant de l’enregistrer. Un pack est un JSON UTF‑8 de 5 Mo maximum.

| Niveau | Champs |
| --- | --- |
| Pack | `schemaVersion` fixé à `1`, `id` stable, `version` entière croissante, `session`, `title`, `exercises` |
| Exercice | `id` stable, `number` d’origine, `title`, `prompt`, `source`, `prerequisites` sous forme de liste d’identifiants de leçon, `questions`, `graph` facultatif |
| Question | `id` stable, `number` d’origine, `prompt`, `help`, liste de un à quatre `hints`, `solution` sous forme de paragraphes, `checklist`, `correctionOrigin` valant `official` ou `generated` |
| Graphe | `nodes` avec `id` entier de 1 à 999, `label` et coordonnées entières `x`, `y` dans un carré logique de 320 unités, comprises entre 18 et 302. `edges` liste les paires d’identifiants distincts et chaque arête apparaît une seule fois. |

Les identifiants de packs, exercices et questions utilisent des lettres minuscules, chiffres et tirets. Les identifiants d’exercice doivent être uniques dans le pack et ceux des questions uniques dans chaque exercice. L’ordre des listes détermine l’ordre à l’écran.

## Préparer un nouveau pack depuis les PDF

1. Relever le numéro de session, la référence et la page pour chaque exercice. Comparer les fichiers pour repérer les doublons et relever les dépendances avant de découper en questions.
2. Transcrire les énoncés, hypothèses, notations et sous-questions dans leur langue originale. Vérifier visuellement les données extraites des figures et tableaux.
3. Rédiger l’aide et les indices en français, puis une correction et sa grille. Renseigner `official` uniquement lorsque le professeur a fourni la correction utilisée. Associer les prérequis déjà disponibles par identifiant.
4. Laisser le fichier dans `private/` et le transférer vers l’app Fichiers de l’iPhone. Importer le JSON dans **TD officiels** et contrôler l’exercice, les questions et leurs références.

Pour corriger ou compléter un pack, conserver les identifiants existants et augmenter `version`. L’import met à jour le contenu de ce pack et la progression reste associée aux mêmes identifiants. Donner un nouvel identifiant à une question dont le sujet change substantiellement.
