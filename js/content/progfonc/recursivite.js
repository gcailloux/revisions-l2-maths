/* Programmation fonctionnelle (Haskell) — Chapitre 2 : Récursivité et filtrage par motifs
   Tout le code est testé par tools/verif-haskell.js. */
(function () {
  'use strict';
  const h = L2.hs;
  const sl = a => '[' + a.join(',') + ']';
  const par = n => (n < 0 ? '(' + n + ')' : String(n));

  const cours = [
    { t: 'h', title: 'Définition récursive : base et hérédité' },
    { t: 'def', title: 'Fonction récursive', body: h`
      <p>Une fonction est <b>récursive</b> si sa définition utilise la fonction elle-même. En Haskell il n'y a pas de boucle : c'est <b>la</b> façon de répéter un calcul. Elle comporte :</p>
      <ul><li>un ou plusieurs <b>cas de base</b>, dont le résultat est donné directement ;</li>
      <li>un ou plusieurs <b>cas récursifs</b> (l'hérédité), qui se ramènent à un problème <b>strictement plus petit</b>.</li></ul>
      ~~~
      fact :: Integer -> Integer
      fact 0 = 1
      fact n = n * fact (n - 1)

      > fact 5 ==> 120
      ~~~` },
    { t: 'ex', title: 'Dérouler un appel récursif', body: h`
      ~~~x
      fact 3
        = 3 * fact 2
        = 3 * (2 * fact 1)
        = 3 * (2 * (1 * fact 0))
        = 3 * (2 * (1 * 1))        -- cas de base atteint
        = 6
      ~~~
      <p>Les multiplications restent <b>en attente</b> tant que le cas de base n'est pas atteint, puis tout se calcule « en remontant ».</p>` },
    { t: 'thm', title: 'Terminaison', body: h`
      <p>Un appel se termine s'il existe une quantité <b>entière positive</b> (la valeur de {{n}}, la longueur d'une liste…) qui <b>diminue strictement</b> à chaque appel récursif, et si le cas de base couvre toutes les plus petites valeurs.</p>`,
      proof: '<p>Une suite d\'entiers positifs strictement décroissante est finie : on atteint donc un cas de base au bout d\'un nombre fini d\'appels.</p>' },
    { t: 'warn', title: 'Récursion infinie', body: h`
      <p>{{fact (-1)}} ne s'arrête jamais : la valeur diminue mais <b>saute</b> le cas de base 0. On protège la fonction avec une garde et {{error}} :</p>
      ~~~
      factSure :: Integer -> Integer
      factSure n
        | n < 0     = error "factSure : argument négatif"
        | n == 0    = 1
        | otherwise = n * factSure (n - 1)

      > factSure (-1) ==> erreur
      ~~~` },
    { t: 'ex', title: 'Récursivité sur les chiffres d\'un entier', body: h`
      <p>{{n ´mod´ 10}} est le dernier chiffre, {{n ´div´ 10}} le nombre privé de ce chiffre : c'est lui, le « plus petit problème ».</p>
      ~~~
      sommeChiffres :: Integer -> Integer
      sommeChiffres n
        | n < 10    = n
        | otherwise = n ´mod´ 10 + sommeChiffres (n ´div´ 10)

      > sommeChiffres 2024 ==> 8
      ~~~` },
    { t: 'ex', title: 'Plusieurs appels récursifs : Fibonacci', body: h`
      ~~~
      fib :: Integer -> Integer
      fib 0 = 0
      fib 1 = 1
      fib n = fib (n - 1) + fib (n - 2)

      > fib 10 ==> 55
      ~~~
      <p>Deux appels, qui reculent de 1 et de 2 : il faut <b>deux</b> cas de base. Cette version est très lente, car elle recalcule sans cesse les mêmes valeurs ; on fera mieux avec un accumulateur.</p>` },

    { t: 'h', title: 'Prouver qu\'une fonction est correcte' },
    { t: 'meth', title: 'Preuve par récurrence', body: h`
      <p>La preuve suit <b>exactement</b> la forme de la définition :</p>
      <ol><li><b>Énoncer</b> la propriété $P(n)$ : « {{f n}} vaut … ».</li><li><b>Base</b> : on la vérifie avec l'équation du cas de base.</li>
      <li><b>Hérédité</b> : on suppose $P$ vraie pour l'argument de l'appel récursif, on remplace dans l'équation récursive, on obtient $P(n)$.</li></ol>` },
    { t: 'prop', title: 'Exemple : somme des n premiers entiers', body: h`
      ~~~
      somme :: Integer -> Integer
      somme 0 = 0
      somme n = n + somme (n - 1)

      > somme 100 ==> 5050
      ~~~
      <p>Pour tout entier $n \geq 0$, {{somme n}} vaut $\dfrac{n(n+1)}{2}$.</p>`,
      proof: h`<p><b>Base</b> : {{somme 0}} = 0 et $\frac{0 \times 1}{2} = 0$.</p>
      <p><b>Hérédité</b> : soit $n \geq 1$ ; supposons que {{somme (n - 1)}} vaut $\frac{(n-1)n}{2}$. Alors, par la deuxième équation, {{somme n}} vaut $n + \frac{(n-1)n}{2} = \frac{2n + n^2 - n}{2} = \frac{n(n+1)}{2}$.</p>` },
    { t: 'rem', title: 'Récurrence sur une liste', body: h`
      <p>Pour une fonction sur les listes, on prouve la propriété pour {{[]}}, puis on la suppose pour {{xs}} et on la montre pour {{x:xs}}. C'est une récurrence sur la longueur (<b>induction structurelle</b>).</p>` },

    { t: 'h', title: 'Filtrage par motifs' },
    { t: 'def', title: 'Motif', body: h`
      <p>Un <b>motif</b> décrit la <b>forme</b> d'un argument et donne un nom à ses morceaux. Les équations sont essayées <b>de haut en bas</b> : la première dont tous les motifs conviennent est utilisée.</p>
      <table class="t"><tr><th>Motif</th><th>Accepte</th></tr>
      <tr><td>{{x}}</td><td>tout, et le nomme {{x}}</td></tr>
      <tr><td>{{_}}</td><td>tout, sans le nommer</td></tr>
      <tr><td>{{0}}, {{'a'}}, {{True}}</td><td>cette valeur précise</td></tr>
      <tr><td>{{(a, b)}}</td><td>un couple</td></tr>
      <tr><td>{{[]}}</td><td>la liste vide</td></tr>
      <tr><td>{{(x:xs)}}</td><td>une liste <b>non vide</b> : tête {{x}}, reste {{xs}}</td></tr>
      <tr><td>{{(x:y:xs)}}</td><td>une liste d'<b>au moins deux</b> éléments</td></tr>
      <tr><td>{{[x]}}</td><td>une liste d'<b>exactement un</b> élément, comme {{(x:[])}}</td></tr>
      <tr><td>{{[x, y]}}</td><td>une liste d'exactement deux éléments</td></tr>
      <tr><td>{{l@(x:xs)}}</td><td>une liste non vide, dont le tout est nommé {{l}}</td></tr></table>` },
    { t: 'ex', title: 'Lire un motif', body: h`
      ~~~
      description :: [Int] -> String
      description []      = "vide"
      description [x]     = "un seul"
      description (x:y:_) = "commence par " ++ show x ++ " et " ++ show y

      > description [7,8,9] ==> "commence par 7 et 8"
      > description [7] ==> "un seul"
      ~~~` },
    { t: 'warn', title: 'Trois pièges des motifs', body: h`
      <ul><li><b>Parenthèses</b> : {{f (x:xs)}}, jamais {{f x:xs}}.</li>
      <li><b>Pas de répétition</b> : {{egaux x x = True}} est refusé. On écrit {{egaux x y = x == y}} ou une garde.</li>
      <li><b>Ordre</b> : un motif général placé en premier capture tout, et les équations suivantes ne servent plus. Les cas particuliers vont <b>en haut</b>.</li></ul>
      <p>Un cas oublié provoque à l'exécution l'erreur <i>Non-exhaustive patterns</i>.</p>` },

    { t: 'h', title: 'Traitement récursif des listes' },
    { t: 'meth', title: 'Le schéma de base', body: h`
      <p>Une liste est vide, ou de la forme {{x:xs}}. D'où le squelette :</p>
      ~~~x
      f []     = …                      -- la réponse pour la liste vide
      f (x:xs) = … x … f xs …           -- combiner la tête et le résultat sur le reste
      ~~~
      <p><mark>Question à se poser : si je connais déjà {{f xs}}, comment obtenir {{f (x:xs)}} ?</mark></p>` },
    { t: 'ex', title: 'Réduire une liste à une valeur', body: h`
      ~~~
      longueur :: [a] -> Int
      longueur []     = 0
      longueur (_:xs) = 1 + longueur xs

      sommeListe :: Num a => [a] -> a
      sommeListe []     = 0
      sommeListe (x:xs) = x + sommeListe xs

      appartient :: Eq a => a -> [a] -> Bool
      appartient _ []     = False
      appartient x (y:ys) = x == y || appartient x ys

      > longueur "abc" ==> 3
      > sommeListe [4,5,6] ==> 15
      > appartient 5 [4,5,6] ==> True
      ~~~
      <p>{{Num a =>}} signifie « pour tout type de nombres {{a}} », {{Eq a =>}} « pour tout type dont on sait tester l'égalité » (chapitre 3).</p>` },
    { t: 'ex', title: 'Construire une nouvelle liste', body: h`
      ~~~
      doubler :: [Integer] -> [Integer]
      doubler []     = []
      doubler (x:xs) = 2 * x : doubler xs

      positifs :: [Integer] -> [Integer]
      positifs [] = []
      positifs (x:xs)
        | x > 0     = x : positifs xs
        | otherwise = positifs xs

      > doubler [1,2,3] ==> [2,4,6]
      > positifs [3,-1,4] ==> [3,4]
      ~~~
      <p>Résultat = liste ⟹ le cas de base est (presque) toujours {{[]}}, et l'on construit avec {{:}}.</p>` },
    { t: 'ex', title: 'Récursivité sur deux listes', body: h`
      ~~~
      concatener :: [a] -> [a] -> [a]
      concatener []     ys = ys
      concatener (x:xs) ys = x : concatener xs ys

      monZip :: [a] -> [b] -> [(a, b)]
      monZip (x:xs) (y:ys) = (x, y) : monZip xs ys
      monZip _      _      = []

      > concatener [1,2] [3] ==> [1,2,3]
      > monZip [1,2,3] "ab" ==> [(1,'a'),(2,'b')]
      ~~~
      <p>{{concatener}} n'avance que dans la première liste ; {{monZip}} avance dans les <b>deux</b> et s'arrête dès que l'une est vide.</p>` },
    { t: 'ex', title: 'Le tri rapide', body: h`
      ~~~
      triRapide :: Ord a => [a] -> [a]
      triRapide [] = []
      triRapide (p:xs) = triRapide petits ++ [p] ++ triRapide grands
        where petits = [x | x <- xs, x <= p]
              grands = [x | x <- xs, x > p]

      > triRapide [3,1,4,1,5] ==> [1,1,3,4,5]
      ~~~
      <p>{{[x | x <- xs, x <= p]}} se lit « les {{x}} pris dans {{xs}} tels que {{x <= p}} » (chapitre 3). Les deux sous-listes sont plus courtes que la liste : la récursivité se termine.</p>` },

    { t: 'h', title: 'Récursivité terminale' },
    { t: 'def', title: 'Appel terminal, accumulateur', body: h`
      <p>Un appel récursif est <b>terminal</b> si c'est la <b>dernière opération</b> effectuée : rien ne reste en attente. Pour y arriver, on ajoute un argument, l'<b>accumulateur</b>, qui contient le résultat partiel.</p>
      ~~~
      factT :: Integer -> Integer
      factT n = aux n 1
        where aux 0 acc = acc
              aux k acc = aux (k - 1) (acc * k)

      > factT 5 ==> 120
      ~~~
      ~~~x
      factT 4 = aux 4 1 = aux 3 4 = aux 2 12 = aux 1 24 = aux 0 24 = 24
      ~~~` },
    { t: 'prop', title: 'Reconnaître une récursivité terminale', body: h`
      <table class="t"><tr><th>Cas récursif</th><th>Terminale ?</th></tr>
      <tr><td>{{f n = n * f (n - 1)}}</td><td>non : il reste une multiplication</td></tr>
      <tr><td>{{f n acc = f (n - 1) (acc * n)}}</td><td><b>oui</b></td></tr>
      <tr><td>{{f (x:xs) = x : f xs}}</td><td>non : il reste {{:}}</td></tr>
      <tr><td>{{f n = if even n then f (n ´div´ 2) else 0}}</td><td><b>oui</b> : {{if}} ne fait que choisir</td></tr></table>` },
    { t: 'meth', title: 'Passer d\'une version simple à une version terminale', body: h`
      <ol><li>Ajouter un accumulateur dans une fonction auxiliaire {{aux}}.</li><li><b>Valeur initiale</b> : le résultat de l'ancien cas de base.</li>
      <li><b>Cas de base</b> : renvoyer l'accumulateur.</li><li><b>Cas récursif</b> : l'opération qui restait en attente se fait maintenant <b>dans</b> l'accumulateur.</li></ol>` },
    { t: 'ex', title: 'Deux cas où l\'accumulateur change tout', body: h`
      ~~~
      renverser :: [a] -> [a]
      renverser l = aux l []
        where aux []     acc = acc
              aux (x:xs) acc = aux xs (x : acc)

      fibT :: Integer -> Integer
      fibT n = aux n 0 1
        where aux 0 a _ = a
              aux k a b = aux (k - 1) b (a + b)

      > renverser [1,2,3] ==> [3,2,1]
      > fibT 50 ==> 12586269025
      ~~~
      <p>La version simple {{renverser xs ++ [x]}} reparcourt la liste à chaque étape : de l'ordre de $n^2$ opérations, contre $n$ ici. {{fibT}} porte <b>deux</b> valeurs consécutives : $n$ étapes au lieu d'un nombre exponentiel d'appels.</p>` }
  ];

  const fiche = [
    { part: '1. Écrire une fonction récursive' },
    { k: 'def', t: 'Structure', prio: true, concl: [h`<u>Cas de base</u> : résultat direct`, h`<u>Cas récursif</u> : appel sur un argument <u>strictement plus petit</u>`, h`<b>Terminaison</b> : une quantité entière positive <u>diminue</u> et finit par tomber sur le cas de base`] },
    { k: 'form', t: 'Schéma sur les listes', prio: true, hyp: h`Si je connais {{f xs}}, comment obtenir {{f (x:xs)}} ?`, concl: [h`~~~
longueur :: [a] -> Int
longueur []     = 0
longueur (_:xs) = 1 + longueur xs
~~~`, h`Résultat <b>nombre</b> : base {{0}} (somme) ou {{1}} (produit)`, h`Résultat <b>liste</b> : base <u>{{[]}}</u>, construire avec <u>{{:}}</u>`, h`Résultat <b>booléen</b> : base {{True}} (« tous ») ou {{False}} (« il existe »)`] },
    { k: 'form', t: 'Schéma sur les entiers', concl: [h`{{f 0 = …}} puis {{f n = … f (n - 1) …}}`, h`<b>Chiffres</b> : dernier = {{n ´mod´ 10}}, le reste = {{n ´div´ 10}}, base {{n < 10}}`] },
    { part: '2. Motifs' },
    { k: 'def', t: 'Motifs de listes', prio: true, concl: [h`{{[]}} vide — {{(x:xs)}} <u>au moins un</u> — {{(x:y:xs)}} <u>au moins deux</u>`, h`{{[x]}} <u>exactement un</u> — {{[x, y]}} exactement deux`, h`{{_}} : n'importe quoi, non nommé — {{l@(x:xs)}} : le tout s'appelle {{l}}`] },
    { k: 'warn', t: 'Pièges', concl: [h`<u>Parenthèses</u> : {{f (x:xs)}}`, h`Équations lues <u>de haut en bas</u> : cas particuliers d'abord`, h`Un nom ne peut <u>pas être répété</u> : {{f x x}} est interdit`] },
    { part: '3. Preuve et récursivité terminale' },
    { k: 'meth', t: 'Prouver par récurrence', prio: true, concl: ['Énoncer $P(n)$', h`<b>Base</b> avec l'équation de base`, h`<b>Hérédité</b> : supposer $P$ pour <u>l'argument de l'appel récursif</u>, remplacer dans l'équation`, h`Listes : prouver pour {{[]}}, puis {{xs}} ⟹ {{x:xs}}`] },
    { k: 'def', t: 'Récursivité terminale', prio: true, hyp: h`L'appel récursif est la <u>dernière opération</u> : rien en attente.`, concl: [h`~~~
sommeT :: [Integer] -> Integer
sommeT l = aux l 0
  where aux []     acc = acc
        aux (x:xs) acc = aux xs (acc + x)
~~~`, h`Accumulateur initial = <u>ancien cas de base</u>`, h`Cas de base = <u>renvoyer l'accumulateur</u>`, h`{{x : f xs}} et {{n * f (n - 1)}} ne sont <u>pas</u> terminaux`] }
  ];

  const exercices = [
    { id: 'chiffres', title: 'Récursivité sur les chiffres', diff: 1, gen: 'traceEntier', enonce: h`
      <ol><li>Écris {{nbChiffres}}, le nombre de chiffres d'un entier positif ou nul.</li><li>Écris {{contientChiffre c n}}, vraie si le chiffre {{c}} apparaît dans {{n}}.</li>
      <li>Écris {{miroir}}, le nombre écrit à l'envers : 1230 devient 321.</li></ol>`,
      indication: h`<p>{{n ´mod´ 10}} et {{n ´div´ 10}}. Pour {{miroir}}, pense à un accumulateur que l'on multiplie par 10.</p>`,
      correction: h`
      ~~~
      nbChiffres :: Integer -> Int
      nbChiffres n
        | n < 10    = 1
        | otherwise = 1 + nbChiffres (n ´div´ 10)

      contientChiffre :: Integer -> Integer -> Bool
      contientChiffre c n
        | n < 10    = n == c
        | otherwise = n ´mod´ 10 == c || contientChiffre c (n ´div´ 10)

      miroir :: Integer -> Integer
      miroir n = aux n 0
        where aux 0 acc = acc
              aux k acc = aux (k ´div´ 10) (10 * acc + k ´mod´ 10)

      > nbChiffres 0 ==> 1
      > nbChiffres 2024 ==> 4
      > contientChiffre 7 1789 ==> True
      > miroir 1230 ==> 321
      ~~~` },
    { id: 'derouler-liste', title: 'Dérouler une fonction sur une liste', diff: 1, gen: 'traceListe', enonce: h`
      ~~~
      f :: [Integer] -> Integer
      f []       = 0
      f [x]      = x
      f (x:y:xs) = x - y + f xs
      ~~~
      <ol><li>Déroule {{f [9,4,3,1,5]}}.</li><li>Que calcule {{f}} en général ?</li><li>Que se passe-t-il si l'on supprime l'équation {{f [x] = x}} ?</li></ol>`,
      correction: h`
      ~~~x
      f [9,4,3,1,5]
        = 9 - 4 + f [3,1,5]
        = 9 - 4 + (3 - 1 + f [5])
        = 9 - 4 + (3 - 1 + 5)
        = 12
      ~~~
      <p>1. {{f [9,4,3,1,5] ==> 12}}. 2. La <b>somme alternée</b> $x_0 - x_1 + x_2 - x_3 + \cdots$. 3. Une liste de longueur impaire finit par {{f [x]}}, qui ne correspond ni à {{[]}} ni à {{(x:y:xs)}} : erreur <i>Non-exhaustive patterns</i>.</p>` },
    { id: 'listes-simples', title: 'Parcours simples de listes', diff: 1, enonce: h`
      <p>Écris par récursivité, avec leur signature :</p>
      <ol><li>{{tousPairs}}, vraie si tous les entiers de la liste sont pairs ;</li><li>{{repeter n x}}, la liste contenant {{n}} fois {{x}} ;</li>
      <li>{{monMaximum}}, le plus grand élément d'une liste non vide ;</li><li>{{occurrences x xs}}, le nombre de fois où {{x}} apparaît dans {{xs}}.</li></ol>`,
      indication: h`<p>1. Que doit valoir {{tousPairs []}} ? 3. Le cas de base est la liste à <b>un</b> élément.</p>`,
      correction: h`
      ~~~
      tousPairs :: [Integer] -> Bool
      tousPairs []     = True
      tousPairs (x:xs) = even x && tousPairs xs

      repeter :: Int -> a -> [a]
      repeter n x
        | n <= 0    = []
        | otherwise = x : repeter (n - 1) x

      monMaximum :: Ord a => [a] -> a
      monMaximum [x]    = x
      monMaximum (x:xs) = max x (monMaximum xs)

      occurrences :: Eq a => a -> [a] -> Int
      occurrences _ [] = 0
      occurrences x (y:ys)
        | x == y    = 1 + occurrences x ys
        | otherwise = occurrences x ys

      > tousPairs [2,4,7] ==> False
      > repeter 3 'a' ==> "aaa"
      > monMaximum [3,9,2] ==> 9
      > occurrences 'a' "banane" ==> 2
      ~~~` },
    { id: 'entrelacer', title: 'Séparer et entrelacer', diff: 2, enonce: h`
      <ol><li>Écris {{separer}} qui répartit une liste en deux : les éléments de rang pair (0, 2, 4…) et ceux de rang impair. {{separer [1,2,3,4,5]}} vaut {{([1,3,5],[2,4])}}.</li>
      <li>Écris {{entrelacer}}, qui reconstitue la liste à partir du couple.</li><li>Montre que {{entrelacer (separer l)}} vaut {{l}} pour toute liste {{l}}.</li></ol>`,
      indication: h`<p>Traite les éléments <b>deux par deux</b> avec {{(x:y:l)}}, et récupère le couple de l'appel récursif dans un {{where}}.</p>`,
      correction: h`
      ~~~
      separer :: [a] -> ([a], [a])
      separer []      = ([], [])
      separer [x]     = ([x], [])
      separer (x:y:l) = (x:xs, y:ys)
        where (xs, ys) = separer l

      entrelacer :: ([a], [a]) -> [a]
      entrelacer (x:xs, y:ys) = x : y : entrelacer (xs, ys)
      entrelacer (xs, [])     = xs
      entrelacer ([], ys)     = ys

      > separer [1,2,3,4,5] ==> ([1,3,5],[2,4])
      > entrelacer ([1,3,5],[2,4]) ==> [1,2,3,4,5]
      > entrelacer (separer "fonction") ==> "fonction"
      ~~~
      <p>3. Par récurrence sur la longueur : vrai pour {{[]}} et {{[x]}} ; pour {{x:y:l}}, {{separer}} donne {{(x:xs, y:ys)}} et {{entrelacer}} renvoie {{x : y : entrelacer (xs, ys)}}, soit {{x : y : l}} par hypothèse de récurrence.</p>` },
    { id: 'syracuse', title: 'Suites de Syracuse', diff: 2, enonce: h`
      <p>À partir d'un entier $n \geq 1$ : s'il est pair on le divise par 2, sinon on le remplace par $3n + 1$, et l'on s'arrête en arrivant à 1.</p>
      <ol><li>Écris {{syracuse n}}, la liste des valeurs de {{n}} jusqu'à 1.</li><li>Écris {{duree n}}, le nombre d'étapes, <b>sans</b> fabriquer la liste, avec une récursivité terminale.</li>
      <li>Peut-on prouver que {{syracuse}} s'arrête toujours avec l'argument du cours ?</li></ol>`,
      correction: h`
      ~~~
      syracuse :: Integer -> [Integer]
      syracuse 1 = [1]
      syracuse n
        | even n    = n : syracuse (n ´div´ 2)
        | otherwise = n : syracuse (3 * n + 1)

      duree :: Integer -> Int
      duree n = aux n 0
        where aux 1 acc = acc
              aux k acc
                | even k    = aux (k ´div´ 2) (acc + 1)
                | otherwise = aux (3 * k + 1) (acc + 1)

      > syracuse 6 ==> [6,3,10,5,16,8,4,2,1]
      > duree 6 ==> 8
      ~~~
      <p>3. Non : la valeur <b>ne diminue pas</b> à chaque étape ($3n+1 > n$). Savoir si la suite atteint toujours 1 est un problème ouvert (conjecture de Syracuse).</p>` },
    { id: 'hamming', title: 'Distance entre deux chaînes', diff: 2, enonce: h`
      <p>La distance de Hamming entre deux chaînes est le nombre de positions où elles diffèrent. Si elles n'ont pas la même longueur, chaque caractère en trop compte pour 1.</p>
      <p>Écris {{distance}}. Exemples : {{"chien"}} et {{"chose"}} sont à distance 3 ; {{"abc"}} et {{"abcde"}} à distance 2.</p>`,
      indication: h`<p>Récursivité sur deux listes. Une seule des deux est vide ? La réponse est la longueur de l'autre.</p>`,
      correction: h`
      ~~~
      distance :: String -> String -> Int
      distance [] ys = length ys
      distance xs [] = length xs
      distance (x:xs) (y:ys)
        | x == y    = distance xs ys
        | otherwise = 1 + distance xs ys

      > distance "chien" "chose" ==> 3
      > distance "abc" "abcde" ==> 2
      > distance "" "" ==> 0
      ~~~` },
    { id: 'hanoi', title: 'Les tours de Hanoï', diff: 3, enonce: h`
      <p>Trois piquets A, B et C ; $n$ disques empilés sur A, du plus grand au plus petit. On déplace un disque à la fois, sans jamais poser un disque sur un plus petit. But : amener la pile sur C.</p>
      <ol><li>Écris {{hanoi n depart arrivee relais}}, la liste des déplacements, chacun étant un couple (piquet quitté, piquet rejoint).</li>
      <li>Soit $u_n$ le nombre de déplacements. Donne la relation de récurrence et prouve que $u_n = 2^n - 1$.</li></ol>`,
      indication: h`<p>Pour déplacer $n$ disques, il faut d'abord dégager les $n - 1$ du dessus. Où les mettre ?</p>`,
      correction: h`
      ~~~
      hanoi :: Int -> Char -> Char -> Char -> [(Char, Char)]
      hanoi 0 _ _ _ = []
      hanoi n depart arrivee relais =
        hanoi (n - 1) depart relais arrivee
          ++ [(depart, arrivee)]
          ++ hanoi (n - 1) relais arrivee depart

      > hanoi 2 'A' 'C' 'B' ==> [('A','B'),('A','C'),('B','C')]
      > length (hanoi 5 'A' 'C' 'B') ==> 31
      ~~~
      <p>2. $u_0 = 0$ et $u_n = 2u_{n-1} + 1$. Si $u_{n-1} = 2^{n-1} - 1$, alors $u_n = 2(2^{n-1} - 1) + 1 = 2^n - 1$.</p>` },
    { id: 'compacter', title: 'Compression par répétitions', diff: 3, enonce: h`
      <p>On compresse une liste en remplaçant chaque suite d'éléments égaux <b>consécutifs</b> par un couple (nombre, élément).</p>
      <ol><li>Écris {{compacter}} : {{"aaabcc"}} donne {{[(3,'a'),(1,'b'),(2,'c')]}}.</li><li>Écris {{decompacter}}, qui fait l'inverse.</li>
      <li>La suite « lire et dire » commence par 1, puis chaque terme décrit le précédent : 1, 11 (« un 1 »), 21 (« deux 1 »), 1211… Écris {{suivant :: [Int] -> [Int]}}, le terme suivant, une liste de chiffres.</li></ol>`,
      indication: h`<p>1. Regarde ce que renvoie l'appel récursif sur {{xs}} : son premier couple commence-t-il par le même élément ? 3. C'est {{compacter}}, puis une remise à plat.</p>`,
      correction: h`
      ~~~
      compacter :: Eq a => [a] -> [(Int, a)]
      compacter [] = []
      compacter (x:xs) = case compacter xs of
        (n, y) : reste | x == y -> (n + 1, y) : reste
        autre                   -> (1, x) : autre

      decompacter :: [(Int, a)] -> [a]
      decompacter []          = []
      decompacter ((n, x):cs) = replicate n x ++ decompacter cs

      suivant :: [Int] -> [Int]
      suivant l = aplatir (compacter l)
        where aplatir []          = []
              aplatir ((n, x):cs) = n : x : aplatir cs

      > compacter "aaabcc" ==> [(3,'a'),(1,'b'),(2,'c')]
      > decompacter (compacter "oohh") ==> "oohh"
      > take 5 (iterate suivant [1]) ==> [[1],[1,1],[2,1],[1,2,1,1],[1,1,1,2,2,1]]
      ~~~` },
    { id: 'puissance', title: 'Trois versions de la puissance', diff: 2, gen: 'traceAcc', enonce: h`
      <p>On veut calculer $x^n$ pour $n \geq 0$, sans utiliser {{^}}.</p>
      <ol><li>Écris une version récursive simple {{puiss}}.</li><li>Écris une version récursive <b>terminale</b> {{puissT}}.</li>
      <li>Écris une version rapide {{puissR}} fondée sur $x^{2k} = (x^2)^k$. Combien d'appels pour $n = 1000$ ?</li></ol>`,
      correction: h`
      ~~~
      puiss :: Integer -> Integer -> Integer
      puiss _ 0 = 1
      puiss x n = x * puiss x (n - 1)

      puissT :: Integer -> Integer -> Integer
      puissT x n = aux n 1
        where aux 0 acc = acc
              aux k acc = aux (k - 1) (acc * x)

      puissR :: Integer -> Integer -> Integer
      puissR _ 0 = 1
      puissR x n
        | even n    = puissR (x * x) (n ´div´ 2)
        | otherwise = x * puissR (x * x) (n ´div´ 2)

      > puiss 2 10 ==> 1024
      > puissT 3 4 ==> 81
      > puissR 2 13 ==> 8192
      ~~~
      <p>3. $n$ est divisé par 2 à chaque appel. Pour 1000 : 1000, 500, 250, 125, 62, 31, 15, 7, 3, 1, 0, soit <b>11 appels</b> au lieu de 1001.</p>` },
    { id: 'sous-mot', title: 'Rechercher un mot dans un texte', diff: 2, enonce: h`
      <ol><li>Écris {{prefixe mot texte}}, vraie si {{texte}} commence par {{mot}}.</li><li>Écris {{contient mot texte}}, vraie si {{mot}} apparaît quelque part, en lettres consécutives.</li>
      <li>Écris {{positions mot texte}}, la liste des indices où {{mot}} apparaît.</li></ol>`,
      indication: h`<p>2. Le mot est au début de {{texte}}, <b>ou</b> bien dans la suite du texte.</p>`,
      correction: h`
      ~~~
      prefixe :: Eq a => [a] -> [a] -> Bool
      prefixe [] _          = True
      prefixe _ []          = False
      prefixe (x:xs) (y:ys) = x == y && prefixe xs ys

      contient :: Eq a => [a] -> [a] -> Bool
      contient mot []           = null mot
      contient mot texte@(_:ys) = prefixe mot texte || contient mot ys

      positions :: Eq a => [a] -> [a] -> [Int]
      positions mot texte = aux 0 texte
        where aux _ [] = []
              aux i t@(_:ys)
                | prefixe mot t = i : aux (i + 1) ys
                | otherwise     = aux (i + 1) ys

      > prefixe "fon" "fonction" ==> True
      > contient "cti" "fonction" ==> True
      > contient "fin" "fonction" ==> False
      > positions "an" "banane" ==> [1,3]
      ~~~` },
    { id: 'insertion', title: 'Tri par insertion', diff: 2, enonce: h`
      <ol><li>Écris {{inserer x l}}, qui place {{x}} à sa place dans une liste {{l}} déjà triée (ordre croissant).</li><li>Déduis-en {{triInsertion}}.</li>
      <li>Déroule {{triInsertion [3,1,2]}}.</li><li>Prouve que si {{l}} est triée, {{inserer x l}} l'est aussi.</li></ol>`,
      correction: h`
      ~~~
      inserer :: Ord a => a -> [a] -> [a]
      inserer x [] = [x]
      inserer x (y:ys)
        | x <= y    = x : y : ys
        | otherwise = y : inserer x ys

      triInsertion :: Ord a => [a] -> [a]
      triInsertion []     = []
      triInsertion (x:xs) = inserer x (triInsertion xs)

      > inserer 3 [1,2,4] ==> [1,2,3,4]
      > triInsertion [3,1,2] ==> [1,2,3]
      ~~~
      <p>3. {{inserer 3 (inserer 1 (inserer 2 []))}}, soit {{inserer 3 (inserer 1 [2])}}, puis {{inserer 3 [1,2]}}, et enfin {{[1,2,3]}}.</p>
      <p>4. Récurrence sur {{l}}. {{[x]}} est triée. Pour {{y:ys}} triée : si $x \leq y$, alors {{x:y:ys}} est triée. Sinon $x > y$ ; {{inserer x ys}} est triée par hypothèse, et ses éléments (ceux de {{ys}} et {{x}}) sont tous $\geq y$ : la liste {{y : inserer x ys}} est donc triée.</p>` },
    { id: 'mystere', title: 'Type examen : que fait cette fonction ?', diff: 2, gen: 'motifs', enonce: h`
      ~~~
      mystere :: Eq a => [a] -> [a]
      mystere (x:y:l)
        | x == y    = mystere (y:l)
        | otherwise = x : mystere (y:l)
      mystere l = l
      ~~~
      <ol><li>Déroule {{mystere [1,1,2,3,3,3]}}.</li><li>Dans quels cas la dernière équation est-elle utilisée ?</li><li>Que fait {{mystere}} ?</li><li>Peut-on échanger l'ordre des deux équations ?</li></ol>`,
      correction: h`
      ~~~x
      mystere [1,1,2,3,3,3]
        = mystere [1,2,3,3,3]        -- 1 == 1
        = 1 : mystere [2,3,3,3]      -- 1 /= 2
        = 1 : 2 : mystere [3,3,3]    -- 2 /= 3
        = 1 : 2 : mystere [3,3]
        = 1 : 2 : mystere [3]
        = 1 : 2 : [3]                -- dernière équation
      ~~~
      <p>1. {{mystere [1,1,2,3,3,3] ==> [1,2,3]}}. 2. Quand la liste a <b>zéro ou un</b> élément. 3. Elle supprime les répétitions <b>consécutives</b>. 4. Non : {{mystere l = l}} accepte toutes les listes ; placée en premier, elle serait toujours choisie et la fonction ne ferait rien.</p>` }
  ];

  const details = {
    'chiffres': { but: h`<p>Parcourir un nombre chiffre par chiffre, en partant de la droite.</p>`, methode: h`<p>Dernier chiffre : {{n ´mod´ 10}}. Problème plus petit : {{n ´div´ 10}}. Base : un nombre à un seul chiffre.</p>`,
      etapes: [h`{{nbChiffres}} : un nombre inférieur à 10 a un chiffre (0 compris, c'est pourquoi la base est {{n < 10}} et non {{n == 0}}). Sinon, un de plus que le nombre privé de son dernier chiffre.`,
        h`{{contientChiffre}} : soit le dernier chiffre est {{c}}, soit il est plus à gauche : {{||}} entre les deux.`,
        h`{{miroir}} : on lit les chiffres de droite à gauche en les ajoutant au bout de {{acc}} ({{10 * acc + …}}).`,
        h`Trace pour 1230 : {{aux 1230 0}}, {{aux 123 0}}, {{aux 12 3}}, {{aux 1 32}}, {{aux 0 321}}, d'où 321. Le zéro final disparaît.`],
      retenir: h`<p>{{div}} 10 et {{mod}} 10 : le duo de tous les exercices sur les chiffres.</p>` },
    'derouler-liste': { but: '<p>Choisir la bonne équation à chaque appel.</p>', methode: '<p>Pour chaque appel, je regarde la <b>longueur</b> de la liste : 0, 1, ou au moins 2.</p>',
      etapes: [h`{{[9,4,3,1,5]}} a au moins deux éléments : {{x}} = 9, {{y}} = 4, {{xs}} = {{[3,1,5]}}.`, h`{{[3,1,5]}} : {{x}} = 3, {{y}} = 1, {{xs}} = {{[5]}}.`, h`{{[5]}} : exactement un élément, donc 5.`, h`On remonte : $3 - 1 + 5 = 7$, puis $9 - 4 + 7 = 12$.`, h`Les éléments avancent <b>par deux</b> : il faut donc deux cas de base, un pour les longueurs paires ({{[]}}) et un pour les impaires ({{[x]}}).`],
      retenir: h`<p>Autant de cas de base que d'éléments consommés à chaque appel.</p>` },
    'listes-simples': { but: h`<p>Appliquer le schéma {{[]}} / {{(x:xs)}}.</p>`, methode: h`<p>Pour chaque fonction : quelle réponse pour la liste vide ? comment combiner {{x}} et la réponse sur {{xs}} ?</p>`,
      etapes: [h`{{tousPairs [] = True}} : aucun élément ne contredit la propriété. Avec {{False}}, la fonction serait <b>toujours</b> fausse, puisque chaque {{&&}} finit par la base.`,
        h`{{repeter}} : la récursivité porte sur l'entier. {{n <= 0}} protège des valeurs négatives.`, h`{{monMaximum}} : pas de maximum pour la liste vide, donc la base est {{[x]}}. Ensuite, le plus grand entre {{x}} et le maximum du reste.`,
        h`{{occurrences}} : on ajoute 1 seulement si la tête est égale à {{x}}. On ne peut pas écrire {{occurrences x (x:ys)}} : un nom ne se répète pas dans les motifs.`],
      retenir: h`<p>« Tous » : base {{True}} et {{&&}}. « Il existe » : base {{False}} et {{||}}.</p>` },
    'entrelacer': { but: '<p>Une fonction récursive qui renvoie un <b>couple</b> de listes.</p>', methode: h`<p>L'appel récursif renvoie un couple : on le déballe avec {{where (xs, ys) = …}}, puis on complète chaque composante.</p>`,
      etapes: [h`On prend deux éléments : {{x}} va à gauche, {{y}} à droite.`, h`Bases : {{[]}} donne deux listes vides ; {{[x]}} a son unique élément au rang 0, donc à gauche.`, h`{{entrelacer}} prend un élément de chaque côté ; quand une liste est vide, on renvoie l'autre.`,
        h`Preuve : on suppose la propriété pour {{l}}, qui a deux éléments de moins, et on la montre pour {{x:y:l}}. C'est bien une récurrence de pas 2, avec deux bases.`],
      retenir: h`<p>Résultat double = {{where (a, b) = appel récursif}}.</p>` },
    'syracuse': { but: '<p>Traduire un procédé qui se répète jusqu\'à une condition d\'arrêt.</p>', methode: '<p>Condition d\'arrêt = cas de base. Une garde par règle.</p>',
      etapes: [h`{{syracuse 1 = [1]}} : la liste contient au moins le point de départ.`, h`Sinon on place {{n}} en tête, et on continue avec la valeur suivante.`, h`{{duree}} : au lieu d'attendre pour ajouter 1, on compte dans l'accumulateur. Les deux appels sont terminaux.`,
        h`On peut contrôler : {{length (syracuse 6) - 1 ==> 8}}, égal à {{duree 6}}.`, h`Terminaison : on n'a pas de quantité qui diminue <b>à chaque</b> appel, l'argument du cours ne s'applique pas.`],
      retenir: '<p>« Répéter jusqu\'à » = récursivité terminale avec un compteur en accumulateur.</p>' },
    'hamming': { but: '<p>Parcourir deux listes en même temps, de longueurs peut-être différentes.</p>', methode: '<p>Lister les cas : première vide, seconde vide, aucune vide.</p>',
      etapes: [h`Première vide : tous les caractères de {{ys}} sont en trop, donc {{length ys}} (qui vaut 0 si elle est vide aussi).`, 'Seconde vide : même raisonnement.', 'Aucune vide : on compare les têtes, on ajoute 1 si elles diffèrent, et l\'on continue sur les deux restes.',
        h`{{"chien"}} et {{"chose"}} : c = c, h = h, i ≠ o, e ≠ s, n ≠ e, soit 3.`],
      retenir: '<p>Deux listes = penser aux <b>trois</b> situations de fin.</p>' },
    'hanoi': { but: '<p>Décomposer un problème en deux problèmes identiques plus petits.</p>', methode: h`<p>Je <b>fais confiance</b> à l'appel récursif : je suppose savoir déplacer $n-1$ disques d'un piquet à un autre.</p>`,
      etapes: ['Déplacer les $n-1$ disques du dessus vers le <b>relais</b>, en se servant de l\'arrivée comme relais.', 'Déplacer le grand disque : un seul mouvement, du départ à l\'arrivée.', 'Ramener les $n-1$ disques du relais vers l\'arrivée, en se servant du départ.',
        h`Base : 0 disque, aucun mouvement. Inutile de traiter {{n}} = 1 à part.`, 'Comptage : deux appels de taille $n-1$ et un mouvement, donc $u_n = 2u_{n-1} + 1$, puis récurrence.'],
      retenir: '<p>Ne cherche pas à suivre tous les mouvements : écris l\'étape $n$ en supposant l\'étape $n-1$ résolue.</p>' },
    'compacter': { but: '<p>Regrouper des éléments consécutifs égaux.</p>', methode: h`<p>On calcule d'abord le résultat sur le reste, puis on regarde son <b>premier couple</b> avec {{case}}.</p>`,
      etapes: [h`Si {{compacter xs}} commence par {{(n, y)}} avec {{y == x}}, l'élément {{x}} rejoint ce groupe : {{(n + 1, y)}}.`, h`Sinon (élément différent, ou liste vide), {{x}} ouvre un nouveau groupe {{(1, x)}}.`,
        h`Exemple {{"aab"}} : sur {{"b"}} on a {{[(1,'b')]}} ; avec {{'a'}} : {{[(1,'a'),(1,'b')]}} ; avec {{'a'}} : {{[(2,'a'),(1,'b')]}}.`, h`{{decompacter}} : chaque couple devient {{replicate n x}}, et l'on met bout à bout.`,
        h`{{suivant}} : {{compacter [2,1]}} donne {{[(1,2),(1,1)]}}, qui se lit « un 2, un 1 », soit {{[1,2,1,1]}}.`],
      retenir: h`<p>{{case … of}} permet de filtrer le <b>résultat</b> d'un appel, pas seulement un argument.</p>` },
    'puissance': { but: '<p>Comparer récursivité simple, terminale, et par moitiés.</p>', methode: '<p>Pour la terminale : accumulateur initial = 1 (l\'ancien cas de base), et la multiplication passe dans l\'accumulateur.</p>',
      etapes: [h`Simple : $x^0 = 1$ et $x^n = x \times x^{n-1}$. Il reste une multiplication après l'appel : non terminale.`, h`Terminale : {{aux 4 1}}, {{aux 3 3}}, {{aux 2 9}}, {{aux 1 27}}, {{aux 0 81}} pour $3^4$.`,
        h`Invariant : à chaque appel {{aux k acc}}, on a $acc \times x^k = x^n$. Quand $k = 0$, $acc = x^n$ : c'est la preuve de correction.`, 'Rapide : si $n = 2k$, $x^n = (x^2)^k$ ; si $n = 2k+1$, $x^n = x \\times (x^2)^k$.', 'L\'exposant est divisé par 2 à chaque fois : environ $\\log_2 n$ appels.'],
      retenir: '<p>Pour prouver une fonction à accumulateur, on trouve un <b>invariant</b>.</p>' },
    'sous-mot': { but: '<p>Construire une recherche à partir d\'une fonction plus simple.</p>', methode: h`<p>D'abord {{prefixe}}, puis on essaie {{prefixe}} à chaque position du texte.</p>`,
      etapes: [h`{{prefixe [] _ = True}} : le mot vide est au début de tout texte. Cette équation doit être <b>avant</b> {{prefixe _ [] = False}}, à cause du cas des deux listes vides.`, h`{{contient}} : si le mot n'est pas au début, on le cherche dans la suite {{ys}}.`,
        h`{{texte@(_:ys)}} donne un nom au tout et au reste à la fois.`, h`{{positions}} : même parcours, avec un compteur {{i}} pour l'indice.`],
      retenir: '<p>Découper en petites fonctions : chacune tient en trois lignes.</p>' },
    'insertion': { but: '<p>Trier en insérant les éléments un par un dans une liste triée.</p>', methode: h`<p>Si le reste est déjà trié (appel récursif), il suffit d'y insérer {{x}}.</p>`,
      etapes: [h`{{inserer}} : si $x \leq y$, {{x}} va devant ; sinon {{y}} reste en tête et on insère {{x}} plus loin.`, h`{{triInsertion (x:xs)}} : trier {{xs}}, puis insérer {{x}}.`, 'Déroulement : la liste est d\'abord entièrement ouverte jusqu\'à la liste vide, puis les insertions se font en partant du dernier élément.',
        'La preuve suit les trois équations : liste vide, première garde, deuxième garde.'],
      retenir: h`<p>Faire confiance : « {{triInsertion xs}} <b>est</b> triée », il ne reste qu'à traiter {{x}}.</p>` },
    'mystere': { but: '<p>Comprendre une fonction inconnue.</p>', methode: '<p>Je déroule un petit exemple bien choisi (avec et sans répétitions), puis je formule une phrase.</p>',
      etapes: [h`{{(x:y:l)}} exige au moins deux éléments ; {{x}} et {{y}} sont deux <b>voisins</b>.`, h`Voisins égaux : on oublie {{x}} et on garde {{y}}, qui sera comparé au suivant.`, h`Voisins différents : on garde {{x}}.`, h`Attention, l'appel se fait sur {{(y:l)}} et non sur {{l}} : {{y}} n'est pas encore traité.`, h`{{[1,2,1]}} reste {{[1,2,1]}} : seules les répétitions consécutives disparaissent.`],
      retenir: '<p>Réponds en une phrase sur ce que fait la fonction, <b>pas</b> en paraphrasant le code.</p>' }
  };

  const generateurs = {
    traceEntier: { title: 'Dérouler une récursion sur un entier', diff: 1, make(r) {
      const k = r.int(2, 4), b = r.int(0, 5), n = r.int(3, 5), mode = r.int(0, 2);
      const def = [`f n = n + ${k} * f (n - 1)`, `f n = ${k} * n + f (n - 1)`, `f n = ${k} * f (n - 1) - n`][mode];
      const step = (m, v) => [m + k * v, k * m + v, k * v - m][mode], txt = (m, v) => [`${m} + ${k} * ${par(v)}`, `${k} * ${m} + ${par(v)}`, `${k} * ${par(v)} - ${m}`][mode];
      const T = [[0, b, '']]; for (let m = 1; m <= n; m++) { const p = T[m - 1][1]; T.push([m, step(m, p), txt(m, p)]); }
      const v = T[n][1];
      return { enonce: h`~~~
f :: Integer -> Integer
f 0 = ${b}
${def}
~~~
<p>Calcule {{f ${n}}} en détaillant les appels.</p>`, indication: '<p>Descends jusqu\'à f 0, puis remonte en remplaçant chaque valeur trouvée.</p>',
        correction: h`~~~x
${T.map(t => t[0] === 0 ? `f 0 = ${b}` : `f ${t[0]} = ${t[2]} = ${t[1]}`).join('\n')}
~~~
<p>{{f ${n} ==> ${v}}}</p>`,
        detail: { but: '<p>La valeur d\'une fonction récursive en un entier donné.</p>', methode: '<p>Les appels descendent de 1 en 1 jusqu\'au cas de base ; on calcule ensuite de bas en haut.</p>',
          etapes: [h`Appels : ${T.slice().reverse().map(t => h`{{f ${t[0]}}}`).join(', ')}.`, h`Cas de base : {{f 0}} = ${b}.`, ...T.slice(1).map(t => h`{{f ${t[0]}}} = {{${t[2]}}} = <b>${t[1]}</b>.`)],
          retenir: '<p>Dans l\'équation récursive, remplace <b>tous</b> les n, y compris celui qui n\'est pas dans l\'appel.</p>' } };
    } },
    traceListe: { title: 'Évaluer une récursion sur une liste', diff: 2, make(r) {
      const xs = Array.from({ length: 5 }, () => r.int(1, 9)), s = r.int(3, 6), k = r.int(2, 3), m = r.int(0, 3);
      const M = [
        { sig: '[Integer] -> Integer', eq: ['f [] = 0', `f (x:xs)\n  | x > ${s}     = x + f xs\n  | otherwise = f xs`], f: l => l.filter(x => x > s).reduce((a, b) => a + b, 0), dit: `la somme des éléments strictement supérieurs à ${s}`, st: x => (x > s ? `${x} + …` : 'ignoré') },
        { sig: '[Integer] -> [Integer]', eq: ['f [] = []', `f (x:xs)\n  | x ´mod´ ${k} == 0 = f xs\n  | otherwise    = x : f xs`], f: l => l.filter(x => x % k), dit: `la liste privée des multiples de ${k}`, st: x => (x % k ? `${x} : …` : 'ignoré') },
        { sig: '[Integer] -> [Integer]', eq: ['f [] = []', `f (x:xs) = x : ${k} * x : f xs`], f: l => l.flatMap(x => [x, k * x]), dit: `la liste où chaque élément est suivi de son produit par ${k}`, st: x => `${x} : ${k * x} : …` },
        { sig: '[Integer] -> Integer', eq: ['f [] = 1', `f (x:xs)\n  | even x    = 2 * f xs\n  | otherwise = f xs`], f: l => 2 ** l.filter(x => x % 2 === 0).length, dit: '2 à la puissance du nombre d\'éléments pairs', st: x => (x % 2 ? 'ignoré' : '2 * …') }
      ][m], v = M.f(xs), t = Array.isArray(v) ? sl(v) : v;
      return { enonce: h`~~~
f :: ${M.sig}
${M.eq.join('\n')}
~~~
<ol><li>Calcule {{f ${sl(xs)}}}.</li><li>En une phrase, que calcule {{f}} ?</li></ol>`,
        correction: h`<ol><li>{{f ${sl(xs)} ==> ${t}}}</li><li>${M.dit[0].toUpperCase() + M.dit.slice(1)}.</li></ol>`,
        detail: { but: '<p>Suivre la récursion élément par élément, puis la décrire.</p>', methode: h`<p>À chaque appel : {{x}} est la tête, {{xs}} le reste ; je note ce que la tête apporte.</p>`,
          etapes: [...xs.map(x => h`Tête ${x} : {{${M.st(x)}}}`), h`Liste vide : cas de base {{${M.eq[0]}}}. En remontant : {{${t}}}.`], retenir: '<p>Le cas de base est la valeur qui « ne change rien » à l\'opération : 0 pour +, 1 pour ×, la liste vide pour une construction.</p>' } };
    } },
    traceAcc: { title: 'Suivre un accumulateur', diff: 2, make(r) {
      const n = r.int(4, 5), a0 = r.pick([0, 1, 2]), mode = r.int(0, 2), k = r.int(2, 3);
      const up = [(m, a) => a + m * m, (m, a) => k * a + m, (m, a) => a + k * m][mode], tx = ['acc + n * n', `${k} * acc + n`, `acc + ${k} * n`][mode];
      const T = [[n, a0]]; while (T[T.length - 1][0] > 0) { const [m, a] = T[T.length - 1]; T.push([m - 1, up(m, a)]); }
      const v = T[T.length - 1][1];
      return { enonce: h`~~~
g :: Integer -> Integer -> Integer
g 0 acc = acc
g n acc = g (n - 1) (${tx})
~~~
<ol><li>{{g}} est-elle récursive terminale ? Justifie.</li><li>Calcule {{g ${n} ${a0}}} en écrivant tous les appels.</li></ol>`,
        correction: h`<ol><li>Oui : l'appel à {{g}} est la dernière opération, rien n'est fait ensuite.</li><li>${T.map(t => h`{{g ${t[0]} ${t[1]}}}`).join(' → ')}, donc {{g ${n} ${a0} ==> ${v}}}.</li></ol>`,
        detail: { but: '<p>Reconnaître et dérouler une récursivité terminale.</p>', methode: h`<p>Les deux arguments sont mis à jour <b>en même temps</b>, avec les <b>anciennes</b> valeurs de {{n}} et {{acc}}.</p>`,
          etapes: T.slice(0, -1).map((t, i) => h`{{n}} = ${t[0]}, {{acc}} = ${t[1]} : le nouvel accumulateur vaut ${T[i + 1][1]}.`).concat([h`{{n}} = 0 : on renvoie l'accumulateur, <b>${v}</b>.`]),
          retenir: '<p>Rien à « remonter » : la valeur finale est déjà dans l\'accumulateur.</p>' } };
    } },
    motifs: { title: 'Ce motif convient-il ?', diff: 1, make(r) {
      const P = [['(x:xs)', l => l.length >= 1, l => `x = ${l[0]}, xs = ${sl(l.slice(1))}`], ['(x:y:xs)', l => l.length >= 2, l => `x = ${l[0]}, y = ${l[1]}, xs = ${sl(l.slice(2))}`], ['[x]', l => l.length === 1, l => `x = ${l[0]}`],
        ['[x, y]', l => l.length === 2, l => `x = ${l[0]}, y = ${l[1]}`], ['(_:y:_)', l => l.length >= 2, l => `y = ${l[1]}`], ['(1:xs)', l => l[0] === 1, l => `xs = ${sl(l.slice(1))}`], ['(x:[])', l => l.length === 1, l => `x = ${l[0]}`]];
      const rl = () => { const n = r.pick([1, 2, 2, 3, 4]); return Array.from({ length: n }, (_, i) => (i === 0 && r.chance(0.35) ? 1 : r.int(2, 9))); };
      const Q = r.sample(P, 4).map(p => { let l = rl(); if (r.chance(0.6)) for (let i = 0; i < 20 && !p[1](l); i++) l = rl(); return [p, l]; });
      const why = { '(x:xs)': 'au moins un élément', '(x:y:xs)': 'au moins deux éléments', '[x]': 'exactement un élément', '[x, y]': 'exactement deux éléments', '(_:y:_)': 'au moins deux éléments', '(1:xs)': 'une liste dont la tête est 1', '(x:[])': 'exactement un élément' };
      return { enonce: h`<p>Le motif accepte-t-il la valeur ? Si oui, donne la valeur de chaque variable.</p><ol>${Q.map(([p, l]) => h`<li>motif {{${p[0]}}}, valeur {{${sl(l)}}}</li>`).join('')}</ol>`,
        correction: '<ol>' + Q.map(([p, l]) => h`<li>${p[1](l) ? h`<b>Oui</b> : {{${p[2](l)}}}` : '<b>Non</b>'} (il faut ${why[p[0]]}) {{case ${sl(l)} of { ${p[0]} -> True; _ -> False } ==> ${p[1](l) ? 'True' : 'False'}}}</li>`).join('') + '</ol>',
        detail: { but: '<p>Savoir lire les motifs de listes.</p>', methode: h`<p>Je compte les {{:}} : chacun réclame un élément. Le dernier morceau est toujours une <b>liste</b>. Entre crochets, le nombre d'éléments est exact.</p>`,
          etapes: Q.map(([p, l]) => h`{{${p[0]}}} demande ${why[p[0]]} ; {{${sl(l)}}} a ${l.length} élément${l.length > 1 ? 's' : ''}${p[0] === '(1:xs)' ? `, le premier est ${l[0]}` : ''} : ${p[1](l) ? 'accepté' : 'refusé'}.`),
          retenir: h`<p>{{(x:xs)}} accepte {{[5]}}, avec {{xs}} = {{[]}} : c'est le cas qu'on oublie.</p>` } };
    } }
  };

  const plan = { intro: h`<p>Écrire une fonction récursive, c'est répondre à deux questions : <b>quand est-ce que je m'arrête ?</b> et <b>comment me ramener à plus petit ?</b></p>`, etapes: [
    { titre: 'Trouver sur quoi porte la récursivité', faire: '<p>Une liste (sa longueur diminue) ? un entier (sa valeur, ses chiffres) ? deux listes à la fois ?</p>', questions: ['Qu\'est-ce qui diminue à chaque appel ?'] },
    { titre: 'Écrire le ou les cas de base', faire: h`<p>{{[]}}, {{0}}, ou {{[x]}} si la liste vide n'a pas de sens. Autant de bases que d'éléments consommés d'un coup.</p>`, questions: ['La réponse pour la liste vide a-t-elle un sens ?', 'Puis-je sauter par-dessus le cas de base ?'] },
    { titre: 'Écrire le cas récursif', faire: h`<p>Je suppose connue la réponse pour le reste, et je la combine avec la tête.</p>`, questions: [h`Si je connais {{f xs}}, comment obtenir {{f (x:xs)}} ?`, 'Y a-t-il des sous-cas (gardes) ?'] },
    { titre: 'Vérifier sur un exemple court', faire: '<p>Je déroule une liste de deux ou trois éléments, et le cas de base.</p>' },
    { titre: 'Améliorer ou prouver, si demandé', faire: '<p>Version terminale avec accumulateur ; preuve par récurrence calquée sur les équations.</p>' }
  ] };
  const methodes = [
    { title: 'Écrire une fonction récursive sur une liste', cas: 'La fonction prend une liste et l\'énoncé demande une définition récursive', debut: h`J'écris {{f [] = …}} puis {{f (x:xs) = …}}`, gen: 'traceListe',
      etapes: ['Signature.', h`Cas {{[]}} : la valeur neutre (0, 1, {{[]}}, {{True}}, {{False}}).`, h`Cas {{(x:xs)}} : je note {{f xs}} et je me demande ce qu'il manque.`, h`Sous-cas selon {{x}} : des gardes.`, 'J\'essaie sur une liste de deux éléments.'],
      exemple: { enonce: '<p>Le produit des éléments non nuls d\'une liste.</p>', solution: h`~~~
produitNonNuls :: [Integer] -> Integer
produitNonNuls [] = 1
produitNonNuls (x:xs)
  | x == 0    = produitNonNuls xs
  | otherwise = x * produitNonNuls xs

> produitNonNuls [2,0,5] ==> 10
~~~` }, pieges: [h`Base {{0}} pour un produit : tout devient nul.`, h`{{[x] : f xs}} au lieu de {{x : f xs}}.`] },
    { title: 'Écrire une fonction récursive sur un entier', cas: 'L\'argument est un entier : factorielle, puissance, chiffres, suite', debut: h`J'écris {{f 0 = …}}, puis j'exprime {{f n}} avec {{f (n - 1)}} ou {{f (n ´div´ 10)}}`, gen: 'traceEntier',
      etapes: ['Base : la plus petite valeur autorisée.', h`Hérédité : {{n - 1}} (récurrence), {{n ´div´ 2}} (moitié) ou {{n ´div´ 10}} (chiffres).`, 'Je vérifie qu\'aucune valeur permise ne saute la base.', h`Au besoin, une garde avec {{error}} pour les négatifs.`],
      exemple: { enonce: '<p>$u_0 = 5$ et $u_n = 2u_{n-1} - 3$.</p>', solution: h`~~~
u :: Integer -> Integer
u 0 = 5
u n = 2 * u (n - 1) - 3

> u 3 ==> 19
~~~` }, pieges: [h`{{u n - 1}} au lieu de {{u (n - 1)}} : récursion infinie.`] },
    { title: 'Rendre une récursivité terminale', cas: 'L\'énoncé dit « terminale », « accumulateur », ou la version simple est trop lente', debut: h`J'ajoute un accumulateur dans une fonction locale {{aux}}`, gen: 'traceAcc',
      etapes: ['Je repère l\'opération en attente dans la version simple.', h`Initialisation : {{f n = aux n base}}.`, h`Base : {{aux 0 acc = acc}}.`, h`Récursif : {{aux n acc = aux (n - 1) (opération sur acc)}}.`, 'Je déroule un petit exemple.'],
      exemple: { enonce: h`<p>Rendre terminale la longueur d'une liste.</p>`, solution: h`~~~
longueurT :: [a] -> Int
longueurT l = aux l 0
  where aux []     acc = acc
        aux (_:xs) acc = aux xs (acc + 1)

> longueurT "abcd" ==> 4
~~~` }, pieges: ['Construire une liste avec un accumulateur la <b>renverse</b>.', h`Laisser une opération après l'appel : {{1 + aux …}} n'est pas terminal.`] },
    { title: 'Prouver la correction d\'une fonction récursive', cas: '« Montrer que f n vaut… », « prouver que pour toute liste… »', debut: 'J\'énonce la propriété et je fais une récurrence calquée sur les équations',
      etapes: ['J\'écris $P(n)$ (ou $P$ de la liste).', 'Base : j\'utilise l\'équation de base.', h`Hérédité : je suppose $P$ pour l'argument de l'appel récursif.`, 'Je pars du membre de gauche, je remplace par la définition, puis j\'utilise l\'hypothèse.', 'Conclusion.'],
      exemple: { enonce: h`<p>Montrer que {{longueur (concatener xs ys)}} = {{longueur xs + longueur ys}}.</p>`, solution: h`<p>Par récurrence sur {{xs}}. <b>Base</b> : {{concatener [] ys = ys}}, les deux membres valent {{longueur ys}}. <b>Hérédité</b> : {{concatener (x:xs) ys}} = {{x : concatener xs ys}}, de longueur {{1 + longueur (concatener xs ys)}}, soit par hypothèse {{1 + longueur xs + longueur ys}} = {{longueur (x:xs) + longueur ys}}.</p>` },
      pieges: ['Vérifier sur des exemples ne prouve rien.', 'Dire sur <b>quelle</b> liste porte la récurrence.'] }
  ];
  const reperes = [
    { etape: 1, si: 'une propriété sur des <b>voisins</b> (croissante, répétitions)', alors: h`le motif {{(x:y:l)}} et l'appel sur {{(y:l)}}`, ex: h`~~~
croissante :: Ord a => [a] -> Bool
croissante (x:y:l) = x <= y && croissante (y:l)
croissante _       = True

> croissante [1,2,2,5] ==> True
~~~` },
    { etape: 1, si: 'des éléments traités <b>deux par deux</b>', alors: h`le motif {{(x:y:l)}} et l'appel sur {{l}}, avec deux bases {{[]}} et {{[x]}}` },
    { etape: 1, si: 'les <b>chiffres</b> d\'un nombre', alors: h`{{n ´mod´ 10}} et {{n ´div´ 10}}` },
    { etape: 1, si: 'deux listes à parcourir ensemble', alors: h`{{f (x:xs) (y:ys)}}, et ce qu'il faut faire quand l'une est vide` },
    { etape: 2, si: '« tous les éléments… »', alors: h`base {{True}}, combiner avec {{&&}}` },
    { etape: 2, si: '« au moins un… », « appartient »', alors: h`base {{False}}, combiner avec {{||}}` },
    { etape: 2, si: 'un maximum, un dernier élément', alors: h`base {{[x]}} : la liste vide n'a pas de réponse` },
    { etape: 3, si: 'il faut <b>garder ou jeter</b> des éléments', alors: h`deux gardes : {{x : f xs}} et {{f xs}}` },
    { etape: 3, si: 'il faut <b>transformer</b> chaque élément', alors: h`{{transfo x : f xs}}` },
    { etape: 3, si: 'l\'appel récursif renvoie un <b>couple</b>', alors: h`{{where (a, b) = f xs}}` },
    { etape: 3, si: 'il faut insérer ou trier', alors: h`supposer le reste déjà trié et placer {{x}}` },
    { etape: 4, si: '<i>Non-exhaustive patterns</i>', alors: h`un cas oublié : {{[]}} ou {{[x]}}` },
    { etape: 4, si: 'le programme ne s\'arrête pas', alors: h`l'argument ne diminue pas, ou il manque des parenthèses : {{f (n - 1)}}` },
    { etape: 5, si: h`{{f xs ++ [x]}} (ajout en fin de liste)`, alors: h`un accumulateur avec {{x : acc}}` },
    { etape: 5, si: 'une suite définie par les <b>deux</b> termes précédents', alors: h`un accumulateur double, comme {{aux k a b}} pour Fibonacci` }
  ];

  L2.chapter('progfonc', 'recursivite', {
    intro: '<p>Pas de boucle en Haskell : on répète un calcul en <b>définissant une fonction à l\'aide d\'elle-même</b>. Le filtrage par motifs permet d\'écrire ces définitions presque comme des formules de mathématiques, et de les prouver par récurrence.</p>',
    cours, fiche, exercices, details, generateurs, methodes, plan, reperes
  });
})();
