/* Programmation fonctionnelle (Haskell) — Chapitre 5 : Définir ses propres types
   Tout le code est testé par tools/verif-haskell.js. */
(function () {
  'use strict';
  const h = L2.hs;

  const cours = [
    { t: 'h', title: 'Synonymes de types : type' },
    { t: 'def', title: 'type', body: h`
      <p>{{type}} donne un <b>autre nom</b> à un type existant. Rien de nouveau n'est créé : c'est une abréviation, pour rendre les signatures lisibles.</p>
      ~~~
      type Point = (Double, Double)
      type Matrice a = [[a]]

      distance :: Point -> Point -> Double
      distance (x1, y1) (x2, y2) = sqrt ((x1 - x2) ^ 2 + (y1 - y2) ^ 2)

      nbLignes :: Matrice a -> Int
      nbLignes = length

      > distance (0, 0) (3, 4) ==> 5.0
      > nbLignes [[1,2],[3,4],[5,6]] ==> 3
      ~~~
      <p>{{Matrice a}} est un synonyme <b>paramétré</b> : {{Matrice Int}} est {{[[Int]]}}.</p>` },
    { t: 'warn', title: 'Un synonyme ne protège de rien', body: h`
      <p>Avec {{type Metres = Double}} et {{type Secondes = Double}}, le compilateur accepte d'additionner des mètres et des secondes : pour lui, ce sont deux {{Double}}. De plus, un synonyme ne peut pas être récursif. Pour créer un <b>vrai</b> nouveau type, il faut {{data}}.</p>` },

    { t: 'h', title: 'Types de données : data' },
    { t: 'def', title: 'Type énuméré', body: h`
      <p>{{data}} crée un <b>nouveau type</b> en listant ses <b>constructeurs</b>, séparés par {{|}} (« ou »). Le type et les constructeurs commencent par une <b>majuscule</b>.</p>
      ~~~
      data Direction = Nord | Est | Sud | Ouest
        deriving (Eq, Show)

      aDroite :: Direction -> Direction
      aDroite Nord  = Est
      aDroite Est   = Sud
      aDroite Sud   = Ouest
      aDroite Ouest = Nord

      > aDroite Sud ==> Ouest
      > map aDroite [Nord, Est] ==> [Est,Sud]
      ~~~
      <p>On définit les fonctions par <b>filtrage</b> : une équation par constructeur. {{deriving (Eq, Show)}} fabrique automatiquement {{==}} et l'affichage.</p>` },
    { t: 'def', title: 'Constructeurs avec arguments', body: h`
      <p>Un constructeur peut transporter des valeurs. C'est aussi une <b>fonction</b>, qui fabrique une valeur du type.</p>
      ~~~
      data Forme = Cercle Double | Rectangle Double Double
        deriving (Eq, Show)

      aire :: Forme -> Double
      aire (Cercle r)      = pi * r ^ 2
      aire (Rectangle l h) = l * h

      > aire (Rectangle 3 4) ==> 12.0
      > :type Rectangle
      Rectangle :: Double -> Double -> Forme
      > map (Rectangle 2) [1, 5] ==> [Rectangle 2.0 1.0,Rectangle 2.0 5.0]
      ~~~
      <p>Les parenthèses autour du motif {{(Cercle r)}} sont <b>obligatoires</b>.</p>` },
    { t: 'def', title: 'Enregistrements (records)', body: h`
      <p>On peut <b>nommer</b> les champs. Chaque nom devient une fonction d'accès.</p>
      ~~~
      data Livre = Livre { titre :: String, pages :: Int }
        deriving (Eq, Show)

      roman :: Livre
      roman = Livre { titre = "Dune", pages = 412 }

      > titre roman ==> "Dune"
      > pages (roman { pages = 500 }) ==> 500
      > pages roman ==> 412
      ~~~
      <p>{{roman { pages = 500 } }} ne modifie pas {{roman}} : cela crée une <b>copie</b> où un champ diffère. Rien ne change jamais en Haskell.</p>` },
    { t: 'prop', title: 'type ou data ?', body: h`
      <table class="t"><tr><th></th><th>{{type}}</th><th>{{data}}</th></tr>
      <tr><td>Crée un nouveau type</td><td>non</td><td><b>oui</b></td></tr><tr><td>Constructeurs</td><td>aucun</td><td>un ou plusieurs</td></tr>
      <tr><td>Plusieurs formes possibles</td><td>non</td><td>oui, avec {{|}}</td></tr><tr><td>Récursif</td><td>non</td><td>oui</td></tr>
      <tr><td>Instances de classes propres</td><td>non</td><td>oui</td></tr></table>` },

    { t: 'h', title: 'Types paramétrés : Maybe' },
    { t: 'def', title: 'Maybe', body: h`
      <p>Le type {{Maybe a}}, déjà défini dans le Prelude, représente « une valeur de type {{a}}, <b>ou rien</b> » :</p>
      ~~~x
      data Maybe a = Nothing | Just a
      ~~~
      <p>Il sert à écrire des fonctions qui peuvent échouer <b>sans planter</b> : l'échec est visible dans le type.</p>
      ~~~
      divSure :: Int -> Int -> Maybe Int
      divSure _ 0 = Nothing
      divSure x y = Just (x ´div´ y)

      tete :: [a] -> Maybe a
      tete []    = Nothing
      tete (x:_) = Just x

      > divSure 7 2 ==> Just 3
      > divSure 7 0 ==> Nothing
      > tete "abc" ==> Just 'a'
      ~~~` },
    { t: 'meth', title: 'Se servir d\'un Maybe', body: h`
      <p>{{Just 3 + 1}} est refusé : un {{Maybe Int}} n'est pas un {{Int}}. On filtre les deux cas :</p>
      ~~~
      parDefaut :: a -> Maybe a -> a
      parDefaut d Nothing  = d
      parDefaut _ (Just x) = x

      message :: Maybe Int -> String
      message m = case m of
        Nothing -> "calcul impossible"
        Just v  -> "résultat : " ++ show v

      > parDefaut 0 (divSure 7 0) ==> 0
      > parDefaut 0 (divSure 7 2) + 1 ==> 4
      > lookup "Bob" [("Ada", 36), ("Bob", 41)] ==> Just 41
      ~~~` },

    { t: 'h', title: 'Types récursifs' },
    { t: 'def', title: 'Les entiers naturels', body: h`
      <p>Un type est <b>récursif</b> si l'un de ses constructeurs contient une valeur du même type. Les entiers de Peano : zéro, ou le successeur d'un entier.</p>
      ~~~
      data Nat = Zero | Succ Nat
        deriving (Eq, Show)

      versInt :: Nat -> Int
      versInt Zero     = 0
      versInt (Succ n) = 1 + versInt n

      plus :: Nat -> Nat -> Nat
      plus Zero     m = m
      plus (Succ n) m = Succ (plus n m)

      > plus (Succ Zero) (Succ Zero) ==> Succ (Succ Zero)
      > versInt (Succ (Succ (Succ Zero))) ==> 3
      ~~~` },
    { t: 'meth', title: 'Fonction sur un type récursif', body: h`
      <p><mark>La fonction a la même forme que le type : <b>une équation par constructeur</b>, et <b>un appel récursif par composant récursif</b>.</mark></p>
      <p>Constructeur sans composant récursif = cas de base. C'est la généralisation de {{[]}} et {{(x:xs)}}, car les listes sont elles aussi un type récursif :</p>
      ~~~
      data Liste a = Vide | Cons a (Liste a)
        deriving Show

      longueurL :: Liste a -> Int
      longueurL Vide        = 0
      longueurL (Cons _ xs) = 1 + longueurL xs

      > longueurL (Cons 'a' (Cons 'b' Vide)) ==> 2
      ~~~` },
    { t: 'ex', title: 'Expressions arithmétiques', body: h`
      <p>Une expression est un nombre, une somme de deux expressions, ou un produit de deux expressions.</p>
      ~~~
      data Expr = Nb Int | Add Expr Expr | Mul Expr Expr
        deriving (Eq, Show)

      valeur :: Expr -> Int
      valeur (Nb n)    = n
      valeur (Add a b) = valeur a + valeur b
      valeur (Mul a b) = valeur a * valeur b

      ecrire :: Expr -> String
      ecrire (Nb n)    = show n
      ecrire (Add a b) = "(" ++ ecrire a ++ " + " ++ ecrire b ++ ")"
      ecrire (Mul a b) = ecrire a ++ " * " ++ ecrire b

      exemple :: Expr
      exemple = Mul (Nb 2) (Add (Nb 3) (Nb 4))

      > valeur exemple ==> 14
      > ecrire exemple ==> "2 * (3 + 4)"
      ~~~
      <p>Deux composants récursifs, donc <b>deux</b> appels récursifs : l'expression est un arbre.</p>` },
    { t: 'thm', title: 'Induction structurelle', body: h`
      <p>Pour prouver une propriété $P$ sur toutes les valeurs finies d'un type récursif :</p>
      <ul><li>la prouver pour chaque constructeur <b>de base</b> ;</li><li>pour chaque constructeur <b>récursif</b>, la prouver en la supposant vraie pour <b>chacun</b> de ses composants récursifs.</li></ul>`,
      proof: h`<p>On raisonne par récurrence forte sur le nombre de constructeurs utilisés pour écrire la valeur : les composants en utilisent strictement moins, l'hypothèse de récurrence s'applique donc à chacun d'eux.</p>` },
    { t: 'prop', title: 'Exemple : versInt transforme plus en +', body: h`<p>Pour tous {{n}} et {{m}} de type {{Nat}} : {{versInt (plus n m)}} = {{versInt n + versInt m}}.</p>`,
      proof: h`<p>Induction sur {{n}}. <b>Base</b> : {{versInt (plus Zero m)}} = {{versInt m}} = {{0 + versInt m}}. <b>Hérédité</b> : {{versInt (plus (Succ n) m)}} = {{versInt (Succ (plus n m))}} = {{1 + versInt (plus n m)}} = {{1 + versInt n + versInt m}} = {{versInt (Succ n) + versInt m}}.</p>` },

    { t: 'h', title: 'Classes et instances, deriving' },
    { t: 'def', title: 'deriving', body: h`
      <p>{{deriving}} demande au compilateur des instances automatiques :</p>
      <table class="t"><tr><th>Classe</th><th>Ce qu'on obtient</th></tr>
      <tr><td>{{Eq}}</td><td>même constructeur et mêmes arguments</td></tr>
      <tr><td>{{Ord}}</td><td>ordre <b>d'écriture des constructeurs</b>, puis arguments de gauche à droite</td></tr>
      <tr><td>{{Show}}</td><td>affichage de l'expression telle qu'on l'écrirait</td></tr>
      <tr><td>{{Enum}}</td><td>{{succ}}, {{pred}}, {{[a ..]}} (constructeurs sans argument seulement)</td></tr></table>
      ~~~
      data Niveau = Debutant | Moyen | Expert
        deriving (Eq, Ord, Show, Enum)

      > Debutant < Expert ==> True
      > maximum [Moyen, Debutant] ==> Moyen
      > [Debutant ..] ==> [Debutant,Moyen,Expert]
      ~~~
      <p>{{Ord}} suppose {{Eq}} : on dérive toujours les deux ensemble.</p>` },
    { t: 'def', title: 'instance : définir soi-même', body: h`
      <p>Quand le comportement automatique ne convient pas, on écrit l'instance. Ici, deux fractions sont égales si leurs produits en croix le sont :</p>
      ~~~
      data Fraction = Frac Integer Integer

      instance Eq Fraction where
        Frac a b == Frac c d = a * d == b * c

      instance Show Fraction where
        show (Frac a b) = show a ++ "/" ++ show b

      > Frac 1 2 == Frac 2 4 ==> True
      > [Frac 1 2, Frac 3 4] ==> [1/2,3/4]
      ~~~
      <p>Pour {{Eq}}, il suffit de définir {{==}} ({{/=}} s'en déduit) ; pour {{Ord}}, {{<=}} ou {{compare}} ; pour {{Show}}, {{show}}.</p>` },
    { t: 'def', title: 'class : créer une classe', body: h`
      <p>Une classe déclare des <b>méthodes</b> par leur type, éventuellement avec une définition <b>par défaut</b>.</p>
      ~~~
      class Figure a where
        surface   :: a -> Double
        perimetre :: a -> Double
        etalement :: a -> Double
        etalement f = perimetre f ^ 2 / surface f

      data Carre = Carre Double

      instance Figure Carre where
        surface (Carre c)   = c * c
        perimetre (Carre c) = 4 * c

      > etalement (Carre 5) ==> 16.0
      ~~~
      <p>{{surface :: Figure a => a -> Double}} s'utilise ensuite sur tout type instance de {{Figure}}.</p>` },
    { t: 'ex', title: 'Instance d\'un type paramétré', body: h`
      <p>Pour comparer deux {{Boite a}}, il faut savoir comparer deux {{a}} : la contrainte se place avant {{=>}}.</p>
      ~~~
      data Boite a = Boite a

      instance Eq a => Eq (Boite a) where
        Boite x == Boite y = x == y

      > Boite 'a' == Boite 'a' ==> True
      ~~~` },
    { t: 'warn', title: 'Erreur classique', body: h`<p><i>No instance for (Show …)</i> quand on tape une valeur dans GHCi : le type n'a pas {{deriving Show}}. De même, {{==}} sur un type sans {{Eq}} est refusé.</p>` }
  ];

  const fiche = [
    { part: '1. Déclarer un type' },
    { k: 'def', t: 'type et data', prio: true, concl: [h`{{type Point = (Double, Double)}} : un <u>simple synonyme</u>`, h`{{data Forme = Cercle Double | Rectangle Double Double}} : un <u>nouveau type</u>, avec ses constructeurs`, h`Type et constructeurs commencent par une <u>majuscule</u>`, h`Un constructeur est une <b>fonction</b> : {{Cercle :: Double -> Forme}}`] },
    { k: 'def', t: 'Records', concl: [h`{{data Livre = Livre { titre :: String, pages :: Int } }}`, h`Accès : {{pages l}} — copie modifiée : {{l { pages = 10 } }} (<u>{{l}} ne change pas</u>)`] },
    { part: '2. Écrire des fonctions dessus' },
    { k: 'meth', t: 'Règle d\'or', prio: true, hyp: h`La fonction suit la forme du type :`, concl: [h`<u>une équation par constructeur</u>`, h`<u>un appel récursif par composant récursif</u>`, h`Motif <u>entre parenthèses</u> : {{f (Add a b) = …}}`] },
    { k: 'form', t: 'Exemple modèle', prio: true, concl: [h`~~~
data Expr = Nb Int | Add Expr Expr | Mul Expr Expr

valeur :: Expr -> Int
valeur (Nb n)    = n
valeur (Add a b) = valeur a + valeur b
valeur (Mul a b) = valeur a * valeur b
~~~`] },
    { k: 'def', t: 'Maybe', prio: true, hyp: h`{{data Maybe a = Nothing | Just a}} : une valeur, <u>ou rien</u>`, concl: [h`Fonction qui peut échouer : {{… -> Maybe b}}`, h`Utiliser : filtrer {{Nothing}} et {{Just x}} (<u>on ne calcule pas directement</u> avec un {{Maybe}})`] },
    { k: 'meth', t: 'Induction structurelle', concl: ['Prouver $P$ pour chaque constructeur de base', h`Pour un constructeur récursif : supposer $P$ sur <u>chaque composant récursif</u>`] },
    { part: '3. Classes' },
    { k: 'def', t: 'deriving', prio: true, concl: [h`{{deriving (Eq, Ord, Show)}} : automatique`, h`{{Ord}} : <u>ordre d'écriture des constructeurs</u>, puis les arguments`, h`Sans {{Show}} : impossible d'afficher dans GHCi`] },
    { k: 'form', t: 'instance', prio: true, concl: [h`~~~
data Paire a = Paire a a

instance Eq a => Eq (Paire a) where
  Paire x y == Paire z t = (x == z && y == t) || (x == t && y == z)
~~~`, h`À définir : {{==}} pour {{Eq}}, {{<=}} pour {{Ord}}, {{show}} pour {{Show}}`, h`Type paramétré : <u>contrainte avant {{=>}}</u>`] },
    { k: 'def', t: 'class', concl: [h`{{class Figure a where surface :: a -> Double}}`, 'Une définition par défaut est possible, une instance peut la remplacer'] }
  ];

  const exercices = [
    { id: 'jours', title: 'Un type énuméré : les jours', diff: 1, gen: 'ordre', enonce: h`<ol><li>Définis un type {{Jour}} (de {{Lundi}} à {{Dimanche}}) avec les instances dérivées utiles pour comparer, afficher et énumérer.</li><li>Écris {{weekend}}, vraie le samedi et le dimanche, <b>sans</b> écrire une équation par jour.</li><li>Écris {{lendemain}}, cyclique.</li><li>Écris {{dans n j}}, le jour qu'il sera dans {{n}} jours.</li></ol>`,
      correction: h`~~~
      data Jour = Lundi | Mardi | Mercredi | Jeudi | Vendredi | Samedi | Dimanche
        deriving (Eq, Ord, Show, Enum)

      weekend :: Jour -> Bool
      weekend j = j >= Samedi

      lendemain :: Jour -> Jour
      lendemain Dimanche = Lundi
      lendemain j        = succ j

      dans :: Int -> Jour -> Jour
      dans n j = [Lundi ..] !! ((fromEnum j + n) ´mod´ 7)

      > weekend Dimanche ==> True
      > lendemain Dimanche ==> Lundi
      > dans 100 Lundi ==> Mercredi
      > dans (-1) Lundi ==> Dimanche
      ~~~` },
    { id: 'temperature', title: 'Températures dans trois unités', diff: 2, enonce: h`<p>$K = C + 273{,}15$ et $F = \frac95 C + 32$.</p><ol><li>Définis un type {{Temp}} dont les valeurs s'écrivent {{Celsius 20}}, {{Fahrenheit 68}} ou {{Kelvin 293.15}}.</li><li>Écris {{enCelsius :: Temp -> Double}}.</li><li>Écris {{plusChaud}}, la plus élevée de deux températures (dans son unité d'origine).</li><li>Définis l'instance {{Eq Temp}} telle que deux températures sont égales si elles valent la même chose à $10^{-6}$ près. Pourquoi {{deriving Eq}} ne convient-il pas ?</li></ol>`,
      correction: h`~~~
      data Temp = Celsius Double | Fahrenheit Double | Kelvin Double
        deriving Show

      enCelsius :: Temp -> Double
      enCelsius (Celsius c)    = c
      enCelsius (Fahrenheit f) = (f - 32) * 5 / 9
      enCelsius (Kelvin k)     = k - 273.15

      plusChaud :: Temp -> Temp -> Temp
      plusChaud s t
        | enCelsius s >= enCelsius t = s
        | otherwise                  = t

      instance Eq Temp where
        s == t = abs (enCelsius s - enCelsius t) < 1e-6

      > enCelsius (Fahrenheit 212) ==> 100.0
      > plusChaud (Celsius 30) (Fahrenheit 80) ==> Celsius 30.0
      > Celsius 100 == Fahrenheit 212 ==> True
      ~~~
      <p>4. {{deriving Eq}} compare les constructeurs : {{Celsius 100}} et {{Fahrenheit 212}} seraient différents. Et il testerait l'égalité exacte de deux {{Double}}.</p>` },
    { id: 'matrices', title: 'Matrices avec un synonyme de type', diff: 2, enonce: h`<p>On pose {{type Matrice = [[Int]]}} : la liste des lignes.</p><ol><li>Écris {{uniforme}}, vraie si tous les éléments d'une liste sont égaux ; puis {{valide}}, vraie si toutes les lignes ont la même longueur, et qu'elle est non nulle.</li><li>Écris {{plusM}}, la somme de deux matrices de même taille, avec {{zipWith}}.</li><li>Écris {{transposee}}.</li><li>Écris {{foisM}}, le produit de deux matrices.</li></ol>`,
      indication: h`<p>3. La première ligne de la transposée est la liste des premiers éléments : {{map head}}. 4. Le coefficient $(i, j)$ est le produit scalaire de la ligne $i$ de la première et de la colonne $j$ de la seconde.</p>`,
      correction: h`~~~
      type Matrice = [[Int]]

      uniforme :: Eq a => [a] -> Bool
      uniforme []     = True
      uniforme (x:xs) = all (== x) xs

      valide :: Matrice -> Bool
      valide []      = False
      valide m@(l:_) = not (null l) && uniforme (map length m)

      plusM :: Matrice -> Matrice -> Matrice
      plusM = zipWith (zipWith (+))

      transposee :: Matrice -> Matrice
      transposee ([]:_) = []
      transposee m      = map head m : transposee (map tail m)

      foisM :: Matrice -> Matrice -> Matrice
      foisM a b = [[sum (zipWith (*) l c) | c <- transposee b] | l <- a]

      > valide [[1,2],[3]] ==> False
      > plusM [[1,2],[3,4]] [[10,20],[30,40]] ==> [[11,22],[33,44]]
      > transposee [[1,2,3],[4,5,6]] ==> [[1,4],[2,5],[3,6]]
      > foisM [[1,2],[3,4]] [[0,1],[1,0]] ==> [[2,1],[4,3]]
      ~~~` },
    { id: 'voyageurs', title: 'Enregistrements : une agence de voyages', diff: 2, enonce: h`<p>Un voyageur a un nom, un âge et une destination ({{Montagne}}, {{Mer}} ou {{Ville}}).</p><ol><li>Définis les types {{Destination}} et {{Voyageur}} (avec des champs nommés).</li><li>Écris {{majeurs}}, les noms des voyageurs d'au moins 18 ans.</li><li>Écris {{parDestination}} : pour chaque destination, le couple (destination, noms des voyageurs).</li><li>Écris {{anniversaire}}, qui vieillit un voyageur d'un an.</li></ol>`,
      correction: h`~~~
      data Destination = Montagne | Mer | Ville
        deriving (Eq, Show, Enum)

      data Voyageur = Voyageur { nom :: String, age :: Int, dest :: Destination }
        deriving (Eq, Show)

      majeurs :: [Voyageur] -> [String]
      majeurs vs = [nom v | v <- vs, age v >= 18]

      parDestination :: [Voyageur] -> [(Destination, [String])]
      parDestination vs = [(d, [nom v | v <- vs, dest v == d]) | d <- [Montagne ..]]

      anniversaire :: Voyageur -> Voyageur
      anniversaire v = v { age = age v + 1 }

      groupe :: [Voyageur]
      groupe = [Voyageur "Ada" 36 Mer, Voyageur "Bob" 17 Ville, Voyageur "Eve" 22 Mer]

      > majeurs groupe ==> ["Ada","Eve"]
      > parDestination groupe ==> [(Montagne,[]),(Mer,["Ada","Eve"]),(Ville,["Bob"])]
      > age (anniversaire (head groupe)) ==> 37
      ~~~` },
    { id: 'maybe', title: 'Des fonctions qui n\'échouent jamais', diff: 2, gen: 'maybeCalc', enonce: h`<ol><li>Écris {{maxSur}}, le maximum d'une liste, {{Nothing}} si elle est vide.</li><li>Écris {{elementSur i xs}}, une version sûre de {{!!}}.</li><li>Écris {{racines a b c}} : les racines réelles de $ax^2 + bx + c$ ($a \neq 0$). Quel type choisir pour le résultat : {{Maybe}} ou liste ?</li><li>Écris {{ensuite :: Maybe a -> (a -> Maybe b) -> Maybe b}}, qui enchaîne deux calculs pouvant échouer. Utilise-la pour calculer $(100 \div x) \div y$ sans risque.</li></ol>`,
      correction: h`~~~
      maxSur :: Ord a => [a] -> Maybe a
      maxSur [] = Nothing
      maxSur xs = Just (maximum xs)

      elementSur :: Int -> [a] -> Maybe a
      elementSur _ [] = Nothing
      elementSur i (x:xs)
        | i < 0     = Nothing
        | i == 0    = Just x
        | otherwise = elementSur (i - 1) xs

      racines :: Double -> Double -> Double -> [Double]
      racines a b c
        | delta < 0  = []
        | delta == 0 = [-b / (2 * a)]
        | otherwise  = [(-b - sqrt delta) / (2 * a), (-b + sqrt delta) / (2 * a)]
        where delta = b * b - 4 * a * c

      ensuite :: Maybe a -> (a -> Maybe b) -> Maybe b
      ensuite Nothing  _ = Nothing
      ensuite (Just x) f = f x

      quotients :: Int -> Int -> Maybe Int
      quotients x y = ensuite (divSure 100 x) (\q -> divSure q y)

      > maxSur [3,9,2] ==> Just 9
      > elementSur 5 "abc" ==> Nothing
      > racines 1 (-3) 2 ==> [1.0,2.0]
      > quotients 5 2 ==> Just 10
      > quotients 0 2 ==> Nothing
      ~~~
      <p>3. Il peut y avoir 0, 1 ou 2 racines : une <b>liste</b>. {{Maybe}} ne représente que 0 ou 1 valeur.</p>` },
    { id: 'nat', title: 'Les entiers de Peano', diff: 2, enonce: h`<p>On reprend {{data Nat = Zero | Succ Nat}} et {{plus}} du cours.</p><ol><li>Écris {{deInt :: Int -> Nat}}.</li><li>Écris {{foisN}}, le produit, à l'aide de {{plus}}.</li><li>Écris {{inferieur}} (au sens large), <b>sans</b> convertir en {{Int}}.</li><li>Prouve que {{plus n Zero = n}} pour tout {{n}}. Pourquoi n'est-ce pas immédiat ?</li></ol>`,
      correction: h`~~~
      deInt :: Int -> Nat
      deInt n
        | n <= 0    = Zero
        | otherwise = Succ (deInt (n - 1))

      foisN :: Nat -> Nat -> Nat
      foisN Zero     _ = Zero
      foisN (Succ n) m = plus m (foisN n m)

      inferieur :: Nat -> Nat -> Bool
      inferieur Zero     _        = True
      inferieur (Succ _) Zero     = False
      inferieur (Succ n) (Succ m) = inferieur n m

      > versInt (foisN (deInt 6) (deInt 7)) ==> 42
      > inferieur (deInt 3) (deInt 3) ==> True
      > inferieur (deInt 4) (deInt 3) ==> False
      ~~~
      <p>4. La définition de {{plus}} filtre son <b>premier</b> argument : elle donne {{plus Zero m = m}}, mais ne dit rien directement de {{plus n Zero}}. Induction sur {{n}} : {{plus Zero Zero}} = {{Zero}} ; et {{plus (Succ n) Zero}} = {{Succ (plus n Zero)}} = {{Succ n}} par hypothèse.</p>` },
    { id: 'expr', title: 'Type examen : expressions arithmétiques', diff: 2, gen: 'exprEval', enonce: h`<p>Ici, une expression ne contient que des additions et des soustractions :</p>
      ~~~
      data Calc = Val Int | Plus Calc Calc | Moins Calc Calc
        deriving (Eq, Show)
      ~~~
      <ol><li>Donne la valeur Haskell qui représente $(5 - 2) + 7$.</li><li>Écris {{evalue}}.</li><li>Écris {{nbMoins}}, le nombre de soustractions.</li><li>Écris {{oppose e}}, une expression de valeur opposée, qui ne contient <b>aucune</b> soustraction de plus que {{e}}.</li><li>Écris {{sansMoins}}, qui renvoie une expression de même valeur sans aucune soustraction.</li></ol>`,
      indication: h`<p>5. $a - b = a + (-b)$ : se servir de {{oppose}} de la question 4.</p>`,
      correction: h`~~~
      ex1 :: Calc
      ex1 = Plus (Moins (Val 5) (Val 2)) (Val 7)

      evalue :: Calc -> Int
      evalue (Val n)     = n
      evalue (Plus a b)  = evalue a + evalue b
      evalue (Moins a b) = evalue a - evalue b

      nbMoins :: Calc -> Int
      nbMoins (Val _)     = 0
      nbMoins (Plus a b)  = nbMoins a + nbMoins b
      nbMoins (Moins a b) = 1 + nbMoins a + nbMoins b

      oppose :: Calc -> Calc
      oppose (Val n)     = Val (-n)
      oppose (Plus a b)  = Plus (oppose a) (oppose b)
      oppose (Moins a b) = Moins b a

      sansMoins :: Calc -> Calc
      sansMoins (Val n)     = Val n
      sansMoins (Plus a b)  = Plus (sansMoins a) (sansMoins b)
      sansMoins (Moins a b) = Plus (sansMoins a) (oppose (sansMoins b))

      > evalue ex1 ==> 10
      > nbMoins ex1 ==> 1
      > evalue (oppose ex1) ==> -10
      > sansMoins ex1 ==> Plus (Plus (Val 5) (Val (-2))) (Val 7)
      > nbMoins (sansMoins ex1) ==> 0
      ~~~` },
    { id: 'simplifier', title: 'Dériver et simplifier des expressions', diff: 3, enonce: h`~~~
      data Fct = Cst Int | X | Som Fct Fct | Prod Fct Fct
        deriving (Eq, Show)
      ~~~
      <ol><li>Écris {{image f x}}, la valeur en {{x}} de la fonction représentée par {{f}}.</li><li>Écris {{deriv}}, la dérivée formelle.</li><li>Écris {{simp}}, qui applique les règles $0 + f = f$, $0 \times f = 0$, $1 \times f = f$ (et symétriques) et calcule les opérations entre constantes.</li></ol>`,
      indication: h`<p>3. Simplifie d'abord les deux sous-expressions, <b>puis</b> regarde leur forme : une fonction auxiliaire pour chaque opération.</p>`,
      correction: h`~~~
      image :: Fct -> Int -> Int
      image (Cst c)    _ = c
      image X          x = x
      image (Som f g)  x = image f x + image g x
      image (Prod f g) x = image f x * image g x

      deriv :: Fct -> Fct
      deriv (Cst _)    = Cst 0
      deriv X          = Cst 1
      deriv (Som f g)  = Som (deriv f) (deriv g)
      deriv (Prod f g) = Som (Prod (deriv f) g) (Prod f (deriv g))

      simp :: Fct -> Fct
      simp (Som f g)  = som (simp f) (simp g)
        where som (Cst 0) u       = u
              som u       (Cst 0) = u
              som (Cst a) (Cst b) = Cst (a + b)
              som u       v       = Som u v
      simp (Prod f g) = prod (simp f) (simp g)
        where prod (Cst 0) _       = Cst 0
              prod _       (Cst 0) = Cst 0
              prod (Cst 1) u       = u
              prod u       (Cst 1) = u
              prod (Cst a) (Cst b) = Cst (a * b)
              prod u       v       = Prod u v
      simp f = f

      p1 :: Fct
      p1 = Som (Prod (Cst 3) (Prod X X)) (Cst 5)

      > image p1 2 ==> 17
      > simp (deriv p1) ==> Prod (Cst 3) (Som X X)
      > image (deriv p1) 2 ==> 12
      ~~~` },
    { id: 'instances', title: 'Écrire des instances', diff: 2, enonce: h`<ol><li>Définis {{data Carte = Carte Int String}} (valeur, couleur). Écris une instance {{Show}} qui affiche {{Carte 7 "pique"}} sous la forme {{7 de pique}}.</li><li>Écris les instances {{Eq}} et {{Ord}} qui ne tiennent compte <b>que de la valeur</b>.</li><li>Quel est alors le résultat de {{maximum [Carte 3 "coeur", Carte 9 "pique"]}} ?</li><li>Définis une classe {{Affichable}} avec une méthode {{etiquette :: a -> String}} et rends-en instances {{Bool}}, {{Carte}}, et les listes d'éléments affichables.</li></ol>`,
      correction: h`~~~
      data Carte = Carte Int String

      instance Show Carte where
        show (Carte v c) = show v ++ " de " ++ c

      instance Eq Carte where
        Carte v _ == Carte w _ = v == w

      instance Ord Carte where
        Carte v _ <= Carte w _ = v <= w

      class Affichable a where
        etiquette :: a -> String

      instance Affichable Bool where
        etiquette True  = "oui"
        etiquette False = "non"

      instance Affichable Carte where
        etiquette c = "[" ++ show c ++ "]"

      instance Affichable a => Affichable [a] where
        etiquette = concat . map etiquette

      > Carte 7 "pique" ==> 7 de pique
      > maximum [Carte 3 "coeur", Carte 9 "pique"] ==> 9 de pique
      > Carte 7 "pique" == Carte 7 "coeur" ==> True
      > etiquette [Carte 3 "coeur", Carte 9 "pique"] ==> "[3 de coeur][9 de pique]"
      > etiquette [True, False] ==> "ouinon"
      ~~~` },
    { id: 'assoc', title: 'Un dictionnaire', diff: 2, enonce: h`<p>On pose {{type Dico k v = [(k, v)]}}, une clé apparaissant au plus une fois.</p><ol><li>Écris {{chercher}}, qui renvoie la valeur d'une clé si elle existe.</li><li>Écris {{ajouter}}, qui ajoute un couple ou remplace l'ancienne valeur.</li><li>Écris {{compter}} : pour une liste quelconque, le dictionnaire des nombres d'apparitions.</li></ol>`,
      correction: h`~~~
      type Dico k v = [(k, v)]

      chercher :: Eq k => k -> Dico k v -> Maybe v
      chercher _ [] = Nothing
      chercher c ((k, v):d)
        | c == k    = Just v
        | otherwise = chercher c d

      ajouter :: Eq k => k -> v -> Dico k v -> Dico k v
      ajouter c w [] = [(c, w)]
      ajouter c w ((k, v):d)
        | c == k    = (c, w) : d
        | otherwise = (k, v) : ajouter c w d

      compter :: Eq a => [a] -> Dico a Int
      compter = foldr op []
        where op x d = case chercher x d of
                Nothing -> ajouter x 1 d
                Just n  -> ajouter x (n + 1) d

      > chercher 'b' [('a', 1), ('b', 2)] ==> Just 2
      > ajouter 'a' 9 [('a', 1), ('b', 2)] ==> [('a',9),('b',2)]
      > chercher 'a' (compter "banane") ==> Just 2
      ~~~` }
  ];

  const details = {
    'jours': { but: '<p>Exploiter les instances dérivées au lieu d\'écrire sept équations.</p>', methode: h`<p>{{Ord}} pour comparer, {{Enum}} pour {{succ}}, {{fromEnum}} et {{[Lundi ..]}}.</p>`, etapes: [h`L'ordre dérivé suit l'ordre d'écriture : {{Samedi}} et {{Dimanche}} sont les deux plus grands, d'où {{j >= Samedi}}.`, h`{{succ Dimanche}} plante : on traite ce cas <b>avant</b> l'équation générale.`, h`{{dans}} : {{fromEnum Lundi}} = 0. On ajoute {{n}}, on réduit modulo 7, on relit le jour à cette position.`, h`100 = 14 × 7 + 2 : deux jours après lundi, mercredi.`, h`Il faut une espace dans {{[Lundi ..]}} : sans elle, {{Lundi..}} est lu autrement par Haskell.`], retenir: h`<p>Type énuméré : {{deriving (Eq, Ord, Show, Enum)}} donne presque tout gratuitement.</p>` },
    'temperature': { but: '<p>Un type à plusieurs formes, et une égalité sur mesure.</p>', methode: '<p>Se ramener à une unité commune ; tout le reste s\'écrit avec cette fonction.</p>', etapes: [h`Un constructeur par unité, chacun portant un {{Double}}.`, h`{{enCelsius}} : une équation par constructeur ; on inverse les formules données.`, h`{{plusChaud}} compare les valeurs converties mais renvoie les températures d'origine.`, h`{{Eq}} : on compare les conversions avec une tolérance.`], retenir: h`<p>Écris l'instance à la main quand « égal » ne veut <b>pas</b> dire « écrit pareil ».</p>` },
    'matrices': { but: '<p>Des opérations sur les matrices grâce aux fonctions d\'ordre supérieur.</p>', methode: '<p>Une matrice est une liste de lignes : une opération sur la matrice = une opération répétée sur les lignes.</p>', etapes: [h`{{uniforme}} : tous égaux au premier.`, h`{{valide}} : on calcule la liste des longueurs, elle doit être uniforme. {{m@(l:_)}} nomme à la fois la matrice et sa première ligne.`, h`{{plusM}} : {{zipWith (+)}} additionne deux lignes ; {{zipWith (zipWith (+))}} additionne deux listes de lignes.`, h`{{transposee}} : {{map head m}} est la première colonne, {{map tail m}} la matrice sans elle. On s'arrête quand les lignes sont vides : {{([]:_)}}.`, h`Produit : pour chaque ligne {{l}} de {{a}} et chaque colonne {{c}} de {{b}} (donc chaque ligne de la transposée), un produit scalaire.`], retenir: h`<p>Colonnes de {{b}} = lignes de {{transposee b}}.</p>` },
    'voyageurs': { but: '<p>Manipuler une liste d\'enregistrements.</p>', methode: '<p>Les noms de champs sont des fonctions : on les utilise dans des compréhensions.</p>', etapes: [h`{{majeurs}} : filtre sur {{age v}}, résultat {{nom v}}.`, h`{{parDestination}} : une compréhension <b>dans</b> une autre ; à l'extérieur les destinations, à l'intérieur les voyageurs de cette destination.`, h`{{[Montagne ..]}} grâce à {{Enum}}, {{dest v == d}} grâce à {{Eq}}.`, h`{{anniversaire}} : {{v { age = age v + 1 } }} construit un nouveau voyageur.`], retenir: '<p>« Modifier » en Haskell = renvoyer une <b>nouvelle</b> valeur.</p>' },
    'maybe': { but: '<p>Rendre l\'échec visible dans le type.</p>', methode: h`<p>Lister les cas d'échec : ils donnent {{Nothing}} ; les autres donnent {{Just …}}.</p>`, etapes: [h`{{maxSur}} : seul échec, la liste vide.`, h`{{elementSur}} : liste trop courte (on arrive à {{[]}}) ou indice négatif.`, h`{{racines}} : le nombre de solutions varie de 0 à 2, une liste convient. $\Delta = 9 - 8 = 1$ donne 1 et 2.`, h`{{ensuite}} : si le premier calcul a échoué, on s'arrête ; sinon on passe la valeur au second. C'est l'opérateur {{>>=}} de Haskell.`, h`{{quotients 5 2}} : $100 \div 5 = 20$, puis $20 \div 2 = 10$.`], retenir: h`<p>N'oublie pas {{Just}} : {{x ´div´ y}} est un {{Int}}, {{Just (x ´div´ y)}} un {{Maybe Int}}.</p>` },
    'nat': { but: '<p>Calculer et prouver sur le plus simple des types récursifs.</p>', methode: h`<p>Une équation pour {{Zero}}, une pour {{Succ n}}.</p>`, etapes: [h`{{deInt}} : on enveloppe {{n}} fois avec {{Succ}}.`, h`$(n+1)\,m = m + n\,m$ : c'est l'équation de {{foisN (Succ n) m}}.`, h`{{inferieur}} : $0 \leq m$ toujours ; $n + 1 \leq 0$ jamais ; $n+1 \leq m+1 \iff n \leq m$.`, h`Preuve : on doit faire une induction sur {{n}}, puisque c'est sur lui que {{plus}} est définie.`], retenir: '<p>L\'induction se fait sur l\'argument que la fonction <b>filtre</b>.</p>' },
    'expr': { but: '<p>Écrire des fonctions qui parcourent et transforment un arbre d\'expression.</p>', methode: '<p>Trois constructeurs, trois équations ; deux appels récursifs quand il y a deux sous-expressions.</p>', etapes: [h`$(5-2)+7$ : l'opération faite <b>en dernier</b> est la racine, donc {{Plus}}.`, h`{{evalue}} et {{nbMoins}} : même structure, seule la façon de combiner change.`, h`{{oppose}} : $-(a+b) = (-a)+(-b)$, et $-(a-b) = b-a$ : on <b>échange</b> les deux côtés, sans soustraction supplémentaire.`, h`{{sansMoins (Moins a b)}} : $a - b = a + (-b)$. On enlève d'abord les moins de {{b}}, puis on prend l'opposé : {{oppose}} ne crée aucun {{Moins}} si l'expression n'en contient pas.`, h`Vérification : {{evalue (sansMoins ex1)}} vaut encore 10.`], retenir: h`<p>Une fonction {{Calc -> Calc}} doit <b>reconstruire</b> : n'oublie pas les constructeurs à droite du {{=}}.</p>` },
    'simplifier': { but: '<p>Du calcul formel en quelques lignes.</p>', methode: '<p>Traduire chaque règle de calcul par une équation.</p>', etapes: [h`{{image}} : {{X}} vaut {{x}}, les constantes ne bougent pas.`, h`{{deriv}} : $(fg)' = f'g + fg'$.`, h`{{simp}} : on simplifie d'abord les morceaux ({{simp f}}, {{simp g}}), ensuite {{som}} et {{prod}} regardent les formes obtenues. Dans l'autre ordre, on manquerait des simplifications.`, h`Ordre des équations : les cas particuliers (0, 1) avant le cas général.`, h`$(3x^2 + 5)' = 3(x + x)$ : {{Prod (Cst 3) (Som X X)}}. En 2 : $3 \times 4 = 12$.`], retenir: '<p>Simplifier = <b>de bas en haut</b> : les sous-expressions d\'abord.</p>' },
    'instances': { but: '<p>Donner un sens à ==, &lt;= et show pour son propre type.</p>', methode: h`<p>{{instance Classe Type where}}, puis les méthodes minimales, décalées vers la droite.</p>`, etapes: [h`{{show}} renvoie une {{String}} : on assemble avec {{++}}, et la valeur est convertie par {{show v}}.`, h`Le motif {{Carte v _}} ignore la couleur : deux 7 sont « égaux ».`, h`{{maximum}} utilise {{Ord}} : 9 de pique.`, h`Pour les listes, il faut que les éléments soient affichables : contrainte {{Affichable a =>}}. {{etiquette}} à droite est celle du type {{a}}.`], retenir: h`<p>Minimum à écrire : {{==}} ({{Eq}}), {{<=}} ({{Ord}}), {{show}} ({{Show}}).</p>` },
    'assoc': { but: '<p>Réaliser un dictionnaire avec des listes de couples.</p>', methode: h`<p>Motif {{((k, v):d)}}, et deux gardes : c'est la bonne clé, ou pas.</p>`, etapes: [h`{{chercher}} : la clé peut manquer, donc {{Maybe v}}. (C'est {{lookup}} du Prelude.)`, h`{{ajouter}} : si la clé est trouvée on remplace et on <b>s'arrête</b> ; si on arrive au bout, on ajoute.`, h`Seule la clé a besoin de {{Eq}} : aucune contrainte sur {{v}}.`, h`{{compter}} : un {{foldr}} dont le résultat est un dictionnaire ; on regarde l'ancien compte, on met le nouveau.`], retenir: h`<p>Accumuler dans un fold n'importe quel type : un nombre, une liste, un dictionnaire…</p>` }
  };

  /* ---- petits arbres d'expression pour le générateur ---- */
  const E = {
    gen(r, d) { if (d === 0 || (d < 2 && r.chance(0.35))) return { n: r.int(1, 9) }; return { o: r.pick(['Add', 'Add', 'Mul']), a: E.gen(r, d - 1), b: E.gen(r, d - 1) }; },
    hs(e, p) { if (e.n !== undefined) { const s = 'Nb ' + e.n; return p ? '(' + s + ')' : s; } const s = `${e.o} ${E.hs(e.a, 1)} ${E.hs(e.b, 1)}`; return p ? '(' + s + ')' : s; },
    val(e) { return e.n !== undefined ? e.n : e.o === 'Add' ? E.val(e.a) + E.val(e.b) : E.val(e.a) * E.val(e.b); },
    tex(e, p) { return e.n !== undefined ? String(e.n) : e.o === 'Add' ? (p ? '(' : '') + E.tex(e.a) + ' + ' + E.tex(e.b) + (p ? ')' : '') : E.tex(e.a, 1) + ' \\times ' + E.tex(e.b, 1); },
    nbs(e) { return e.n !== undefined ? 1 : E.nbs(e.a) + E.nbs(e.b); }, h(e) { return e.n !== undefined ? 0 : 1 + Math.max(E.h(e.a), E.h(e.b)); },
    steps(e, o) { if (e.n === undefined) { E.steps(e.a, o); E.steps(e.b, o); o.push(h`{{valeur (${E.hs(e)})}} = $${E.val(e.a)} ${e.o === 'Add' ? '+' : '\\times'} ${E.val(e.b)} = ${E.val(e)}$.`); } return o; }
  };
  const generateurs = {
    exprEval: { title: 'Lire et évaluer une expression', diff: 1, make(r) {
      let e; do e = E.gen(r, 3); while (E.nbs(e) < 4 || E.nbs(e) > 6);
      return { enonce: h`<p>Avec le type {{Expr}} du cours ({{Nb}}, {{Add}}, {{Mul}}), on donne :</p>
~~~
e1 :: Expr
e1 = ${E.hs(e)}
~~~
<ol><li>Écris l'expression mathématique correspondante.</li><li>Calcule {{valeur e1}}.</li><li>On définit {{compte}} ci-dessous. Que calcule-t-elle, et que vaut {{compte e1}} ?</li></ol>
~~~
compte :: Expr -> Int
compte (Nb _)    = 1
compte (Add a b) = compte a + compte b
compte (Mul a b) = compte a + compte b
~~~`,
        correction: h`<ol><li>$${E.tex(e)}$</li><li>{{valeur e1 ==> ${E.val(e)}}}</li><li>Le nombre de <b>feuilles</b> (de nombres écrits) : {{compte e1 ==> ${E.nbs(e)}}}</li></ol>`,
        detail: { but: '<p>Passer du constructeur à l\'opération, puis évaluer.</p>', methode: '<p>Le constructeur le plus extérieur est la dernière opération effectuée. On évalue les sous-expressions d\'abord.</p>', etapes: E.steps(e, []).concat([h`{{compte}} ajoute 1 par {{Nb}} rencontré : ${E.nbs(e)}.`]), retenir: h`<p>{{Mul (Add a b) c}} se lit $(a+b) \times c$ : les parenthèses de Haskell donnent la structure, pas besoin de priorités.</p>` } };
    } },
    ordre: { title: 'Ordre et égalité dérivés', diff: 2, make(r) {
      const a = r.int(1, 9), b = r.int(1, 9), c = r.int(1, 9), d = r.int(1, 5);
      const C = { Attente: 0, Points: 1, Bonus: 2 }, w = v => v[0] + v.slice(1).map(x => ' ' + x).join('');
      const V = r.shuffle([['Attente'], ['Points', a], ['Points', b], ['Bonus', c, d], ['Bonus', c, r.int(1, 5)], ['Points', c]]);
      const cmp = (x, y) => { if (C[x[0]] !== C[y[0]]) return C[x[0]] - C[y[0]]; for (let i = 1; i < x.length; i++) if (x[i] !== y[i]) return x[i] - y[i]; return 0; };
      const Q = [[V[0], V[1]], [V[2], V[3]], [V[4], V[5]]].map(([x, y]) => [x, y, r.pick(['<', '>=', '=='])]);
      const res = (x, y, o) => { const k = cmp(x, y); return (o === '<' ? k < 0 : o === '>=' ? k >= 0 : k === 0) ? 'True' : 'False'; };
      const mx = V.slice(0, 4).reduce((m, x) => (cmp(x, m) > 0 ? x : m));
      return { enonce: h`~~~
data Score = Attente | Points Int | Bonus Int Int
  deriving (Eq, Ord, Show)
~~~
<p>Évalue :</p><ol>${Q.map(([x, y, o]) => h`<li>{{${w(x)} ${o} ${w(y)}}}</li>`).join('')}<li>{{maximum [${V.slice(0, 4).map(w).join(', ')}]}}</li></ol>`,
        correction: '<ol>' + Q.map(([x, y, o]) => h`<li>{{${w(x)} ${o} ${w(y)} ==> ${res(x, y, o)}}}</li>`).join('') + h`<li>{{maximum [${V.slice(0, 4).map(w).join(', ')}] ==> ${w(mx)}}}</li></ol>`,
        detail: { but: '<p>Appliquer la règle de l\'ordre dérivé.</p>', methode: h`<p>D'abord les constructeurs, dans l'ordre d'écriture : {{Attente}} &lt; {{Points}} &lt; {{Bonus}}. À constructeur égal, les arguments de gauche à droite.</p>`,
          etapes: Q.map(([x, y, o]) => h`{{${w(x)}}} et {{${w(y)}}} : ` + (x[0] !== y[0] ? h`constructeurs différents, {{${cmp(x, y) < 0 ? x[0] : y[0]}}} est le plus petit` : cmp(x, y) === 0 ? 'identiques' : h`même constructeur, on compare les arguments : {{${w(cmp(x, y) < 0 ? x : y)}}} est la plus petite`) + h`. Donc {{${o}}} donne ${res(x, y, o)}.`),
          retenir: h`<p>{{Points 9 < Bonus 1 1}} : la valeur des arguments ne compte que si les constructeurs sont les mêmes.</p>` } };
    } },
    maybeCalc: { title: 'Calculer avec Maybe', diff: 2, make(r) {
      const n = r.int(20, 60), x = r.chance(0.25) ? 0 : r.int(2, 6), y = r.chance(0.25) ? 0 : r.int(2, 4), i = r.int(0, 5), xs = Array.from({ length: 4 }, () => r.int(1, 9));
      const q = x ? Math.floor(n / x) : null, z = q !== null && y ? Math.floor(q / y) : null, el = i < 4 ? xs[i] : null, J = v => (v === null ? 'Nothing' : 'Just ' + v);
      return { enonce: h`~~~
quotient :: Int -> Int -> Maybe Int
quotient _ 0 = Nothing
quotient a b = Just (a ´div´ b)

puis :: Maybe a -> (a -> Maybe b) -> Maybe b
puis Nothing  _ = Nothing
puis (Just v) f = f v

acces :: [a] -> Int -> Maybe a
acces xs i
  | i >= 0 && i < length xs = Just (xs !! i)
  | otherwise               = Nothing
~~~
<p>Évalue :</p><ol><li>{{quotient ${n} ${x}}}</li><li>{{quotient ${n} ${x} ´puis´ (\q -> quotient q ${y})}}</li><li>{{acces [${xs}] ${i}}}</li></ol>`,
        correction: h`<ol><li>{{quotient ${n} ${x} ==> ${J(q)}}}</li><li>{{quotient ${n} ${x} ´puis´ (\q -> quotient q ${y}) ==> ${J(z)}}}</li><li>{{acces [${xs}] ${i} ==> ${J(el)}}}</li></ol>`,
        detail: { but: '<p>Suivre une valeur qui peut être absente.</p>', methode: h`<p>À chaque étape : a-t-on {{Just}} quelque chose, ou {{Nothing}} ? {{Nothing}} se propage jusqu'au bout.</p>`,
          etapes: [x ? h`${n} divisé par ${x} : quotient ${q}, d'où {{Just ${q}}}.` : h`Diviseur nul : première équation, {{Nothing}}.`, x ? (y ? h`{{puis}} donne {{q}} = ${q} à la fonction : {{quotient ${q} ${y}}} = {{${J(z)}}}.` : h`{{quotient ${q} 0}} = {{Nothing}} : la seconde division échoue.`) : h`Le premier calcul a échoué : la fonction n'est même pas appelée, {{Nothing}}.`, el === null ? h`L'indice ${i} dépasse 3, le dernier indice valide : {{Nothing}}.` : h`Indice ${i} (à partir de 0) : {{Just ${el}}}.`],
          retenir: h`<p>Le résultat garde le constructeur : on écrit {{Just 5}}, pas {{5}}.</p>` } };
    } }
  };

  const plan = { intro: '<p>Quand un problème parle d\'objets (formes, expressions, voyageurs…), on commence par <b>modéliser</b> : le bon type rend les fonctions presque automatiques.</p>', etapes: [
    { titre: 'Choisir le type', faire: h`<p>{{type}} pour renommer ; {{data}} avec {{|}} s'il y a plusieurs formes ; un record s'il y a plusieurs champs.</p>`, questions: ['Combien de formes différentes ?', 'Que contient chaque forme ?', 'Une forme contient-elle le même type (récursif) ?'] },
    { titre: 'Ajouter les classes', faire: h`<p>{{deriving (Eq, Show)}} par défaut ; {{Ord}}, {{Enum}} au besoin ; instance à la main si l'égalité ou l'affichage est particulier.</p>` },
    { titre: 'Écrire le squelette de la fonction', faire: '<p>Signature, puis une équation par constructeur, avec des noms pour les composants.</p>', questions: ['Ai-je traité tous les constructeurs ?', 'Les parenthèses sont-elles là ?'] },
    { titre: 'Compléter chaque équation', faire: '<p>Un appel récursif par composant récursif, puis combiner. Si le résultat est du même type, je reconstruis avec un constructeur.</p>' },
    { titre: 'Tester et prouver', faire: '<p>Un exemple par constructeur. Preuve : induction structurelle, mêmes cas que la fonction.</p>' }
  ] };
  const methodes = [
    { title: 'Modéliser une situation par un type', cas: '« Définir un type permettant de représenter… »', debut: 'Je compte les formes possibles : une forme = un constructeur',
      etapes: ['Une seule forme, juste un nom plus parlant : <code>type</code>.', h`Plusieurs formes : {{data T = A … | B … | C …}}.`, 'Sous chaque constructeur, les données qu\'il transporte.', h`Plusieurs champs du même type : un record, pour ne pas les confondre.`, h`{{deriving (Eq, Show)}}.`],
      exemple: { enonce: '<p>Un moyen de paiement : espèces, carte (numéro) ou chèque (banque, numéro). Écrire une fonction qui en donne une description.</p>', solution: h`~~~
data Paiement = Especes | CarteB Int | Cheque String Int
  deriving (Eq, Show)

decrire :: Paiement -> String
decrire Especes      = "espèces"
decrire (CarteB n)   = "carte " ++ show n
decrire (Cheque b _) = "chèque " ++ b

> decrire (CarteB 42) ==> "carte 42"
~~~` }, pieges: ['Oublier le constructeur : une valeur n\'est jamais « juste un Int ».', 'Une minuscule au début d\'un constructeur.'] },
    { title: 'Écrire une fonction sur un type récursif', cas: 'Un type data contient lui-même (expression, entier de Peano, arbre)', debut: 'J\'écris une équation par constructeur', gen: 'exprEval',
      etapes: ['Constructeurs de base : résultat direct.', 'Constructeurs récursifs : un appel par composant récursif.', 'Je combine les résultats.', 'Même type en sortie : je reconstruis.'],
      exemple: { enonce: h`<p>Remplacer chaque nombre d'une {{Expr}} par son double.</p>`, solution: h`~~~
doubleNb :: Expr -> Expr
doubleNb (Nb n)    = Nb (2 * n)
doubleNb (Add a b) = Add (doubleNb a) (doubleNb b)
doubleNb (Mul a b) = Mul (doubleNb a) (doubleNb b)

> doubleNb (Add (Nb 1) (Nb 3)) ==> Add (Nb 2) (Nb 6)
~~~` }, pieges: ['Un seul appel récursif alors qu\'il y a deux sous-expressions.', h`{{f Add a b}} sans parenthèses : trois arguments au lieu d'un.`] },
    { title: 'Gérer un échec avec Maybe', cas: 'La fonction n\'a pas toujours de réponse (liste vide, clé absente, division par 0)', debut: h`Le résultat devient {{Maybe b}} ; j'écris d'abord les cas {{Nothing}}`, gen: 'maybeCalc',
      etapes: ['Cas d\'échec : <code>Nothing</code>.', h`Cas normaux : {{Just résultat}}.`, h`Pour utiliser le résultat d'un tel appel : {{case … of Nothing -> … ; Just v -> …}}.`],
      exemple: { enonce: '<p>La position d\'un élément dans une liste, si elle existe.</p>', solution: h`~~~
position :: Eq a => a -> [a] -> Maybe Int
position _ [] = Nothing
position x (y:ys)
  | x == y    = Just 0
  | otherwise = case position x ys of
      Nothing -> Nothing
      Just i  -> Just (i + 1)

> position 'n' "banane" ==> Just 2
> position 'z' "banane" ==> Nothing
~~~` }, pieges: [h`{{1 + position x ys}} : on n'additionne pas un {{Int}} et un {{Maybe Int}}.`] },
    { title: 'Écrire une instance de classe', cas: '« Rendre le type instance de… », égalité ou ordre particulier', debut: h`{{instance Classe Type where}}, puis la méthode minimale`, gen: 'ordre',
      etapes: [h`{{Eq}} : {{==}}. {{Ord}} : {{<=}}. {{Show}} : {{show}}.`, 'Type paramétré : parenthèses autour du type, contrainte sur le paramètre.', 'Les définitions sont décalées sous <code>instance</code>, sans signature.', h`{{Ord}} exige une instance {{Eq}}.`],
      exemple: { enonce: h`<p>Comparer des {{Livre}} par nombre de pages.</p>`, solution: h`~~~
instance Ord Livre where
  a <= b = pages a <= pages b

> titre (maximum [Livre "A" 100, Livre "B" 250]) ==> "B"
~~~` }, pieges: [h`{{instance Show Arbre a}} au lieu de {{instance Show a => Show (Arbre a)}}.`] }
  ];
  const reperes = [
    { etape: 1, si: '« est soit… soit… »', alors: h`{{data}} avec {{|}}` },
    { etape: 1, si: '« est composé de… et de… »', alors: 'un seul constructeur à plusieurs arguments, ou un record' },
    { etape: 1, si: 'une définition qui se cite elle-même (« une expression est … deux expressions »)', alors: h`un {{data}} récursif` },
    { etape: 1, si: '« liste de couples clé-valeur », « matrice »', alors: h`un synonyme paramétré {{type}}` },
    { etape: 2, si: h`il faut écrire {{x == y}} ou {{elem}} sur le type`, alors: h`{{deriving Eq}}` },
    { etape: 2, si: h`il faut {{maximum}}, trier, {{<}}`, alors: h`{{deriving (Eq, Ord)}}, en écrivant les constructeurs dans l'ordre croissant` },
    { etape: 2, si: 'deux écritures différentes doivent être égales (fractions, unités)', alors: h`une instance {{Eq}} écrite à la main` },
    { etape: 3, si: 'plusieurs constructeurs donnent la même réponse', alors: h`une dernière équation avec {{_}}, ou une comparaison grâce à {{Ord}}` },
    { etape: 3, si: h`<i>Constructor should have 2 arguments, but has been given none</i>`, alors: h`des parenthèses oubliées autour du motif` },
    { etape: 4, si: 'le résultat est du <b>même type</b> que l\'argument', alors: 'chaque équation doit contenir un constructeur à droite' },
    { etape: 4, si: 'compter, sommer', alors: h`base 0 ou 1, puis {{+}} entre les appels récursifs` },
    { etape: 4, si: 'une transformation à refaire jusqu\'à stabilité (simplifier)', alors: 'traiter les sous-expressions d\'abord, puis la racine' },
    { etape: 5, si: h`<i>No instance for (Show …)</i>`, alors: h`ajouter {{deriving Show}}` },
    { etape: 5, si: '« montrer que pour toute expression… »', alors: 'induction structurelle : un cas par constructeur' }
  ];

  L2.chapter('progfonc', 'types', {
    intro: '<p>Créer ses propres types permet de décrire un problème avec ses mots : une direction, une forme, une expression. En Haskell, <b>la forme du type dicte la forme des fonctions</b> : une équation par constructeur, un appel récursif par composant récursif.</p>',
    cours, fiche, exercices, details, generateurs, methodes, plan, reperes
  });
})();
