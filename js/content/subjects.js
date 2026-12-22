/* Matières et plans de chapitres (L2 Mathématiques), par semestre (sem : 1 ou 2).
   Une matière sans chapitre apparaît « contenu à venir ».
   Les chapitres sans fichier de contenu apparaissent « en cours de rédaction ». */

/* ==================== Semestre 1 ==================== */

L2.subject({
  id: 'algebre3', sem: 1, name: 'Algèbre 3', color: '#f2a100', ink: '#9a5a00', on: '#2b1a00',
  desc: 'Coordonnées et changement de base, projections et symétries ; diagonalisation et suites récurrentes linéaires.',
  chapters: [
    { id: 'coordonnees', title: 'Coordonnées, changement de base', sections: [
      'Coordonnées',
      'Changement de base',
      'Projections',
      'Symétries'] },
    { id: 'diagonalisation', title: 'Diagonalisation', sections: [
      'Déterminant, trace',
      'Valeurs propres, vecteurs propres',
      'Polynôme caractéristique',
      'Sous-espaces propres',
      'Diagonalisation',
      'Application aux suites récurrentes linéaires'] }
  ]
});

L2.subject({
  id: 'analyse3', sem: 1, name: 'Analyse 3', color: '#1c6fd1', ink: '#1659a8', on: '#ffffff',
  desc: 'Séries numériques, intégrales généralisées, séries de fonctions, séries entières.',
  chapters: [
    { id: 'asymptotique', title: 'Comparaison asymptotique' },
    { id: 'series', title: 'Séries numériques' },
    { id: 'integrales-gen', title: 'Intégrales généralisées', sections: [
      'Convergence triviale, divergence grossière',
      'Intégrales de référence',
      'Comparaison des intégrales de fonctions positives',
      'Extension des règles de calcul',
      'Convergence absolue'] },
    { id: 'series-fonctions', title: 'Séries de fonctions' },
    { id: 'series-entieres', title: 'Séries entières' }
  ]
});

L2.subject({
  id: 'probas', sem: 1, name: 'Probabilités et statistiques 1', color: '#2b8a3e', ink: '#237032', on: '#ffffff',
  desc: 'Dénombrement et probabilités sur un univers fini, variables aléatoires discrètes, variables aléatoires à densité, théorèmes limites et intervalles de confiance.',
  chapters: [
    { id: 'denombrement', title: 'Dénombrement et probabilités sur un univers fini', sections: [
      'Dénombrements',
      'Espaces probabilisés et probabilités',
      'Probabilités conditionnelles et indépendance'] },
    { id: 'va-discretes', title: 'Variables aléatoires discrètes', sections: [
      'Généralités : loi d’une variable aléatoire, loi d’une VA discrète, espérance, variance',
      'Lois usuelles discrètes : uniforme, Bernoulli, binomiale, géométrique, Pascal, hypergéométrique, Poisson',
      'Couples de variables aléatoires discrètes : loi jointe, lois marginales',
      'Lois conditionnelles : théorème de Bayes, indépendance'] },
    { id: 'va-densite', title: 'Variables aléatoires réelles à densité', sections: [
      'Généralités : fonction continue par morceaux généralisée, densité de probabilité, variable aléatoire à densité, lois usuelles (uniforme, exponentielle, normale centrée réduite, normale), fonction de répartition, espérance',
      'Théorèmes limites et applications : loi forte des grands nombres, loi faible des grands nombres (inégalités de Markov et de Bienaymé-Tchebychev), théorème central limite, approximation normale de la loi binomiale, amélioration de l’approximation',
      'Intervalle de confiance'] }
  ]
});

L2.subject({
  id: 'algo', sem: 1, name: 'Algorithmique', color: '#e8590c', ink: '#c2440a', on: '#ffffff',
  desc: 'Algorithmique en pseudo-code : listes et tris élémentaires, arbres, tris élaborés.',
  chapters: [
    { id: 'listes', title: 'Listes', sections: [
      'Opérations : recherche, insertion, suppression',
      'Listes triées : tri par insertion, par sélection, à bulles ; recherche dichotomique',
      'Efficacité d’un algorithme : pire des cas, cas moyen'] },
    { id: 'arbres', title: 'Arbres', sections: [
      'Terminologie : nœud, fils, père, racine, hauteur',
      'Encodage des arbres (implémentations)',
      'Parcours d’arbres : préfixe, postfixe, récursifs et itératifs',
      'Arbres binaires de recherche : implémentation, parcours infixe, recherche, insertion, suppression'] },
    { id: 'tris', title: 'Tris élaborés', sections: [
      'Tri par tas : insertion, suppression, tri',
      'Tri rapide : algorithmes récursif et itératif',
      'Complexité des tris : tris élémentaires, tri par tas'] }
  ]
});

L2.subject({
  id: 'aai', sem: 1, name: 'Analyse et applications informatiques', color: '#15aabf', ink: '#0b7285', on: '#ffffff',
  desc: 'Suites de fonctions, intégration (sommes de Riemann, continuité uniforme), courbes paramétrées.',
  chapters: [
    { id: 'suites-fonctions', title: 'Suites de fonctions : convergence simple, convergence uniforme' },
    { id: 'riemann', title: 'Intégration, sommes de Riemann et continuité uniforme', sections: [
      'Continuité uniforme, théorème de Heine',
      'Intégrale de Riemann : fonctions en escalier, fonctions intégrables',
      'Sommes de Riemann',
      'Méthodes numériques : rectangles, point milieu, trapèzes'] },
    { id: 'courbes', title: 'Courbes paramétrées', sections: [
      'Définitions, réduction du domaine d’étude',
      'Tangente, points réguliers et points stationnaires',
      'Branches infinies, points doubles, plan d’étude',
      'Longueur d’un arc',
      'Applications : tracé numérique, courbes de Bézier'] }
  ]
});

/* ==================== Semestre 2 ==================== */

L2.subject({
  id: 'algebre4', sem: 2, name: 'Algèbre 4', color: '#f2a100', ink: '#9a5a00', on: '#2b1a00',
  desc: 'Le plan et les chapitres seront ajoutés à partir des documents du cours.',
  chapters: []
});

L2.subject({
  id: 'analyse4', sem: 2, name: 'Analyse 4', color: '#1c6fd1', ink: '#1659a8', on: '#ffffff',
  desc: 'Séries de fonctions, séries entières, fonctions de plusieurs variables.',
  chapters: [
    { id: 'series-fonctions', title: 'Séries de fonctions', sections: [
      'Rappels sur les suites de fonctions',
      'Modes de convergence d’une série de fonctions',
      'Continuité et limites de la somme',
      'Intégration terme à terme',
      'Dérivation terme à terme',
      'Étudier la fonction somme'] },
    { id: 'series-entieres', title: 'Séries entières', sections: [
      'Rayon de convergence',
      'Calculer un rayon de convergence',
      'Somme et produit de séries entières',
      'Régularité de la somme',
      'Fonctions développables en série entière',
      'Applications'] },
    { id: 'plusieurs-variables', title: 'Fonctions de plusieurs variables' }
  ]
});

L2.subject({
  id: 'arith-groupes', sem: 2, name: 'Arithmétique et Groupes', color: '#d6336c', ink: '#a61e4d', on: '#ffffff',
  desc: 'Divisibilité, congruences, ℤ/nℤ et RSA, permutations, groupes.',
  chapters: [
    { id: 'entiers', title: 'Arithmétique dans ℤ', sections: [
      'Divisibilité et division euclidienne',
      'PGCD, algorithme d’Euclide, identité de Bézout',
      'Entiers premiers entre eux, lemme de Gauss, PPCM',
      'Nombres premiers et décomposition'] },
    { id: 'congruences', title: 'Polynômes, équations ax + by = c, congruences', sections: [
      'Division euclidienne et PGCD dans K[X]',
      'L’équation ax + by = c dans ℤ',
      'Congruences',
      'Théorème des restes chinois'] },
    { id: 'znz', title: 'L’anneau ℤ/nℤ, indicatrice d’Euler, RSA', sections: [
      'L’anneau ℤ/nℤ et ses éléments inversibles',
      'Restes chinois : deuxième version',
      'Indicatrice d’Euler',
      'Ordre d’un inversible, théorème d’Euler-Fermat',
      'Le chiffrement RSA'] },
    { id: 'permutations', title: 'Permutations', sections: [
      'Le groupe symétrique',
      'Cycles, orbites et décomposition',
      'Ordre d’une permutation',
      'Conjugaison et type',
      'Signature'] },
    { id: 'groupes', title: 'Groupes', sections: [
      'Groupes et sous-groupes',
      'Ordre d’un élément, groupes monogènes et cycliques',
      'Morphismes de groupes',
      'Classes modulo un sous-groupe, théorème de Lagrange',
      'Sous-groupes distingués et groupes quotients'] }
  ]
});

L2.subject({
  id: 'progfonc', sem: 2, name: 'Programmation fonctionnelle', color: '#9775fa', ink: '#5f3dc4', on: '#1a0b3d',
  desc: 'Programmer en Haskell : fonctions, récursivité, listes, classes de types, ordre supérieur, types de données et arbres.',
  chapters: [
    { id: 'bases', title: 'Premiers pas en Haskell', sections: [
      'La programmation fonctionnelle : fonctions pures, évaluation paresseuse',
      'Types de base, listes et tuples',
      'Définir une fonction : if, gardes, where, let',
      'Signatures, polymorphisme, composition',
      'Fonctions utiles du Prelude'] },
    { id: 'recursivite', title: 'Récursivité et filtrage par motifs', sections: [
      'Définition récursive : base et hérédité',
      'Prouver qu’une fonction est correcte',
      'Filtrage par motifs',
      'Traitement récursif des listes',
      'Récursivité terminale'] },
    { id: 'zf-classes', title: 'ZF-expressions, curryfication et classes de types', sections: [
      'Listes en compréhension (ZF-expressions)',
      'Fonctions anonymes',
      'Curryfication et application partielle',
      'Classes de types'] },
    { id: 'ordre-superieur', title: 'Fonctions d’ordre supérieur', sections: [
      'map et filter',
      'all, any, takeWhile, dropWhile, zipWith',
      'foldr et foldl',
      'Propriétés des fold'] },
    { id: 'types', title: 'Définir ses propres types', sections: [
      'Synonymes de types : type',
      'Types de données : data, constructeurs, records',
      'Types paramétrés : Maybe',
      'Types récursifs : Nat, listes, expressions',
      'Classes et instances, deriving'] },
    { id: 'arbres', title: 'Arbres en Haskell', sections: [
      'Arbres binaires de recherche',
      'Arbres équilibrés et tas binaires',
      'Codage de Huffman',
      'Quadtrees et images'] }
  ]
});
