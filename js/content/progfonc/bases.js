/* Programmation fonctionnelle (Haskell) — Chapitre 1 : Premiers pas en Haskell
   Tout le code est testé par tools/verif-haskell.js. */
(function () {
  'use strict';
  const h = L2.hs;
  const sl = a => '[' + a.join(',') + ']';            // liste d'entiers → texte Haskell
  const par = n => (n < 0 ? '(' + n + ')' : String(n)); // négatif entre parenthèses
  const fdiv = (a, b) => Math.floor(a / b), fmod = (a, b) => a - b * fdiv(a, b);

  /* ======================= Cours ======================= */
  const cours = [
    { t: 'h', title: 'La programmation fonctionnelle' },
    { t: 'def', title: 'Programme fonctionnel', body: h`
      <p>Un <b>programme fonctionnel</b> est un ensemble de <b>définitions de fonctions</b> ; l'exécuter, c'est <b>évaluer une expression</b>.
      On décrit <i>ce qu'est</i> le résultat, pas la suite d'instructions qui le fabrique.</p>
      <table class="t"><tr><th></th><th>Impératif (Python, C)</th><th>Fonctionnel (Haskell)</th></tr>
      <tr><td>Brique de base</td><td>l'instruction, l'affectation</td><td>la fonction, l'expression</td></tr>
      <tr><td>Variable</td><td>une case qui change de valeur</td><td>un nom donné <b>une fois pour toutes</b></td></tr>
      <tr><td>Répéter</td><td>boucles <code>for</code>, <code>while</code></td><td><b>récursivité</b>, fonctions sur les listes</td></tr></table>` },
    { t: 'def', title: 'Fonction pure, transparence référentielle', body: h`
      <p>Une fonction est <b>pure</b> si son résultat ne dépend que de ses arguments et si elle ne modifie rien d'autre (aucun <b>effet de bord</b>).</p>
      <p>Conséquence, la <b>transparence référentielle</b> : on peut toujours remplacer une expression par sa valeur. C'est ce qui permet de raisonner sur un programme comme sur une égalité mathématique.</p>` },
    { t: 'rem', title: 'Les quatre mots-clés sur Haskell', body: h`
      <ul><li><b>Fonctionnel</b> : une fonction est une valeur comme une autre (on peut la passer en argument, la renvoyer).</li>
      <li><b>Pur</b> : pas d'affectation, pas d'effet de bord.</li>
      <li><b>Paresseux</b> : une expression n'est calculée que si l'on a besoin de sa valeur.</li>
      <li><b>Typé statiquement</b> : tous les types sont vérifiés <b>avant</b> l'exécution, et le compilateur sait les deviner (<b>inférence</b>).</li></ul>` },
    { t: 'ex', title: 'La paresse en action', body: h`
      ~~~
      infini :: Integer -> Integer
      infini n = infini (n + 1)

      oublier :: a -> Integer
      oublier x = 0

      > oublier (infini 1) ==> 0
      > take 3 [10..] ==> [10,11,12]
      ~~~
      <p>Évaluer {{infini 1}} seul ne s'arrête jamais. Mais {{oublier}} n'utilise pas son argument : il n'est <b>jamais calculé</b>. De même, {{[10..]}} est une liste infinie dont on ne fabrique que les trois premiers éléments.</p>` },
    { t: 'meth', title: 'Travailler avec GHCi', body: h`
      <p>On écrit les définitions dans un fichier {{essai.hs}}, puis on les essaie dans l'interprète GHCi.</p>
      <table class="t"><tr><th>Commande</th><th>Effet</th></tr>
      <tr><td>{{:load essai.hs}} ({{:l}})</td><td>charge le fichier</td></tr>
      <tr><td>{{:reload}} ({{:r}})</td><td>recharge après modification</td></tr>
      <tr><td>{{:type expr}} ({{:t}})</td><td>affiche le type d'une expression</td></tr>
      <tr><td>{{:quit}} ({{:q}})</td><td>quitte</td></tr></table>
      <p>Dans tout le cours, « {{> expr ==> valeur}} » se lit : « si je tape {{expr}} dans GHCi, il répond {{valeur}} ».</p>` },

    { t: 'h', title: 'Types de base, listes et tuples' },
    { t: 'def', title: 'Types de base', body: h`
      <table class="t"><tr><th>Type</th><th>Valeurs</th><th>À savoir</th></tr>
      <tr><td>{{Int}}</td><td>entiers bornés (64 bits)</td><td>rapide, mais peut déborder</td></tr>
      <tr><td>{{Integer}}</td><td>entiers <b>sans limite</b></td><td>exact</td></tr>
      <tr><td>{{Float}}, {{Double}}</td><td>décimaux approchés</td><td>ne jamais tester l'égalité</td></tr>
      <tr><td>{{Bool}}</td><td>{{True}}, {{False}}</td><td>{{&&}} (et), {{||}} (ou), {{not}} (non)</td></tr>
      <tr><td>{{Char}}</td><td>{{'a'}}, {{'7'}}, {{' '}}</td><td><b>apostrophes</b> simples</td></tr>
      <tr><td>{{String}}</td><td>{{"abc"}}</td><td>guillemets ; c'est exactement {{[Char]}}</td></tr></table>` },
    { t: 'prop', title: 'Division entière et division réelle', body: h`
      <ul><li>{{div}} et {{mod}} : quotient et reste sur les <b>entiers</b>. On les écrit entre accents graves pour les placer au milieu.</li>
      <li>{{/}} : division sur les <b>décimaux</b>, refusée sur des {{Int}} ou {{Integer}}.</li>
      <li>{{fromIntegral}} convertit un entier en décimal quand on a besoin de {{/}}.</li></ul>
      ~~~
      > 17 ´div´ 5 ==> 3
      > 17 ´mod´ 5 ==> 2
      > 7 / 2 ==> 3.5
      > fromIntegral (length "abc") / 2 ==> 1.5
      ~~~` },
    { t: 'warn', title: 'Comparer des décimaux', body: h`
      <p>Les {{Double}} sont arrondis : on compare à une précision près.</p>
      ~~~
      presqueEgal :: Double -> Double -> Bool
      presqueEgal x y = abs (x - y) < 1e-9

      > 0.1 + 0.2 == 0.3 ==> False
      > presqueEgal (0.1 + 0.2) 0.3 ==> True
      ~~~` },
    { t: 'def', title: 'Liste', body: h`
      <p>Une <b>liste</b> est une suite d'éléments <b>tous du même type</b>. Le type « liste de {{a}} » s'écrit {{[a]}}.</p>
      <ul><li>{{[]}} est la liste vide ;</li>
      <li>{{x : xs}} ajoute l'<b>élément</b> {{x}} en tête de la liste {{xs}} ;</li>
      <li>{{xs ++ ys}} met bout à bout deux <b>listes</b> ;</li>
      <li>{{xs !! i}} donne l'élément d'indice {{i}} (on compte <b>à partir de 0</b>).</li></ul>
      ~~~
      > 1 : [2,3] ==> [1,2,3]
      > [1,2] ++ [3] ==> [1,2,3]
      > [10,20,30] !! 1 ==> 20
      > 'b' : "on" ==> "bon"
      > [1,4..15] ==> [1,4,7,10,13]
      > [5,4..1] ==> [5,4,3,2,1]
      ~~~` },
    { t: 'rem', title: 'Ce qu\'est vraiment une liste', body: h`
      <p>{{[1,2,3]}} n'est qu'une écriture commode de {{1 : 2 : 3 : []}}. Toute liste est donc soit <b>vide</b>, soit de la forme <b>tête : reste</b>. C'est sur ces deux cas que reposera toute la récursivité du chapitre 2.</p>
      {{(1 : 2 : 3 : []) == [1,2,3] ==> True}}` },
    { t: 'def', title: 'Tuple', body: h`
      <p>Un <b>tuple</b> regroupe un nombre <b>fixé</b> de valeurs, de types <b>éventuellement différents</b>. {{fst}} et {{snd}} donnent les composantes d'un <b>couple</b> (pas d'un triplet).</p>
      ~~~
      > fst ("Ada", 36) ==> "Ada"
      > snd ("Ada", 36) ==> 36
      ~~~
      <table class="t"><tr><th></th><th>Liste {{[a]}}</th><th>Tuple {{(a, b)}}</th></tr>
      <tr><td>Longueur</td><td>quelconque</td><td>fixée par le type</td></tr>
      <tr><td>Types</td><td>tous identiques</td><td>peuvent différer</td></tr></table>` },

    { t: 'h', title: 'Définir une fonction : if, gardes, where, let' },
    { t: 'def', title: 'Définition et appel', body: h`
      <p>On écrit le nom, les arguments <b>séparés par des espaces</b>, puis {{=}} et l'expression résultat. L'appel se fait de la même façon, <b>sans parenthèses ni virgules</b>.</p>
      ~~~
      aire :: Double -> Double -> Double
      aire longueur largeur = longueur * largeur

      > aire 3 4 ==> 12.0
      ~~~
      <p>Un nom de fonction ou de variable commence par une <b>minuscule</b>. La majuscule est réservée aux types et aux constructeurs ({{Int}}, {{True}}).</p>` },
    { t: 'prop', title: 'Priorités', body: h`
      <p>De la plus forte à la plus faible :</p>
      <table class="t"><tr><th>Force</th><th>Opération</th></tr>
      <tr><td><b>1</b></td><td><b>application de fonction</b> : {{f x}}</td></tr>
      <tr><td>2</td><td>{{.}} (composition), {{!!}}</td></tr>
      <tr><td>3</td><td>{{^}}</td></tr><tr><td>4</td><td>{{*}} {{/}} {{´div´}} {{´mod´}}</td></tr><tr><td>5</td><td>{{+}} {{-}}</td></tr>
      <tr><td>6</td><td>{{:}} {{++}}</td></tr><tr><td>7</td><td>{{==}} {{/=}} {{<}} {{<=}} {{>}} {{>=}} {{´elem´}}</td></tr>
      <tr><td>8</td><td>{{&&}} puis {{||}}</td></tr><tr><td>9</td><td>{{$}}</td></tr></table>
      ~~~
      carre :: Integer -> Integer
      carre x = x * x

      > carre 3 + 1 ==> 10
      > carre (3 + 1) ==> 16
      ~~~
      <p><mark>{{carre 3 + 1}} se lit {{(carre 3) + 1}}</mark> : l'application passe toujours en premier.</p>` },
    { t: 'warn', title: 'Trois oublis de parenthèses', body: h`
      <ul><li><b>Argument composé</b> : {{f (x + 1)}}, pas {{f x + 1}} ; {{f (g x)}}, pas {{f g x}} (qui donne <b>deux</b> arguments à {{f}}).</li>
      <li><b>Nombre négatif</b> : {{carre (-3)}}, pas {{carre -3}} (lu comme une soustraction).</li>
      <li><b>Motif</b> : {{f (x:xs) = …}}, pas {{f x:xs = …}}.</li></ul>` },
    { t: 'def', title: 'if … then … else', body: h`
      <p>C'est une <b>expression</b> : elle a une valeur. Le {{else}} est donc <b>obligatoire</b>, et les deux branches ont le <b>même type</b>.</p>
      ~~~
      valeurAbsolue :: Integer -> Integer
      valeurAbsolue n = if n >= 0 then n else -n
      ~~~` },
    { t: 'def', title: 'Gardes', body: h`
      <p>Dès qu'il y a plus de deux cas, on utilise des <b>gardes</b> : des conditions essayées <b>de haut en bas</b>, la première vraie l'emporte. {{otherwise}} vaut {{True}} et ramasse tous les cas restants.</p>
      ~~~
      mention :: Double -> String
      mention note
        | note < 10 = "ajourné"
        | note < 12 = "passable"
        | note < 14 = "assez bien"
        | note < 16 = "bien"
        | otherwise = "très bien"

      > mention 13.5 ==> "assez bien"
      ~~~
      <p>Pas de signe {{=}} après {{mention note}} : il se place après <b>chaque condition</b>.</p>` },
    { t: 'def', title: 'Définitions locales : where et let', body: h`
      <p>Pour nommer un calcul intermédiaire (et ne le faire qu'une fois) :</p>
      <ul><li>{{where}}, placé <b>après</b> le résultat, visible dans <b>toutes les gardes</b> ;</li>
      <li>{{let … in …}}, une <b>expression</b> utilisable n'importe où.</li></ul>
      ~~~
      corpulence :: Double -> Double -> String
      corpulence poids taille
        | imc < 18.5 = "maigreur"
        | imc < 25   = "normal"
        | otherwise  = "surpoids"
        where imc = poids / taille ^ 2

      hypotenuse :: Double -> Double -> Double
      hypotenuse a b = let s = a * a + b * b in sqrt s

      > corpulence 70 1.75 ==> "normal"
      > hypotenuse 3 4 ==> 5.0
      ~~~` },
    { t: 'def', title: 'case … of', body: h`
      <p>Choisit selon la <b>forme</b> d'une valeur. {{_}} signifie « n'importe quoi d'autre ».</p>
      ~~~
      jour :: Int -> String
      jour n = case n of
        6 -> "samedi"
        7 -> "dimanche"
        _ -> "semaine"

      > jour 7 ==> "dimanche"
      ~~~` },
    { t: 'warn', title: 'L\'indentation compte', body: h`
      <p>Les lignes d'un même bloc ({{where}}, {{let}}, {{case}}) commencent à la <b>même colonne</b>. La suite d'une définition est toujours <b>décalée vers la droite</b> par rapport à son début. Utilise des espaces, jamais de tabulations.</p>` },
    { t: 'meth', title: 'Évaluer par substitution', body: h`
      <p>On remplace un appel par le <b>corps</b> de la fonction, où les paramètres sont remplacés par les arguments, puis on simplifie. C'est ce qu'on attend quand un énoncé demande de « dérouler » un calcul.</p>
      ~~~
      double :: Integer -> Integer
      double x = x + x

      quadruple :: Integer -> Integer
      quadruple x = double (double x)
      ~~~
      ~~~x
      quadruple 5
        = double (double 5)          -- définition de quadruple
        = double 5 + double 5        -- définition de double (appel extérieur)
        = (5 + 5) + (5 + 5)          -- définition de double
        = 20
      ~~~` },

    { t: 'h', title: 'Signatures, polymorphisme, composition' },
    { t: 'def', title: 'Signature', body: h`
      <p>{{f :: A -> B -> C}} se lit : « {{f}} prend un {{A}}, puis un {{B}}, et renvoie un {{C}} ». <mark>Le type placé <b>après la dernière flèche</b> est celui du résultat</mark>, tous les autres sont ceux des arguments.</p>
      <p>Écris <b>toujours</b> la signature avant le corps : elle oblige à préciser ce que fait la fonction, et rend les messages d'erreur lisibles.</p>` },
    { t: 'def', title: 'Type polymorphe', body: h`
      <p>Une <b>variable de type</b> (en minuscule : {{a}}, {{b}}) représente n'importe quel type. Une même lettre désigne toujours le même type.</p>
      ~~~
      echanger :: (a, b) -> (b, a)
      echanger (x, y) = (y, x)

      > echanger (1, "un") ==> ("un",1)
      > :type head
      head :: [a] -> a
      > :type fst
      fst :: (a, b) -> a
      ~~~` },
    { t: 'def', title: 'Composition', body: h`
      <p>{{(f . g) x}} vaut {{f (g x)}} : on applique d'abord {{g}} (la plus <b>à droite</b>), puis {{f}}. C'est le $f \circ g$ des mathématiques.</p>
      ~~~
      impair :: Integer -> Bool
      impair = not . even

      dernier :: [a] -> a
      dernier = head . reverse

      > impair 7 ==> True
      > dernier "Haskell" ==> 'l'
      > :type (.)
      (.) :: (b -> c) -> (a -> b) -> a -> c
      ~~~` },
    { t: 'def', title: 'L\'opérateur $', body: h`
      <p>{{f $ x}} vaut {{f x}}, mais {{$}} a la priorité la plus faible : tout ce qui est à sa droite est calculé avant. Il sert à <b>économiser des parenthèses</b>.</p>
      ~~~
      > sum (take 3 (reverse [1,2,3,4,5])) ==> 12
      > sum $ take 3 $ reverse [1,2,3,4,5] ==> 12
      ~~~` },
    { t: 'def', title: 'Opérateurs et fonctions', body: h`
      <ul><li>Entre <b>accents graves</b>, une fonction de deux arguments s'écrit au milieu : {{17 ´div´ 5}} est {{div 17 5}}.</li>
      <li>Entre <b>parenthèses</b>, un opérateur redevient une fonction ordinaire : {{(+) 2 3 ==> 5}}.</li>
      <li>On peut définir les siens :</li></ul>
      ~~~
      (+/-) :: Integer -> Integer -> (Integer, Integer)
      x +/- y = (x + y, x - y)

      > 10 +/- 3 ==> (13,7)
      ~~~` },

    { t: 'h', title: 'Fonctions utiles du Prelude' },
    { t: 'prop', title: 'Découper une liste', body: h`
      <table class="t"><tr><th>Fonction</th><th>Résultat</th><th>Exemple</th></tr>
      <tr><td>{{head}}</td><td>premier élément</td><td>{{head [4,5,6] ==> 4}}</td></tr>
      <tr><td>{{tail}}</td><td>tout sauf le premier</td><td>{{tail [4,5,6] ==> [5,6]}}</td></tr>
      <tr><td>{{last}}</td><td>dernier élément</td><td>{{last [4,5,6] ==> 6}}</td></tr>
      <tr><td>{{init}}</td><td>tout sauf le dernier</td><td>{{init [4,5,6] ==> [4,5]}}</td></tr>
      <tr><td>{{take n}}</td><td>les {{n}} premiers</td><td>{{take 2 [4,5,6] ==> [4,5]}}</td></tr>
      <tr><td>{{drop n}}</td><td>sans les {{n}} premiers</td><td>{{drop 2 [4,5,6] ==> [6]}}</td></tr></table>` },
    { t: 'prop', title: 'Interroger, combiner', body: h`
      <table class="t"><tr><th>Fonction</th><th>Exemple</th></tr>
      <tr><td>{{length}}</td><td>{{length "abcd" ==> 4}}</td></tr>
      <tr><td>{{null}} (liste vide ?)</td><td>{{null [] ==> True}}</td></tr>
      <tr><td>{{elem}} (appartenance)</td><td>{{3 ´elem´ [1,2,3] ==> True}}</td></tr>
      <tr><td>{{reverse}}</td><td>{{reverse "roc" ==> "cor"}}</td></tr>
      <tr><td>{{sum}}, {{product}}</td><td>{{product [1,2,3,4] ==> 24}}</td></tr>
      <tr><td>{{maximum}}, {{minimum}}</td><td>{{maximum [3,9,2] ==> 9}}</td></tr>
      <tr><td>{{zip}} (couples)</td><td>{{zip [1,2,3] "ab" ==> [(1,'a'),(2,'b')]}}</td></tr>
      <tr><td>{{even}}, {{odd}}</td><td>{{even 10 ==> True}}</td></tr>
      <tr><td>{{succ}}, {{pred}}</td><td>{{succ 'a' ==> 'b'}}</td></tr></table>
      <p>{{sort}} (trier) se trouve dans {{Data.List}}, {{toUpper}} et {{isUpper}} dans {{Data.Char}} : il faut les importer en haut du fichier.</p>
      ~~~x
      import Data.List
      import Data.Char
      ~~~` },
    { t: 'warn', title: 'Fonctions partielles', body: h`
      <p>{{head}}, {{tail}}, {{last}}, {{init}}, {{maximum}} et {{!!}} (indice trop grand) <b>plantent</b> sur la liste vide. {{take}} et {{drop}}, elles, ne plantent jamais.</p>
      ~~~
      > head [] ==> erreur
      > take 10 [1,2] ==> [1,2]
      ~~~` }
  ];

  /* ======================= Fiche ======================= */
  const fiche = [
    { part: '1. Types' },
    { k: 'def', t: 'Types à connaître', prio: true, concl: [
      h`{{Int}} (borné), {{Integer}} (sans limite), {{Double}}, {{Bool}}, {{Char}} (<u>apostrophes</u>), {{String}} = {{[Char]}} (<u>guillemets</u>)`,
      h`<b>Liste</b> {{[a]}} : longueur quelconque, <u>tous les éléments du même type</u>`,
      h`<b>Tuple</b> {{(a, b)}} : longueur <u>fixée</u>, types éventuellement différents ; {{fst}}, {{snd}} pour un couple`] },
    { k: 'warn', t: 'Divisions', concl: [
      h`Entiers : {{x ´div´ y}}, {{x ´mod´ y}} — décimaux : {{x / y}}`,
      h`Diviser une {{length}} : <u>{{fromIntegral}}</u> d'abord`,
      h`Jamais de {{==}} entre {{Double}} : {{abs (x - y) < 1e-9}}`] },
    { part: '2. Écrire une fonction' },
    { k: 'form', t: 'Forme générale', prio: true, hyp: h`Signature, puis gardes de haut en bas, puis {{where}} :`, concl: [
      h`~~~
nature :: Double -> Double -> Double -> String
nature a b c
  | delta > 0  = "deux racines"
  | delta == 0 = "une racine"
  | otherwise  = "aucune racine"
  where delta = b * b - 4 * a * c
~~~`,
      h`Pas de {{=}} sur la première ligne, un {{=}} <u>par garde</u>`,
      h`{{if}} : le {{else}} est <u>obligatoire</u>, mêmes types dans les deux branches`] },
    { k: 'prop', t: 'Priorités', prio: true, concl: [
      h`<u>L'application de fonction passe avant tout</u> : {{f x + 1}} = {{(f x) + 1}}`,
      h`Puis {{.}} — {{^}} — {{*}} {{/}} {{´div´}} — {{+}} {{-}} — {{:}} {{++}} — comparaisons — {{&&}} — {{||}} — {{$}}`,
      h`Parenthèses obligatoires : {{f (x + 1)}}, {{f (g x)}}, {{f (-3)}}, {{f (x:xs)}}`] },
    { k: 'def', t: 'Signature', prio: true, hyp: h`{{f :: A -> B -> C}}`, concl: [
      h`Arguments {{A}} et {{B}}, <u>résultat : le type après la dernière flèche</u>`,
      h`Minuscule ({{a}}, {{b}}) = n'importe quel type (<b>polymorphisme</b>)`] },
    { k: 'form', t: 'Composition et $', concl: [
      h`{{(f . g) x}} = {{f (g x)}} : <u>on commence par la droite</u>`,
      h`{{f $ g $ x}} = {{f (g x)}} : {{$}} remplace une paire de parenthèses`] },
    { part: '3. Listes et Prelude' },
    { k: 'form', t: 'Construire', prio: true, concl: [
      h`{{x : xs}} : <u>un élément</u> devant <u>une liste</u> ; {{xs ++ ys}} : <u>deux listes</u>`,
      h`{{[1,2,3]}} = {{1 : 2 : 3 : []}} ; {{[1,4..15] ==> [1,4,7,10,13]}}`,
      h`{{xs !! i}} : indice à partir de <u>0</u>`] },
    { k: 'form', t: 'Découper', concl: [
      h`{{head}} / {{tail}} : premier / le reste — {{last}} / {{init}} : dernier / le reste`,
      h`{{take n}} / {{drop n}} : garder / enlever les {{n}} premiers`,
      h`{{head []}}, {{maximum []}} : <u>erreur à l'exécution</u>`] },
    { k: 'def', t: 'Vocabulaire', concl: [
      h`<b>Pure</b> : résultat fixé par les arguments, aucun effet de bord`,
      h`<b>Transparence référentielle</b> : une expression peut être remplacée par sa valeur`,
      h`<b>Paresse</b> : on ne calcule que ce qui sert, d'où {{take 3 [1..] ==> [1,2,3]}}`,
      h`<b>Typage statique</b> + <b>inférence</b> : types vérifiés avant exécution, devinés par le compilateur`] }
  ];

  /* ======================= Exercices ======================= */
  const exercices = [
    { id: 'priorites', title: 'Priorités : évaluer une expression', diff: 1, gen: 'evalExpr', enonce: h`
      <p>On donne :</p>
      ~~~
      carre :: Integer -> Integer
      carre x = x * x

      suivant :: Integer -> Integer
      suivant x = x + 1
      ~~~
      <p>Ajoute les parenthèses sous-entendues, puis donne la valeur :</p>
      <ol><li>{{carre 3 + 1}}</li><li>{{carre (suivant 2) * 2}}</li><li>{{suivant 2 ^ 3}}</li><li>{{20 - 3 * 4 ´div´ 5}}</li><li>{{2 + 3 == 5 && not False}}</li></ol>`,
      indication: h`<p>L'application de fonction d'abord, puis {{^}}, puis {{*}} et {{´div´}} de gauche à droite, puis {{+}} et {{-}}.</p>`,
      correction: h`<ol><li>{{(carre 3) + 1 ==> 10}}</li><li>{{(carre (suivant 2)) * 2 ==> 18}}</li><li>{{(suivant 2) ^ 3 ==> 27}}</li>
      <li>{{20 - ((3 * 4) ´div´ 5) ==> 18}}</li><li>{{((2 + 3) == 5) && (not False) ==> True}}</li></ol>` },

    { id: 'types-expr', title: 'Trouver le type d\'une expression', diff: 1, gen: 'typeDe', enonce: h`
      <p>Donne le type de chaque expression, ou explique pourquoi elle est refusée (on prend {{Int}} pour les entiers) :</p>
      <ol><li>{{('a', True)}}</li><li>{{["ab", "cd"]}}</li><li>{{[('x', 1), ('y', 2)]}}</li><li>{{[1, 'a']}}</li><li>{{[head, last]}}</li><li>{{(+ 1)}}, si on l'applique à des {{Int}}</li></ol>`,
      correction: h`<ol><li>{{(Char, Bool)}}</li><li>{{[String]}}, c'est-à-dire {{[[Char]]}}</li><li>{{[(Char, Int)]}}</li>
      <li><b>Refusée</b> : une liste ne contient qu'un seul type.</li><li>{{[[a] -> a]}} : une liste de <b>fonctions</b> qui ont toutes le même type.</li><li>{{Int -> Int}}</li></ol>` },

    { id: 'temperature', title: 'Conversions de température', diff: 1, enonce: h`
      <p>Une température $F$ en degrés Fahrenheit correspond à $C = \dfrac{5}{9}(F - 32)$ degrés Celsius.</p>
      <ol><li>Écris {{f2c}} (Fahrenheit vers Celsius), avec sa signature.</li><li>Écris la fonction réciproque {{c2f}}.</li>
      <li>Avec ces deux fonctions, écris {{geleEnF :: Double -> Bool}}, vraie si une température donnée en Fahrenheit est négative ou nulle en Celsius.</li></ol>`,
      indication: h`<p>Des décimaux, donc {{/}} et {{Double}}. Pour la réciproque, isole $F$.</p>`,
      correction: h`
      ~~~
      f2c :: Double -> Double
      f2c f = (f - 32) * 5 / 9

      c2f :: Double -> Double
      c2f c = c * 9 / 5 + 32

      geleEnF :: Double -> Bool
      geleEnF f = f2c f <= 0

      > f2c 212 ==> 100.0
      > c2f 0 ==> 32.0
      > geleEnF 20 ==> True
      ~~~` },

    { id: 'billets', title: 'Tarif dégressif avec des gardes', diff: 2, gen: 'evalGardes', enonce: h`
      <p>Un trajet coûte 0,20 € par kilomètre et par personne. La remise dépend de la distance <b>totale</b> :</p>
      <ul><li>moins de 100 km : aucune ;</li><li>de 100 km inclus à 300 km exclus : 10 % ;</li><li>de 300 km inclus à 600 km exclus : 25 % ;</li><li>600 km et plus : 40 %.</li></ul>
      <p>Écris {{prix km personnes}}, le prix total. Exemples : pour 50 km et 2 personnes, 20 € ; pour 400 km et 1 personne, 60 €.</p>`,
      indication: h`<p>Fais calculer le <b>coefficient</b> par des gardes, dans une fonction à part. Attention au type du nombre de personnes.</p>`,
      correction: h`
      ~~~
      coefficient :: Double -> Double
      coefficient km
        | km < 100  = 1
        | km < 300  = 0.9
        | km < 600  = 0.75
        | otherwise = 0.6

      prix :: Double -> Int -> Double
      prix km personnes = 0.2 * km * coefficient km * fromIntegral personnes

      > prix 50 2 ==> 20.0
      > prix 400 1 ==> 60.0
      ~~~` },

    { id: 'carres-max', title: 'Somme des carrés des deux plus grands', diff: 2, enonce: h`
      <p>Écris {{sommeCarresMax a b c}}, la somme des carrés des <b>deux plus grands</b> des trois entiers {{a}}, {{b}}, {{c}}. Par exemple, avec 1, 2 et 3 on obtient $4 + 9 = 13$.</p>
      <p>Donne une version avec des gardes, puis une version sans aucun test.</p>`,
      indication: h`<p>Garder les deux plus grands, c'est <b>enlever le plus petit</b>.</p>`,
      correction: h`
      ~~~
      sommeCarresMax :: Integer -> Integer -> Integer -> Integer
      sommeCarresMax a b c
        | a <= b && a <= c = b * b + c * c
        | b <= a && b <= c = a * a + c * c
        | otherwise        = a * a + b * b

      sommeCarresMax' :: Integer -> Integer -> Integer -> Integer
      sommeCarresMax' a b c = a * a + b * b + c * c - m * m
        where m = min a (min b c)

      > sommeCarresMax 1 2 3 ==> 13
      > sommeCarresMax 5 5 1 ==> 50
      > sommeCarresMax' (-4) 0 2 ==> 4
      ~~~` },

    { id: 'lettre-suivante', title: 'Décaler une lettre', diff: 2, enonce: h`
      <ol><li>Écris {{majSuivante :: Char -> Char}} qui renvoie la lettre majuscule suivante, avec retour à {{'A'}} après {{'Z'}}. Tout autre caractère est inchangé.</li>
      <li>Écris {{decaler :: Int -> Char -> Char}} qui avance de {{n}} lettres dans l'alphabet, toujours de façon cyclique (chiffre de César).</li></ol>`,
      indication: h`<p>1. {{succ}} et des gardes. 2. {{fromEnum}} donne le numéro d'un caractère, {{toEnum}} fait l'inverse ; le cycle s'obtient avec {{mod}} 26.</p>`,
      correction: h`
      ~~~
      majSuivante :: Char -> Char
      majSuivante c
        | c == 'Z'             = 'A'
        | c >= 'A' && c <= 'Z' = succ c
        | otherwise            = c

      decaler :: Int -> Char -> Char
      decaler n c
        | c >= 'A' && c <= 'Z' = toEnum (a + (fromEnum c - a + n) ´mod´ 26)
        | otherwise            = c
        where a = fromEnum 'A'

      > majSuivante 'C' ==> 'D'
      > majSuivante 'Z' ==> 'A'
      > decaler 3 'Y' ==> 'B'
      > decaler (-1) 'A' ==> 'Z'
      ~~~` },

    { id: 'erreurs', title: 'Trouver les erreurs', diff: 2, enonce: h`
      <p>Chacune de ces définitions est refusée. Dis pourquoi, puis corrige.</p>
      ~~~x
      -- (1)
      Moyenne x y = (x + y) / 2

      -- (2)
      signe n =
        | n < 0     = "négatif"
        | otherwise = "positif ou nul"

      -- (3)
      moyenneListe :: [Double] -> Double
      moyenneListe xs = sum xs / length xs

      -- (4)
      bonjour nom = 'Bonjour ' ++ nom

      -- (5)
      positif x = if x > 0 then x
      ~~~`,
      correction: h`
      <ol><li>Un nom de fonction commence par une <b>minuscule</b>.</li><li>Pas de {{=}} avant la première garde.</li>
      <li>{{length xs}} est un {{Int}}, et {{/}} exige des décimaux : il faut {{fromIntegral}}.</li>
      <li>Une chaîne s'écrit entre <b>guillemets</b> ; l'apostrophe est pour un seul caractère.</li><li>Il manque le {{else}}.</li></ol>
      ~~~
      moyenne :: Double -> Double -> Double
      moyenne x y = (x + y) / 2

      signe :: Integer -> String
      signe n
        | n < 0     = "négatif"
        | otherwise = "positif ou nul"

      moyenneListe :: [Double] -> Double
      moyenneListe xs = sum xs / fromIntegral (length xs)

      bonjour :: String -> String
      bonjour nom = "Bonjour " ++ nom

      positif :: Integer -> Integer
      positif x = if x > 0 then x else 0

      > moyenneListe [10, 12, 17] ==> 13.0
      > bonjour "Ada" ==> "Bonjour Ada"
      ~~~` },

    { id: 'listes-prelude', title: 'Manipuler des listes avec le Prelude', diff: 1, gen: 'evalListes', enonce: h`
      <p>Évalue à la main :</p>
      <ol><li>{{take 2 (drop 1 [5,6,7,8])}}</li><li>{{head (tail "Caen")}}</li><li>{{1 : [2,3] ++ [4]}}</li><li>{{sum (init [1,2,3,4])}}</li><li>{{length [[1,2],[3]]}}</li><li>{{zip "ab" [1..]}}</li></ol>`,
      correction: h`<ol><li>{{take 2 (drop 1 [5,6,7,8]) ==> [6,7]}}</li><li>{{head (tail "Caen") ==> 'a'}} (un <b>caractère</b>, pas une chaîne)</li><li>{{1 : [2,3] ++ [4] ==> [1,2,3,4]}}</li>
      <li>{{sum (init [1,2,3,4]) ==> 6}}</li><li>{{length [[1,2],[3]] ==> 2}} (deux éléments, qui sont eux-mêmes des listes)</li><li>{{zip "ab" [1..] ==> [('a',1),('b',2)]}} ({{zip}} s'arrête à la plus courte)</li></ol>` },

    { id: 'composition', title: 'Écrire des fonctions par composition', diff: 2, enonce: h`
      <p>En composant des fonctions du Prelude (et {{sort}} de {{Data.List}}), <b>sans nommer l'argument</b>, définis avec leur signature :</p>
      <ol><li>{{avantDernier}} : l'avant-dernier élément d'une liste ;</li><li>{{decroissant}} : la liste triée du plus grand au plus petit ;</li>
      <li>{{sansBouts}} : la liste privée de son premier et de son dernier élément ;</li><li>{{palindrome}} : cette question-ci demande de nommer l'argument. Pourquoi ?</li></ol>`,
      indication: h`<p>Lis la composition de droite à gauche : « je retourne la liste, <b>puis</b> je prends le deuxième… »</p>`,
      correction: h`
      ~~~
      avantDernier :: [a] -> a
      avantDernier = head . tail . reverse

      decroissant :: Ord a => [a] -> [a]
      decroissant = reverse . sort

      sansBouts :: [a] -> [a]
      sansBouts = tail . init

      palindrome :: Eq a => [a] -> Bool
      palindrome xs = xs == reverse xs

      > avantDernier [1,2,3,4] ==> 3
      > decroissant [3,1,2] ==> [3,2,1]
      > sansBouts "Haskell" ==> "askel"
      > palindrome "kayak" ==> True
      ~~~
      <p>{{palindrome}} utilise <b>deux fois</b> son argument : une simple chaîne de compositions ne suffit pas.</p>` },

    { id: 'pythagore', title: 'Triplets pythagoriciens', diff: 2, enonce: h`
      <p>$(x, y, z)$ est un triplet pythagoricien si $x^2 + y^2 = z^2$. Pour deux entiers $a > b > 0$, on pose $x = a^2 - b^2$, $y = 2ab$ et $z = a^2 + b^2$.</p>
      <ol><li>Écris {{estTriplet x y z}}.</li><li>Écris {{triplet a b}} qui renvoie le <b>tuple</b> $(x, y, z)$.</li>
      <li>Écris {{verifie a b}}, qui contrôle que {{triplet a b}} donne bien un triplet pythagoricien.</li><li>Démontre que {{verifie a b}} vaut toujours {{True}}.</li></ol>`,
      indication: h`<p>3. Récupère les trois composantes avec un {{where (x, y, z) = …}}.</p>`,
      correction: h`
      ~~~
      estTriplet :: Integer -> Integer -> Integer -> Bool
      estTriplet x y z = x ^ 2 + y ^ 2 == z ^ 2

      triplet :: Integer -> Integer -> (Integer, Integer, Integer)
      triplet a b = (a ^ 2 - b ^ 2, 2 * a * b, a ^ 2 + b ^ 2)

      verifie :: Integer -> Integer -> Bool
      verifie a b = estTriplet x y z
        where (x, y, z) = triplet a b

      > triplet 2 1 ==> (3,4,5)
      > verifie 7 4 ==> True
      ~~~
      <p>4. $(a^2-b^2)^2 + (2ab)^2 = a^4 - 2a^2b^2 + b^4 + 4a^2b^2 = (a^2+b^2)^2$.</p>` },

    { id: 'substitution', title: 'Dérouler un calcul par substitution', diff: 2, gen: 'derouler', enonce: h`
      ~~~
      f :: Integer -> Integer
      f x = 2 * x + 1

      g :: Integer -> Integer -> Integer
      g x y = if x > 0 then f y else x
      ~~~
      <ol><li>Déroule {{g 3 (f 1)}} pas à pas, jusqu'à la valeur.</li><li>Que vaut {{g 0 (1 ´div´ 0)}} ? Pourquoi n'y a-t-il pas d'erreur ?</li></ol>`,
      correction: h`
      ~~~x
      g 3 (f 1)
        = if 3 > 0 then f (f 1) else 3    -- définition de g
        = f (f 1)                         -- 3 > 0 est vrai
        = 2 * f 1 + 1                     -- définition de f
        = 2 * (2 * 1 + 1) + 1             -- définition de f
        = 7
      ~~~
      <p>1. {{g 3 (f 1) ==> 7}}</p>
      <p>2. {{g 0 (1 ´div´ 0) ==> 0}} : la condition est fausse, donc {{y}} n'est pas utilisé. Par <b>paresse</b>, la division par zéro n'est jamais calculée.</p>` },

    { id: 'add-carre', title: 'Type examen : where et parité', diff: 2, enonce: h`
      <ol><li>Avec un {{where}}, définis {{addCarre x y}} qui renvoie $(x + y)^2$ en ne calculant la somme qu'une fois. Donne sa signature pour des {{Integer}}.</li>
      <li>Définis {{parite n}} qui renvoie {{"pair"}} ou {{"impair"}}, d'abord avec {{if}}, puis avec des gardes.</li>
      <li>Avec ces deux fonctions, donne la valeur de {{parite (addCarre 1 2)}}, en détaillant.</li></ol>`,
      correction: h`
      ~~~
      addCarre :: Integer -> Integer -> Integer
      addCarre x y = s * s
        where s = x + y

      parite :: Integer -> String
      parite n = if even n then "pair" else "impair"

      parite' :: Integer -> String
      parite' n
        | n ´mod´ 2 == 0 = "pair"
        | otherwise      = "impair"

      > addCarre 1 2 ==> 9
      > parite (addCarre 1 2) ==> "impair"
      > parite' 10 ==> "pair"
      ~~~
      <p>3. {{addCarre 1 2}} vaut $3 \times 3 = 9$, et 9 est impair.</p>` }
  ];

  const details = {
    'priorites': { but: h`<p>La valeur de chaque expression, en retrouvant dans quel ordre Haskell calcule.</p>`,
      methode: h`<p>On entoure d'abord <b>chaque application de fonction</b> avec son argument, puis on traite les opérateurs du plus fort au plus faible.</p>`,
      etapes: [h`{{carre 3 + 1}} : {{carre}} prend le premier « mot » à sa droite, 3. Il reste $9 + 1 = 10$. (Pour $16$, il faudrait {{carre (3 + 1)}}.)`,
        h`{{carre (suivant 2) * 2}} : la parenthèse donne 3, puis {{carre 3}} donne 9, puis $\times 2$ donne 18.`,
        h`{{suivant 2 ^ 3}} : l'application est plus forte que {{^}}, donc $3^3 = 27$, et non $2^3 + 1 = 9$.`,
        h`{{20 - 3 * 4 ´div´ 5}} : {{*}} et {{´div´}} ont la même force, on va de gauche à droite : $12$, puis {{12 ´div´ 5 ==> 2}}, enfin $20 - 2 = 18$.`,
        h`{{2 + 3 == 5 && not False}} : calculs, puis comparaison ({{True}}), puis {{&&}} avec {{not False}} qui vaut {{True}}.`],
      retenir: h`<p><b>Une fonction n'attrape que le mot juste à sa droite.</b> Tout argument composé a besoin de parenthèses.</p>` },
    'types-expr': { but: h`<p>Le type de chaque expression : on part des morceaux et on remonte.</p>`,
      methode: h`<p>Type des éléments, puis enveloppe : crochets = liste, parenthèses avec virgule = tuple, flèche = fonction.</p>`,
      etapes: [h`{{'a'}} est un {{Char}}, {{True}} un {{Bool}} ; un tuple note le type de chaque composante : {{(Char, Bool)}}.`,
        h`Chaque élément est une chaîne, donc {{[String]}}. Comme {{String}} = {{[Char]}}, c'est aussi {{[[Char]]}}.`,
        h`Chaque élément est un couple {{(Char, Int)}}, et tous ont le même type : {{[(Char, Int)]}}.`,
        h`1 est un nombre, {{'a'}} un caractère : types différents dans une même liste, donc <b>erreur de type</b>. Un tuple {{(1, 'a')}} conviendrait.`,
        h`{{head}} et {{last}} ont tous deux le type {{[a] -> a}}. En Haskell, une fonction est une valeur : on peut en mettre dans une liste.`,
        h`{{(+ 1)}} attend un nombre et renvoie un nombre : {{Int -> Int}}.`],
      retenir: h`<p>Liste = <b>un seul</b> type d'éléments. Tuple = un type <b>par position</b>.</p>` },
    'temperature': { but: h`<p>Traduire une formule en fonction, puis réutiliser cette fonction.</p>`,
      methode: h`<p>Signature d'abord (décimaux, donc {{Double}}), puis la formule telle quelle.</p>`,
      etapes: [h`$C = \frac59(F-32)$ s'écrit {{(f - 32) * 5 / 9}}. Les parenthèses sont indispensables : {{*}} passe avant {{-}}.`,
        h`On isole $F$ : $\frac95 C = F - 32$, donc $F = \frac95 C + 32$, soit {{c * 9 / 5 + 32}}.`,
        h`{{geleEnF}} : on <b>réutilise</b> {{f2c}}. La comparaison est déjà un {{Bool}} : inutile d'écrire {{if f2c f <= 0 then True else False}}.`,
        h`Vérification avec l'eau bouillante : {{(212 - 32) * 5 / 9 ==> 100.0}}.`],
      retenir: h`<p>{{if cond then True else False}} s'écrit simplement <b>{{cond}}</b>.</p>` },
    'billets': { but: h`<p>Un prix qui dépend de tranches de distance.</p>`,
      methode: h`<p>On isole ce qui dépend des cas (le coefficient) dans une petite fonction à gardes ; la formule générale reste sur une ligne.</p>`,
      etapes: [h`Une remise de 10 % revient à multiplier par $0{,}9$ ; 25 % par $0{,}75$ ; 40 % par $0{,}6$.`,
        h`Les gardes sont lues de haut en bas : arrivé à {{km < 300}}, on sait déjà que {{km >= 100}}. Inutile de l'écrire.`,
        h`Bornes : pour {{km}} = 100, la première garde est fausse, la deuxième vraie, donc 0.9 : « 100 inclus » est respecté.`,
        h`Le nombre de personnes est un {{Int}}, le reste est en {{Double}} : <b>{{fromIntegral}}</b> fait la conversion, sinon le programme est refusé.`,
        h`Contrôle : $0{,}2 \times 400 \times 0{,}75 \times 1 = 60$.`],
      retenir: h`<p>Tranches = gardes <b>dans l'ordre croissant</b> avec {{<}}, et {{otherwise}} pour la dernière.</p>` },
    'carres-max': { but: h`<p>Choisir deux nombres parmi trois sans oublier de cas (y compris les égalités).</p>`,
      methode: h`<p>On cherche <b>le plus petit</b>, celui à éliminer.</p>`,
      etapes: [h`Première garde : {{a}} est le plus petit si {{a <= b && a <= c}}. On garde alors {{b}} et {{c}}.`,
        h`Deuxième garde : même chose pour {{b}}. Sinon, c'est {{c}} : {{otherwise}}.`,
        h`Il faut {{<=}} et non {{<}} : avec {{a}} = {{b}} = 1 et {{c}} = 5, aucune inégalité stricte n'est vraie, et l'on éliminerait à tort le 5.`,
        h`Version sans test : on additionne les trois carrés et on enlève celui du minimum {{m = min a (min b c)}}.`],
      retenir: h`<p>Teste toujours les <b>cas d'égalité</b> : ils révèlent les {{<}} mis à la place de {{<=}}.</p>` },
    'lettre-suivante': { but: h`<p>Se déplacer dans l'alphabet en revenant au début après Z.</p>`,
      methode: h`<p>Traiter le cas particulier en premier, puis le cas général, puis « le reste ». Pour un décalage quelconque : travailler sur les numéros, avec {{mod}}.</p>`,
      etapes: [h`{{'Z'}} est testé <b>avant</b> l'intervalle, sinon {{succ 'Z' ==> '['}} serait renvoyé.`,
        h`Les caractères se comparent selon leur code, d'où le test {{c >= 'A' && c <= 'Z'}}.`,
        h`Pour {{decaler}} : on ramène la lettre à un rang de 0 à 25 ({{fromEnum c - a}}), on ajoute {{n}}, on réduit modulo 26, puis on revient à un code en ajoutant {{a}}.`,
        h`Exemple avec {{'Y'}} : rang 24, $24 + 3 = 27$, {{27 ´mod´ 26 ==> 1}}, donc {{'B'}}.`,
        h`Avec {{n}} négatif, {{mod}} donne bien un résultat entre 0 et 25 : {{(-1) ´mod´ 26 ==> 25}}.`],
      retenir: h`<p>Cycle = <b>{{mod}}</b>, toujours après s'être ramené à des rangs commençant à 0.</p>` },
    'erreurs': { but: h`<p>Reconnaître les cinq erreurs les plus fréquentes au début.</p>`,
      methode: h`<p>Pour chaque définition : le nom, les {{=}}, puis les types des deux côtés de chaque opérateur.</p>`,
      etapes: [h`(1) Une majuscule initiale désigne un <b>constructeur</b> ou un type, jamais une fonction.`,
        h`(2) Avec des gardes, le {{=}} vient après chaque condition. Celui de la première ligne est en trop.`,
        h`(3) {{sum xs}} est un {{Double}}, {{length xs}} un {{Int}} : {{/}} demande deux nombres du <b>même</b> type décimal. D'où {{fromIntegral (length xs)}}.`,
        h`(4) {{'Bonjour '}} n'est pas un caractère. Une chaîne prend des guillemets.`,
        h`(5) {{if}} est une expression, elle doit avoir une valeur dans tous les cas. On a choisi 0 pour les négatifs.`],
      retenir: h`<p>L'erreur sur {{sum xs / length xs}} est un classique : pense à {{fromIntegral}}.</p>` },
    'listes-prelude': { but: h`<p>Évaluer des appels imbriqués sur des listes.</p>`, methode: h`<p>On calcule de la parenthèse la plus <b>intérieure</b> vers l'extérieur, en notant chaque liste intermédiaire.</p>`,
      etapes: [h`{{drop 1 [5,6,7,8] ==> [6,7,8]}}, puis {{take 2}} : {{[6,7]}}.`, h`{{tail "Caen" ==> "aen"}}, dont la tête est {{'a'}}. {{head}} renvoie un <b>élément</b>, donc un {{Char}}.`,
        h`{{:}} et {{++}} se regroupent à droite : {{1 : ([2,3] ++ [4])}}.`, h`{{init [1,2,3,4] ==> [1,2,3]}}, de somme 6.`,
        h`La liste a pour éléments {{[1,2]}} et {{[3]}} : longueur 2, pas 3.`, h`{{zip}} forme des couples tant qu'il reste un élément des <b>deux</b> côtés ; la liste infinie {{[1..]}} ne pose pas de problème.`],
      retenir: h`<p>{{head}} et {{last}} donnent un <b>élément</b> ; {{tail}}, {{init}}, {{take}} et {{drop}} donnent une <b>liste</b>.</p>` },
    'composition': { but: h`<p>Enchaîner des fonctions existantes au lieu d'écrire une définition complète.</p>`,
      methode: h`<p>Je décris le calcul en français dans l'ordre (« d'abord…, puis… »), et je l'écris <b>de droite à gauche</b> avec des points.</p>`,
      etapes: [h`Avant-dernier : je retourne ({{reverse}}), je saute le premier ({{tail}}), je prends la tête ({{head}}). D'où {{head . tail . reverse}}.`,
        h`Décroissant : je trie, puis je retourne : {{reverse . sort}}. La contrainte {{Ord a}} dit que les éléments doivent être comparables.`,
        h`Sans les bouts : {{tail . init}} ou {{init . tail}}, l'ordre est ici indifférent.`,
        h`{{palindrome}} compare la liste à son retournement : l'argument sert deux fois, on doit donc le nommer. {{Eq a}} est nécessaire pour {{==}}.`],
      retenir: h`<p>{{f . g . h}} : d'abord {{h}}, puis {{g}}, puis {{f}}. Écrire {{f = g . h}} évite de répéter l'argument des deux côtés.</p>` },
    'pythagore': { but: h`<p>Renvoyer plusieurs valeurs à la fois avec un tuple, et les récupérer.</p>`,
      methode: h`<p>Une fonction a un seul résultat ; pour en donner trois, on les groupe. On les « déballe » ensuite avec un motif.</p>`,
      etapes: [h`{{estTriplet}} : l'égalité est directement le résultat booléen.`, h`{{triplet}} renvoie {{(…, …, …)}}. Avec $a = 2$, $b = 1$ : $(3, 4, 5)$.`,
        h`Dans {{verifie}}, {{where (x, y, z) = triplet a b}} donne un nom à chaque composante. {{fst}} et {{snd}} ne marchent pas sur un triplet.`,
        h`Preuve : en développant, $(a^2-b^2)^2 + 4a^2b^2 = a^4 + 2a^2b^2 + b^4 = (a^2+b^2)^2$. Un test ne prouve rien pour <b>tous</b> les entiers ; l'identité, si.`],
      retenir: h`<p>Récupérer un tuple : <b>par motif</b>, dans un {{where}} ou directement dans les arguments.</p>` },
    'substitution': { but: h`<p>Dérouler le calcul comme le ferait Haskell.</p>`,
      methode: h`<p>À chaque ligne, <b>une seule</b> substitution, et on note la définition utilisée. L'appel le plus <b>extérieur</b> est remplacé en premier.</p>`,
      etapes: [h`{{g 3 (f 1)}} : on remplace {{x}} par 3 et {{y}} par {{f 1}}, <b>sans calculer</b> {{f 1}}.`, h`La condition {{3 > 0}} est vraie : il reste {{f (f 1)}}.`,
        h`{{f}} extérieur : $2 \times (\,$ {{f 1}} $) + 1$, puis {{f 1}} vaut 3, donc 7.`,
        h`Dans {{g 0 (1 ´div´ 0)}}, la branche {{else}} ne contient pas {{y}} : l'argument n'est jamais regardé.`],
      retenir: h`<p>Haskell remplace d'abord et calcule <b>le plus tard possible</b>.</p>` },
    'add-carre': { but: h`<p>Montrer qu'on maîtrise {{where}}, {{if}}, les gardes et les signatures.</p>`,
      methode: h`<p>Nommer la quantité utilisée deux fois, écrire la signature, puis dérouler.</p>`,
      etapes: [h`{{s}} apparaît deux fois dans {{s * s}} : le {{where}} évite de recalculer {{x + y}}.`,
        h`Deux arguments {{Integer}} et un résultat {{Integer}} : {{Integer -> Integer -> Integer}}.`,
        h`{{even n}} est déjà un booléen : on écrit {{if even n}}, pas {{if even n == True}}.`,
        h`{{parite (addCarre 1 2)}} : parenthèses obligatoires. $s = 3$, $s^2 = 9$, impair.`],
      retenir: h`<p>À l'examen, la <b>signature</b> est souvent notée à part : ne l'oublie jamais.</p>` }
  };

  /* ======================= Générateurs ======================= */
  const LISTE = r => Array.from({ length: r.int(4, 6) }, () => r.int(1, 9));
  const generateurs = {
    evalExpr: { title: 'Évaluer une expression', diff: 1, make(r) {
      const a = r.int(2, 5), b = r.int(1, 4), c = r.int(2, 4), k = r.int(2, 5), N = r.int(20, 40), m = r.int(3, 6), q = r.int(3, 7), d = r.int(2, 6);
      const f = x => k * x + b;
      const L = [
        [`f ${a} + ${c}`, `(f ${a}) + ${c}`, f(a) + c, `${f(a)} + ${c}`],
        [`f (${a} + ${c})`, `f (${a} + ${c})`, f(a + c), `f ${a + c}`],
        [`f ${a} * f ${c}`, `(f ${a}) * (f ${c})`, f(a) * f(c), `${f(a)} * ${f(c)}`],
        [`${N} - ${m} * ${q} ´mod´ ${d}`, `${N} - ((${m} * ${q}) ´mod´ ${d})`, N - fmod(m * q, d), `${N} - ${m * q} ´mod´ ${d}`],
        [`f ${a} ^ 2`, `(f ${a}) ^ 2`, f(a) ** 2, `${f(a)} ^ 2`]
      ];
      const S = r.sample(L, 3);
      return { enonce: h`~~~
f :: Integer -> Integer
f x = ${k} * x + ${b}
~~~
<p>Évalue, en indiquant les parenthèses sous-entendues :</p><ol>${S.map(e => h`<li>{{${e[0]}}}</li>`).join('')}</ol>`,
        indication: h`<p>L'application de {{f}} passe avant tous les opérateurs.</p>`,
        correction: '<ol>' + S.map(e => h`<li>{{${e[1]} ==> ${e[2]}}}</li>`).join('') + '</ol>',
        detail: { but: '<p>La valeur de chaque expression.</p>', methode: h`<p>Parenthéser d'abord les appels de {{f}}, puis {{^}}, puis {{*}} et {{´mod´}} de gauche à droite, puis {{+}} et {{-}}.</p>`,
          etapes: S.map(e => h`{{${e[0]}}} se lit {{${e[1]}}}. On obtient {{${e[3]}}}, soit <b>${e[2]}</b>.`),
          retenir: h`<p>{{f x + y}} = {{(f x) + y}}, jamais {{f (x + y)}}.</p>` } };
    } },
    evalListes: { title: 'Évaluer des fonctions sur les listes', diff: 1, make(r) {
      const xs = LISTE(r), n = r.int(1, 3), x = r.int(1, 9), L = [
        () => [`take ${n} (tail xs)`, xs.slice(1, 1 + n), [`tail xs`, xs.slice(1)]],
        () => [`drop ${n} (reverse xs)`, xs.slice().reverse().slice(n), [`reverse xs`, xs.slice().reverse()]],
        () => [`${x} : init xs`, [x, ...xs.slice(0, -1)], [`init xs`, xs.slice(0, -1)]],
        () => [`sum (take ${n + 1} xs)`, xs.slice(0, n + 1).reduce((a, b) => a + b, 0), [`take ${n + 1} xs`, xs.slice(0, n + 1)]],
        () => [`last (init xs)`, xs[xs.length - 2], [`init xs`, xs.slice(0, -1)]],
        () => [`head (drop ${n} xs)`, xs[n], [`drop ${n} xs`, xs.slice(n)]],
        () => [`tail xs ++ [head xs]`, [...xs.slice(1), xs[0]], [`tail xs`, xs.slice(1)]],
        () => [`xs !! ${n}`, xs[n], [`xs !! 0`, xs[0]]],
        () => [`maximum xs - minimum xs`, Math.max(...xs) - Math.min(...xs), [`maximum xs`, Math.max(...xs)]]
      ], S = r.sample(L, 4).map(f => f()), t = v => Array.isArray(v) ? sl(v) : String(v), W = `let xs = ${sl(xs)} in `;
      return { enonce: h`<p>Avec {{xs = ${sl(xs)}}}, évalue :</p><ol>${S.map(e => h`<li>{{${e[0]}}}</li>`).join('')}</ol>`,
        correction: '<ol>' + S.map(e => h`<li>{{${e[0]}}} vaut <b>{{${t(e[1])}}}</b></li>`).join('') + '</ol>' + h`~~~
xs :: [Int]
xs = ${sl(xs)}

${S.map(e => `> ${e[0]} ==> ${t(e[1])}`).join('\n')}
~~~`,
        detail: { but: '<p>Évaluer chaque expression en partant de l\'intérieur.</p>', methode: '<p>On calcule d\'abord la sous-expression entre parenthèses, puis on applique la fonction extérieure.</p>',
          etapes: S.map(e => h`{{${e[0]}}} : d'abord {{${W}${e[2][0]} ==> ${t(e[2][1])}}}, d'où <b>{{${t(e[1])}}}</b>.`),
          retenir: h`<p>{{tail}} et {{drop}} enlèvent au <b>début</b>, {{init}} enlève à la <b>fin</b>, {{!!}} compte à partir de 0.</p>` } };
    } },
    typeDe: { title: 'Donner le type d\'une expression', diff: 2, make(r) {
      const L = [
        ["('a', \"b\")", '(Char, String)', "un caractère (apostrophes) puis une chaîne (guillemets) dans un tuple"],
        ['[True, False]', '[Bool]', 'une liste de booléens'],
        ["[('a', True)]", '[(Char, Bool)]', 'une liste dont les éléments sont des couples'],
        ['(["a"], \'c\')', '([String], Char)', 'un couple : une liste de chaînes, et un caractère'],
        ['["un", "deux"]', '[String]', 'une liste de chaînes'],
        ['[[True], []]', '[[Bool]]', 'une liste de listes de booléens'],
        ['fst', '(a, b) -> a', 'prend un couple, renvoie sa première composante'],
        ['tail', '[a] -> [a]', "prend une liste et renvoie une liste du même type d'éléments"],
        ['zip', '[a] -> [b] -> [(a, b)]', 'prend deux listes, renvoie la liste des couples'],
        ['snd . head', '[(a, b)] -> b', '{{head}} prend une liste de couples, {{snd}} en garde la deuxième composante'],
        ['head . head', '[[a]] -> a', 'il faut une liste de listes pour appliquer deux fois {{head}}'],
        ['reverse . tail', '[a] -> [a]', 'deux transformations de listes à la suite'],
        ['(++ "!")', 'String -> String', 'attend la chaîne placée à gauche de {{++}}'],
        ["('x' :)", 'String -> String', 'ajoute un caractère devant une chaîne'],
        ['\\x -> (x, x)', 'a -> (a, a)', "prend n'importe quelle valeur et la double dans un couple"]
      ], S = r.sample(L, 4);
      return { enonce: h`<p>Donne le type le plus général de chaque expression :</p><ol>${S.map(e => h`<li>{{${e[0]}}}</li>`).join('')}</ol>`,
        indication: '<p>Crochets = liste ; parenthèses avec virgule = tuple ; une fonction a une flèche. Une composition va de l\'entrée de la fonction de droite au résultat de celle de gauche.</p>',
        correction: h`~~~
${S.map(e => `> :type ${e[0]}\n${/^[\w]+$/.test(e[0]) ? e[0] : '(' + e[0] + ')'} :: ${e[1]}`).join('\n')}
~~~`,
        detail: { but: '<p>Le type de chaque expression.</p>', methode: '<p>Repérer la nature (valeur, liste, tuple ou fonction), puis typer les morceaux.</p>',
          etapes: S.map(e => h`{{${e[0]}}} : ` + h(e[2]) + h`, donc {{${e[1]}}}.`),
          retenir: h`<p>{{String}} et {{[Char]}} sont le même type. Une minuscule dans un type signifie « n'importe lequel ».</p>` } };
    } },
    evalGardes: { title: 'Lire une définition à gardes', diff: 1, make(r) {
      const s1 = r.int(2, 5), s2 = s1 + r.int(3, 6), a = r.int(2, 4), b = r.int(1, 9), c = r.int(2, 9);
      const f = n => n < s1 ? n * a : n < s2 ? n + b : n - c;
      const V = r.shuffle([r.int(-3, s1 - 1), s1, r.int(s1 + 1, s2 - 1), s2, s2 + r.int(1, 10)]).slice(0, 4);
      const g = n => n < s1 ? 1 : n < s2 ? 2 : 3;
      return { title: 'Lire une définition à gardes', enonce: h`~~~
f :: Integer -> Integer
f n
  | n < ${s1} = n * ${a}
  | n < ${s2} = n + ${b}
  | otherwise = n - ${c}
~~~
<p>Donne la valeur de ${V.map(v => h`{{f ${par(v)}}}`).join(', ')}.</p>`,
        correction: '<ul>' + V.map(v => h`<li>{{f ${par(v)} ==> ${f(v)}}}</li>`).join('') + '</ul>',
        detail: { but: '<p>Trouver, pour chaque valeur, la première garde vraie.</p>', methode: '<p>On lit les gardes de haut en bas et on s\'arrête à la première vraie.</p>',
          etapes: V.map(v => h`{{f ${par(v)}}} : ` + (g(v) === 1 ? `${v} &lt; ${s1} est vrai, première garde` : g(v) === 2 ? `${v} &lt; ${s1} est faux, ${v} &lt; ${s2} est vrai, deuxième garde` : `les deux premières gardes sont fausses, donc otherwise`) + `. Résultat : <b>${f(v)}</b>.`),
          retenir: h`<p>Avec {{<}}, la borne elle-même tombe dans la garde <b>suivante</b>.</p>` } };
    } },
    derouler: { title: 'Dérouler un appel par substitution', diff: 2, make(r) {
      const a = r.int(2, 4), b = r.int(1, 5), c = r.int(1, 4), x = r.int(1, 4);
      const f = t => a * t + b, g = t => f(t) - c, comp = r.chance(0.5);
      const e = comp ? `(f . g) ${x}` : `f (g ${x})`, v = f(g(x));
      return { enonce: h`~~~
f :: Integer -> Integer
f x = ${a} * x + ${b}

g :: Integer -> Integer
g x = f x - ${c}
~~~
<p>Déroule {{${e}}} pas à pas jusqu'à sa valeur, en justifiant chaque ligne.</p>`,
        correction: h`~~~x
${e}
${comp ? `  = f (g ${x})                -- définition de (.)\n` : ''}  = ${a} * g ${x} + ${b}              -- définition de f
  = ${a} * (f ${x} - ${c}) + ${b}        -- définition de g
  = ${a} * (${a} * ${x} + ${b} - ${c}) + ${b}    -- définition de f
  = ${a} * ${g(x)} + ${b}
  = ${v}
~~~
<p>{{${e} ==> ${v}}}</p>`,
        detail: { but: '<p>Remplacer chaque appel par sa définition, un à la fois.</p>', methode: '<p>On remplace d\'abord l\'appel le plus <b>extérieur</b> ; son argument est recopié tel quel, entre parenthèses.</p>',
          etapes: [comp ? h`{{(f . g) ${x}}} signifie {{f (g ${x})}} : {{g}} d'abord, {{f}} ensuite.` : h`L'appel extérieur est {{f}}, avec l'argument {{g ${x}}}.`,
            h`Définition de {{f}} : {{${a} * g ${x} + ${b}}}.`, h`{{g ${x}}} vaut {{f ${x} - ${c}}}, soit $${f(x)} - ${c} = ${g(x)}$.`, h`Enfin $${a} \times ${par(g(x))} + ${b} = ${v}$.`],
          retenir: '<p>Garde les <b>parenthèses</b> autour de ce que tu substitues : c\'est là que se cachent les erreurs.</p>' } };
    } }
  };

  /* ======================= Méthodes ======================= */
  const plan = {
    intro: '<p>Presque tous les exercices demandent soit d\'<b>écrire</b> une fonction, soit d\'<b>évaluer</b> une expression. Le même chemin sert aux deux.</p>',
    etapes: [
      { titre: 'Écrire la signature', faire: h`<p>Combien d'arguments ? de quels types ? quel type de résultat ? J'écris {{nom :: … -> …}}.</p>`, questions: ['Entiers ou décimaux ?', 'Un élément, une liste ou un tuple ?', 'Le type peut-il être quelconque (polymorphe) ?'] },
      { titre: 'Traiter un exemple à la main', faire: '<p>Je prends un exemple simple et un cas limite, et je note le résultat attendu.</p>', questions: ['Que se passe-t-il pour 0, un négatif, une liste vide ?', 'Les bornes sont-elles incluses ?'] },
      { titre: 'Choisir la forme', faire: h`<p>Formule directe, {{if}} (deux cas), gardes (trois cas ou plus) ou composition de fonctions existantes.</p>` },
      { titre: 'Écrire le corps', faire: h`<p>J'écris le résultat, et je nomme dans un {{where}} ce qui sert plusieurs fois.</p>` },
      { titre: 'Relire et vérifier', faire: '<p>Parenthèses, types des deux côtés de chaque opérateur, puis je déroule mon exemple.</p>' }
    ] };
  const methodes = [
    { title: 'Évaluer une expression à la main', cas: 'On me demande la valeur d\'une expression ou de « dérouler » un calcul', debut: 'Je remets les parenthèses sous-entendues autour des appels de fonctions', gen: 'evalExpr',
      etapes: [h`J'entoure chaque application : {{f x + 1}} devient {{(f x) + 1}}.`, 'Je remplace l\'appel extérieur par sa définition, une substitution par ligne.', 'Je calcule les opérateurs du plus prioritaire au moins prioritaire, de gauche à droite à priorité égale.', 'J\'écris la valeur finale avec le bon type (guillemets, apostrophes, crochets).'],
      exemple: { enonce: h`~~~
carre :: Integer -> Integer
carre x = x * x
~~~
<p>Évaluer {{carre 2 + carre (1 + 2)}}.</p>`, solution: h`<p>{{(carre 2) + (carre 3)}}, soit $4 + 9$ : {{carre 2 + carre (1 + 2) ==> 13}}.</p>` },
      pieges: [h`{{f x ^ 2}} est {{(f x) ^ 2}}.`, h`{{head "abc"}} est {{'a'}}, pas {{"a"}}.`] },
    { title: 'Écrire une fonction définie par cas', cas: 'L\'énoncé dit « si…, sinon… », donne des tranches ou un tableau', debut: 'J\'écris la signature, puis une garde par cas', gen: 'evalGardes',
      etapes: ['Signature.', h`Nom et arguments, <b>sans</b> {{=}}.`, 'Une garde par cas, dans un ordre qui permet de ne pas répéter les conditions déjà écartées.', h`{{otherwise}} en dernier.`, h`{{where}} pour les calculs partagés entre les gardes.`, 'Je teste chaque borne.'],
      exemple: { enonce: '<p>Le signe d\'un entier : −1, 0 ou 1.</p>', solution: h`~~~
signeDe :: Integer -> Integer
signeDe n
  | n < 0     = -1
  | n == 0    = 0
  | otherwise = 1

> signeDe (-12) ==> -1
~~~` }, pieges: [h`Un {{=}} avant la première garde.`, h`{{else}} oublié si l'on utilise {{if}}.`] },
    { title: 'Donner la signature d\'une fonction', cas: 'On me demande un type, ou GHCi signale une erreur de type', debut: 'Je cherche le résultat (à droite de la dernière flèche), puis chaque argument', gen: 'typeDe',
      etapes: ['Je compte les arguments : autant de flèches.', 'Je regarde les opérations faites sur chaque argument pour connaître son type.', 'Un argument sur lequel on ne fait rien de particulier reste une variable de type.', 'Le type du résultat est celui du membre de droite.'],
      exemple: { enonce: h`<p>Type de {{f x y = (x, length y)}} ?</p>`, solution: h`~~~
f :: a -> [b] -> (a, Int)
f x y = (x, length y)
~~~
<p>{{x}} est quelconque ; {{y}} est une liste (à cause de {{length}}) ; le résultat est un couple.</p>` },
      pieges: [h`Écrire {{(a, b) -> c}} (un seul argument, un couple) à la place de {{a -> b -> c}} (deux arguments).`] },
    { title: 'Construire une fonction par composition', cas: 'La fonction se décrit par « d\'abord…, puis… » avec des fonctions du Prelude', debut: 'J\'écris les étapes en français, puis je les écris de droite à gauche',
      etapes: ['Je liste les étapes dans l\'ordre du calcul.', 'Je trouve pour chacune une fonction existante.', h`J'écris la dernière étape à gauche : {{derniere . milieu . premiere}}.`, 'Je vérifie que le résultat de chaque fonction a le type attendu par la suivante.'],
      exemple: { enonce: '<p>La somme des trois plus grands éléments d\'une liste.</p>', solution: h`~~~
sommeTop3 :: [Integer] -> Integer
sommeTop3 = sum . take 3 . reverse . sort

> sommeTop3 [4,9,1,7,5] ==> 21
~~~` }, pieges: [h`{{f . g x}} est faux : il faut {{(f . g) x}} ou {{f (g x)}}.`] }
  ];
  const reperes = [
    { etape: 1, si: h`une <b>moyenne</b>, un <b>pourcentage</b>, une <b>racine</b>`, alors: h`{{Double}} et {{/}}, avec {{fromIntegral}} sur les entiers ({{length}}…)`, ex: h`{{fromIntegral (sum [1,2]) / 2 ==> 1.5}}` },
    { etape: 1, si: h`« quotient », « reste », « divisible », « pair »`, alors: h`des entiers avec {{div}} et {{mod}}`, ex: h`{{12 ´mod´ 5 == 0 ==> False}}` },
    { etape: 1, si: 'la fonction doit renvoyer <b>plusieurs</b> valeurs', alors: h`un <b>tuple</b> en résultat, récupéré par {{where (x, y) = …}}` },
    { etape: 2, si: '« à partir de », « jusqu\'à », « au moins »', alors: h`tester la <b>borne exacte</b> pour choisir entre {{<}} et {{<=}}` },
    { etape: 3, si: 'exactement deux cas', alors: h`{{if … then … else …}}` },
    { etape: 3, si: 'trois cas ou plus, un tableau de tranches', alors: h`des <b>gardes</b>, de la plus petite tranche à la plus grande, puis {{otherwise}}` },
    { etape: 3, si: 'une condition qui <b>est</b> la réponse (vrai ou faux)', alors: h`écrire directement la condition, sans {{if}}`, ex: h`~~~
estMajeur :: Int -> Bool
estMajeur age = age >= 18
~~~` },
    { etape: 4, si: 'la même sous-expression écrite deux fois', alors: h`la nommer dans un {{where}}` },
    { etape: 4, si: 'un retour au début après la fin (jours, lettres, heures)', alors: h`se ramener à des rangs à partir de 0 et prendre {{mod}}`, ex: h`{{(23 + 5) ´mod´ 24 ==> 4}}` },
    { etape: 5, si: h`<i>No instance for (Fractional Int)</i>`, alors: h`un {{/}} sur des entiers : {{div}} ou {{fromIntegral}}` },
    { etape: 5, si: h`<i>Couldn't match expected type</i>`, alors: h`une parenthèse oubliée ({{f g x}} au lieu de {{f (g x)}}) ou {{'}} confondu avec {{"}}` },
    { etape: 5, si: h`<i>parse error on input '|'</i> ou <i>'='</i>`, alors: h`un {{=}} en trop avant les gardes, ou une mauvaise indentation` },
    { etape: 5, si: h`<i>Variable not in scope</i>`, alors: h`une faute de frappe, une majuscule, ou un {{import}} manquant` }
  ];

  L2.chapter('progfonc', 'bases', {
    intro: '<p>Haskell est un langage <b>fonctionnel</b> : un programme n\'est pas une suite d\'ordres, mais un ensemble de <b>définitions</b>. Ce chapitre donne de quoi lire et écrire des fonctions simples : types, priorités, gardes, signatures et composition.</p>',
    cours, fiche, exercices, details, generateurs, methodes, plan, reperes
  });
})();
