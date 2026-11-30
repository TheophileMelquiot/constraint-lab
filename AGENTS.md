# Constraint Lab

- Servir et déployer `dist/`. Conserver les fichiers de cours et les packs protégés dans les dossiers locaux prévus à cet effet.
- Utiliser le français dans les explications et respecter la notation des sources. Conserver les termes techniques et les énoncés officiels dans leur langue d’origine. Indiquer la source, la page et l’origine des corrections.
- Garder les identifiants stables et vérifier la version des packs. Toute nouvelle ressource statique doit figurer dans le cache de `dist/sw.js`. Incrémenter la version du cache à chaque modification livrée de l’application.
- Vérifier les moteurs avec `node --test tests/model.test.mjs` et les conditions de reprise avec `node tests/browser.mjs` lorsque Playwright et Chrome sont disponibles. Tester sur iPhone avant de confirmer la compatibilité réelle.
