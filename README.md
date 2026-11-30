# Constraint Lab

Application d’apprentissage de la programmation par contraintes pour le Master DKAI. Le cours propose trois micro-leçons sur les bases et sept sur la modélisation. Les packs privés couvrent le premier exercice du TD/TP 1 et les 12 questions du TD 2, avec sa consigne de projet M2.


https://theophilemelquiot.github.io/constraint-lab/

## Lancer sur ordinateur

Depuis ce dossier, exécute `node serve.mjs` et ouvre [Constraint Lab en local](http://127.0.0.1:4173/). Node.js 20 ou plus récent suffit. Les sources de l’application sont dans `dist/` et s’exécutent directement en HTML, CSS et JavaScript. Le contenu, le moteur du graphe et le stockage sont dans des modules séparés.

Dans **TD officiels → Importer un pack JSON**, sélectionne `private/tdtp-s1-v1.json` ou `private/td-s2-v1.json` depuis ton appareil. Les questions conservent leur formulation anglaise. Tu peux manipuler le graphe de coloration, un carré latin, la répartition des objets et l’ordre des voitures. Le mode guidé propose des indices progressifs. Les deux modes permettent d’afficher la correction à la demande et de garder une note personnelle avec la case **J’ai rédigé ma réponse sur papier**.

La position dans le parcours, le graphe, les notes de TD et le mode choisi sont sauvegardés automatiquement sur l’appareil. Le pack est stocké dans IndexedDB. Les petits changements de progression sont écrits immédiatement dans le stockage local. **Progression → Exporter le bilan JSON** produit un rapport que tu peux joindre manuellement à une conversation ChatGPT.

## Héberger et installer sur iPhone

1. Sur le dépôt GitHub du projet, le workflow `static.yml` publie `dist/` sur GitHub Pages après chaque push sur `main`. Les chemins relatifs fonctionnent sous `/constraint-lab/`. Le dossier `private/` et les PDF restent sur tes appareils.
2. Ouvre l’adresse HTTPS de l’application dans Safari. Dans le menu de partage, sélectionne **Sur l’écran d’accueil** et confirme l’ajout.
3. Lance l’application depuis l’icône de l’écran d’accueil. Attends l’indication **Hors ligne disponible** et importe le pack depuis l’app Fichiers. Pour une mise à jour de l’application, ferme ses anciennes fenêtres après la première visite en ligne, puis rouvre-la.

## Packs et vérifications

- [Format des packs JSON](PACKS.md)
- [Couverture et supports pédagogiques](COVERAGE.md)
- `node --test tests/*.test.mjs` vérifie les moteurs et la validation. En présence des packs privés, les tests vérifient aussi les données et dénombrements des exercices intégrés.
- Avec Playwright, Chrome et les deux packs privés disponibles, `node tests/browser.mjs` vérifie le parcours, l’import, la mise à jour, la reprise hors connexion et l’export. Le test lance lui-même un serveur sous `/constraint-lab/`. Pour utiliser un WebKit Playwright déjà installé, définis `CONSTRAINT_LAB_BROWSER=webkit`.
