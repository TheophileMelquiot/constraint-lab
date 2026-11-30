export const modellingLessons = [
  {
    id: 's2-modelling', title: 'Passer du problème au modèle', term: 'From a Problem to a Model', minutes: 4,
    source: 'Course Notes 2, p. 2 · CM 2, diapos 1–3',
    intro: 'Tu dois installer trois ateliers dans des salles. Deux ateliers bruyants doivent se tenir à des moments différents. Dessine un planning, même imparfait, pour voir ce qui reste à décider.',
    steps: [
      { title: 'Repérer ce que tu remplis', text: 'Dessine une case par atelier. Dans chaque case, écris le créneau et la salle. Chaque choix devient une variable. Pour l’atelier de 40 personnes, le domaine des salles se limite à celles qui ont au moins 40 places.' },
      { title: 'Distinguer règles et données', text: 'Une Hard Constraint décrit une règle obligatoire. Une Soft Constraint décrit une préférence qui peut avoir un coût. Un modèle correct représente exactement les solutions du problème. Pour juger de sa force, compare ce que ses contraintes déduisent avant ou pendant la recherche.', detail: 'En MiniZinc, un fichier .mzn contient le modèle. Un fichier .dzn peut fixer les données d’une instance, comme le nombre de salles ou leur capacité.' },
      { title: 'Faire varier l’instance', text: 'Le même modèle doit permettre de changer un nombre de places sans réécrire la règle de capacité.', question: 'Which part changes when Room 2 grows from 30 to 45 seats?', options: ['The capacity data', 'The meaning of the room variable', 'The requirement that the room must fit the group'], answer: 0, feedback: ['La valeur numérique change dans les données. La règle reste la même.', 'La variable décrit toujours la salle affectée à un atelier.', 'La règle s’applique aux nouvelles valeurs de capacité.'] }
    ]
  },
  {
    id: 's2-viewpoints', title: 'Choisir un point de vue', term: 'Viewpoint', minutes: 5,
    source: 'Course Notes 2, p. 3–4 · CM 2, diapos 4–8',
    intro: 'Sur un échiquier, tu peux décider si chaque case contient une reine, ou décider directement de la colonne de la reine de chaque ligne.',
    steps: [
      { title: 'Lire la même grille de deux façons', text: 'Place des reines. En grille booléenne, chaque case est une décision. Passe en lecture par ligne pour voir quand la grille correspond à un choix de colonne par ligne.', lab: { type: 'queens', order: 4 } },
      { title: 'Comparer les modèles', text: 'Avec n² variables booléennes, il y a 2^(n²) affectations avant les contraintes. Avec qᵢ ∈ {1,…,n} pour la colonne de la reine de la ligne i, il y a nⁿ affectations. Une reine par ligne est garantie par ce deuxième point de vue.', detail: 'Les colonnes sont distinctes si alldifferent(q) tient. Les deux familles de diagonales sont distinctes si alldifferent(qᵢ + i) et alldifferent(qᵢ − i) tiennent. Compte séparément les candidats et les solutions.' },
      { title: 'Reconnaître ce qui est garanti', text: 'Le point de vue par colonne est le dual naturel. Il définit rⱼ comme la ligne de la reine de la colonne j.', question: 'Avec qᵢ = colonne de la reine de la ligne i, quelle règle est vraie par construction ?', options: ['Une reine par ligne', 'Une reine par colonne', 'Aucun conflit diagonal'], answer: 0, feedback: ['Chaque variable qᵢ place exactement une reine dans sa ligne.', 'Deux variables peuvent choisir la même colonne avant application de alldifferent.', 'Même avec des colonnes distinctes, deux reines peuvent partager une diagonale.'] }
    ]
  },
  {
    id: 's2-global', title: 'Filtrer avec une contrainte globale', term: 'Global Constraints and AllDifferent', minutes: 5,
    source: 'Course Notes 2, p. 4–5 · CM 2, diapos 9–11',
    intro: 'Deux bénévoles ne peuvent tenir que les postes 1 et 2. Si chaque bénévole a un poste différent, ces deux postes leur sont réservés, même avant de savoir qui prend lequel.',
    steps: [
      { title: 'Observer un ensemble de Hall', text: 'Compare le filtrage binaire des inégalités et le filtrage global. Une valeur a un support global si elle appartient à une affectation complète qui satisfait la contrainte sur ces variables.', lab: { type: 'hall' } },
      { title: 'Distinguer relation et filtrage', text: 'Les inégalités deux à deux et alldifferent définissent les mêmes solutions. Une Generalised Arc Consistency (GAC) sur alldifferent peut retirer davantage de valeurs. Un ensemble S de variables dont l’union des domaines a exactement |S| valeurs les réserve toutes. Si l’union a moins de |S| valeurs, la contrainte est impossible.', detail: 'Exemples de global constraints : global_cardinality compte les occurrences des valeurs, table fixe les tuples permis, cumulative borne une ressource dans le temps et circuit décrit un cycle unique. Avec element, par exemple y = a[i], une variable sert d’indice dans un tableau.' },
      { title: 'Trouver ce qui reste', text: 'Pense au nombre de valeurs distinctes déjà réservées par A et B.', question: 'Si D(A) = D(B) = {1, 2} et D(C) = {1, 2, 3}, que laisse alldifferent(A, B, C) avec GAC pour C ?', options: ['{1, 2, 3}', '{1, 2}', '{3}'], answer: 2, feedback: ['Chaque valeur peut avoir un support deux à deux, mais 1 et 2 sont réservées conjointement par A et B.', 'A et B doivent se partager ces deux valeurs. C doit choisir une autre valeur.', 'A et B épuisent {1, 2}. C ne peut prendre que 3.'] }
    ]
  },
  {
    id: 's2-channelling', title: 'Relier deux points de vue', term: 'Channelling Constraints', minutes: 4,
    source: 'Course Notes 2, p. 5–6 · CM 2, diapos 12–13',
    intro: 'Pour un planning de quatre postes, tu peux lire le poste de chaque personne ou la personne affectée à chaque poste. Une décision d’un côté doit se répercuter de l’autre.',
    steps: [
      { title: 'Faire circuler une affectation', text: 'Sélectionne une personne, puis un poste. Les deux lectures se mettent à jour ensemble. Si le poste est déjà occupé, les deux personnes échangent leurs postes.', lab: { type: 'inverse' } },
      { title: 'Écrire la relation inverse', text: 'Pour deux permutations q et r, qᵢ = j ⇔ rⱼ = i. La contrainte inverse(q, r) impose ce lien dans les deux sens. Elle implique aussi alldifferent des deux côtés. Si deux lignes choisissaient la même colonne j, rⱼ devrait prendre deux valeurs différentes.', detail: 'Pour un autre type de liaison, l’indicateur bᵢᵥ vaut 1 si et seulement si xᵢ = v. Tu peux alors exprimer un quota avec une somme de booléens puis déduire des informations sur les entiers. Un second point de vue ajoute des variables et a un coût de propagation à mesurer.' },
      { title: 'Lire les deux indices', text: 'Dans le modèle des reines, q décrit les colonnes par ligne et r les lignes par colonne.', question: 'If q₂ = 4, what does inverse(q, r) imply?', options: ['r₂ = 4', 'r₄ = 2', 'q₄ = 2'], answer: 1, feedback: ['Le côté inverse utilise 4 comme indice, car 4 est la colonne choisie.', 'La reine située en colonne 4 se trouve sur la ligne 2.', 'Aucune information directe ne donne la colonne de la ligne 4.'] }
    ]
  },
  {
    id: 's2-redundant', title: 'Déduire une contrainte redondante', term: 'Redundant Constraints', minutes: 5,
    source: 'Course Notes 2, p. 6–8 · CM 2, diapos 14–16',
    intro: 'Sur une règle de Golomb à quatre marques, les six distances entre paires de marques doivent toutes être différentes. Quel est le plus tôt où peut se terminer la règle ?',
    steps: [
      { title: 'Expérimenter sur la règle', text: 'Place quatre marques. L’écart entre la première et la dernière est la longueur de la règle. Essaie une longueur de 5, puis de 6, et examine les distances répétées.', lab: { type: 'ruler' } },
      { title: 'Prouver une borne impliquée', text: 'Les trois écarts entre marques consécutives sont des entiers positifs distincts. Leur somme vaut la longueur, donc la règle mesure au moins 1 + 2 + 3 = 6. Ajouter cette borne peut accélérer le filtrage tout en conservant toutes les solutions admissibles.', detail: 'Dans une Magic Sequence, sᵢ compte les occurrences de i dans la séquence. On peut déduire Σ sᵢ = n en comptant les positions et Σ i·sᵢ = n en calculant la somme des valeurs de deux façons. Cherche un total ou une borne et prouve l’implication avant d’ajouter la règle.' },
      { title: 'Compter les écarts', text: 'La même idée s’applique à une règle de cinq marques, où les quatre écarts consécutifs sont distincts.', question: 'Quelle borne inférieure obtiens-tu simplement en additionnant les quatre plus petits écarts positifs distincts ?', options: ['6', '9', '10'], answer: 2, feedback: ['6 additionne seulement trois écarts, pour quatre marques.', 'Le quatrième écart doit apporter au moins 4 à la somme 1 + 2 + 3.', 'La borne vaut 1 + 2 + 3 + 4 = 10. Cette déduction ne garantit pas qu’une règle de longueur 10 existe.'] }
    ]
  },
  {
    id: 's2-symmetry', title: 'Éviter les copies symétriques', term: 'Symmetry Breaking', minutes: 5,
    source: 'Course Notes 2, p. 8–9 · CM 2, diapos 17–20',
    intro: 'Retourner une règle de Golomb conserve ses distances. Les marques changent de position, et la règle retournée reste une solution de même longueur.',
    steps: [
      { title: 'Retourner une solution', text: 'Essaie de placer des marques puis touche « Refléter ». Observe l’ordre des marques et le multiensemble des distances. La réflexion envoie chaque position x sur min + max − x.', lab: { type: 'ruler', reflect: true } },
      { title: 'Garder un représentant', text: 'Une symmetry permute des variables ou des valeurs en conservant la faisabilité. Une symmetry-breaking constraint garde au moins un représentant par classe d’équivalence. Pour une règle de Golomb avec au moins trois marques, on peut imposer que le premier écart soit plus petit que le dernier. La réflexion échange ces deux écarts distincts.', detail: 'Pour une séquence et sa version renversée, x ≤lex reverse(x) garde la version lexicographiquement minimale. Pour des couleurs interchangeables, value precedence impose un ordre de première apparition.' },
      { title: 'Vérifier la symétrie avant de la briser', text: 'Les transformations doivent respecter les données, les autres contraintes et, pour une optimisation, l’objectif.', question: 'On échange deux salles de capacités différentes. Dans quel cas peux-tu imposer un ordre au titre de cette symétrie ?', options: ['Toujours, car les deux objets sont des salles', 'Après avoir prouvé que l’échange conserve les solutions du problème considéré', 'Chaque fois qu’une solution utilise au moins une salle'], answer: 1, feedback: ['Les capacités peuvent rendre l’affectation échangée impossible.', 'La preuve établit que chaque classe de solutions conserve un représentant.', 'L’utilisation d’une salle ne suffit pas à rendre les deux salles interchangeables.'] }
    ]
  },
  {
    id: 's2-checklist', title: 'Vérifier et comparer ses modèles', term: 'Modelling Checklist', minutes: 4,
    source: 'Course Notes 2, p. 7–10 · CM 2, diapos 21–23',
    intro: 'Avant de lancer un solveur, relis ton modèle comme une liste de décisions, de domaines et de règles. Vérifie les déductions et les symétries, puis compare les versions sur des instances identiques.',
    steps: [
      { title: 'Relire le modèle dans le bon ordre', text: 'Commence par les règles et les données, choisis les variables et resserre les domaines. Repère ensuite les contraintes globales, les liaisons utiles, les contraintes impliquées et les symétries. Pour chaque ajout, demande ce qu’il change dans les solutions ou dans leur représentation.' },
      { title: 'Séparer les deux intentions dans MiniZinc', text: 'Voici deux fragments pour une règle de Golomb. Le premier explicite une déduction. Le second sélectionne une orientation. Ils s’insèrent dans le modèle qui définit x et impose les autres règles.', code: 'constraint redundant_constraint(x[4] >= 6);\nconstraint symmetry_breaking_constraint(\n  x[2] - x[1] < x[4] - x[3]\n);' },
      { title: 'Mesurer sur les mêmes instances', text: 'Compare au moins le temps et le nombre de failures, en gardant les mêmes instances et la même stratégie de recherche si le but est d’isoler l’effet du modèle.', question: 'Après avoir ajouté un channelling, les failures baissent et le temps augmente. Quelle conclusion peux-tu tirer ?', options: ['Ce modèle est forcément plus rapide', 'Il fait moins de retours en arrière sur ce test, avec un coût total plus élevé', 'Le second point de vue rend le modèle incorrect'], answer: 1, feedback: ['Le temps mesuré augmente sur cette instance.', 'Chaque étape peut coûter plus cher à cause des variables et propagations supplémentaires.', 'Les mesures ne suffisent pas pour juger la correction du modèle.'] }
    ]
  }
];
