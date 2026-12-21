/* Programmation fonctionnelle (Haskell) — Chapitre 3 : ZF-expressions, curryfication, classes de types
   Tout le code est testé par tools/verif-haskell.js. */
(function () {
  'use strict';
  const h = L2.hs;
  const sl = a => '[' + a.join(',') + ']';
  const fmod = (a, b) => a - b * Math.floor(a / b);

  const cours = [
    { t: 'h', title: 'Listes en compréhension (ZF-expressions)' },
    { t: 'def', title: 'Liste en compréhension', body: h`
      <p>En mathématiques, on décrit un ensemble par une propriété : $\{x^2 \mid x \in \{1,\dots,5\},\ x \text{ impair}\}$. Haskell a la même écriture pour les listes (« ZF » vient de Zermelo-Fraenkel, la théorie des ensembles) :</p>
      ~~~
      > [x * x | x <- [1..5], odd x] ==> [1,9,25]
      ~~~
      <table class="t"><tr><th>Morceau</th><th>Nom</th><th>Rôle</th></tr>
      <tr><td>{{x * x}}</td><td>résultat</td><td>ce qu'on met dans la liste</td></tr>
      <tr><td>{{x <- [1..5]}}</td><td><b>générateur</b></td><td>d'où viennent les valeurs ; {{<-}} se lit « pris dans »</td></tr>
      <tr><td>{{odd x}}</td><td><b>filtre</b></td><td>condition booléenne pour garder {{x}}</td></tr></table>` },
    { t: 'prop', title: 'Plusieurs générateurs', body: h`
      <p><mark>Le générateur le plus <b>à droite</b> varie le plus vite</mark>, comme la boucle intérieure de deux boucles imbriquées. Un générateur peut utiliser les variables de ceux qui le précèdent.</p>
      ~~~
      > [(x, y) | x <- [1,2], y <- "ab"] ==> [(1,'a'),(1,'b'),(2,'a'),(2,'b')]
      > [(i, j) | i <- [1..3], j <- [i+1..3]] ==> [(1,2),(1,3),(2,3)]
      ~~~` },
    { t: 'prop', title: 'Motif dans un générateur', body: h`
      <p>À gauche de {{<-}}, on peut mettre un <b>motif</b>. Les éléments qui ne correspondent pas sont simplement ignorés.</p>
      ~~~
      > [n | (n, True) <- [("Ada", True), ("Bob", False), ("Eve", True)]] ==> ["Ada","Eve"]
      > [a + b | (a, b) <- [(1,2), (3,4)]] ==> [3,7]
      ~~~` },
    { t: 'ex', title: 'Diviseurs et nombres premiers', body: h`
      ~~~
      diviseurs :: Integer -> [Integer]
      diviseurs n = [d | d <- [1..n], n ´mod´ d == 0]

      estPremier :: Integer -> Bool
      estPremier n = diviseurs n == [1, n]

      premiersJusqua :: Integer -> [Integer]
      premiersJusqua m = [p | p <- [2..m], estPremier p]

      > diviseurs 12 ==> [1,2,3,4,6,12]
      > estPremier 1 ==> False
      > premiersJusqua 20 ==> [2,3,5,7,11,13,17,19]
      ~~~
      <p>Par paresse, {{diviseurs n == [1, n]}} s'arrête dès le deuxième diviseur différent de {{n}}.</p>` },
    { t: 'meth', title: 'Utiliser les indices avec zip', body: h`
      <p>Une compréhension parcourt les <b>éléments</b>. Pour avoir aussi leur <b>position</b>, on numérote la liste avec {{zip [0..]}} :</p>
      ~~~
      indicesDe :: Eq a => a -> [a] -> [Int]
      indicesDe x xs = [i | (i, y) <- zip [0..] xs, y == x]

      > indicesDe 'a' "banane" ==> [1,3]
      ~~~` },
    { t: 'warn', title: 'Un nom à gauche de <- est toujours nouveau', body: h`
      <p>{{[1 | x <- xs]}} ne cherche pas la valeur d'un {{x}} déjà défini : il crée un <b>nouveau</b> {{x}}. Pour comparer à une valeur connue, on ajoute un filtre : {{[1 | y <- xs, y == x]}}.</p>` },

    { t: 'h', title: 'Fonctions anonymes' },
    { t: 'def', title: 'λ-abstraction', body: h`
      <p>{{\x -> corps}} est la fonction qui à {{x}} associe {{corps}}, <b>sans lui donner de nom</b>. L'antislash évoque la lettre λ du λ-calcul de Church. On l'utilise pour une petite fonction qui ne sert qu'une fois.</p>
      ~~~
      > (\x -> 2 * x + 1) 10 ==> 21
      > (\x y -> x * 10 + y) 4 2 ==> 42
      > (\(a, b) -> b) (1, "un") ==> "un"
      ~~~
      <p>Le corps va <b>aussi loin que possible</b> vers la droite : on entoure la λ-expression de parenthèses.</p>` },
    { t: 'prop', title: 'Trois écritures de la même fonction', body: h`
      ~~~
      ajoute :: Int -> Int -> Int
      ajoute x y = x + y

      ajoute' :: Int -> Int -> Int
      ajoute' x = \y -> x + y

      ajoute'' :: Int -> Int -> Int
      ajoute'' = \x -> \y -> x + y

      > (ajoute 1 2, ajoute' 1 2, ajoute'' 1 2) ==> (3,3,3)
      ~~~` },

    { t: 'h', title: 'Curryfication et application partielle' },
    { t: 'thm', title: 'Toute fonction n\'a qu\'un argument', body: h`
      <p>{{ajoute :: Int -> Int -> Int}} se lit {{Int -> (Int -> Int)}} : elle prend <b>un</b> entier et renvoie <b>une fonction</b> qui attend l'autre.</p>
      <ul><li>La flèche {{->}} associe <b>à droite</b> : {{A -> B -> C}} = {{A -> (B -> C)}}.</li>
      <li>L'application associe <b>à gauche</b> : {{f x y}} = {{(f x) y}}.</li></ul>
      <p>Une fonction écrite ainsi est dite <b>curryfiée</b> (de Haskell Curry). Une fonction qui prend un couple, {{(A, B) -> C}}, ne l'est pas.</p>` },
    { t: 'def', title: 'Application partielle', body: h`
      <p>Donner <b>moins</b> d'arguments que prévu n'est pas une erreur : on obtient une fonction qui attend les suivants.</p>
      ~~~
      prixTTC :: Double -> Double -> Double
      prixTTC taux ht = ht * (1 + taux)

      prixLivre :: Double -> Double
      prixLivre = prixTTC 0.055

      > prixLivre 100 ==> 105.5
      > :type take 3
      take 3 :: [a] -> [a]
      ~~~
      <p>Conseil : place en <b>premier</b> l'argument qui varie le moins (le réglage), en dernier la donnée.</p>` },
    { t: 'def', title: 'Section d\'un opérateur', body: h`
      <p>Un opérateur entre parenthèses avec <b>un seul</b> de ses arguments est une fonction qui attend l'autre.</p>
      <table class="t"><tr><th>Section</th><th>Signifie</th><th>Exemple</th></tr>
      <tr><td>{{(+ 2)}}</td><td>{{\x -> x + 2}}</td><td>{{(+ 2) 5 ==> 7}}</td></tr>
      <tr><td>{{(2 ^)}}</td><td>{{\x -> 2 ^ x}}</td><td>{{(2 ^) 5 ==> 32}}</td></tr>
      <tr><td>{{(^ 2)}}</td><td>{{\x -> x ^ 2}}</td><td>{{(^ 2) 5 ==> 25}}</td></tr>
      <tr><td>{{(´div´ 2)}}</td><td>{{\x -> x ´div´ 2}}</td><td>{{(´div´ 2) 9 ==> 4}}</td></tr>
      <tr><td>{{(== 'a')}}</td><td>{{\c -> c == 'a'}}</td><td>{{(== 'a') 'b' ==> False}}</td></tr></table>` },
    { t: 'warn', title: 'L\'exception du signe moins', body: h`
      <p>{{(- 2)}} est le <b>nombre</b> $-2$, pas une fonction. Pour « enlever 2 », écris {{(\x -> x - 2)}} ou {{(subtract 2)}}.</p>` },
    { t: 'prop', title: 'curry et uncurry', body: h`
      <p>Elles passent d'une forme à l'autre :</p>
      ~~~
      > uncurry (+) (3, 4) ==> 7
      > curry fst 1 2 ==> 1
      > [uncurry (*) p | p <- [(1,2), (3,4)]] ==> [2,12]
      > :type uncurry
      uncurry :: (a -> b -> c) -> (a, b) -> c
      ~~~` },

    { t: 'h', title: 'Classes de types' },
    { t: 'def', title: 'Classe de types, contrainte', body: h`
      <p>Une <b>classe de types</b> est un ensemble de types qui savent tous faire certaines opérations. Une <b>contrainte</b>, placée avant {{=>}}, exige qu'un type appartienne à une classe :</p>
      ~~~
      sommeCarres :: Num a => [a] -> a
      sommeCarres xs = sum [x * x | x <- xs]

      > sommeCarres [1,2,3] ==> 14
      > sommeCarres [0.5, 1.5] ==> 2.5
      ~~~
      <p>Lire : « pour tout type {{a}} <b>de la classe {{Num}}</b>, de liste de {{a}} vers {{a}} ». (Rien à voir avec les classes d'objets de Python ou Java.)</p>` },
    { t: 'prop', title: 'Les classes à connaître', body: h`
      <table class="t"><tr><th>Classe</th><th>Opérations</th><th>Types</th></tr>
      <tr><td>{{Eq}}</td><td>{{==}} {{/=}}</td><td>tous, <b>sauf les fonctions</b></td></tr>
      <tr><td>{{Ord}} (suppose {{Eq}})</td><td>{{<}} {{<=}} {{>}} {{>=}} {{max}} {{min}} {{compare}}</td><td>nombres, {{Char}}, {{Bool}}, listes, tuples</td></tr>
      <tr><td>{{Show}}</td><td>{{show}} (vers {{String}})</td><td>tous, sauf les fonctions</td></tr>
      <tr><td>{{Enum}}</td><td>{{succ}} {{pred}} {{[a..b]}}</td><td>nombres, {{Char}}, {{Bool}}</td></tr>
      <tr><td>{{Num}}</td><td>{{+}} {{-}} {{*}} {{abs}}</td><td>{{Int}}, {{Integer}}, {{Float}}, {{Double}}</td></tr>
      <tr><td>{{Integral}} (suppose {{Num}}, {{Ord}})</td><td>{{div}} {{mod}} {{even}} {{odd}}</td><td>{{Int}}, {{Integer}}</td></tr>
      <tr><td>{{Fractional}} (suppose {{Num}})</td><td>{{/}}</td><td>{{Float}}, {{Double}}</td></tr></table>
      <p>{{Num}} ne contient <b>pas</b> {{Ord}} : une fonction qui utilise {{+}} et {{<}} a deux contraintes, {{(Num a, Ord a) =>}}.</p>` },
    { t: 'meth', title: 'Trouver le type d\'une fonction', body: h`
      <ol><li>Donner une variable de type différente à chaque argument et au résultat.</li>
      <li>Parcourir le corps : chaque fonction utilisée <b>impose des égalités</b> entre ces types.</li>
      <li>Ajouter une contrainte pour chaque opération de classe ({{==}} → {{Eq}}, {{<}} → {{Ord}}, {{+}} → {{Num}}…).</li>
      <li>Simplifier : {{Ord a}} contient déjà {{Eq a}}, {{Integral a}} contient déjà {{Num a}} et {{Ord a}}.</li></ol>
      ~~~
      compteSup s xs = length [x | x <- xs, x > s]

      > :type compteSup
      compteSup :: Ord a => a -> [a] -> Int
      ~~~
      <p>{{xs}} est une liste car elle est après {{<-}} ; {{x}} et {{s}} ont le même type à cause de {{>}}, qui demande {{Ord}} ; {{length}} renvoie un {{Int}}.</p>` },
    { t: 'ex', title: 'Comparer des listes et des tuples', body: h`
      <p>L'ordre est celui du <b>dictionnaire</b> : on compare les premiers éléments, puis les suivants en cas d'égalité.</p>
      ~~~
      > "arbre" < "art" ==> True
      > (2, 'a') < (1, 'z') ==> False
      > maximum [(3,"Bob"), (7,"Ada")] ==> (7,"Ada")
      ~~~` },
    { t: 'rem', title: 'Ce que tu verras dans GHCi', body: h`
      <p>GHCi affiche {{length :: Foldable t => t a -> Int}} : la fonction marche sur d'autres structures que les listes. Dans ce cours, lis {{t a}} comme {{[a]}}.</p>` }
  ];

  const fiche = [
    { part: '1. Listes en compréhension' },
    { k: 'def', t: 'Forme', prio: true, hyp: h`{{[ résultat | générateurs, filtres ]}}`, concl: [h`{{[x * x | x <- [1..5], odd x] ==> [1,9,25]}}`, h`<u>Le générateur de droite varie le plus vite</u>`, h`{{(a, b) <- couples}} : un motif à gauche de {{<-}}`, h`Positions : <u>{{zip [0..] xs}}</u>`] },
    { k: 'form', t: 'Modèles à connaître', prio: true, concl: [h`~~~
diviseurs :: Integer -> [Integer]
diviseurs n = [d | d <- [1..n], n ´mod´ d == 0]

estPremier :: Integer -> Bool
estPremier n = diviseurs n == [1, n]

compte :: Eq a => a -> [a] -> Int
compte x xs = length [y | y <- xs, y == x]
~~~`] },
    { part: '2. Fonctions' },
    { k: 'def', t: 'λ-expression', concl: [h`{{\x y -> x + y}} : fonction <u>sans nom</u>, entre parenthèses quand on l'applique`, h`Motif possible : {{\(a, b) -> a}}`] },
    { k: 'thm', t: 'Curryfication', prio: true, concl: [h`{{A -> B -> C}} = {{A -> (B -> C)}} : flèche à <u>droite</u>`, h`{{f x y}} = {{(f x) y}} : application à <u>gauche</u>`, h`<b>Application partielle</b> : {{f x}} est <u>une fonction</u>`, h`{{curry}} : couple → deux arguments ; {{uncurry}} : l'inverse`] },
    { k: 'form', t: 'Sections', prio: true, concl: [h`{{(+ 2)}} : {{\x -> x + 2}} — {{(2 ^)}} : {{\x -> 2 ^ x}} — {{(^ 2)}} : {{\x -> x ^ 2}}`, h`<u>Exception</u> : {{(- 2)}} est un nombre ; écrire {{(\x -> x - 2)}}`] },
    { part: '3. Classes de types' },
    { k: 'def', t: 'Contraintes', prio: true, hyp: h`{{f :: (Ord a, Num a) => a -> a}}`, concl: [h`{{==}} → <u>{{Eq}}</u> ; {{<}}, {{max}} → <u>{{Ord}}</u> ; {{+}}, {{*}} → <u>{{Num}}</u>`, h`{{div}}, {{mod}}, {{even}} → <u>{{Integral}}</u> ; {{/}} → <u>{{Fractional}}</u> ; {{show}} → <u>{{Show}}</u>`, h`{{Ord}} contient {{Eq}} ; {{Integral}} contient {{Num}} et {{Ord}} ; {{Num}} ne contient <u>pas</u> {{Ord}}`] },
    { k: 'meth', t: 'Trouver un type', concl: ['Une variable par argument et pour le résultat', 'Égalités imposées par chaque fonction utilisée', 'Une contrainte par opération de classe, puis simplifier'] }
  ];

  const exercices = [
    { id: 'zf-eval', title: 'Évaluer des listes en compréhension', diff: 1, gen: 'evalZF', enonce: h`<ol><li>{{[2 * x | x <- [1..6], x > 3]}}</li><li>{{[x + y | x <- [1,2], y <- [10,20]]}}</li><li>{{[(x, y) | x <- [1..3], y <- [1..x]]}}</li><li>{{[c | c <- "Le Chat", c >= 'A', c <= 'Z']}}</li><li>{{[length m | m <- ["un", "deux", "trois"]]}}</li></ol>`,
      correction: h`<ol><li>{{[2 * x | x <- [1..6], x > 3] ==> [8,10,12]}}</li><li>{{[x + y | x <- [1,2], y <- [10,20]] ==> [11,21,12,22]}}</li><li>{{[(x, y) | x <- [1..3], y <- [1..x]] ==> [(1,1),(2,1),(2,2),(3,1),(3,2),(3,3)]}}</li><li>{{[c | c <- "Le Chat", c >= 'A', c <= 'Z'] ==> "LC"}}</li><li>{{[length m | m <- ["un", "deux", "trois"]] ==> [2,4,5]}}</li></ol>` },
    { id: 'zf-simples', title: 'Écrire des ZF-expressions', diff: 1, enonce: h`<p>Avec une liste en compréhension, écris :</p><ol><li>{{moities}} : les moitiés des nombres pairs d'une liste ({{[0,2,1,7,8]}} donne {{[0,1,4]}}) ;</li><li>{{dansPlage a b xs}} : les éléments de {{xs}} compris entre {{a}} et {{b}} inclus ;</li><li>{{sommeCarresPairs n}} : la somme des carrés des entiers pairs de 1 à {{n}} ;</li><li>{{compterPositifs}} : le nombre d'éléments strictement positifs. Donne aussi une version récursive.</li></ol>`,
      correction: h`~~~
      moities :: [Int] -> [Int]
      moities xs = [x ´div´ 2 | x <- xs, even x]

      dansPlage :: Ord a => a -> a -> [a] -> [a]
      dansPlage a b xs = [x | x <- xs, a <= x, x <= b]

      sommeCarresPairs :: Integer -> Integer
      sommeCarresPairs n = sum [x * x | x <- [1..n], even x]

      compterPositifs :: [Int] -> Int
      compterPositifs xs = length [x | x <- xs, x > 0]

      compterPositifsRec :: [Int] -> Int
      compterPositifsRec [] = 0
      compterPositifsRec (x:xs)
        | x > 0     = 1 + compterPositifsRec xs
        | otherwise = compterPositifsRec xs

      > moities [0,2,1,7,8] ==> [0,1,4]
      > dansPlage 5 15 [1,5,10,20] ==> [5,10]
      > sommeCarresPairs 4 ==> 20
      > compterPositifs [0,1,-3,2] ==> 2
      > compterPositifsRec [0,1,-3,2] ==> 2
      ~~~` },
    { id: 'arith', title: 'Diviseurs, nombres parfaits, amis', diff: 2, enonce: h`<ol><li>Écris {{diviseursStricts n}} : les diviseurs de {{n}} autres que {{n}}.</li><li>Un entier est <b>parfait</b> s'il est égal à la somme de ses diviseurs stricts. Écris {{parfaits m}}, les nombres parfaits jusqu'à {{m}}.</li><li>Écris {{pgcdNaif a b}} avec une ZF-expression.</li><li>Deux entiers distincts sont <b>amis</b> si chacun est la somme des diviseurs stricts de l'autre. Écris {{amis m}}, les couples {{(a, b)}} avec {{a < b <= m}}.</li></ol>`,
      indication: '<p>4. Pour chaque a, il n\'y a qu\'un seul b possible : pas besoin d\'un second générateur sur [1..m].</p>',
      correction: h`~~~
      diviseursStricts :: Int -> [Int]
      diviseursStricts n = [d | d <- [1..n ´div´ 2], n ´mod´ d == 0]

      parfaits :: Int -> [Int]
      parfaits m = [n | n <- [2..m], sum (diviseursStricts n) == n]

      pgcdNaif :: Int -> Int -> Int
      pgcdNaif a b = maximum [d | d <- [1..min a b], a ´mod´ d == 0, b ´mod´ d == 0]

      amis :: Int -> [(Int, Int)]
      amis m = [(a, b) | a <- [2..m], let b = sum (diviseursStricts a), a < b, b <= m, sum (diviseursStricts b) == a]

      > diviseursStricts 12 ==> [1,2,3,4,6]
      > parfaits 500 ==> [6,28,496]
      > pgcdNaif 84 30 ==> 6
      > amis 300 ==> [(220,284)]
      ~~~` },
    { id: 'triplets', title: 'Plusieurs générateurs : triplets et couples', diff: 2, enonce: h`<ol><li>Écris {{triplets n}} : tous les triplets $(x, y, z)$ avec $1 \leq x < y < z \leq n$ et $x^2 + y^2 = z^2$.</li><li>Écris {{paires xs}} : tous les couples d'éléments pris à des positions $i < j$ de la liste.</li><li>Écris {{goldbach n}} : les couples de nombres premiers $(p, q)$, $p \leq q$, de somme {{n}} (on dispose de {{estPremier}}).</li></ol>`,
      correction: h`~~~
      triplets :: Int -> [(Int, Int, Int)]
      triplets n = [(x, y, z) | x <- [1..n], y <- [x+1..n], z <- [y+1..n], x^2 + y^2 == z^2]

      paires :: [a] -> [(a, a)]
      paires []     = []
      paires (x:xs) = [(x, y) | y <- xs] ++ paires xs

      goldbach :: Integer -> [(Integer, Integer)]
      goldbach n = [(p, n - p) | p <- [2..n ´div´ 2], estPremier p, estPremier (n - p)]

      > triplets 13 ==> [(3,4,5),(5,12,13),(6,8,10)]
      > paires "abc" ==> [('a','b'),('a','c'),('b','c')]
      > goldbach 22 ==> [(3,19),(5,17),(11,11)]
      ~~~` },
    { id: 'positions', title: 'Travailler avec les positions', diff: 2, enonce: h`<ol><li>Écris {{occurrencesPos x xs}}, les positions de {{x}} dans {{xs}}, <b>comptées à partir de 1</b>.</li><li>Écris {{unSurDeux}}, les éléments de rang 0, 2, 4…</li><li>Écris {{estCroissante}}, sans récursivité, en comparant chaque élément au suivant.</li></ol>`,
      indication: h`<p>3. Que donne {{zip xs (tail xs)}} ?</p>`,
      correction: h`~~~
      occurrencesPos :: Eq a => a -> [a] -> [Int]
      occurrencesPos x xs = [i | (i, y) <- zip [1..] xs, y == x]

      unSurDeux :: [a] -> [a]
      unSurDeux xs = [x | (i, x) <- zip [0..] xs, even i]

      estCroissante :: Ord a => [a] -> Bool
      estCroissante xs = and [x <= y | (x, y) <- zip xs (tail xs)]

      > occurrencesPos 'o' "bonjour a tous" ==> [2,5,12]
      > unSurDeux "abcde" ==> "ace"
      > estCroissante [1,3,3,8] ==> True
      > estCroissante [] ==> True
      ~~~
      <p>{{estCroissante []}} ne plante pas : {{zip [] …}} vaut {{[]}} sans même calculer {{tail []}} (paresse).</p>` },
    { id: 'ensembles', title: 'Type examen : ensembles représentés par des listes', diff: 2, enonce: h`<p>On représente un ensemble par une liste <b>sans doublon</b>. Donne la signature la plus générale et la définition de :</p><ol><li>{{appartient}} ;</li><li>{{sansDoublon}}, qui transforme une liste quelconque en ensemble ;</li><li>{{inclus}} (le premier est inclus dans le second) ;</li><li>{{intersection}} et {{union}} ;</li><li>{{memeEnsemble}} ({{[1,2]}} et {{[2,1]}} sont égaux).</li></ol>`,
      indication: h`<p>Tout s'écrit à partir de {{appartient}}. L'union ne doit pas créer de doublon.</p>`,
      correction: h`~~~
      appartient :: Eq a => a -> [a] -> Bool
      appartient x e = or [x == y | y <- e]

      sansDoublon :: Eq a => [a] -> [a]
      sansDoublon [] = []
      sansDoublon (x:xs)
        | appartient x xs = sansDoublon xs
        | otherwise       = x : sansDoublon xs

      inclus :: Eq a => [a] -> [a] -> Bool
      inclus e f = and [appartient x f | x <- e]

      intersection :: Eq a => [a] -> [a] -> [a]
      intersection e f = [x | x <- e, appartient x f]

      union :: Eq a => [a] -> [a] -> [a]
      union e f = e ++ [y | y <- f, not (appartient y e)]

      memeEnsemble :: Eq a => [a] -> [a] -> Bool
      memeEnsemble e f = inclus e f && inclus f e

      > sansDoublon [1,2,1,3,2] ==> [1,3,2]
      > inclus "ab" "bca" ==> True
      > intersection [1,2,3] [2,3,4] ==> [2,3]
      > union [1,2,3] [2,3,4] ==> [1,2,3,4]
      > memeEnsemble [1,2] [2,1] ==> True
      ~~~` },
    { id: 'partielle', title: 'Application partielle et sections', diff: 1, gen: 'sections', enonce: h`~~~
      affine :: Int -> Int -> Int -> Int
      affine a b x = a * x + b
      ~~~
      <ol><li>Quel est le type de {{affine 2}} ? de {{affine 2 3}} ? de {{affine 2 3 10}} ?</li><li>Définis {{double}} et {{oppose}} à partir de {{affine}}, sans nommer l'argument.</li><li>Écris avec une section : « ajouter 10 », « prendre l'inverse », « être strictement négatif », « mettre un point d'exclamation à la fin ».</li><li>{{(- 1) 5}} : que se passe-t-il ?</li></ol>`,
      correction: h`~~~
      double :: Int -> Int
      double = affine 2 0

      oppose :: Int -> Int
      oppose = affine (-1) 0

      > :type affine 2
      affine 2 :: Int -> Int -> Int
      > :type affine 2 3
      affine 2 3 :: Int -> Int
      > affine 2 3 10 ==> 23
      > double 7 ==> 14
      > oppose 7 ==> -7
      > (+ 10) 5 ==> 15
      > (1 /) 4 ==> 0.25
      > (< 0) 5 ==> False
      > (++ "!") "Bravo" ==> "Bravo!"
      ~~~
      <p>4. Erreur : {{(- 1)}} est le nombre $-1$, pas une fonction.</p>` },
    { id: 'curry-type', title: 'Curryfier et décurryfier', diff: 2, enonce: h`<ol><li>Redéfinis {{curry}} et {{uncurry}} (sous les noms {{monCurry}} et {{monUncurry}}), avec leur type.</li><li>Soit {{perimetre (l, h) = 2 * (l + h)}}. Donne une version curryfiée {{perimetreC}}, de deux façons.</li><li>Ajoute les parenthèses sous-entendues dans {{f :: a -> (b -> c) -> d -> e}} et dans {{f x g y}}.</li><li>{{f :: (Int -> Int) -> Int}} et {{g :: Int -> Int -> Int}} ont-elles le même type ?</li></ol>`,
      correction: h`~~~
      monCurry :: ((a, b) -> c) -> a -> b -> c
      monCurry f x y = f (x, y)

      monUncurry :: (a -> b -> c) -> (a, b) -> c
      monUncurry f (x, y) = f x y

      perimetre :: (Double, Double) -> Double
      perimetre (l, h) = 2 * (l + h)

      perimetreC :: Double -> Double -> Double
      perimetreC l h = 2 * (l + h)

      perimetreC' :: Double -> Double -> Double
      perimetreC' = curry perimetre

      > perimetreC' 3 4 ==> 14.0
      > monUncurry (+) (3, 4) ==> 7
      ~~~
      <p>3. {{a -> ((b -> c) -> (d -> e))}} et {{((f x) g) y}}. 4. Non : {{f}} prend <b>une fonction</b> et renvoie un entier ; {{g}} prend un entier et <b>renvoie une fonction</b>. Les parenthèses à gauche d'une flèche ne peuvent pas être enlevées.</p>` },
    { id: 'inference', title: 'Trouver le type le plus général', diff: 3, gen: 'typeInfer', enonce: h`<p>Donne le type le plus général, avec les contraintes :</p>
      ~~~
      f1 x y = if x == y then 0 else 1
      f2 xs = [x + 1 | x <- xs, x > 0]
      f3 g x = g (g x)
      f4 x = show x ++ "!"
      f5 a b = a / fromIntegral b
      f6 f (x, y) = (f x, y)
      ~~~`,
      indication: h`<p>{{0}} et {{1}} écrits en toutes lettres sont de n'importe quel type {{Num}}.</p>`,
      correction: h`~~~
      > :type f1
      f1 :: (Eq a, Num b) => a -> a -> b
      > :type f2
      f2 :: (Num a, Ord a) => [a] -> [a]
      > :type f3
      f3 :: (a -> a) -> a -> a
      > :type f4
      f4 :: Show a => a -> String
      > :type f5
      f5 :: (Fractional a, Integral b) => a -> b -> a
      > :type f6
      f6 :: (a -> b) -> (a, c) -> (b, c)
      ~~~` },
    { id: 'signatures-fausses', title: 'Signatures refusées', diff: 2, enonce: h`<p>Chaque signature est refusée par le compilateur. Pourquoi ? Corrige-la.</p>
      ~~~x
      plusGrand :: [a] -> a
      plusGrand xs = maximum xs

      moyenne :: Num a => [a] -> a
      moyenne xs = sum xs / fromIntegral (length xs)

      memeTete :: Eq a => [a] -> [b] -> Bool
      memeTete (x:_) (y:_) = x == y
      memeTete _     _     = False

      borne :: Num a => a -> a -> a
      borne m x = if x > m then m else x
      ~~~`,
      correction: h`~~~
      plusGrand :: Ord a => [a] -> a
      plusGrand xs = maximum xs

      moyenne :: Fractional a => [a] -> a
      moyenne xs = sum xs / fromIntegral (length xs)

      memeTete :: Eq a => [a] -> [a] -> Bool
      memeTete (x:_) (y:_) = x == y
      memeTete _     _     = False

      borne :: Ord a => a -> a -> a
      borne m x = if x > m then m else x

      > moyenne [1,2,3,4] ==> 2.5
      > borne 20 35 ==> 20
      ~~~
      <ol><li>{{maximum}} compare : il faut {{Ord a}}.</li><li>{{/}} demande {{Fractional a}} ; {{Num}} ne suffit pas.</li><li>{{==}} compare deux valeurs du <b>même</b> type : une seule variable {{a}}.</li><li>{{>}} demande {{Ord a}}. Aucune opération de {{Num}} n'est utilisée.</li></ol>` },
    { id: 'cesar', title: 'Chiffre de César', diff: 2, enonce: h`<ol><li>Écris {{cesar n texte}}, qui décale chaque lettre minuscule de {{n}} rangs (de façon cyclique) et laisse les autres caractères inchangés. On utilisera une fonction locale et une ZF-expression.</li><li>Écris {{dechiffre n}} sans argument texte, à l'aide de {{cesar}}.</li><li>Écris {{force texte}}, la liste des 26 déchiffrements possibles, numérotés.</li></ol>`,
      correction: h`~~~
      cesar :: Int -> String -> String
      cesar n texte = [decale c | c <- texte]
        where a = fromEnum 'a'
              decale c
                | c >= 'a' && c <= 'z' = toEnum (a + (fromEnum c - a + n) ´mod´ 26)
                | otherwise            = c

      dechiffre :: Int -> String -> String
      dechiffre n = cesar (-n)

      force :: String -> [(Int, String)]
      force texte = [(n, dechiffre n texte) | n <- [0..25]]

      > cesar 3 "le zoo" ==> "oh crr"
      > dechiffre 3 "oh crr" ==> "le zoo"
      > force "oh crr" !! 3 ==> (3,"le zoo")
      ~~~` }
  ];

  const details = {
    'zf-eval': { but: '<p>Lire une compréhension comme des boucles.</p>', methode: '<p>Je prends les valeurs du premier générateur une par une ; pour chacune, je parcours entièrement le suivant ; je garde si tous les filtres sont vrais.</p>', etapes: [h`{{x}} de 1 à 6, on garde 4, 5, 6, on double : 8, 10, 12.`, h`{{x}} = 1 : 11, 21. {{x}} = 2 : 12, 22. L'ordre compte !`, h`{{y}} va de 1 à {{x}} : un couple pour {{x}} = 1, deux pour 2, trois pour 3.`, h`Une chaîne est une liste de caractères : le résultat {{"LC"}} est aussi une chaîne.`, 'On transforme chaque mot en sa longueur, sans filtre.'], retenir: '<p>Boucle extérieure = générateur de <b>gauche</b>.</p>' },
    'zf-simples': { but: '<p>Traduire une phrase en compréhension.</p>', methode: '<p>« les <b>…</b> (résultat) des <b>…</b> (générateur) qui <b>…</b> (filtre) ».</p>', etapes: [h`« Les moitiés des éléments pairs » : {{x ´div´ 2}}, {{x <- xs}}, {{even x}}. Pas de {{/}} : ce sont des entiers.`, h`On écrit deux filtres, {{a <= x}} et {{x <= b}}. L'écriture {{a <= x <= b}} est refusée en Haskell.`, h`On enveloppe la compréhension dans {{sum}}.`, h`Compter = {{length}} de ce qu'on garde.`, 'La version récursive suit le schéma « garder ou jeter ».'], retenir: h`<p>Compter = {{length [… | …]}} ; existe = {{or}} ; tous = {{and}}.</p>` },
    'arith': { but: '<p>Des problèmes d\'arithmétique écrits comme des définitions d\'ensembles.</p>', methode: '<p>Je recopie la définition mathématique, puis je réduis le nombre de valeurs essayées.</p>', etapes: [h`Un diviseur strict de {{n}} ne dépasse pas {{n ´div´ 2}} : on s'arrête là.`, h`Parfait : $6 = 1 + 2 + 3$. On part de 2, car 1 n'a pas de diviseur strict (somme 0).`, h`{{pgcdNaif}} : plus grand des diviseurs communs ; un diviseur commun est au plus {{min a b}}.`, h`Amis : {{b}} est <b>imposé</b> par {{a}}. {{let b = …}} dans une compréhension nomme une valeur, sans {{in}}.`, h`{{a < b}} évite les doublons {{(b, a)}} et les nombres parfaits.`], retenir: '<p>Chaque générateur inutile multiplie le temps de calcul : si une valeur est imposée, on la calcule.</p>' },
    'triplets': { but: '<p>Combiner des générateurs sans doublons.</p>', methode: h`<p>Pour imposer $x < y$, on fait commencer le générateur de {{y}} à {{x+1}}.</p>`, etapes: [h`Avec {{[x+1..n]}} au lieu de {{[1..n]}} suivi d'un filtre, on essaie six fois moins de triplets.`, h`{{paires}} : la tête avec chacun des suivants, puis les paires du reste.`, h`{{goldbach}} : {{q}} vaut forcément {{n - p}} ; et $p \leq q$ équivaut à $p \leq n/2$.`], retenir: h`<p>Condition d'ordre = <b>borne</b> du générateur suivant.</p>` },
    'positions': { but: '<p>Retrouver les indices dans un parcours d\'éléments.</p>', methode: h`<p>{{zip}} avec une liste infinie d'entiers numérote les éléments.</p>`, etapes: [h`{{zip [1..] "abc" ==> [(1,'a'),(2,'b'),(3,'c')]}}.`, h`Rangs pairs à partir de 0 : on filtre sur {{i}}, on renvoie {{x}}.`, h`{{zip xs (tail xs)}} donne les couples de <b>voisins</b> : {{zip [1,3,8] (tail [1,3,8]) ==> [(1,3),(3,8)]}}.`, h`{{and}} vérifie que toutes les comparaisons sont vraies ; {{and [] ==> True}}.`], retenir: h`<p><b>Voisins</b> : {{zip xs (tail xs)}}. <b>Positions</b> : {{zip [0..] xs}}.</p>` },
    'ensembles': { but: '<p>Construire une petite bibliothèque à partir d\'une seule fonction de base.</p>', methode: h`<p>Traduire chaque définition ensembliste. Toutes les fonctions comparent des éléments : contrainte {{Eq a}}.</p>`, etapes: [h`$x \in E$ : il <b>existe</b> $y$ dans $E$ égal à $x$, donc {{or}}.`, h`{{sansDoublon}} : on garde {{x}} seulement s'il n'apparaît plus ensuite ; c'est donc la <b>dernière</b> occurrence qui reste.`, h`$E \subset F$ : <b>tous</b> les $x$ de $E$ sont dans $F$, donc {{and}}.`, h`Union : {{e ++ f}} aurait des doublons ; on n'ajoute que les éléments nouveaux.`, 'Égalité = double inclusion.'], retenir: h`<p>Il existe = {{or}}, pour tout = {{and}}. {{Eq}} suffit : {{Ord}} serait une contrainte inutile.</p>` },
    'partielle': { but: '<p>Voir qu\'une fonction appliquée partiellement est encore une fonction.</p>', methode: '<p>Chaque argument donné fait disparaître le premier type de la signature.</p>', etapes: [h`{{affine :: Int -> Int -> Int -> Int}}. Un argument donné : il reste {{Int -> Int -> Int}} ; deux : {{Int -> Int}} ; trois : {{Int}}.`, h`{{double = affine 2 0}} : on attend encore {{x}}, d'où {{2 * x + 0}}.`, h`{{oppose}} : le négatif doit être entre parenthèses.`, h`Pour l'inverse $1/x$, l'argument manquant est à droite : {{(1 /)}}. Pour « ajouter à la fin », il est à gauche : {{(++ "!")}}.`], retenir: '<p>Dans une section, la <b>place vide</b> est celle de l\'argument qu\'on attend.</p>' },
    'curry-type': { but: '<p>Distinguer « deux arguments » et « un couple ».</p>', methode: '<p>Écrire d\'abord le type ; il guide complètement la définition.</p>', etapes: [h`{{monCurry f}} reçoit {{x}} et {{y}} séparément, et doit donner un couple à {{f}} : {{f (x, y)}}.`, h`{{monUncurry f}} reçoit un couple et donne deux arguments : {{f x y}}.`, h`{{perimetreC}} : définition directe, ou {{curry perimetre}}.`, h`Flèches : on met les parenthèses à <b>droite</b>, en conservant celles de {{(b -> c)}}, qui indiquent un argument fonction.`], retenir: h`<p>{{(a -> b) -> c}} : fonction qui <b>reçoit</b> une fonction. {{a -> b -> c}} : fonction qui en <b>renvoie</b> une.</p>` },
    'inference': { but: '<p>Faire à la main le travail d\'inférence du compilateur.</p>', methode: '<p>Variables pour tout le monde, puis égalités, puis contraintes.</p>', etapes: [h`{{f1}} : {{x == y}} impose le même type, avec {{Eq}}. Le résultat, 0 ou 1, est un nombre <b>indépendant</b> : autre variable {{b}}, avec {{Num}}.`, h`{{f2}} : {{x + 1}} donne {{Num a}}, {{x > 0}} donne {{Ord a}} (et {{0}} est du type {{a}}).`, h`{{f3}} : le résultat de {{g x}} est redonné à {{g}}, donc {{g :: a -> a}}.`, h`{{f4}} : {{show x}} exige {{Show a}} ; {{++}} avec une chaîne donne {{String}}.`, h`{{f5}} : {{/}} exige {{Fractional}} pour {{a}} et pour le résultat ; {{fromIntegral}} exige {{Integral}} pour {{b}}.`, h`{{f6}} : seule la première composante passe par {{f}}. {{y}} est libre.`], retenir: '<p>Ne donne pas de contrainte de trop : <b>le plus général</b> = le moins de contraintes possible.</p>' },
    'signatures-fausses': { but: '<p>Comprendre les messages « No instance for… » et « Couldn\'t match type ».</p>', methode: '<p>Pour chaque opération du corps, je cherche sa classe et je vérifie qu\'elle est dans la signature.</p>', etapes: [h`{{[a] -> a}} promet de marcher pour <b>tout</b> type, même pour des fonctions, qu'on ne sait pas comparer.`, h`{{Num}} contient {{Integer}}, qui n'a pas de {{/}}.`, h`{{a}} et {{b}} pourraient être différents, or {{==}} exige l'identité des types.`, h`{{Num a}} n'implique pas {{Ord a}} ; et la contrainte {{Num}} était superflue.`], retenir: '<p>« No instance for (C a) » : <b>ajoute C a</b> à la signature, ou corrige l\'opération.</p>' },
    'cesar': { but: '<p>Transformer chaque lettre d\'un texte.</p>', methode: '<p>Une fonction pour <b>un</b> caractère, puis une compréhension pour toute la chaîne.</p>', etapes: [h`{{decale}} travaille sur le rang de 0 à 25, avec {{´mod´ 26}} pour revenir au début.`, h`{{decale}} utilise {{n}} sans le recevoir en argument : une fonction locale voit les paramètres de la fonction qui la contient.`, h`{{dechiffre n = cesar (-n)}} : application partielle, le texte est l'argument attendu. {{mod}} gère les négatifs.`, h`{{force}} : une compréhension sur les 26 clés, avec un couple en résultat.`], retenir: '<p>« Faire quelque chose à chaque élément » : d\'abord la fonction pour un élément.</p>' }
  };

  const generateurs = {
    evalZF: { title: 'Évaluer une ZF-expression', diff: 1, make(r) {
      const n = r.int(5, 8), a = r.int(2, 4), k = r.int(2, 3), p = r.int(3, 5), q = r.int(2, 3), xs = Array.from({ length: 5 }, () => r.int(1, 12)), R = (i, j) => Array.from({ length: Math.max(0, j - i + 1) }, (_, z) => i + z);
      const L = [
        [`[${a} * x | x <- [1..${n}], x ´mod´ ${k} == 0]`, R(1, n).filter(x => x % k === 0).map(x => a * x), `x va de 1 à ${n} ; on garde les multiples de ${k} : ${R(1, n).filter(x => x % k === 0).join(', ')} ; puis on multiplie par ${a}`],
        [`[x * y | x <- [1..${q}], y <- [${p}..${p + 1}]]`, R(1, q).flatMap(x => [p, p + 1].map(y => x * y)), `pour chaque x de 1 à ${q}, y prend les deux valeurs ${p} et ${p + 1}`],
        [`[(x, y) | x <- [1..${q}], y <- [x..${q}]]`, R(1, q).flatMap(x => R(x, q).map(y => `(${x},${y})`)), `y commence à x, donc y est toujours au moins égal à x`],
        [`[x - ${k} | x <- ${sl(xs)}, x > ${p}]`, xs.filter(x => x > p).map(x => x - k), `on garde ${xs.filter(x => x > p).join(', ') || 'aucun élément'}, puis on enlève ${k}`],
        [`[i | (i, x) <- zip [0..] ${sl(xs)}, even x]`, xs.map((x, i) => [x, i]).filter(t => t[0] % 2 === 0).map(t => t[1]), `on cherche les positions (à partir de 0) des nombres pairs`],
        [`[x + y | (x, y) <- zip ${sl(xs.slice(0, 4))} (tail ${sl(xs.slice(0, 4))})]`, R(0, 2).map(i => xs[i] + xs[i + 1]), `les couples formés sont les voisins ; on les additionne`]
      ], S = r.sample(L, 3);
      return { enonce: h`<p>Évalue :</p><ol>${S.map(e => h`<li>{{${e[0]}}}</li>`).join('')}</ol>`, correction: '<ol>' + S.map(e => h`<li>{{${e[0]} ==> ${sl(e[1])}}}</li>`).join('') + '</ol>',
        detail: { but: '<p>Dérouler chaque compréhension.</p>', methode: '<p>Générateur de gauche = boucle extérieure ; puis filtres ; puis résultat.</p>', etapes: S.map(e => h`{{${e[0]}}} : ${e[2]}. D'où {{${sl(e[1])}}}.`), retenir: '<p>Le filtre porte sur la variable <b>avant</b> transformation.</p>' } };
    } },
    sections: { title: 'Sections et applications partielles', diff: 1, make(r) {
      const a = r.int(2, 9), b = r.int(2, 5), x = r.int(10, 30);
      const L = [
        [`(+ ${a}) ${x}`, x + a, `\\x -> x + ${a}`], [`(${a} -) ${x}`, a - x, `\\x -> ${a} - x`], [`(^ 2) ${a}`, a * a, `\\x -> x ^ 2`], [`(2 ^) ${b}`, 2 ** b, `\\x -> 2 ^ x`],
        [`(´div´ ${b}) ${x}`, Math.floor(x / b), `\\x -> x ´div´ ${b}`], [`(${x} ´mod´) ${b}`, fmod(x, b), `\\x -> ${x} ´mod´ x`], [`(> ${x}) ${a}`, a > x ? 'True' : 'False', `\\x -> x > ${x}`], [`(${a} :) [${b}]`, sl([a, b]), `\\xs -> ${a} : xs`],
        [`(++ [${a}]) [${b}]`, sl([b, a]), `\\xs -> xs ++ [${a}]`], [`max ${a} ${b}`, Math.max(a, b), `(max ${a}) ${b}`], [`((+ ${a}) . (* ${b})) ${b}`, b * b + a, `\\x -> x * ${b} + ${a}`]
      ], S = r.sample(L, 4);
      return { enonce: h`<p>Récris chaque fonction avec une λ-expression (sauf si c'est une application simple), puis évalue :</p><ol>${S.map(e => h`<li>{{${e[0]}}}</li>`).join('')}</ol>`,
        correction: '<ol>' + S.map(e => h`<li>{{${e[2]}}} ; {{${e[0]} ==> ${e[1]}}}</li>`).join('') + '</ol>',
        detail: { but: '<p>Identifier de quel côté se place l\'argument attendu.</p>', methode: '<p>L\'argument attendu prend la place vide de la section.</p>', etapes: S.map(e => h`{{${e[0]}}} : la fonction est {{${e[2]}}}. Résultat : <b>${String(e[1])}</b>.`), retenir: h`<p>{{(^ 2)}} élève au carré, {{(2 ^)}} calcule une puissance de 2.</p>` } };
    } },
    typeInfer: { title: 'Trouver le type d\'une fonction', diff: 3, make(r) {
      const L = [
        ['f x y = x + y', 'Num a => a -> a -> a', '{{+}} impose le même type aux deux arguments, dans {{Num}}'],
        ['f x y = (y, x)', 'a -> b -> (b, a)', 'aucune opération : deux variables libres'],
        ['f x xs = [y | y <- xs, y /= x]', 'Eq a => a -> [a] -> [a]', '{{/=}} donne {{Eq}}, et {{x}} a le type des éléments'],
        ['f x y = x < y || x == 0', '(Num a, Ord a) => a -> a -> Bool', '{{<}} donne {{Ord}}, le littéral {{0}} donne {{Num}}'],
        ['f n = n ´div´ 2 + 1', 'Integral a => a -> a', '{{div}} donne {{Integral}}, qui contient {{Num}}'],
        ['f g x y = g y x', '(a -> b -> c) -> b -> a -> c', '{{g}} reçoit {{y}} puis {{x}} : c\'est {{flip}}'],
        ['f g h x = g (h x)', '(a -> b) -> (c -> a) -> c -> b', 'le résultat de {{h}} est l\'argument de {{g}} : c\'est la composition'],
        ['f xs = (head xs, length xs)', '[a] -> (a, Int)', '{{length}} renvoie un {{Int}}, {{head}} un élément'],
        ['f x = [x, x]', 'a -> [a]', 'une liste de deux éléments du type de l\'argument'],
        ['f x y = show x ++ show y', '(Show a, Show b) => a -> b -> String', 'deux {{show}} indépendants, donc deux variables'],
        ['f xs ys = [(x, y) | x <- xs, y <- ys]', '[a] -> [b] -> [(a, b)]', 'deux listes sans rapport entre leurs types'],
        ['f x = x / 2', 'Fractional a => a -> a', '{{/}} donne {{Fractional}}'],
        ['f p x = if p x then [x] else []', '(a -> Bool) -> a -> [a]', '{{p x}} est une condition, donc un booléen'],
        ['f xs = maximum xs == head xs', 'Ord a => [a] -> Bool', '{{maximum}} donne {{Ord}}, qui contient {{Eq}}']
      ], S = r.sample(L, 3);
      const nm = i => 'fgh'[i] + '1', D = S.map((e, i) => e[0].replace(/^f /, nm(i) + ' '));
      return { enonce: h`<p>Donne le type le plus général de chaque fonction, avec les contraintes de classes :</p>
~~~
${D.join('\n')}
~~~`, indication: '<p>Quelles opérations sont utilisées ? À quelle classe appartiennent-elles ?</p>',
        correction: h`~~~
${S.map((e, i) => `> :type ${nm(i)}\n${nm(i)} :: ${e[1]}`).join('\n')}
~~~`,
        detail: { but: '<p>Le type le plus général : ni trop précis, ni contrainte oubliée.</p>', methode: '<p>Une variable par argument, les égalités imposées par le corps, puis une contrainte par opération de classe.</p>', etapes: S.map((e, i) => h`{{${D[i]}}} : ` + h(e[2]) + h`. Donc {{${e[1]}}}.`), retenir: h`<p>{{Ord}} rend {{Eq}} inutile ; {{Integral}} et {{Fractional}} rendent {{Num}} inutile.</p>` } };
    } }
  };

  const plan = { intro: '<p>Deux familles d\'exercices : <b>décrire une liste</b> avec une ZF-expression, et <b>raisonner sur les types</b>.</p>', etapes: [
    { titre: 'Reformuler en une phrase', faire: '<p>« La liste des … pour les … pris dans … tels que … ».</p>', questions: ['Veut-on une liste, un nombre, un booléen ?', 'A-t-on besoin des positions ?'] },
    { titre: 'Choisir le ou les générateurs', faire: h`<p>D'où viennent les valeurs ? Une liste donnée, {{[1..n]}}, ou un {{zip}}.</p>`, questions: ['Une variable est-elle imposée par les autres ?', 'Puis-je resserrer les bornes ?'] },
    { titre: 'Ajouter les filtres et le résultat', faire: h`<p>Conditions séparées par des virgules, puis l'expression à gauche de la barre. Au besoin j'enveloppe avec {{sum}}, {{length}}, {{and}}, {{or}}.</p>` },
    { titre: 'Écrire le type avec ses contraintes', faire: '<p>Une variable par type inconnu, une contrainte par opération.</p>', questions: [h`Est-ce que je compare ({{Eq}}, {{Ord}}) ? est-ce que je calcule ({{Num}}, {{Integral}}, {{Fractional}}) ?`] },
    { titre: 'Vérifier', faire: '<p>Petit exemple, liste vide, ordre des éléments, doublons.</p>' }
  ] };
  const methodes = [
    { title: 'Écrire une ZF-expression', cas: '« La liste des x tels que… », sélection ou transformation d\'éléments', debut: h`J'écris le générateur {{x <- …}}, puis le filtre, et le résultat en dernier`, gen: 'evalZF',
      etapes: ['Générateur : où prendre les valeurs.', 'Filtres : les conditions, séparées par des virgules.', 'Résultat : ce qu\'on garde de chaque valeur.', h`Enveloppe : {{sum}}, {{length}}, {{maximum}}, {{and}}, {{or}} si l'on ne veut pas une liste.`],
      exemple: { enonce: '<p>Le nombre de voyelles d\'un texte en minuscules.</p>', solution: h`~~~
nbVoyelles :: String -> Int
nbVoyelles t = length [c | c <- t, c ´elem´ "aeiouy"]

> nbVoyelles "caen" ==> 2
~~~` }, pieges: [h`{{a <= x <= b}} n'existe pas : écrire deux conditions.`, 'Réutiliser à gauche de la flèche un nom déjà connu.'] },
    { title: 'Combiner plusieurs générateurs', cas: 'On cherche des couples, des triplets, toutes les combinaisons', debut: 'J\'ordonne les variables et je borne chaque générateur par le précédent',
      etapes: ['Combien de variables sont vraiment libres ?', h`Pour $x < y$ : {{y <- [x+1..n]}}.`, 'Si une variable se calcule à partir des autres, pas de générateur pour elle.', 'Je vérifie l\'ordre d\'apparition des résultats.'],
      exemple: { enonce: '<p>Les couples d\'entiers $1 \\leq x \\leq y$ de produit $n$.</p>', solution: h`~~~
factorisations :: Int -> [(Int, Int)]
factorisations n = [(x, n ´div´ x) | x <- [1..n], n ´mod´ x == 0, x * x <= n]

> factorisations 12 ==> [(1,12),(2,6),(3,4)]
~~~` }, pieges: ['Des doublons $(x, y)$ et $(y, x)$.'] },
    { title: 'Trouver le type le plus général', cas: '« Donner le type de… », « quelle est la signature ? »', debut: 'J\'écris a, b, c pour chaque argument et le résultat, puis je lis le corps', gen: 'typeInfer',
      etapes: ['Une variable par argument.', h`{{x <- xs}} : {{xs}} est une liste de {{x}}. {{f x}} : {{f}} est une fonction.`, 'Deux valeurs comparées ou additionnées ont le même type.', 'Contraintes, puis simplification.'],
      exemple: { enonce: h`<p>Type de {{maxCarre x y = max (x * x) (y * y)}} ?</p>`, solution: h`~~~
maxCarre x y = max (x * x) (y * y)

> :type maxCarre
maxCarre :: (Num a, Ord a) => a -> a -> a
~~~` }, pieges: [h`Croire que {{Num}} contient {{Ord}}.`, h`Écrire {{Int}} là où {{Num a => a}} convient : ce n'est pas le plus général.`] },
    { title: 'Utiliser l\'application partielle', cas: 'On veut une fonction « réglée d\'avance », ou la question demande de ne pas nommer l\'argument', debut: 'Je donne les premiers arguments seulement, ou j\'écris une section', gen: 'sections',
      etapes: ['Je mets l\'argument attendu tout à droite.', h`{{f x = g 3 x}} se simplifie en {{f = g 3}}.`, h`Opérateur : section {{(op v)}} ou {{(v op)}} selon le côté manquant.`, 'La signature ne change pas.'],
      exemple: { enonce: h`<p>Une fonction qui garde les 3 premiers éléments ; une autre qui teste si un caractère est un espace.</p>`, solution: h`~~~
debut3 :: [a] -> [a]
debut3 = take 3

estEspace :: Char -> Bool
estEspace = (== ' ')

> debut3 "Haskell" ==> "Has"
~~~` }, pieges: [h`{{(- 3)}} n'est pas une section.`] }
  ];
  const reperes = [
    { etape: 1, si: '« combien de… »', alors: h`{{length [x | x <- xs, condition]}}` },
    { etape: 1, si: '« est-ce que tous… », « est-ce qu\'il existe… »', alors: h`{{and [condition | x <- xs]}}, {{or [condition | x <- xs]}}`, ex: h`{{and [x > 0 | x <- [1,2,3]] ==> True}}` },
    { etape: 1, si: '« à quelle position »', alors: h`{{zip [0..] xs}} (ou {{zip [1..] xs}} si l'on compte à partir de 1)` },
    { etape: 2, si: 'des éléments <b>voisins</b>', alors: h`{{(x, y) <- zip xs (tail xs)}}` },
    { etape: 2, si: 'deux variables liées par une équation ($x + y = n$)', alors: 'un seul générateur, l\'autre variable se calcule' },
    { etape: 2, si: 'une liste de couples', alors: h`un motif : {{(a, b) <- couples}}` },
    { etape: 3, si: 'un calcul intermédiaire utilisé dans un filtre et dans le résultat', alors: h`{{let b = …}} dans la compréhension (sans {{in}})` },
    { etape: 3, si: 'une liste de listes à aplatir', alors: h`deux générateurs : {{[x | l <- ls, x <- l]}}`, ex: h`{{[x | l <- [[1,2],[3]], x <- l] ==> [1,2,3]}}` },
    { etape: 4, si: h`{{==}} ou {{/=}} ou {{elem}}`, alors: h`{{Eq a}}` },
    { etape: 4, si: h`{{<}}, {{max}}, {{maximum}}, {{sort}}`, alors: h`{{Ord a}} (inutile d'ajouter {{Eq}})` },
    { etape: 4, si: h`{{even}}, {{mod}}, {{div}}`, alors: h`{{Integral a}}` },
    { etape: 4, si: 'un argument appliqué à autre chose', alors: h`c'est une fonction : son type a une flèche <b>entre parenthèses</b>` },
    { etape: 5, si: h`<i>No instance for (Ord a)</i>`, alors: h`ajouter {{Ord a =>}} à la signature` },
    { etape: 5, si: h`<i>No instance for (Show (a -> b))</i>`, alors: 'il manque un argument : on essaie d\'afficher une fonction' }
  ];

  L2.chapter('progfonc', 'zf-classes', {
    intro: '<p>Les <b>ZF-expressions</b> décrivent une liste comme on décrit un ensemble. La <b>curryfication</b> explique pourquoi les fonctions s\'écrivent avec des flèches et permet d\'en fabriquer de nouvelles à la volée. Les <b>classes de types</b> disent précisément sur quels types une fonction a un sens.</p>',
    cours, fiche, exercices, details, generateurs, methodes, plan, reperes
  });
})();
