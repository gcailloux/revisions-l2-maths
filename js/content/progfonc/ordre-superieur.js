/* Programmation fonctionnelle (Haskell) — Chapitre 4 : Fonctions d'ordre supérieur
   Tout le code est testé par tools/verif-haskell.js. */
(function () {
  'use strict';
  const h = L2.hs;
  const sl = a => '[' + a.join(',') + ']';
  const par = n => (n < 0 ? '(' + n + ')' : String(n));

  const cours = [
    { t: 'h', title: 'map et filter' },
    { t: 'def', title: 'Fonction d\'ordre supérieur', body: h`
      <p>Une fonction est <b>d'ordre supérieur</b> si elle prend une fonction en argument, ou si elle en renvoie une. On s'en sert pour <b>écrire une seule fois</b> un schéma de calcul, et ne changer que ce qui varie.</p>
      ~~~
      deuxFois :: (a -> a) -> a -> a
      deuxFois f x = f (f x)

      > deuxFois (* 3) 5 ==> 45
      > deuxFois tail "abcd" ==> "cd"
      > deuxFois reverse [1,2,3] ==> [1,2,3]
      ~~~
      <p>Les parenthèses de {{(a -> a)}} sont indispensables : elles signalent « cet argument est une fonction ».</p>` },
    { t: 'def', title: 'map : transformer chaque élément', body: h`
      <p>{{map f [x1, x2, …, xn]}} vaut {{[f x1, f x2, …, f xn]}}. <b>Même longueur</b>, type éventuellement différent.</p>
      ~~~
      > :type map
      map :: (a -> b) -> [a] -> [b]
      > map (+ 1) [3,4,5] ==> [4,5,6]
      > map length ["un", "deux"] ==> [2,4]
      > map even [1,2,3] ==> [False,True,False]
      ~~~
      <p>Ses deux définitions (à savoir écrire) :</p>
      ~~~
      monMap :: (a -> b) -> [a] -> [b]
      monMap _ []     = []
      monMap f (x:xs) = f x : monMap f xs

      monMap' :: (a -> b) -> [a] -> [b]
      monMap' f xs = [f x | x <- xs]
      ~~~` },
    { t: 'def', title: 'filter : garder certains éléments', body: h`
      <p>{{filter p xs}} garde les éléments de {{xs}} pour lesquels le <b>prédicat</b> {{p}} (une fonction vers {{Bool}}) est vrai. Même type, longueur inférieure ou égale.</p>
      ~~~
      > :type filter
      filter :: (a -> Bool) -> [a] -> [a]
      > filter even [1,2,3,4] ==> [2,4]
      > filter (/= ' ') "a b c" ==> "abc"
      ~~~
      ~~~
      monFilter :: (a -> Bool) -> [a] -> [a]
      monFilter _ [] = []
      monFilter p (x:xs)
        | p x       = x : monFilter p xs
        | otherwise = monFilter p xs

      monFilter' :: (a -> Bool) -> [a] -> [a]
      monFilter' p xs = [x | x <- xs, p x]
      ~~~` },
    { t: 'prop', title: 'Traduire une ZF-expression', body: h`
      <p><mark>{{[f x | x <- xs, p x]}} est {{map f (filter p xs)}}</mark> : on filtre <b>d'abord</b>, on transforme <b>ensuite</b>.</p>
      ~~~
      > [x * x | x <- [1..6], odd x] ==> [1,9,25]
      > map (^ 2) (filter odd [1..6]) ==> [1,9,25]
      > (map (^ 2) . filter odd) [1..6] ==> [1,9,25]
      ~~~` },
    { t: 'thm', title: 'Lois de map et filter', body: h`
      <ul><li>{{map f . map g}} = {{map (f . g)}} : un seul parcours au lieu de deux ;</li><li>{{map id}} = {{id}} ;</li>
      <li>{{map f (xs ++ ys)}} = {{map f xs ++ map f ys}} ;</li><li>{{filter p . filter q}} = {{filter (\x -> q x && p x)}}.</li></ul>`,
      proof: h`<p>Première loi, par récurrence sur la liste. <b>Base</b> : les deux membres donnent {{[]}}. <b>Hérédité</b> : {{map f (map g (x:xs))}} = {{map f (g x : map g xs)}} = {{f (g x) : map f (map g xs)}}, qui vaut par hypothèse {{(f . g) x : map (f . g) xs}} = {{map (f . g) (x:xs)}}.</p>` },

    { t: 'h', title: 'all, any, takeWhile, dropWhile, zipWith' },
    { t: 'prop', title: 'Les classiques du Prelude', body: h`
      <table class="t"><tr><th>Fonction</th><th>Rôle</th><th>Exemple</th></tr>
      <tr><td>{{all p}}</td><td>tous vérifient {{p}} ?</td><td>{{all even [2,4,5] ==> False}}</td></tr>
      <tr><td>{{any p}}</td><td>au moins un ?</td><td>{{any even [1,4,5] ==> True}}</td></tr>
      <tr><td>{{takeWhile p}}</td><td>le <b>début</b>, tant que {{p}}</td><td>{{takeWhile (< 4) [1,3,5,2] ==> [1,3]}}</td></tr>
      <tr><td>{{dropWhile p}}</td><td>enlève ce début</td><td>{{dropWhile (< 4) [1,3,5,2] ==> [5,2]}}</td></tr>
      <tr><td>{{zipWith f}}</td><td>combine deux listes</td><td>{{zipWith (+) [1,2,3] [10,20,30] ==> [11,22,33]}}</td></tr>
      <tr><td>{{iterate f x}}</td><td>{{[x, f x, f (f x), …]}} (infinie)</td><td>{{take 4 (iterate (* 2) 1) ==> [1,2,4,8]}}</td></tr>
      <tr><td>{{until p f x}}</td><td>applique {{f}} jusqu'à ce que {{p}} soit vrai</td><td>{{until (> 100) (* 2) 1 ==> 128}}</td></tr></table>` },
    { t: 'warn', title: 'takeWhile n\'est pas filter', body: h`
      <p>{{takeWhile}} <b>s'arrête au premier échec</b>, {{filter}} parcourt tout. Sur une liste infinie, seul {{takeWhile}} termine.</p>
      ~~~
      > filter (< 4) [1,3,5,2] ==> [1,3,2]
      > takeWhile (< 4) [1,3,5,2] ==> [1,3]
      > takeWhile (< 40) (map (^ 2) [1..]) ==> [1,4,9,16,25,36]
      ~~~
      <p>{{filter (< 40) (map (^ 2) [1..])}} ne s'arrête jamais : rien ne dit à Haskell que les carrés suivants sont tous plus grands.</p>` },
    { t: 'ex', title: 'Le crible d\'Ératosthène, infini', body: h`
      ~~~
      premiers :: [Integer]
      premiers = crible [2..]
        where crible (p:xs) = p : crible (filter (\x -> x ´mod´ p /= 0) xs)

      > take 8 premiers ==> [2,3,5,7,11,13,17,19]
      > takeWhile (< 12) premiers ==> [2,3,5,7,11]
      ~~~` },

    { t: 'h', title: 'foldr et foldl' },
    { t: 'def', title: 'foldr', body: h`
      <p>Beaucoup de fonctions récursives ne diffèrent que par la valeur du cas de base et l'opération. {{foldr}} (« réduire par la droite ») capture ce schéma :</p>
      ~~~
      monFoldr :: (a -> b -> b) -> b -> [a] -> b
      monFoldr _  e []     = e
      monFoldr op e (x:xs) = x ´op´ monFoldr op e xs
      ~~~
      <p>$$\texttt{foldr}\ \oplus\ e\ [x_1, \dots, x_n] \;=\; x_1 \oplus (x_2 \oplus (\cdots (x_n \oplus e)))$$</p>
      <p><mark>Image utile : on remplace chaque {{:}} par l'opération et {{[]}} par {{e}}.</mark> Ainsi {{1 : 2 : 3 : []}} devient {{1 + (2 + (3 + 0))}}.</p>
      ~~~
      > foldr (+) 0 [1,2,3] ==> 6
      > foldr (-) 0 [1,2,3] ==> 2
      ~~~
      <p>Le second vaut $1 - (2 - (3 - 0)) = 2$.</p>` },
    { t: 'prop', title: 'Des fonctions du Prelude écrites avec foldr', body: h`
      <table class="t"><tr><th>Fonction</th><th>Opération</th><th>Valeur de base</th></tr>
      <tr><td>{{sum}}</td><td>{{(+)}}</td><td>{{0}}</td></tr><tr><td>{{product}}</td><td>{{(*)}}</td><td>{{1}}</td></tr>
      <tr><td>{{and}}</td><td>{{(&&)}}</td><td>{{True}}</td></tr><tr><td>{{or}}</td><td>{{(||)}}</td><td>{{False}}</td></tr>
      <tr><td>{{concat}}</td><td>{{(++)}}</td><td>{{[]}}</td></tr><tr><td>{{length}}</td><td>{{\_ n -> 1 + n}}</td><td>{{0}}</td></tr>
      <tr><td>{{map f}}</td><td>{{\x r -> f x : r}}</td><td>{{[]}}</td></tr>
      <tr><td>{{filter p}}</td><td>{{\x r -> if p x then x : r else r}}</td><td>{{[]}}</td></tr></table>
      <p>L'opération reçoit <b>l'élément {{x}}</b>, puis <b>le résultat {{r}} déjà obtenu sur le reste</b>.</p>` },
    { t: 'def', title: 'foldl', body: h`
      <p>{{foldl}} réduit par la <b>gauche</b>, avec un accumulateur :</p>
      ~~~
      monFoldl :: (b -> a -> b) -> b -> [a] -> b
      monFoldl _  acc []     = acc
      monFoldl op acc (x:xs) = monFoldl op (acc ´op´ x) xs
      ~~~
      <p>$$\texttt{foldl}\ \oplus\ e\ [x_1, \dots, x_n] \;=\; ((e \oplus x_1) \oplus x_2) \cdots \oplus x_n$$</p>
      ~~~
      > foldl (-) 0 [1,2,3] ==> -6
      > foldl (\n c -> 10 * n + c) 0 [4,0,7] ==> 407
      > foldl (flip (:)) [] [1,2,3] ==> [3,2,1]
      ~~~
      <p>Le premier vaut $((0-1)-2)-3 = -6$. Le dernier est {{reverse}}.</p>` },
    { t: 'warn', title: 'L\'ordre des arguments de l\'opération', body: h`
      <table class="t"><tr><th></th><th>Type de l'opération</th><th>Elle reçoit</th></tr>
      <tr><td>{{foldr}}</td><td>{{a -> b -> b}}</td><td>l'élément, <b>puis</b> le résultat du reste</td></tr>
      <tr><td>{{foldl}}</td><td>{{b -> a -> b}}</td><td>l'accumulateur, <b>puis</b> l'élément</td></tr></table>
      <p>Repère : l'accumulateur est du côté où l'on part, à <b>d</b>roite pour fold<b>r</b> (<i>right</i>), à gauche pour fold<b>l</b> (<i>left</i>).</p>` },
    { t: 'def', title: 'foldr1 et foldl1', body: h`<p>Même principe, sans valeur de base : la liste doit être <b>non vide</b>. C'est utile quand l'opération n'a pas d'élément neutre : {{foldr1 max [3,8,5] ==> 8}}.</p>` },

    { t: 'h', title: 'Propriétés des fold' },
    { t: 'def', title: 'Monoïde', body: h`
      <p>$(M, \oplus, e)$ est un <b>monoïde</b> si $\oplus$ est <b>associative</b> et si $e$ est <b>neutre</b> : $x \oplus e = e \oplus x = x$.</p>
      <p>Exemples : $(\mathbb{Z}, +, 0)$, $(\mathbb{Z}, \times, 1)$, les booléens avec {{&&}} et {{True}}, les listes avec {{++}} et {{[]}}. Contre-exemple : la soustraction, qui n'est pas associative.</p>` },
    { t: 'thm', title: 'Égalité de foldr et foldl', body: h`<p>Si $(M, \oplus, e)$ est un monoïde, alors pour toute liste <b>finie</b> {{xs}} : {{foldr op e xs}} = {{foldl op e xs}}.</p>`,
      proof: h`<p>On note $R(l)$ et $L(a, l)$ les valeurs de {{foldr op e l}} et {{foldl op a l}}. Montrons par récurrence sur la liste que, pour tout $a$, $L(a, l) = a \oplus R(l)$.</p>
      <p><b>Base</b> : $L(a, []) = a = a \oplus e$, car $e$ est neutre.</p>
      <p><b>Hérédité</b> : $L(a, x{:}xs) = L(a \oplus x, xs)$, égal par hypothèse à $(a \oplus x) \oplus R(xs)$. Par associativité, c'est $a \oplus (x \oplus R(xs)) = a \oplus R(x{:}xs)$.</p>
      <p>Avec $a = e$ : $L(e, l) = e \oplus R(l) = R(l)$.</p>` },
    { t: 'prop', title: 'Autres propriétés', body: h`
      <ul><li><b>Découpage</b> : {{foldr op e (xs ++ ys)}} = {{foldr op (foldr op e ys) xs}}.</li>
      <li><b>Dualité</b> : {{foldr op e xs}} = {{foldl (flip op) e (reverse xs)}}, pour une liste finie.</li>
      <li><b>Identité</b> : {{foldr (:) [] xs}} = {{xs}}.</li></ul>
      ~~~
      > foldr (-) 0 [1,2,3] ==> 2
      > foldl (flip (-)) 0 (reverse [1,2,3]) ==> 2
      > foldr (:) [] "abc" ==> "abc"
      ~~~` },
    { t: 'meth', title: 'Laquelle choisir ?', body: h`
      <table class="t"><tr><th>Situation</th><th>Choix</th></tr>
      <tr><td>Le résultat est une liste construite dans le même ordre</td><td>{{foldr}}, avec {{:}}</td></tr>
      <tr><td>On peut s'arrêter tôt, ou la liste est infinie</td><td>{{foldr}} (paresseuse)</td></tr>
      <tr><td>On lit de gauche à droite avec un état (nombre, renversement)</td><td>{{foldl}}</td></tr>
      <tr><td>Opération associative avec neutre, liste finie</td><td>les deux</td></tr></table>
      ~~~
      > foldr (\x r -> x > 10 || r) False [1..] ==> True
      ~~~
      <p>Ici {{||}} n'a plus besoin de {{r}} dès qu'il trouve 11 : la liste infinie n'est pas un problème. Avec {{foldl}}, le calcul ne s'arrêterait pas.</p>` }
  ];

  const fiche = [
    { part: '1. Transformer et sélectionner' },
    { k: 'def', t: 'map et filter', prio: true, concl: [h`{{map :: (a -> b) -> [a] -> [b]}} : <u>même longueur</u>`, h`{{filter :: (a -> Bool) -> [a] -> [a]}} : <u>même type</u>`, h`{{[f x | x <- xs, p x]}} = <u>{{map f (filter p xs)}}</u>`, h`{{map f . map g}} = {{map (f . g)}}`] },
    { k: 'form', t: 'Définitions récursives à savoir', prio: true, concl: [h`~~~
monMap :: (a -> b) -> [a] -> [b]
monMap _ []     = []
monMap f (x:xs) = f x : monMap f xs

monFilter :: (a -> Bool) -> [a] -> [a]
monFilter _ [] = []
monFilter p (x:xs)
  | p x       = x : monFilter p xs
  | otherwise = monFilter p xs
~~~`] },
    { k: 'def', t: 'Boîte à outils', concl: [h`{{all p}} : tous — {{any p}} : au moins un`, h`{{takeWhile p}} / {{dropWhile p}} : garde / enlève le début, <u>arrêt au premier échec</u>`, h`{{zipWith f xs ys}} : combine deux listes`, h`{{iterate f x}} : {{[x, f x, f (f x), …]}} — {{until p f x}}`] },
    { part: '2. Réduire : les fold' },
    { k: 'def', t: 'foldr', prio: true, hyp: h`{{foldr :: (a -> b -> b) -> b -> [a] -> b}}`, concl: ['$x_1 \\oplus (x_2 \\oplus (\\cdots (x_n \\oplus e)))$', h`Remplacer <u>{{:}} par l'opération</u> et <u>{{[]}} par e</u>`, h`Opération : {{\x r -> …}} (<u>élément, puis résultat du reste</u>)`] },
    { k: 'def', t: 'foldl', prio: true, hyp: h`{{foldl :: (b -> a -> b) -> b -> [a] -> b}}`, concl: ['$((e \\oplus x_1) \\oplus x_2) \\cdots \\oplus x_n$', h`Opération : {{\acc x -> …}} (<u>accumulateur, puis élément</u>)`] },
    { k: 'form', t: 'À reconnaître', concl: [h`{{sum}} : {{foldr (+) 0}} — {{product}} : {{foldr (*) 1}} — {{and}} : {{foldr (&&) True}} — {{concat}} : {{foldr (++) []}}`, h`{{map f}} : {{foldr (\x r -> f x : r) []}}`, h`{{filter p}} : {{foldr (\x r -> if p x then x : r else r) []}}`, h`{{reverse}} : {{foldl (flip (:)) []}}`] },
    { k: 'thm', t: 'foldr = foldl', prio: true, hyp: 'Opération <u>associative</u>, $e$ <u>neutre</u> (monoïde), liste <u>finie</u>.', concl: [h`{{foldr op e xs}} = {{foldl op e xs}}`, h`Faux pour {{-}} : {{foldr (-) 0 [1,2,3] ==> 2}} mais {{foldl (-) 0 [1,2,3] ==> -6}}`] }
  ];

  const exercices = [
    { id: 'eval-mf', title: 'Évaluer des enchaînements', diff: 1, gen: 'evalMF', enonce: h`<ol><li>{{map (* 2) (filter odd [1..5])}}</li><li>{{filter odd (map (* 2) [1..5])}}</li><li>{{map (\x -> (x, x ^ 2)) [2,3]}}</li><li>{{sum (map length ["a", "bc", ""])}}</li><li>{{map (map (+ 1)) [[1,2],[3]]}}</li><li>{{takeWhile (/= ' ') "bon courage"}}</li></ol>`,
      correction: h`<ol><li>{{map (* 2) (filter odd [1..5]) ==> [2,6,10]}}</li><li>{{filter odd (map (* 2) [1..5]) ==> []}}</li><li>{{map (\x -> (x, x ^ 2)) [2,3] ==> [(2,4),(3,9)]}}</li><li>{{sum (map length ["a", "bc", ""]) ==> 3}}</li><li>{{map (map (+ 1)) [[1,2],[3]] ==> [[2,3],[4]]}}</li><li>{{takeWhile (/= ' ') "bon courage" ==> "bon"}}</li></ol>` },
    { id: 'traduire', title: 'De la ZF-expression à map et filter', diff: 1, gen: 'traduireZF', enonce: h`<p>Récris sans compréhension :</p>
      ~~~
      f1 xs = [2 * x + 1 | x <- xs]
      f2 xs = [x | x <- xs, x > 0, even x]
      f3 xs = [length m | m <- xs, m /= ""]
      f4 xs = [a * b | (a, b) <- xs]
      f5 xs ys = [x * y | (x, y) <- zip xs ys]
      ~~~`,
      correction: h`~~~
      f1' xs = map (\x -> 2 * x + 1) xs
      f2' xs = filter (\x -> x > 0 && even x) xs
      f3' xs = map length (filter (/= "") xs)
      f4' xs = map (uncurry (*)) xs
      f5' xs ys = zipWith (*) xs ys

      > f1' [1,2] == f1 [1,2] ==> True
      > f2' [-2,3,4] ==> [4]
      > f3' ["ab", "", "c"] ==> [2,1]
      > f4' [(2,3), (4,5)] ==> [6,20]
      > f5' [1,2] [3,4] ==> [3,8]
      ~~~` },
    { id: 'texte', title: 'Nettoyer un texte', diff: 2, enonce: h`<p>Avec {{filter}}, {{map}} et la composition, écris :</p><ol><li>{{estLettre :: Char -> Bool}} (majuscules et minuscules sans accent) puis {{lettres}}, qui ne garde que les lettres d'une chaîne ;</li><li>{{enlever c}}, qui supprime toutes les occurrences du caractère {{c}} ;</li><li>{{enleverTous cs}}, qui supprime tous les caractères présents dans la chaîne {{cs}} ;</li><li>{{palindromeTexte}}, qui dit si une phrase est un palindrome sans tenir compte des espaces, de la ponctuation ni des majuscules ({{toLower}} est dans {{Data.Char}}).</li></ol>`,
      correction: h`~~~
      estLettre :: Char -> Bool
      estLettre c = (c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z')

      lettres :: String -> String
      lettres = filter estLettre

      enlever :: Char -> String -> String
      enlever c = filter (/= c)

      enleverTous :: String -> String -> String
      enleverTous cs = filter (´notElem´ cs)

      palindromeTexte :: String -> Bool
      palindromeTexte texte = net == reverse net
        where net = map toLower (lettres texte)

      > lettres "L2, groupe 3 !" ==> "Lgroupe"
      > enlever 'e' "elephant" ==> "lphant"
      > enleverTous "aeiou" "programmation" ==> "prgrmmtn"
      > palindromeTexte "Esope reste ici et se repose" ==> True
      ~~~` },
    { id: 'redefinir', title: 'Redéfinir all, any, takeWhile, dropWhile', diff: 2, enonce: h`<ol><li>Définis {{tous}} et {{existe}} (comme {{all}} et {{any}}) à partir de {{map}}, {{and}} et {{or}}.</li><li>Exprime {{existe}} à l'aide de {{tous}}.</li><li>Définis récursivement {{prendreTantQue}} et {{oterTantQue}} (comme {{takeWhile}} et {{dropWhile}}).</li><li>Avec elles, écris {{motSuivant :: String -> (String, String)}} : le premier mot d'une phrase (sans les espaces du début) et ce qui suit.</li></ol>`,
      correction: h`~~~
      tous, existe :: (a -> Bool) -> [a] -> Bool
      tous p   = and . map p
      existe p = or . map p

      existe' :: (a -> Bool) -> [a] -> Bool
      existe' p xs = not (tous (not . p) xs)

      prendreTantQue :: (a -> Bool) -> [a] -> [a]
      prendreTantQue _ [] = []
      prendreTantQue p (x:xs)
        | p x       = x : prendreTantQue p xs
        | otherwise = []

      oterTantQue :: (a -> Bool) -> [a] -> [a]
      oterTantQue _ [] = []
      oterTantQue p (x:xs)
        | p x       = oterTantQue p xs
        | otherwise = x : xs

      motSuivant :: String -> (String, String)
      motSuivant s = (prendreTantQue (/= ' ') t, oterTantQue (/= ' ') t)
        where t = oterTantQue (== ' ') s

      > existe' even [1,3,4] ==> True
      > tous even [] ==> True
      > motSuivant "  bon courage" ==> ("bon"," courage")
      ~~~
      <p>2. C'est la négation des quantificateurs : $\exists x\, P(x) \iff \lnot(\forall x\, \lnot P(x))$.</p>` },
    { id: 'eval-fold', title: 'Dérouler foldr et foldl', diff: 1, gen: 'evalFold', enonce: h`<p>Déroule, puis donne la valeur :</p><ol><li>{{foldr (-) 10 [8,3,1]}}</li><li>{{foldl (-) 10 [8,3,1]}}</li><li>{{foldr (\x r -> x : x : r) [] "ab"}}</li><li>{{foldl (\acc x -> 2 * acc + x) 0 [1,0,1,1]}}. Que calcule-t-on ici ?</li></ol>`,
      correction: h`<ol><li>$8 - (3 - (1 - 10)) = 8 - 12$ : {{foldr (-) 10 [8,3,1] ==> -4}}</li><li>$((10 - 8) - 3) - 1$ : {{foldl (-) 10 [8,3,1] ==> -2}}</li><li>{{foldr (\x r -> x : x : r) [] "ab" ==> "aabb"}}</li><li>{{foldl (\acc x -> 2 * acc + x) 0 [1,0,1,1] ==> 11}} : l'entier écrit <b>1011 en base 2</b>.</li></ol>` },
    { id: 'avec-foldr', title: 'Tout écrire avec foldr', diff: 2, gen: 'ecrireFold', enonce: h`<p>Définis avec {{foldr}}, sans récursivité explicite :</p><ol><li>{{etLogique}} (comme {{and}}) ;</li><li>{{mapF}} et {{filterF}} ;</li><li>{{maxListe}} pour une liste non vide ;</li><li>{{enleverRepetitions}}, qui supprime les répétitions consécutives : {{[1,1,2,2,1]}} donne {{[1,2,1]}} ;</li><li>{{trier}}, le tri par insertion ({{inserer}} est à définir).</li></ol>`,
      indication: h`<p>L'opération reçoit l'élément {{x}} et le résultat {{r}} déjà construit pour la suite. Au 4, regarde la tête de {{r}}.</p>`,
      correction: h`~~~
      etLogique :: [Bool] -> Bool
      etLogique = foldr (&&) True

      mapF :: (a -> b) -> [a] -> [b]
      mapF f = foldr (\x r -> f x : r) []

      filterF :: (a -> Bool) -> [a] -> [a]
      filterF p = foldr (\x r -> if p x then x : r else r) []

      maxListe :: Ord a => [a] -> a
      maxListe = foldr1 max

      enleverRepetitions :: Eq a => [a] -> [a]
      enleverRepetitions = foldr op []
        where op x (y:r) | x == y = y : r
              op x r              = x : r

      inserer :: Ord a => a -> [a] -> [a]
      inserer x ys = takeWhile (< x) ys ++ [x] ++ dropWhile (< x) ys

      trier :: Ord a => [a] -> [a]
      trier = foldr inserer []

      > mapF (+ 1) [1,2] ==> [2,3]
      > filterF even [1,2,4] ==> [2,4]
      > maxListe "haskell" ==> 's'
      > enleverRepetitions [1,1,2,2,1] ==> [1,2,1]
      > trier [3,1,2,1] ==> [1,1,2,3]
      ~~~` },
    { id: 'types-fold', title: 'Types et fonctions d\'ordre supérieur', diff: 3, enonce: h`<ol><li>Si {{f :: a -> b}}, quel est le type de {{map (map f)}} ? Et, plus difficile, celui de {{map map}} ?</li><li>Donne les types de {{foldr}} et {{foldl}}, et explique leur différence.</li><li>Quel est le type de {{appliquer fs x = map (\f -> f x) fs}} ? Évalue {{appliquer [(+ 1), (* 2)] 10}}.</li><li>{{composer :: [a -> a] -> a -> a}} compose toutes les fonctions d'une liste. Écris-la avec {{foldr}}.</li></ol>`,
      correction: h`~~~
      appliquer fs x = map (\f -> f x) fs

      composer :: [a -> a] -> a -> a
      composer = foldr (.) id

      > :type appliquer
      appliquer :: [a -> b] -> a -> [b]
      > appliquer [(+ 1), (* 2)] 10 ==> [11,20]
      > composer [(+ 1), (* 2)] 10 ==> 21
      > :type foldr
      foldr :: (a -> b -> b) -> b -> [a] -> b
      > :type foldl
      foldl :: (b -> a -> b) -> b -> [a] -> b
      > :type map map
      map map :: [a -> b] -> [[a] -> [b]]
      ~~~
      <p>1. {{map f :: [a] -> [b]}}, donc {{map (map f) :: [[a]] -> [[b]]}} : on transforme une liste de listes. 2. L'opération de {{foldr}} prend l'élément en premier et le résultat en second ; pour {{foldl}}, c'est l'inverse. 4. $(+1) \circ (\times 2)$ : on double, puis on ajoute 1. {{id}} est neutre pour la composition.</p>` },
    { id: 'polynomes', title: 'Type examen : polynômes', diff: 3, enonce: h`<p>Un polynôme est représenté par la liste de ses coefficients, <b>par degré croissant</b> : $3 - 2X + 5X^3$ est {{[3,-2,0,5]}}.</p><ol><li>Écris {{valeur p x}} de deux façons : avec {{zipWith}}, puis avec {{foldr}} (méthode de Hörner).</li><li>Écris {{plusPoly}} (les degrés peuvent être différents) et {{foisCst}}.</li><li>Écris {{fois}} : le produit de deux polynômes.</li><li>Écris {{derivee}}.</li></ol>`,
      indication: h`<p>Hörner : $a_0 + x(a_1 + x(a_2 + \cdots))$. Produit : si $P = a + X P_1$, alors $PQ = aQ + X(P_1 Q)$ ; multiplier par $X$, c'est ajouter un 0 en tête.</p>`,
      correction: h`~~~
      type Poly = [Integer]

      valeur :: Poly -> Integer -> Integer
      valeur p x = sum (zipWith (*) p (iterate (* x) 1))

      valeurH :: Poly -> Integer -> Integer
      valeurH p x = foldr (\a r -> a + x * r) 0 p

      plusPoly :: Poly -> Poly -> Poly
      plusPoly (a:p) (b:q) = (a + b) : plusPoly p q
      plusPoly p []        = p
      plusPoly [] q        = q

      foisCst :: Integer -> Poly -> Poly
      foisCst c = map (* c)

      fois :: Poly -> Poly -> Poly
      fois [] _    = []
      fois (a:p) q = plusPoly (foisCst a q) (0 : fois p q)

      derivee :: Poly -> Poly
      derivee []    = []
      derivee (_:p) = zipWith (*) [1..] p

      > valeur [3,-2,0,5] 2 ==> 39
      > valeurH [3,-2,0,5] 2 ==> 39
      > plusPoly [1,2] [3,4,5] ==> [4,6,5]
      > fois [1,1] [1,1] ==> [1,2,1]
      > derivee [3,-2,0,5] ==> [-2,0,15]
      ~~~` },
    { id: 'facteurs', title: 'Décomposition en facteurs premiers', diff: 3, enonce: h`<p>On représente la décomposition $n = \prod p_i^{a_i}$ par la liste des couples $(p_i, a_i)$, avec $p_i$ croissants : 360 est {{[(2,3),(3,2),(5,1)]}}.</p><ol><li>Écris {{versEntier}}, qui redonne l'entier.</li><li>Écris {{decomposer}}.</li><li>Écris {{nbDiviseurs}} à partir de la décomposition : $\prod (a_i + 1)$.</li><li>Écris {{pgcdD}} sur deux décompositions, puis indique ce qui changerait pour le ppcm.</li></ol>`,
      correction: h`~~~
      type Decomp = [(Integer, Integer)]

      versEntier :: Decomp -> Integer
      versEntier = product . map (\(p, a) -> p ^ a)

      decomposer :: Integer -> Decomp
      decomposer = aux 2
        where
          aux p n
            | n == 1         = []
            | p * p > n      = [(n, 1)]
            | n ´mod´ p == 0 = (p, a) : aux (p + 1) m
            | otherwise      = aux (p + 1) n
            where (m, a) = extraire p n
          extraire p n
            | n ´mod´ p == 0 = let (m, a) = extraire p (n ´div´ p) in (m, a + 1)
            | otherwise      = (n, 0)

      nbDiviseurs :: Decomp -> Integer
      nbDiviseurs = product . map ((+ 1) . snd)

      pgcdD :: Decomp -> Decomp -> Decomp
      pgcdD ((p, a):d) ((q, b):e)
        | p == q    = (p, min a b) : pgcdD d e
        | p < q     = pgcdD d ((q, b):e)
        | otherwise = pgcdD ((p, a):d) e
      pgcdD _ _ = []

      > decomposer 360 ==> [(2,3),(3,2),(5,1)]
      > versEntier (decomposer 360) ==> 360
      > decomposer 97 ==> [(97,1)]
      > nbDiviseurs (decomposer 360) ==> 24
      > versEntier (pgcdD (decomposer 360) (decomposer 84)) ==> 12
      ~~~
      <p>4. Ppcm : {{max}} à la place de {{min}}, on <b>garde</b> le couple quand {{p}} n'est que d'un côté, et la fin de la liste restante est conservée.</p>` },
    { id: 'preuve-map', title: 'Prouver une loi', diff: 3, enonce: h`<ol><li>Prouve que {{length (map f xs)}} = {{length xs}} pour toute liste finie.</li><li>Prouve que {{map f (xs ++ ys)}} = {{map f xs ++ map f ys}}.</li><li>{{filter p (map f xs)}} = {{map f (filter p xs)}} est-il toujours vrai ? Corrige l'égalité.</li></ol>`,
      correction: h`<p>1. Récurrence sur {{xs}}. Base : {{map f [] = []}}, longueur 0. Hérédité : {{map f (x:xs)}} = {{f x : map f xs}}, de longueur {{1 + length (map f xs)}} = {{1 + length xs}} = {{length (x:xs)}}.</p>
      <p>2. Récurrence sur {{xs}}. Base : {{map f ([] ++ ys)}} = {{map f ys}} = {{[] ++ map f ys}}. Hérédité : {{map f ((x:xs) ++ ys)}} = {{map f (x : (xs ++ ys))}} = {{f x : map f (xs ++ ys)}} = {{f x : (map f xs ++ map f ys)}} = {{map f (x:xs) ++ map f ys}}.</p>
      <p>3. Non : avec {{p = even}}, {{f = (+ 1)}} et la liste {{[1]}} :</p>
      ~~~
      > filter even (map (+ 1) [1]) ==> [2]
      > map (+ 1) (filter even [1]) ==> []
      > map (+ 1) (filter (even . (+ 1)) [1]) ==> [2]
      ~~~
      <p>L'égalité correcte est {{filter p . map f}} = {{map f . filter (p . f)}} : la condition porte sur l'élément <b>transformé</b>.</p>` }
  ];

  const details = {
    'eval-mf': { but: '<p>Suivre la liste à travers chaque transformation.</p>', methode: '<p>On part de l\'intérieur (à droite) et on écrit la liste intermédiaire.</p>', etapes: [h`{{filter odd [1..5]}} donne {{[1,3,5]}}, qu'on double.`, h`Dans l'autre ordre, on double d'abord : {{[2,4,6,8,10]}}, tous pairs. <b>L'ordre compte.</b>`, h`Chaque {{x}} devient un couple.`, h`Longueurs {{[1,2,0]}}, somme 3.`, h`La liste extérieure a pour éléments des listes : {{map (+ 1)}} s'applique à chacune.`, h`Une chaîne est une liste : arrêt au premier espace.`], retenir: h`<p>{{map}} dans {{map}} : pour les listes de listes.</p>` },
    'traduire': { but: '<p>Passer d\'une écriture à l\'autre.</p>', methode: h`<p>Filtres → {{filter}} (à l'intérieur) ; résultat → {{map}} (à l'extérieur).</p>`, etapes: [h`{{f1}} : pas de filtre, un {{map}} avec une λ.`, h`{{f2}} : résultat {{x}} inchangé, donc pas de {{map}} ; deux conditions réunies par {{&&}}.`, h`{{f3}} : on filtre avant de calculer les longueurs.`, h`{{f4}} : on reçoit un couple, d'où {{uncurry (*)}}, ou {{\(a, b) -> a * b}}.`, h`{{f5}} : {{zip}} puis {{map}} se fondent en {{zipWith}}.`], retenir: h`<p>{{zipWith f xs ys}} = {{map (uncurry f) (zip xs ys)}}.</p>` },
    'texte': { but: '<p>Écrire des traitements de texte en une ligne chacun.</p>', methode: '<p>Une chaîne est une liste de caractères : garder, enlever, transformer.</p>', etapes: [h`{{estLettre}} est le prédicat ; {{lettres = filter estLettre}}, en application partielle.`, h`Enlever {{c}}, c'est <b>garder ce qui est différent</b> de {{c}}.`, h`{{(´notElem´ cs)}} : section, l'argument manquant est le caractère, à gauche.`, h`{{palindromeTexte}} : lettres seulement, puis minuscules ({{map toLower}}), puis comparaison avec le retournement. {{net}} sert deux fois : {{where}}.`], retenir: h`<p>{{filter}} dit ce qu'on <b>garde</b>, pas ce qu'on enlève.</p>` },
    'redefinir': { but: '<p>Comprendre les fonctions du Prelude en les récrivant.</p>', methode: '<p>Composer les fonctions connues quand c\'est possible, sinon récursivité sur la liste.</p>', etapes: [h`{{map p}} donne la liste des réponses ; {{and}} ou {{or}} les réunit.`, h`« Il existe » est le contraire de « tous ne … pas » : {{not (tous (not . p) xs)}}.`, h`{{prendreTantQue}} : au premier échec, on renvoie {{[]}} et on <b>oublie la suite</b>. C'est la différence avec {{filter}}.`, h`{{oterTantQue}} : au premier échec, on renvoie {{x : xs}}, sans perdre {{x}}.`, h`{{motSuivant}} : on enlève les espaces de tête, puis on coupe au prochain espace.`], retenir: h`<p>{{takeWhile p xs ++ dropWhile p xs}} redonne toujours {{xs}}.</p>` },
    'eval-fold': { but: '<p>Placer correctement les parenthèses.</p>', methode: h`<p>{{foldr}} : la base est tout à <b>droite</b>, parenthèses à droite. {{foldl}} : la base est tout à <b>gauche</b>, parenthèses à gauche.</p>`, etapes: ['$1 - 10 = -9$ ; $3 - (-9) = 12$ ; $8 - 12 = -4$.', '$10 - 8 = 2$ ; $2 - 3 = -1$ ; $-1 - 1 = -2$.', h`{{'b' : 'b' : []}}, puis {{'a' : 'a' : "bb"}}.`, 'Accumulateur : 0, 1, 2, 5, 11. À chaque étape on décale d\'un rang (×2) et on ajoute le chiffre.'], retenir: h`<p>Écris d'abord {{x1 op (x2 op (… op e))}} ou {{((e op x1) op x2) …}}, puis calcule.</p>` },
    'avec-foldr': { but: '<p>Reconnaître base et opération dans une fonction récursive.</p>', methode: h`<p>J'écris la version récursive : ce que renvoie {{f []}} est la <b>base</b> ; dans {{f (x:xs)}}, je remplace {{f xs}} par {{r}} : j'obtiens l'<b>opération</b> {{\x r -> …}}.</p>`, etapes: [h`{{and []}} = {{True}}, {{and (x:xs) = x && and xs}} : opération {{&&}}.`, h`{{map}} : {{f x : r}}. {{filter}} : {{if p x then x : r else r}}.`, h`Maximum : pas de base possible pour un type quelconque, donc {{foldr1}}.`, h`Répétitions : si {{x}} est égal à la tête de {{r}}, on ne l'ajoute pas. Si {{r}} est vide ou commence par autre chose, la seconde équation s'applique.`, h`Tri : {{trier (x:xs) = inserer x (trier xs)}}, donc l'opération <b>est</b> {{inserer}}.`], retenir: h`<p>{{foldr op e}} : {{e}} = réponse pour {{[]}}, {{op x r}} = réponse pour {{x:xs}} quand {{r}} est celle de {{xs}}.</p>` },
    'types-fold': { but: '<p>Raisonner sur des fonctions qui manipulent des fonctions.</p>', methode: h`<p>Lire {{map :: (a -> b) -> ([a] -> [b])}} : elle transforme une fonction sur les éléments en une fonction sur les listes.</p>`, etapes: [h`{{map (map f)}} : la fonction intérieure va de {{[a]}} vers {{[b]}} ; la liste extérieure contient donc des listes.`, h`{{map map}} : {{map}} attend une fonction ; {{map}} lui-même a le type {{(a -> b) -> ([a] -> [b])}}. Résultat : une liste de fonctions vers une liste de fonctions.`, h`{{appliquer}} : {{f x}} avec {{f}} pris dans {{fs}} : liste de fonctions {{a -> b}}, et le résultat est une liste de {{b}}.`, h`{{foldr (.) id [f, g]}} = {{f . (g . id)}} = {{f . g}}.`], retenir: h`<p>Les fonctions de {{a}} dans {{a}}, avec {{.}} et {{id}}, forment un <b>monoïde</b>.</p>` },
    'polynomes': { but: '<p>Traduire les opérations sur les polynômes en opérations sur les listes.</p>', methode: h`<p>L'indice dans la liste est le degré. {{a : p}} représente $a + X \cdot P$.</p>`, etapes: [h`{{iterate (* x) 1}} est la liste infinie $1, x, x^2, \dots$ ; {{zipWith}} s'arrête à la fin de {{p}}.`, h`Hörner : la valeur de {{a : p}} est $a + x \cdot P(x)$, d'où l'opération {{\a r -> a + x * r}}. Pour $x = 2$ : $5$, puis $0 + 10$, puis $-2 + 20 = 18$, puis $3 + 36 = 39$.`, h`{{plusPoly}} : {{zipWith (+)}} serait <b>faux</b>, car il coupe à la plus courte : les termes de haut degré seraient perdus.`, h`Produit : $(a + XP_1)Q = aQ + X(P_1Q)$, et multiplier par $X$ décale les coefficients : {{0 : …}}.`, h`Dérivée : le coefficient de degré $k$ devient $k\,a_k$ en degré $k-1$ ; on supprime la constante et on multiplie par 1, 2, 3…`], retenir: h`<p>Longueurs différentes : méfie-toi de {{zipWith}}.</p>` },
    'facteurs': { but: '<p>Utiliser map, product et la composition sur des listes de couples.</p>', methode: '<p>Chaque formule en $\\prod$ devient un <code>product . map (…)</code>.</p>', etapes: [h`{{versEntier}} : chaque couple devient $p^a$, puis produit. La liste vide donne 1, la décomposition de 1.`, h`{{decomposer}} : on essaie {{p}} = 2, 3, 4… {{extraire}} divise par {{p}} autant que possible et compte. Les {{p}} composés ne divisent jamais, car leurs facteurs ont déjà été retirés.`, 'Si $p^2 > n$, il ne reste qu\'un facteur premier : on s\'arrête, ce qui évite un très long parcours.', h`Nombre de diviseurs : un exposant de 0 à $a_i$ pour chaque premier. $360$ : $4 \times 3 \times 2 = 24$.`, h`{{pgcdD}} : les deux listes sont triées ; on avance dans celle dont la tête est la plus petite, comme dans une fusion.`], retenir: h`<p>Un {{product}} ou un {{sum}} précédé d'un {{map}} : la traduction directe des symboles $\prod$ et $\sum$.</p>` },
    'preuve-map': { but: '<p>Rédiger une preuve par récurrence sur une liste, et trouver un contre-exemple.</p>', methode: '<p>Base sur la liste vide, hérédité avec les équations de définition, une transformation par ligne.</p>', etapes: [h`J'annonce : « par récurrence sur la liste {{xs}} ».`, h`J'utilise {{map f (x:xs) = f x : map f xs}} et {{(x:xs) ++ ys = x : (xs ++ ys)}}.`, 'Je signale l\'endroit où sert l\'hypothèse de récurrence.', h`Pour réfuter une égalité, un <b>seul</b> contre-exemple suffit, le plus petit possible : ici une liste à un élément.`, h`Correction : au moment de filtrer, l'élément n'est pas encore transformé ; on teste donc {{p (f x)}}.`], retenir: '<p>Vrai = preuve ; faux = contre-exemple. Un exemple qui marche ne prouve rien.</p>' }
  };

  const T = r => Array.from({ length: r.int(4, 5) }, () => r.int(1, 12));
  const generateurs = {
    evalMF: { title: 'Évaluer map et filter', diff: 1, make(r) {
      const xs = T(r), a = r.int(2, 5), b = r.int(1, 4), s = r.int(3, 8);
      const F = [[`(+ ${b})`, x => x + b], [`(* ${a})`, x => x * a], [`(^ 2)`, x => x * x], [`(\\x -> ${a} * x - ${b})`, x => a * x - b]], P = [['even', x => x % 2 === 0], ['odd', x => x % 2 !== 0], [`(> ${s})`, x => x > s], [`(\\x -> x ´mod´ 3 == 0)`, x => x % 3 === 0]];
      const f = r.pick(F), p = r.pick(P), tw = r.pick(P.slice(0, 3)), A = xs.filter(p[1]), B = xs.map(f[1]); const tk = []; for (const x of xs) { if (!tw[1](x)) break; tk.push(x); }
      const L = [[`map ${f[0]} (filter ${p[0]} xs)`, A.map(f[1]), `on garde ${sl(A)}, puis on transforme`], [`filter ${p[0]} (map ${f[0]} xs)`, B.filter(p[1]), `on transforme en ${sl(B)}, puis on garde`], [`takeWhile ${tw[0]} xs`, tk, `on s'arrête au premier élément qui ne convient pas`]];
      return { enonce: h`<p>Avec {{xs = ${sl(xs)}}}, évalue :</p><ol>${L.map(e => h`<li>{{${e[0]}}}</li>`).join('')}</ol>`,
        correction: h`~~~
xs :: [Int]
xs = ${sl(xs)}

${L.map(e => `> ${e[0]} ==> ${sl(e[1])}`).join('\n')}
~~~`,
        detail: { but: '<p>Appliquer les transformations dans le bon ordre.</p>', methode: '<p>De la droite vers la gauche, en notant la liste intermédiaire.</p>', etapes: L.map(e => h`{{${e[0]}}} : ${e[2]}, soit {{${sl(e[1])}}}.`), retenir: h`<p>{{map}} et {{filter}} ne s'échangent pas : la condition ne porte pas sur les mêmes valeurs.</p>` } };
    } },
    traduireZF: { title: 'Traduire une ZF-expression', diff: 2, make(r) {
      const xs = T(r), a = r.int(2, 5), b = r.int(1, 6), s = r.int(3, 7);
      const F = r.pick([[`${a} * x`, `(${a} *)`, x => a * x], [`x + ${b}`, `(+ ${b})`, x => x + b], [`x ^ 2 - ${b}`, `(\\x -> x ^ 2 - ${b})`, x => x * x - b], [`x ´div´ ${a}`, `(´div´ ${a})`, x => Math.floor(x / a)]]);
      const P = r.pick([[`x > ${s}`, `(> ${s})`, x => x > s], ['odd x', 'odd', x => x % 2 !== 0], [`x /= ${xs[1]}`, `(/= ${xs[1]})`, x => x !== xs[1]], [`x > 2, x < ${s + 5}`, `(\\x -> x > 2 && x < ${s + 5})`, x => x > 2 && x < s + 5]]);
      const W = r.pick(['', 'sum ', 'length ']), g = xs.filter(P[2]), v = g.map(F[2]), res = W === 'sum ' ? v.reduce((x, y) => x + y, 0) : W === 'length ' ? v.length : sl(v);
      const zf = `${W}[${F[0]} | x <- xs, ${P[0]}]`, mf = W ? `${W}(map ${F[1]} (filter ${P[1]} xs))` : `map ${F[1]} (filter ${P[1]} xs)`;
      return { enonce: h`<p>Récris {{${zf}}} avec {{map}} et {{filter}}, puis donne sa valeur pour {{xs = ${sl(xs)}}}.</p>`,
        correction: h`~~~
xs :: [Int]
xs = ${sl(xs)}

> ${mf} ==> ${res}
> ${zf} ==> ${res}
~~~`,
        detail: { but: '<p>Séparer la condition et la transformation.</p>', methode: h`<p>Condition → {{filter}} ; résultat → {{map}}, appliqué après.</p>`, etapes: [h`Condition {{${P[0]}}} : {{filter ${P[1]} xs}}, qui vaut {{${sl(g)}}}.`, h`Transformation {{${F[0]}}} : {{map ${F[1]}}}, d'où {{${sl(v)}}}.`, W ? h`Il reste à appliquer {{${W.trim()}}} : <b>${String(res)}</b>.` : 'Le résultat est la liste elle-même.'], retenir: h`<p>{{map f . filter p}} se lit de droite à gauche : on filtre, puis on transforme.</p>` } };
    } },
    evalFold: { title: 'Dérouler un fold', diff: 2, make(r) {
      const xs = Array.from({ length: 3 }, () => r.int(1, 6)), e = r.int(0, 5), k = r.int(2, 3), m = r.int(0, 2);
      const O = [['(-)', (x, y) => x - y, (x, y) => `(${x} - ${y})`], [`(\\x y -> ${k} * x + y)`, (x, y) => k * x + y, (x, y) => `(${k} * ${x} + ${y})`], [`(\\x y -> x + ${k} * y)`, (x, y) => x + k * y, (x, y) => `(${x} + ${k} * ${y})`]][m];
      let R = e, rs = String(e); const er = []; for (let i = 2; i >= 0; i--) { const o = R; R = O[1](xs[i], R); rs = O[2](xs[i], rs); er.push(h`élément ${xs[i]}, résultat du reste ${o} : on obtient ${R}`); }
      let L = e, ls = String(e); const el = []; for (let i = 0; i < 3; i++) { const o = L; L = O[1](L, xs[i]); ls = O[2](ls, xs[i]); el.push(h`accumulateur ${o}, élément ${xs[i]} : on obtient ${L}`); }
      const st = s => s.replace(/^\(|\)$/g, '');
      return { enonce: h`<p>Déroule et compare :</p><ol><li>{{foldr ${O[0]} ${e} ${sl(xs)}}}</li><li>{{foldl ${O[0]} ${e} ${sl(xs)}}}</li></ol>`,
        correction: h`<ol><li>{{${st(rs)} ==> ${R}}} ; {{foldr ${O[0]} ${e} ${sl(xs)} ==> ${R}}}</li><li>{{${st(ls)} ==> ${L}}} ; {{foldl ${O[0]} ${e} ${sl(xs)} ==> ${L}}}</li></ol><p>${R === L ? 'Les deux valeurs coïncident ici, mais' : 'Les valeurs diffèrent :'} l'opération n'est pas associative, rien ne garantit l'égalité.</p>`,
        detail: { but: '<p>Placer les parenthèses et la base du bon côté.</p>', methode: h`<p>{{foldr}} : on part du <b>dernier</b> élément et de la base. {{foldl}} : on part de la base et du <b>premier</b> élément.</p>`, etapes: ['<b>foldr</b> : ' + er.join(' ; ') + '.', '<b>foldl</b> : ' + el.join(' ; ') + '.'], retenir: h`<p>Dans {{foldr op e}}, l'élément est à gauche de l'opération ; dans {{foldl op e}}, il est à droite.</p>` } };
    } },
    ecrireFold: { title: 'Écrire une fonction avec foldr', diff: 2, make(r) {
      const xs = T(r), k = r.int(2, 4), s = r.int(3, 8);
      const L = [
        [`le nombre d'éléments strictement supérieurs à ${s}`, '[Int] -> Int', `\\x r -> if x > ${s} then r + 1 else r`, '0', xs.filter(x => x > s).length, 'un compteur part de 0'],
        [`la somme des carrés`, '[Int] -> Int', `\\x r -> x * x + r`, '0', xs.reduce((a, x) => a + x * x, 0), 'une somme part de 0'],
        [`la liste où chaque élément est répété deux fois de suite`, '[Int] -> [Int]', `\\x r -> x : x : r`, '[]', sl(xs.flatMap(x => [x, x])), 'une liste part de []'],
        [`vrai si tous les éléments sont inférieurs ou égaux à ${s + 3}`, '[Int] -> Bool', `\\x r -> x <= ${s + 3} && r`, 'True', xs.every(x => x <= s + 3) ? 'True' : 'False', '« tous » part de True'],
        [`la liste des éléments multipliés par ${k}, sans les impairs`, '[Int] -> [Int]', `\\x r -> if even x then ${k} * x : r else r`, '[]', sl(xs.filter(x => x % 2 === 0).map(x => k * x)), 'une liste part de []'],
        [`le produit des éléments pairs`, '[Int] -> Int', `\\x r -> if even x then x * r else r`, '1', xs.filter(x => x % 2 === 0).reduce((a, b) => a * b, 1), 'un produit part de 1']
      ], e = r.pick(L);
      return { enonce: h`<p>Avec {{foldr}}, définis {{f :: ${e[1]}}} qui renvoie ${e[0]}. Donne {{f ${sl(xs)}}}.</p>`, indication: h`<p>Que doit valoir {{f []}} ? Si {{r}} est le résultat pour la suite, que faire de {{x}} ?</p>`,
        correction: h`~~~
f :: ${e[1]}
f = foldr (${e[2]}) ${e[3]}

> f ${sl(xs)} ==> ${e[4]}
~~~`,
        detail: { but: '<p>Trouver la base et l\'opération.</p>', methode: h`<p>La base est {{f []}} ; l'opération {{\x r -> …}} combine la tête et le résultat du reste.</p>`, etapes: [h`Base : {{f []}} = {{${e[3]}}} (${e[5]}).`, h`Opération : {{${e[2]}}}.`, h`Vérification sur l'exemple : <b>${String(e[4])}</b>.`], retenir: h`<p>Récursif {{f (x:xs) = … x … f xs …}} devient {{\x r -> … x … r …}}.</p>` } };
    } }
  };

  const plan = { intro: '<p>Avant d\'écrire une récursivité, se demander si le schéma existe déjà : transformer, sélectionner, ou réduire.</p>', etapes: [
    { titre: 'Reconnaître le schéma', faire: h`<p><b>Transformer</b> chaque élément ({{map}}), en <b>garder</b> certains ({{filter}}), <b>réduire</b> la liste à une valeur ({{foldr}}, {{foldl}}), <b>combiner</b> deux listes ({{zipWith}}).</p>`, questions: ['Le résultat a-t-il la même longueur ?', 'Le même type d\'éléments ?', 'Est-ce une seule valeur ?'] },
    { titre: 'Écrire la petite fonction', faire: h`<p>Celle qui agit sur <b>un</b> élément : section, λ-expression, ou définition dans un {{where}}.</p>` },
    { titre: 'Enchaîner', faire: h`<p>Composition de droite à gauche : filtrer, puis transformer, puis réduire.</p>`, questions: ['La condition porte-t-elle sur l\'élément avant ou après transformation ?'] },
    { titre: 'Pour un fold : base et opération', faire: h`<p>Base = réponse pour {{[]}}. Opération = comment ajouter {{x}} à la réponse {{r}} du reste.</p>` },
    { titre: 'Vérifier', faire: '<p>Types de chaque maillon, liste vide, petit exemple déroulé.</p>' }
  ] };
  const methodes = [
    { title: 'Écrire avec map et filter', cas: 'Sélectionner et transformer les éléments d\'une liste, « sans récursivité explicite »', debut: 'Je sépare la condition (filter) et la transformation (map)', gen: 'traduireZF',
      etapes: ['La condition devient un prédicat.', 'La transformation devient une fonction d\'un élément.', h`J'écris {{map f (filter p xs)}} ou {{map f . filter p}}.`, 'Je vérifie dans quel ordre les deux opérations sont demandées.'],
      exemple: { enonce: '<p>Les initiales des mots de plus de trois lettres.</p>', solution: h`~~~
initiales :: [String] -> String
initiales = map head . filter ((> 3) . length)

> initiales ["les", "fonctions", "pures"] ==> "fp"
~~~` }, pieges: [h`{{map even xs}} donne des booléens, {{filter even xs}} donne des nombres.`] },
    { title: 'Transformer une récursivité en foldr', cas: '« Avec foldr », « sans récursivité », réduire une liste', debut: h`J'écris {{f []}} (la base), puis {{f (x:xs)}} en remplaçant {{f xs}} par {{r}}`, gen: 'ecrireFold',
      etapes: ['Version récursive au brouillon.', h`Base {{e}} = {{f []}}.`, h`Opération : {{\x r -> …}}.`, h`{{f = foldr (\x r -> …) e}}.`, 'Si la liste vide n\'a pas de sens : <code>foldr1</code>.'],
      exemple: { enonce: h`<p>Mettre bout à bout les mots d'une liste, chacun suivi d'un point.</p>`, solution: h`~~~
pointer :: [String] -> String
pointer = foldr (\m r -> m ++ "." ++ r) ""

> pointer ["a", "bc"] ==> "a.bc."
~~~` }, pieges: [h`{{r}} est déjà un <b>résultat</b>, pas le reste de la liste.`, h`Pour {{foldl}}, les deux arguments sont dans l'autre ordre.`] },
    { title: 'Dérouler un fold à la main', cas: 'On demande la valeur d\'un foldr ou foldl', debut: 'J\'écris l\'expression parenthésée avant tout calcul', gen: 'evalFold',
      etapes: [h`{{foldr}} : {{x1 op (x2 op (x3 op e))}}.`, h`{{foldl}} : {{((e op x1) op x2) op x3}}.`, 'Je calcule en partant de la parenthèse la plus intérieure, là où se trouve la base.'],
      exemple: { enonce: h`<p>{{foldr (^) 1 [2,3]}} et {{foldl (^) 1 [2,3]}}</p>`, solution: h`<p>$2^{(3^1)} = 8$ : {{foldr (^) 1 [2,3] ==> 8}}. $(1^2)^3 = 1$ : {{foldl (^) 1 [2,3] ==> 1}}.</p>` }, pieges: ['Oublier la base, ou la mettre du mauvais côté.'] },
    { title: 'Prouver une loi sur les listes', cas: '« Montrer que map…, filter…, foldr… vérifient »', debut: 'Récurrence sur la liste, avec les équations récursives',
      etapes: ['J\'écris les équations de chaque fonction utilisée.', h`Base : {{xs = []}}.`, h`Hérédité : je pars de {{x:xs}}, une équation par ligne.`, 'J\'indique où sert l\'hypothèse de récurrence.', 'Une égalité douteuse : je cherche un contre-exemple sur une liste à un ou deux éléments.'],
      exemple: { enonce: h`<p>Montrer que {{foldr (:) [] xs = xs}}.</p>`, solution: h`<p>Base : {{foldr (:) [] []}} = {{[]}}. Hérédité : {{foldr (:) [] (x:xs)}} = {{x : foldr (:) [] xs}} = {{x : xs}} par hypothèse.</p>` }, pieges: ['Utiliser la propriété à démontrer sur la même liste.'] }
  ];
  const reperes = [
    { etape: 1, si: '« la liste des <b>f de x</b> »', alors: h`{{map f}}` },
    { etape: 1, si: '« garder », « supprimer », « sans les… »', alors: h`{{filter}} avec ce qu'on <b>garde</b>`, ex: h`{{filter (/= 0) [3,0,5] ==> [3,5]}}` },
    { etape: 1, si: 'somme, produit, maximum, concaténation', alors: h`un {{foldr}}, ou directement {{sum}}, {{product}}, {{maximum}}, {{concat}}` },
    { etape: 1, si: 'deux listes élément par élément', alors: h`{{zipWith}}`, ex: h`{{sum (zipWith (*) [1,2,3] [4,5,6]) ==> 32}} (produit scalaire)` },
    { etape: 1, si: '« jusqu\'au premier… », une liste <b>infinie</b>', alors: h`{{takeWhile}} ou {{dropWhile}}, pas {{filter}}` },
    { etape: 1, si: 'répéter une transformation un certain nombre de fois', alors: h`{{iterate f x !! n}}, ou {{until p f x}}`, ex: h`{{iterate (* 3) 1 !! 4 ==> 81}}` },
    { etape: 2, si: h`une fonction écrite {{\x -> x + 3}}`, alors: h`la section {{(+ 3)}}` },
    { etape: 2, si: 'une fonction à deux arguments à appliquer à des couples', alors: h`{{uncurry f}}, ou {{\(a, b) -> …}}` },
    { etape: 3, si: 'une liste de listes', alors: h`{{map (map f)}} pour garder la structure, {{concat}} pour aplatir` },
    { etape: 4, si: 'le résultat est une liste dans le même ordre', alors: h`{{foldr}}, base {{[]}}, opération avec {{:}}` },
    { etape: 4, si: 'des chiffres lus de gauche à droite', alors: h`{{foldl (\n c -> 10 * n + c) 0}}` },
    { etape: 4, si: 'une opération sans élément neutre (max, min)', alors: h`{{foldr1}}, sur une liste non vide` },
    { etape: 5, si: h`une erreur de type avec un {{fold}}`, alors: h`vérifier l'ordre : {{\x r}} pour {{foldr}}, {{\acc x}} pour {{foldl}}` },
    { etape: 5, si: 'foldr et foldl donnent des résultats différents', alors: 'normal si l\'opération n\'est pas associative ou si la base n\'est pas neutre' }
  ];

  L2.chapter('progfonc', 'ordre-superieur', {
    intro: '<p>Une fonction peut en recevoir une autre en argument. On peut alors nommer une fois pour toutes les grands schémas de parcours : <b>transformer</b> (map), <b>sélectionner</b> (filter), <b>réduire</b> (fold). La plupart des fonctions récursives sur les listes s\'écrivent alors en une ligne.</p>',
    cours, fiche, exercices, details, generateurs, methodes, plan, reperes
  });
})();
