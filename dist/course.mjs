import { modellingLessons } from './session2.mjs';

const foundations = [
  {
    id: 's1-combinatorial-problems', title: 'Pourquoi la programmation par contraintes ?',
    term: 'Combinatorial Problems', minutes: 3, source: 'Course Notes 1, p. 2–4 · CM 1, diapos 8–11',
    intro: 'Au stand, il faut affecter une personne à chaque poste. Certaines personnes ne sont pas disponibles et chacune ne peut tenir qu’un poste à la fois. Comment décrire toutes les affectations possibles ?',
    steps: [
      { title: 'Compter les candidats', text: 'Avant de tenir compte des règles, chaque poste peut être tenu par n’importe laquelle des personnes disponibles. Modifie le nombre de postes et d’options pour voir comment le nombre d’affectations grandit.', lab: 'power' },
      { title: 'Formuler le problème', text: 'Avec n décisions indépendantes de d options chacune, il existe dⁿ affectations candidates. On parle de Combinatorial Explosion quand ce nombre devient très grand dès que n augmente.', detail: 'Une version décisionnelle demande s’il existe une affectation qui respecte toutes les règles. Une version d’optimisation cherche la meilleure affectation parmi celles qui respectent les règles.' },
      { title: 'Faire le calcul', text: 'Pour quatre postes et trois options par poste, on a 3 × 3 × 3 × 3 = 81 affectations avant de vérifier les contraintes.', question: 'Avec cinq décisions et quatre options par décision, combien de candidats faut-il considérer avant les contraintes ?', options: ['20', '625', '1 024'], answer: 2, feedback: ['4 × 5 compte les options séparément. Il faut les combiner en multipliant par 4 à chaque décision.', '625 = 5⁴. La base est le nombre d’options par décision, donc 4.', 'Chaque décision multiplie le nombre de candidats par 4. On obtient 4⁵ = 1 024.'] }
    ]
  },
  {
    id: 's1-constraint-network', title: 'Variables, domaines et contraintes',
    term: 'Constraint Network', minutes: 5, source: 'Course Notes 1, p. 4–5 · CM 1, diapos 11–14',
    intro: 'Deux salles voisines doivent accueillir des activités différentes. Pour représenter le problème, il faut écrire ce que tu choisis, les options possibles et la règle qui relie ces choix.',
    steps: [
      { title: 'Décrire les choix', text: 'Une Decision Variable représente un choix à faire. Son Domain contient les valeurs possibles. Dans cet exemple, A et B représentent les deux salles et chaque domaine contient trois activités, numérotées de 1 à 3.', lab: 'pair' },
      { title: 'Écrire la règle', text: 'Un Constraint Network est un triplet N = (X, D, C), où X contient les variables, D donne leurs domaines et C contient les contraintes. Une contrainte a un scope var(c), la liste de variables concernées, et une relation rel(c), l’ensemble des tuples autorisés.', detail: 'En intension, on écrit A ≠ B. En extension, avec trois valeurs, on écrit {(1,2), (1,3), (2,1), (2,3), (3,1), (3,2)} pour le scope (A, B).' },
      { title: 'Lire une contrainte', text: 'Les positions d’un tuple suivent l’ordre du scope. Pour (A, B), le tuple (1, 3) signifie A = 1 et B = 3.', question: 'Which tuple satisfies A ≠ B for the scope (A, B)?', options: ['(1, 1)', '(2, 2)', '(3, 1)'], answer: 2, feedback: ['A et B valent tous les deux 1. La règle demande deux valeurs différentes.', 'A et B valent tous les deux 2. Ce tuple est exclu.', 'A prend 3 et B prend 1. Les deux valeurs sont distinctes.'] }
    ]
  },
  {
    id: 's1-csp', title: 'Reconnaître une solution',
    term: 'Constraint Satisfaction Problem', minutes: 3, source: 'Course Notes 1, p. 5–6 · CM 1, diapo 12',
    intro: 'Une affectation partielle peut respecter les règles qu’on peut déjà vérifier. Pour avoir une solution, il faut encore attribuer une valeur à chaque variable.',
    steps: [
      { title: 'Essayer une affectation', text: 'Donne une valeur à A, puis choisis une valeur pour B. Le statut change selon les choix et la règle A ≠ B. Tu peux retirer une valeur en la touchant une deuxième fois.', lab: 'pair' },
      { title: 'Passer au CSP', text: 'Une instantiation est une affectation de valeurs à un sous-ensemble de X. Une solution est une affectation complète qui satisfait toutes les contraintes. Un Constraint Satisfaction Problem (CSP) demande si une telle solution existe et, si oui, d’en produire une ou plusieurs selon la consigne.', detail: 'Exemple avec les salles : A = 1 et B = 2 satisfont A ≠ B. A = 1 avec B encore libre est une affectation partielle.' },
      { title: 'Vérifier le modèle', text: 'Dans le TD, chaque région devient une variable et chaque frontière impose une différence de couleur.', question: 'Dans un problème de coloration de carte, quand une affectation est-elle une solution ?', options: ['Quand les régions déjà colorées respectent les règles', 'Quand toutes les régions sont colorées et chaque frontière est respectée', 'Quand toutes les régions ont reçu la même couleur'], answer: 1, feedback: ['Une solution doit aussi attribuer une couleur à chaque région.', 'Une solution est complète et satisfait toutes les contraintes.', 'Deux régions frontalières de même couleur violent leur contrainte.'] }
    ]
  }
];

export const sessions = [
  { number: 1, title: 'Why Constraint Programming?', heading: 'Les bases du cours', lessons: foundations },
  { number: 2, title: 'Modelling: Good Practices', heading: 'Construire de bons modèles', lessons: modellingLessons }
];

export const lessons = sessions.flatMap(({ number, lessons }) => lessons.map((lesson) => ({ ...lesson, session: number })));
