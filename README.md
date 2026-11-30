# Constraint Lab

Application d’apprentissage de la programmation par contraintes pour le Master DKAI. La première version couvre trois micro-leçons de la Session 1 et le premier exercice du TD/TP 1, **Map colouring**, avec ses deux questions.

## Lancer sur ordinateur

Depuis ce dossier, exécute `node serve.mjs` et ouvre [Constraint Lab en local](http://127.0.0.1:4173/). Node.js 20 ou plus récent suffit. Les sources de l’application sont dans `dist/` et s’exécutent directement en HTML, CSS et JavaScript. Le contenu, le moteur du graphe et le stockage sont dans des modules séparés.

Dans **TD officiels → Importer un pack JSON**, sélectionne `private/tdtp-s1-v1.json`. Les questions conservent leur formulation anglaise. Utilise le graphe pour essayer trois ou quatre couleurs. Le mode guidé propose des indices progressifs. Les deux modes permettent d’afficher la correction à la demande et de garder une note personnelle avec la case **J’ai rédigé ma réponse sur papier**.

La position dans le parcours, le graphe, les notes de TD et le mode choisi sont sauvegardés automatiquement sur l’appareil. Le pack est stocké dans IndexedDB. Les petits changements de progression sont écrits immédiatement dans le stockage local. **Progression → Exporter le bilan JSON** produit un rapport que tu peux joindre manuellement à une conversation ChatGPT.

## Héberger et installer sur iPhone

1. Pour GitHub Pages, publie uniquement le dossier `dist/` comme artefact statique avec GitHub Actions, ou son contenu à la racine d’un dépôt de publication dédié. Le dossier `private/` et les PDF restent sur tes appareils. Les chemins relatifs servent aussi sous `/nom-du-depot/`.
2. Ouvre l’adresse HTTPS de l’application dans Safari. Dans le menu de partage, sélectionne **Sur l’écran d’accueil** et confirme l’ajout.
3. Lance l’application depuis l’icône de l’écran d’accueil. Attends l’indication **Hors ligne disponible** et importe le pack depuis l’app Fichiers. Pour une mise à jour de l’application, ferme ses anciennes fenêtres après la première visite en ligne, puis rouvre-la.

## Packs et vérifications

- [Format des packs JSON](PACKS.md)
- [Couverture et supports pédagogiques](COVERAGE.md)
- `node --test tests/model.test.mjs` vérifie la validation et le moteur de coloration. En présence du pack privé, le test compte aussi les solutions avec trois et quatre couleurs.
- Avec Playwright et Chrome disponibles, `node tests/browser.mjs` vérifie le parcours, l’import, la mise à jour, la reprise hors connexion et l’export. Le test lance lui-même un serveur sous `/constraint-lab/`. Pour utiliser un WebKit Playwright déjà installé, définis `CONSTRAINT_LAB_BROWSER=webkit`.
