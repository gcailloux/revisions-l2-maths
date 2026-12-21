/* Programmation fonctionnelle (Haskell) — Chapitre 6 : Arbres en Haskell
   Arbres binaires de recherche, équilibre et tas, codage de Huffman, quadtrees.
   Tout le code est testé par tools/verif-haskell.js. */
(function () {
  'use strict';
  const h = L2.hs;
  const sl = a => '[' + a.join(',') + ']';

  /* ---------------- Dessins ---------------- */
  // arbre binaire {v, g, d} : abscisse = rang infixe (on distingue fils gauche et droit)
  const nd = (v, g, d) => ({ v, g: g || null, d: d || null });
  function svgBin(a, hl) {
    const H = new Set(hl || []), ns = []; let k = 0, prof = 0;
    (function w(n, p) { if (!n) return; w(n.g, p + 1); ns.push({ n, x: k++, y: p }); prof = Math.max(prof, p); w(n.d, p + 1); })(a, 0);
    const P = new Map(ns.map(o => [o.n, o])), X = o => 24 + o.x * 42, Y = o => 24 + o.y * 56; let li = '', no = '';
    ns.forEach(o => { [o.n.g, o.n.d].forEach(c => { if (c) { const q = P.get(c); li += `<line x1="${X(o)}" y1="${Y(o)}" x2="${X(q)}" y2="${Y(q)}"/>`; } }); no += `<g class="${H.has(o.n.v) ? 'hl' : ''}"><circle cx="${X(o)}" cy="${Y(o)}" r="18"/><text x="${X(o)}" y="${Y(o)}">${o.n.v}</text></g>`; });
    const W = 48 + (k - 1) * 42, T = 48 + prof * 56;
    return `<svg class="tree" viewBox="0 0 ${W} ${T}" width="${W}" height="${T}" role="img" aria-label="arbre binaire">${li}${no}</svg>`;
  }
  // arbre quelconque {t, k: [fils], e: étiquette de la branche qui y mène} : parents centrés au-dessus des fils
  function svgN(a, dx) {
    dx = dx || 46; let k = 0, prof = 0; const ns = [];
    (function w(n, p) { prof = Math.max(prof, p); if (n.k && n.k.length) { n.k.forEach(c => w(c, p + 1)); n.x = (n.k[0].x + n.k[n.k.length - 1].x) / 2; } else n.x = k++; n.y = p; ns.push(n); })(a, 0);
    const X = o => 26 + o.x * dx, Y = o => 26 + o.y * 60; let li = '', no = '';
    ns.forEach(o => { (o.k || []).forEach(c => { li += `<line x1="${X(o)}" y1="${Y(o)}" x2="${X(c)}" y2="${Y(c)}"/>`; if (c.e !== undefined) no += `<text class="idx" x="${(X(o) + X(c)) / 2 + (X(c) < X(o) ? -9 : 9)}" y="${(Y(o) + Y(c)) / 2 - 2}">${c.e}</text>`; }); no += `<g class="${o.k ? '' : 'hl'}"><circle cx="${X(o)}" cy="${Y(o)}" r="18"/><text x="${X(o)}" y="${Y(o)}">${o.t}</text></g>`; });
    const W = 52 + (k - 1) * dx, T = 52 + prof * 60;
    return `<svg class="tree" viewBox="0 0 ${W} ${T}" width="${W}" height="${T}" role="img" aria-label="arbre">${li}${no}</svg>`;
  }
  // image noir et blanc : tableau de chaînes ('N' ou 'B')
  function svgImg(M) {
    const n = M.length, c = 128 / n; let s = '';
    M.forEach((l, i) => [...l].forEach((p, j) => { s += `<rect x="${1 + j * c}" y="${1 + i * c}" width="${c}" height="${c}" fill="${p === 'N' ? '#222' : '#fff'}" stroke="#999" stroke-width="1"/>`; }));
    return `<svg viewBox="0 0 130 130" width="130" height="130" role="img" aria-label="image en noir et blanc">${s}</svg>`;
  }
  const fig = (...l) => '<div class="tree-fig">' + l.map(([s, c]) => `<figure>${s}${c ? `<figcaption>${c}</figcaption>` : ''}</figure>`).join('') + '</div>';

  /* ---------------- ABR ---------------- */
  const ins = (a, x) => (!a ? nd(x) : x < a.v ? nd(a.v, ins(a.g, x), a.d) : x > a.v ? nd(a.v, a.g, ins(a.d, x)) : a);
  const mk = xs => xs.reduce(ins, null);
  const amin = a => (a.g ? amin(a.g) : a.v);
  const sup = (a, x) => (!a ? null : x < a.v ? nd(a.v, sup(a.g, x), a.d) : x > a.v ? nd(a.v, a.g, sup(a.d, x)) : !a.g ? a.d : !a.d ? a.g : nd(amin(a.d), a.g, sup(a.d, amin(a.d))));
  const pre = a => (a ? [a.v, ...pre(a.g), ...pre(a.d)] : []), inf = a => (a ? [...inf(a.g), a.v, ...inf(a.d)] : []), post = a => (a ? [...post(a.g), ...post(a.d), a.v] : []);
  const prof = a => (a ? 1 + Math.max(prof(a.g), prof(a.d)) : -1);
  const hsA = (a, p) => { if (!a) return 'Nil'; const s = `Bin ${a.v} ${hsA(a.g, 1)} ${hsA(a.d, 1)}`; return p ? '(' + s + ')' : s; };
  const a1 = mk([8, 3, 10, 1, 6, 14, 4, 7]);

  /* ---------------- Huffman (même procédé que le code Haskell du cours) ---------------- */
  function huff(fs) {
    let l = fs.map(([c, n]) => ({ n, t: { c } })).sort((x, y) => x.n - y.n);
    const etapes = [];
    while (l.length > 1) { const [x, y, ...r] = l, z = { n: x.n + y.n, t: { g: x.t, d: y.t } }; etapes.push([x.n, y.n, z.n]); let i = 0; while (i < r.length && r[i].n < z.n) i++; r.splice(i, 0, z); l = r; }
    return { t: l[0].t, etapes };
  }
  const codes = (t, p = '', o = {}) => { if (t.c) o[t.c] = p; else { codes(t.g, p + '0', o); codes(t.d, p + '1', o); } return o; };
  const hdraw = (t, F, e) => t.c ? { t: t.c, e, n: F[t.c] } : (() => { const k = [hdraw(t.g, F, 0), hdraw(t.d, F, 1)], n = k[0].n + k[1].n; return { t: n, k, e, n }; })();
  const hsH = (t, p) => { const s = t.c ? `Feuille '${t.c}'` : `Noeud ${hsH(t.g, 1)} ${hsH(t.d, 1)}`; return p ? '(' + s + ')' : s; };
  const FR = [['a', 5], ['b', 2], ['r', 2], ['c', 1], ['d', 1]], HF = huff(FR);

  /* ---------------- Quadtrees ---------------- */
  const quad = M => { const s = M.join(''); if (/^N+$|^B+$/.test(s)) return s[0]; const n = M.length / 2, c = (i, j) => quad(M.slice(i, i + n).map(l => l.slice(j, j + n))); return [c(0, 0), c(0, n), c(n, 0), c(n, n)]; };
  const hsQ = (q, p) => { const s = typeof q === 'string' ? 'Uni ' + q : 'Div ' + q.map(x => hsQ(x, 1)).join(' '); return p ? '(' + s + ')' : s; };
  const qdraw = q => (typeof q === 'string' ? { t: q } : { t: '', k: q.map(qdraw) });
  const qf = q => (typeof q === 'string' ? 1 : q.reduce((a, x) => a + qf(x), 0));
  const IM = ['BBNN', 'BBNN', 'NBBB', 'BNBB'];

  const cours = [
    { t: 'h', title: 'Arbres binaires de recherche' },
    { t: 'def', title: 'Arbre binaire', body: h`
      <p>Un arbre binaire est soit <b>vide</b>, soit formé d'une <b>étiquette</b> et de deux sous-arbres, gauche et droit. La définition se recopie en Haskell :</p>
      ~~~
      data Arbre a = Nil | Bin a (Arbre a) (Arbre a)
        deriving (Eq, Show)

      t1 :: Arbre Int
      t1 = ${hsA(a1)}
      ~~~
      ${fig([svgBin(a1), 'l\'arbre t1'])}
      <p>Une feuille s'écrit {{Bin x Nil Nil}}.</p>` },
    { t: 'meth', title: 'Le schéma des fonctions sur un arbre', body: h`
      <p>Deux constructeurs, deux équations ; deux sous-arbres, <b>deux appels récursifs</b> :</p>
      ~~~
      nbNoeuds :: Arbre a -> Int
      nbNoeuds Nil         = 0
      nbNoeuds (Bin _ g d) = 1 + nbNoeuds g + nbNoeuds d

      profondeur :: Arbre a -> Int
      profondeur Nil         = -1
      profondeur (Bin _ g d) = 1 + max (profondeur g) (profondeur d)

      > nbNoeuds t1 ==> 8
      > profondeur t1 ==> 3
      > profondeur (Bin 'a' Nil Nil) ==> 0
      ~~~
      <p>La profondeur est le nombre de <b>branches</b> du plus long chemin partant de la racine. Une feuille est à profondeur 0, d'où le $-1$ pour l'arbre vide. (Certains énoncés comptent les nœuds et prennent 0 pour {{Nil}} : vérifie la convention sur les exemples donnés.)</p>` },
    { t: 'def', title: 'Parcours', body: h`
      ~~~
      prefixe, infixe, postfixe :: Arbre a -> [a]
      prefixe Nil          = []
      prefixe (Bin x g d)  = [x] ++ prefixe g ++ prefixe d

      infixe Nil           = []
      infixe (Bin x g d)   = infixe g ++ [x] ++ infixe d

      postfixe Nil         = []
      postfixe (Bin x g d) = postfixe g ++ postfixe d ++ [x]

      > prefixe t1 ==> ${sl(pre(a1))}
      > infixe t1 ==> ${sl(inf(a1))}
      > postfixe t1 ==> ${sl(post(a1))}
      ~~~
      <p>Le nom dit où se place la <b>racine</b> : avant, entre, ou après les deux sous-arbres.</p>` },
    { t: 'def', title: 'Arbre binaire de recherche (ABR)', body: h`
      <p>Un arbre est un <b>ABR</b> si, pour <b>tout</b> nœud d'étiquette $x$ : toutes les étiquettes de son sous-arbre gauche sont $< x$, et toutes celles de son sous-arbre droit sont $> x$.</p>
      <p>On sait alors de quel côté chercher : à chaque étape, on ne descend que dans <b>un</b> sous-arbre.</p>
      ~~~
      dansABR :: Ord a => a -> Arbre a -> Bool
      dansABR _ Nil = False
      dansABR x (Bin y g d)
        | x < y     = dansABR x g
        | x > y     = dansABR x d
        | otherwise = True

      > dansABR 7 t1 ==> True
      > dansABR 5 t1 ==> False
      ~~~` },
    { t: 'thm', title: 'Parcours infixe d\'un ABR', body: h`<p>Le parcours <b>infixe</b> d'un ABR donne ses étiquettes en <b>ordre strictement croissant</b>.</p>`,
      proof: h`<p>Induction structurelle. {{Nil}} donne la liste vide. Pour {{Bin x g d}} : les sous-arbres sont des ABR, donc {{infixe g}} et {{infixe d}} sont croissantes par hypothèse. Tous les éléments de la première sont $< x$, tous ceux de la seconde sont $> x$ : {{infixe g ++ [x] ++ infixe d}} est donc croissante.</p>` },
    { t: 'def', title: 'Insertion', body: h`
      <p>Même descente que la recherche ; arrivé à {{Nil}}, on y met une feuille. La fonction <b>reconstruit</b> le chemin parcouru, les autres sous-arbres sont réutilisés tels quels.</p>
      ~~~
      inserer :: Ord a => a -> Arbre a -> Arbre a
      inserer x Nil = Bin x Nil Nil
      inserer x t@(Bin y g d)
        | x < y     = Bin y (inserer x g) d
        | x > y     = Bin y g (inserer x d)
        | otherwise = t

      depuisListe :: Ord a => [a] -> Arbre a
      depuisListe = foldl (flip inserer) Nil

      > infixe (inserer 5 t1) ==> ${sl(inf(ins(a1, 5)))}
      > depuisListe [8,3,10,1,6,14,4,7] == t1 ==> True
      > infixe (depuisListe "haskell") ==> "aehkls"
      ~~~
      <p>{{infixe . depuisListe}} trie une liste (et supprime les doublons).</p>` },
    { t: 'def', title: 'Suppression', body: h`
      <p>Une fois le nœud trouvé, trois cas :</p>
      <ul><li>un sous-arbre est vide : on le remplace par <b>l'autre</b> ;</li><li>les deux sont non vides : on met à sa place le <b>minimum du sous-arbre droit</b>, qu'on retire de ce sous-arbre.</li></ul>
      ~~~
      minimumABR :: Arbre a -> a
      minimumABR (Bin x Nil _) = x
      minimumABR (Bin _ g _)   = minimumABR g

      supprimer :: Ord a => a -> Arbre a -> Arbre a
      supprimer _ Nil = Nil
      supprimer x (Bin y g d)
        | x < y     = Bin y (supprimer x g) d
        | x > y     = Bin y g (supprimer x d)
        | otherwise = retirerRacine g d
        where retirerRacine Nil t = t
              retirerRacine t Nil = t
              retirerRacine s t   = Bin m s (supprimer m t)
                where m = minimumABR t

      > infixe (supprimer 3 t1) ==> ${sl(inf(sup(a1, 3)))}
      > prefixe (supprimer 3 t1) ==> ${sl(pre(sup(a1, 3)))}
      ~~~
      ${fig([svgBin(a1, [3, 4]), 'avant : on supprime 3, remplacé par 4'], [svgBin(sup(a1, 3), [4]), 'après'])}
      <p>L'arbre reste un ABR, et sa profondeur n'augmente pas.</p>` },

    { t: 'h', title: 'Arbres équilibrés et tas binaires' },
    { t: 'prop', title: 'Pourquoi l\'équilibre compte', body: h`
      <p>Recherche, insertion et suppression coûtent au plus la <b>profondeur</b> de l'arbre. Un arbre à $n$ nœuds et de profondeur $p$ vérifie $n \leq 2^{p+1} - 1$, donc $p \geq \log_2(n+1) - 1$. Au pire (insertion d'une liste déjà triée), $p = n - 1$ : l'arbre est une simple liste.</p>`,
      proof: h`<p>Induction : $n = 0$ et $p = -1$ pour {{Nil}}, et $2^0 - 1 = 0$. Pour {{Bin x g d}} de profondeur $p$, chaque sous-arbre a une profondeur $\leq p - 1$, donc au plus $2^p - 1$ nœuds ; au total $n \leq 1 + 2(2^p - 1) = 2^{p+1} - 1$.</p>` },
    { t: 'def', title: 'Arbre équilibré', body: h`
      <p>Un arbre est <b>équilibré</b> si, en <b>tout</b> nœud, les profondeurs des deux sous-arbres diffèrent d'au plus 1.</p>
      ~~~
      equilibre :: Arbre a -> Bool
      equilibre Nil         = True
      equilibre (Bin _ g d) = abs (profondeur g - profondeur d) <= 1
                              && equilibre g && equilibre d

      > equilibre t1 ==> ${(function e(a) { return !a || (Math.abs(prof(a.g) - prof(a.d)) <= 1 && e(a.g) && e(a.d)); })(a1) ? 'True' : 'False'}
      > equilibre (depuisListe [1,2,3]) ==> False
      ~~~
      <p>Cette version recalcule les profondeurs à chaque niveau. On fait mieux en calculant l'équilibre et la profondeur <b>en un seul parcours</b> (exercice).</p>` },
    { t: 'def', title: 'Construire un arbre équilibré', body: h`
      <p>À partir d'une liste <b>triée</b>, on met l'élément du milieu à la racine :</p>
      ~~~
      equilibrer :: [a] -> Arbre a
      equilibrer [] = Nil
      equilibrer xs = Bin x (equilibrer gauche) (equilibrer droite)
        where (gauche, x:droite) = splitAt (length xs ´div´ 2) xs

      > profondeur (equilibrer [1..15]) ==> 3
      > profondeur (depuisListe [1..15]) ==> 14
      ~~~` },
    { t: 'def', title: 'Tas binaire', body: h`
      <p>Un <b>tas</b> (min) est un arbre où l'étiquette de chaque nœud est <b>inférieure ou égale</b> à celles de ses fils. Le minimum est donc à la racine. Attention : ce n'est <b>pas</b> un ABR, il n'y a aucune règle entre la gauche et la droite.</p>
      ~~~
      estTas :: Ord a => Arbre a -> Bool
      estTas Nil         = True
      estTas (Bin x g d) = petit g && petit d && estTas g && estTas d
        where petit Nil         = True
              petit (Bin y _ _) = x <= y

      ajouter :: Ord a => a -> Arbre a -> Arbre a
      ajouter x Nil         = Bin x Nil Nil
      ajouter x (Bin y g d) = Bin (min x y) (ajouter (max x y) d) g

      > estTas (foldr ajouter Nil [5,2,8,1]) ==> True
      > equilibre (foldr ajouter Nil [1..20]) ==> True
      ~~~
      <p>L'astuce de {{ajouter}} : le plus petit reste à la racine, le plus grand descend dans le sous-arbre <b>droit</b>, puis on <b>échange</b> les deux côtés. Les insertions se répartissent, et le tas reste équilibré.</p>` },

    { t: 'h', title: 'Codage de Huffman' },
    { t: 'def', title: 'Principe', body: h`
      <p>Pour compresser un texte, on donne un code <b>court</b> aux caractères <b>fréquents</b>. Les caractères sont aux feuilles d'un arbre binaire ; le code d'un caractère est le chemin de la racine à sa feuille : <b>0 à gauche, 1 à droite</b>.</p>
      ~~~
      data Huff = Feuille Char | Noeud Huff Huff
        deriving Show

      abra :: Huff
      abra = ${hsH(HF.t)}
      ~~~
      ${fig([svgN(hdraw(HF.t, Object.fromEntries(FR))), 'arbre obtenu pour « abracadabra » (5 a, 2 b, 2 r, 1 c, 1 d) ; les nœuds portent la somme des fréquences'])}
      <p>${Object.entries(codes(HF.t)).sort().map(([c, k]) => h`{{${c}}} : <b>${k}</b>`).join(' — ')}</p>` },
    { t: 'def', title: 'Coder', body: h`
      ~~~
      presentDans :: Char -> Huff -> Bool
      presentDans c (Feuille x) = c == x
      presentDans c (Noeud g d) = presentDans c g || presentDans c d

      codeCar :: Huff -> Char -> String
      codeCar (Feuille _) _ = ""
      codeCar (Noeud g d) c
        | presentDans c g = '0' : codeCar g c
        | otherwise       = '1' : codeCar d c

      coder :: Huff -> String -> String
      coder t = concat . map (codeCar t)

      > codeCar abra 'a' ==> "${codes(HF.t).a}"
      > coder abra "bar" ==> "${[...'bar'].map(c => codes(HF.t)[c]).join('')}"
      > length (coder abra "abracadabra") ==> ${[...'abracadabra'].reduce((s, c) => s + codes(HF.t)[c].length, 0)}
      ~~~
      <p>${[...'abracadabra'].reduce((s, c) => s + codes(HF.t)[c].length, 0)} bits, au lieu de $11 \times 8 = 88$ avec 8 bits par caractère.</p>` },
    { t: 'thm', title: 'Le décodage est sans ambiguïté', body: h`<p>Les caractères étant aux <b>feuilles</b>, aucun code n'est le début d'un autre (code <b>préfixe</b>) : en lisant les bits de gauche à droite, on sait exactement quand un caractère se termine.</p>`,
      proof: '<p>Si le code de $c$ était un début du code de $c\'$, la feuille de $c$ serait sur le chemin menant à celle de $c\'$. Une feuille n\'ayant pas de descendant, c\'est impossible pour $c \\neq c\'$.</p>' },
    { t: 'def', title: 'Décoder', body: h`
      <p>On descend dans l'arbre bit par bit ; arrivé à une feuille, on note le caractère et on <b>repart de la racine</b>. Il faut donc garder l'arbre entier en mémoire, en plus de la position courante :</p>
      ~~~
      decoder :: Huff -> String -> String
      decoder racine = descendre racine
        where
          descendre (Feuille c) []       = [c]
          descendre (Feuille c) bs       = c : descendre racine bs
          descendre (Noeud g _) ('0':bs) = descendre g bs
          descendre (Noeud _ d) ('1':bs) = descendre d bs
          descendre _           _        = []

      > decoder abra (coder abra "abracadabra") ==> "abracadabra"
      ~~~` },
    { t: 'algo', title: 'Construction de l\'arbre', body: h`
      <p>On part d'une feuille par caractère, avec sa fréquence. Tant qu'il reste plus d'un arbre, on <b>réunit les deux plus légers</b>.</p>
      ~~~
      construire :: [(Char, Int)] -> Huff
      construire fs = reunir (foldr placer [] [(n, Feuille c) | (c, n) <- fs])
        where
          reunir [(_, t)]           = t
          reunir ((n, s):(m, t):ts) = reunir (placer (n + m, Noeud s t) ts)
          placer x [] = [x]
          placer (n, s) ((m, t):ts)
            | n <= m    = (n, s) : (m, t) : ts
            | otherwise = (m, t) : placer (n, s) ts

      > length (coder (construire [('a',5),('b',2),('r',2),('c',1),('d',1)]) "abracadabra") ==> 23
      ~~~
      <p>{{placer}} insère dans une liste triée par poids. En cas d'égalité, plusieurs arbres sont possibles, mais la longueur totale du texte codé est <b>toujours la même</b>, et c'est la plus petite possible.</p>` },

    { t: 'h', title: 'Quadtrees et images' },
    { t: 'def', title: 'Quadtree', body: h`
      <p>Dans un <b>quadtree</b>, chaque nœud a <b>0 ou 4</b> fils. On s'en sert pour une image carrée de $2^k \times 2^k$ pixels : si elle est d'une seule couleur, c'est une feuille ; sinon, on la coupe en quatre quarts, dans l'ordre <b>nord-ouest, nord-est, sud-ouest, sud-est</b>.</p>
      ~~~
      data Pixel = B | N
        deriving (Eq, Show)

      data Quad = Uni Pixel | Div Quad Quad Quad Quad
        deriving (Eq, Show)

      image1 :: Quad
      image1 = ${hsQ(quad(IM))}
      ~~~
      ${fig([svgImg(IM), 'image 4 × 4 (k = 2)'], [svgN(qdraw(quad(IM)), 40), 'son quadtree'])}
      <p>7 feuilles au lieu de 16 pixels. Le quadtree seul <b>ne suffit pas</b> à retrouver l'image : {{Uni N}} est un carré noir de n'importe quelle taille. On retient donc le couple {{(k, quadtree)}}.</p>` },
    { t: 'ex', title: 'Fonctions sur les quadtrees', body: h`
      <p>Deux constructeurs, quatre composants récursifs : quatre appels.</p>
      ~~~
      negatif :: Quad -> Quad
      negatif (Uni B)       = Uni N
      negatif (Uni N)       = Uni B
      negatif (Div a b c d) = Div (negatif a) (negatif b) (negatif c) (negatif d)

      nbNoirs :: Int -> Quad -> Int
      nbNoirs _ (Uni B)       = 0
      nbNoirs k (Uni N)       = 4 ^ k
      nbNoirs k (Div a b c d) = sum (map (nbNoirs (k - 1)) [a, b, c, d])

      > nbNoirs 2 image1 ==> 6
      > nbNoirs 2 (negatif image1) ==> 10
      ~~~
      <p>Une feuille à profondeur $i$ d'une image de taille $k$ représente $4^{k-i}$ pixels.</p>` },
    { t: 'ex', title: 'Afficher une image', body: h`
      <p>On passe par la matrice de pixels, puis par une chaîne avec des retours à la ligne ({{\n}}). {{putStr}} l'écrit à l'écran : son type {{String -> IO ()}} signale un <b>effet</b> (une entrée-sortie), séparé des fonctions pures.</p>
      ~~~
      type Matrice a = [[a]]

      versMatrice :: Int -> Quad -> Matrice Pixel
      versMatrice k (Uni p) = replicate (2 ^ k) (replicate (2 ^ k) p)
      versMatrice k (Div no ne so se) = zipWith (++) (m no) (m ne) ++ zipWith (++) (m so) (m se)
        where m = versMatrice (k - 1)

      dessin :: Matrice Pixel -> String
      dessin = unlines . map (map car)
        where car N = '#'
              car B = '.'

      > versMatrice 1 (Div (Uni N) (Uni B) (Uni B) (Uni N)) ==> [[N,B],[B,N]]
      > dessin (versMatrice 2 image1) ==> "..##\n..##\n#...\n.#..\n"
      ~~~
      <p>{{zipWith (++)}} colle deux matrices <b>côte à côte</b> (ligne par ligne) ; {{++}} les met l'une <b>au-dessous</b> de l'autre.</p>` }
  ];

  const fiche = [
    { part: '1. Arbres binaires de recherche' },
    { k: 'def', t: 'Arbre binaire', prio: true, hyp: h`{{data Arbre a = Nil | Bin a (Arbre a) (Arbre a)}}`, concl: [h`<u>Deux équations</u> ({{Nil}}, {{Bin x g d}}), <u>deux appels récursifs</u>`, h`Parcours : la racine <b>avant</b> (préfixe), <b>entre</b> (infixe), <b>après</b> (postfixe)`, h`Profondeur : {{Nil}} → $-1$ (feuille à 0) ou 0 (feuille à 1) : <u>vérifier la convention</u>`] },
    { k: 'def', t: 'ABR', prio: true, hyp: h`En <u>tout</u> nœud : gauche $< x <$ droite.`, concl: [h`Infixe d'un ABR = <u>liste triée</u>`, h`Recherche et insertion : comparer, descendre d'<u>un seul côté</u>, coût ≤ profondeur`, h`<b>Suppression</b> : un côté vide → l'autre ; sinon → <u>minimum du sous-arbre droit</u>`] },
    { k: 'form', t: 'Insertion à savoir écrire', prio: true, concl: [h`~~~
insererA :: Ord a => a -> Arbre a -> Arbre a
insererA x Nil = Bin x Nil Nil
insererA x t@(Bin y g d)
  | x < y     = Bin y (insererA x g) d
  | x > y     = Bin y g (insererA x d)
  | otherwise = t
~~~`] },
    { part: '2. Équilibre et tas' },
    { k: 'def', t: 'Équilibré', concl: [h`En <u>tout</u> nœud, {{abs (profondeur g - profondeur d) <= 1}}`, '$n$ nœuds : profondeur entre $\\log_2(n+1) - 1$ et $n - 1$'] },
    { k: 'def', t: 'Tas (min)', concl: [h`Chaque nœud ≤ ses fils : <u>minimum à la racine</u>, aucune règle gauche/droite`, h`{{ajouter x (Bin y g d) = Bin (min x y) (ajouter (max x y) d) g}}`] },
    { part: '3. Huffman et quadtrees' },
    { k: 'def', t: 'Huffman', prio: true, concl: [h`Caractères aux <u>feuilles</u> ; code = chemin, <u>0 à gauche, 1 à droite</u>`, h`Construction : réunir sans cesse les <u>deux plus petits poids</u>`, h`Décodage : à une feuille, noter le caractère et <u>repartir de la racine</u>`, 'Code <b>préfixe</b> : aucun code n\'est le début d\'un autre'] },
    { k: 'def', t: 'Quadtree', prio: true, hyp: h`{{data Quad = Uni Pixel | Div Quad Quad Quad Quad}}`, concl: [h`Ordre des quarts : <u>NO, NE, SO, SE</u>`, 'Feuille à profondeur $i$, image de taille $k$ : <u>$4^{k-i}$ pixels</u>', h`Côte à côte : {{zipWith (++)}} ; l'un sous l'autre : {{++}}`] }
  ];

  const exercices = [
    { id: 'parcours', title: 'Construire et parcourir un ABR', diff: 1, gen: 'abrParcours', enonce: h`<ol><li>Dessine l'ABR obtenu en insérant 5, 2, 8, 1, 4, 9 dans cet ordre, et écris sa valeur Haskell.</li><li>Donne ses parcours préfixe, infixe et postfixe, et sa profondeur.</li><li>Donne un autre ordre d'insertion qui produit le <b>même</b> arbre, et un ordre qui produit un arbre de profondeur 5.</li></ol>`,
      correction: h`${fig([svgBin(mk([5, 2, 8, 1, 4, 9]))])}
      ~~~
      t2 :: Arbre Int
      t2 = ${hsA(mk([5, 2, 8, 1, 4, 9]))}

      > depuisListe [5,2,8,1,4,9] == t2 ==> True
      > prefixe t2 ==> [5,2,1,4,8,9]
      > infixe t2 ==> [1,2,4,5,8,9]
      > postfixe t2 ==> [1,4,2,9,8,5]
      > profondeur t2 ==> 2
      > depuisListe (prefixe t2) == t2 ==> True
      > profondeur (depuisListe [1,2,4,5,8,9]) ==> 5
      ~~~
      <p>3. Le parcours préfixe convient toujours : chaque nœud y apparaît après ses ancêtres. L'ordre croissant donne un arbre « en liste ».</p>` },
    { id: 'simples', title: 'Fonctions élémentaires sur les arbres', diff: 1, enonce: h`<p>Écris, avec leur signature :</p><ol><li>{{somme}} des étiquettes ;</li><li>{{nbFeuilles}} ;</li><li>{{miroir}}, qui échange gauche et droite partout ;</li><li>{{mapArbre f}}, qui applique {{f}} à chaque étiquette ;</li><li>{{foldArbre}}, qui capture le schéma récursif, puis redéfinis {{somme}} et {{infixe}} avec elle.</li></ol>`,
      indication: h`<p>5. Une valeur pour {{Nil}}, une fonction à trois arguments pour {{Bin}}.</p>`,
      correction: h`~~~
      somme :: Num a => Arbre a -> a
      somme Nil         = 0
      somme (Bin x g d) = x + somme g + somme d

      nbFeuilles :: Arbre a -> Int
      nbFeuilles Nil             = 0
      nbFeuilles (Bin _ Nil Nil) = 1
      nbFeuilles (Bin _ g d)     = nbFeuilles g + nbFeuilles d

      miroir :: Arbre a -> Arbre a
      miroir Nil         = Nil
      miroir (Bin x g d) = Bin x (miroir d) (miroir g)

      mapArbre :: (a -> b) -> Arbre a -> Arbre b
      mapArbre _ Nil         = Nil
      mapArbre f (Bin x g d) = Bin (f x) (mapArbre f g) (mapArbre f d)

      foldArbre :: (a -> b -> b -> b) -> b -> Arbre a -> b
      foldArbre _ e Nil         = e
      foldArbre f e (Bin x g d) = f x (foldArbre f e g) (foldArbre f e d)

      > somme t1 ==> ${inf(a1).reduce((x, y) => x + y)}
      > nbFeuilles t1 ==> 4
      > infixe (miroir t1) ==> ${sl(inf(a1).reverse())}
      > infixe (mapArbre (* 2) t1) ==> ${sl(inf(a1).map(x => 2 * x))}
      > foldArbre (\x a b -> x + a + b) 0 t1 ==> ${inf(a1).reduce((x, y) => x + y)}
      > foldArbre (\x a b -> a ++ [x] ++ b) [] t1 ==> ${sl(inf(a1))}
      ~~~` },
    { id: 'est-abr', title: 'Est-ce un ABR ?', diff: 2, enonce: h`<ol><li>Un étudiant propose la fonction ci-dessous. Donne un arbre où elle répond {{True}} alors que ce n'est pas un ABR.</li><li>Écris une version correcte à l'aide du parcours infixe.</li><li>Écris une version correcte en <b>un</b> parcours, qui transporte les bornes autorisées (avec {{Maybe}}).</li></ol>
      ~~~
      faux :: Ord a => Arbre a -> Bool
      faux Nil         = True
      faux (Bin x g d) = plusPetit g && plusGrand d && faux g && faux d
        where plusPetit (Bin y _ _) = y < x
              plusPetit Nil         = True
              plusGrand (Bin y _ _) = y > x
              plusGrand Nil         = True
      ~~~`,
      correction: h`~~~
      piege :: Arbre Int
      piege = Bin 5 (Bin 2 Nil (Bin 7 Nil Nil)) Nil

      estABR :: Ord a => Arbre a -> Bool
      estABR t = and (zipWith (<) l (tail l))
        where l = infixe t

      estABR' :: Ord a => Arbre a -> Bool
      estABR' = verif Nothing Nothing
        where
          verif _ _ Nil = True
          verif bas haut (Bin x g d) =
            auDessus bas && auDessous haut && verif bas (Just x) g && verif (Just x) haut d
            where auDessus Nothing   = True
                  auDessus (Just b)  = b < x
                  auDessous Nothing  = True
                  auDessous (Just b) = x < b

      > faux piege ==> True
      > estABR piege ==> False
      > estABR' piege ==> False
      > estABR t1 && estABR' t1 ==> True
      ~~~
      <p>1. Dans {{piege}}, 7 est à gauche de 5. La fonction ne compare qu'un nœud à ses <b>fils</b>, alors que la condition porte sur <b>tout</b> le sous-arbre.</p>` },
    { id: 'suppression', title: 'Supprimer dans un ABR', diff: 2, gen: 'abrSuppr', enonce: h`<ol><li>Écris {{supprimerMin}}, qui enlève le plus petit élément d'un ABR non vide.</li><li>On propose de réunir les deux sous-arbres d'un nœud supprimé avec la fonction {{joindre}} ci-dessous, quand tous les éléments du premier sont plus petits que ceux du second. Que fait-elle ? Montre que le résultat est un ABR.</li><li>Compare les profondeurs obtenues avec {{supprimer}} du cours et avec {{joindre}} lorsqu'on supprime 8 (la racine) dans {{t1}}.</li></ol>
      ~~~
      joindre :: Arbre a -> Arbre a -> Arbre a
      joindre Nil t         = t
      joindre (Bin x g d) t = Bin x g (joindre d t)
      ~~~`,
      correction: h`~~~
      supprimerMin :: Arbre a -> Arbre a
      supprimerMin (Bin _ Nil d) = d
      supprimerMin (Bin x g d)   = Bin x (supprimerMin g) d
      supprimerMin Nil           = Nil

      supprimerJ :: Ord a => a -> Arbre a -> Arbre a
      supprimerJ _ Nil = Nil
      supprimerJ x (Bin y g d)
        | x < y     = Bin y (supprimerJ x g) d
        | x > y     = Bin y g (supprimerJ x d)
        | otherwise = joindre g d

      > infixe (supprimerMin t1) ==> ${sl(inf(a1).slice(1))}
      > infixe (supprimerJ 8 t1) == infixe (supprimer 8 t1) ==> True
      > profondeur (supprimerJ 8 t1) ==> 4
      > profondeur (supprimer 8 t1) ==> 3
      ~~~
      <p>2. {{joindre}} accroche le second arbre tout au bout de la branche droite du premier. ABR par induction : tout élément de {{d}} et de {{t}} est plus grand que {{x}}, et {{joindre d t}} est un ABR par hypothèse.</p>
      <p>3. {{joindre}} peut <b>augmenter</b> la profondeur (jusqu'à la somme des deux, plus 1). La méthode du minimum ne l'augmente jamais.</p>` },
    { id: 'chemin', title: 'Chemins et intervalles', diff: 2, enonce: h`<ol><li>Écris {{chemin x t}}, la liste des étiquettes de la racine jusqu'à {{x}}, sous la forme d'un {{Maybe [a]}} ({{Nothing}} si {{x}} est absent).</li><li>Écris {{entre a b t}}, la liste triée des étiquettes comprises entre {{a}} et {{b}}, sans visiter de sous-arbre inutile.</li><li>Écris {{niveau n t}}, les étiquettes situées à profondeur {{n}}, de gauche à droite.</li></ol>`,
      correction: h`~~~
      chemin :: Ord a => a -> Arbre a -> Maybe [a]
      chemin _ Nil = Nothing
      chemin x (Bin y g d)
        | x == y    = Just [y]
        | otherwise = case chemin x (if x < y then g else d) of
            Nothing -> Nothing
            Just c  -> Just (y : c)

      entre :: Ord a => a -> a -> Arbre a -> [a]
      entre _ _ Nil = []
      entre a b (Bin x g d)
        | x < a     = entre a b d
        | x > b     = entre a b g
        | otherwise = entre a b g ++ [x] ++ entre a b d

      niveau :: Int -> Arbre a -> [a]
      niveau _ Nil         = []
      niveau 0 (Bin x _ _) = [x]
      niveau n (Bin _ g d) = niveau (n - 1) g ++ niveau (n - 1) d

      > chemin 7 t1 ==> Just [8,3,6,7]
      > chemin 5 t1 ==> Nothing
      > entre 4 9 t1 ==> [4,6,7,8]
      > niveau 2 t1 ==> [1,6,14]
      ~~~` },
    { id: 'equilibre', title: 'Tester l\'équilibre en un seul parcours', diff: 3, enonce: h`<ol><li>Pourquoi la fonction {{equilibre}} du cours appelle-t-elle {{profondeur}} beaucoup trop souvent ?</li><li>Écris {{etat :: Arbre a -> Maybe Int}} qui renvoie {{Just}} la profondeur si l'arbre est équilibré, {{Nothing}} sinon, en un seul parcours.</li><li>Déduis-en {{equilibre2}}.</li></ol>`,
      correction: h`~~~
      etat :: Arbre a -> Maybe Int
      etat Nil = Just (-1)
      etat (Bin _ g d) = case (etat g, etat d) of
        (Just p, Just q) | abs (p - q) <= 1 -> Just (1 + max p q)
        _                                   -> Nothing

      equilibre2 :: Arbre a -> Bool
      equilibre2 t = case etat t of
        Nothing -> False
        Just _  -> True

      > etat (equilibrer [1..10]) ==> Just 3
      > equilibre2 (depuisListe [1..5]) ==> False
      ~~~
      <p>1. {{profondeur}} parcourt <b>tout</b> un sous-arbre, et on la rappelle à chaque nœud : un nœud situé à la profondeur $i$ est visité $i$ fois. Sur un arbre bien rempli, cela fait de l'ordre de $n \log n$ visites au lieu de $n$.</p>` },
    { id: 'tas', title: 'Type examen : tas binaires', diff: 3, enonce: h`<p>On reprend les tas du cours : {{ajouter}} insère un élément.</p><ol><li>Écris {{fusion}}, qui réunit deux tas en un seul.</li><li>Écris {{extraireMin}}, qui renvoie le minimum et le tas restant ({{Nothing}} si le tas est vide).</li><li>Écris {{triTas}}, le tri d'une liste à l'aide d'un tas.</li><li>Montre que {{ajouter x t}} est un tas si {{t}} en est un.</li></ol>`,
      indication: h`<p>1. La racine du résultat est la plus petite des deux racines ; on fusionne l'autre tas avec un des sous-arbres.</p>`,
      correction: h`~~~
      fusion :: Ord a => Arbre a -> Arbre a -> Arbre a
      fusion Nil t = t
      fusion t Nil = t
      fusion s@(Bin x g d) t@(Bin y g' d')
        | x <= y    = Bin x (fusion d t) g
        | otherwise = Bin y (fusion d' s) g'

      extraireMin :: Ord a => Arbre a -> Maybe (a, Arbre a)
      extraireMin Nil         = Nothing
      extraireMin (Bin x g d) = Just (x, fusion g d)

      triTas :: Ord a => [a] -> [a]
      triTas = vider . foldr ajouter Nil
        where vider t = case extraireMin t of
                Nothing     -> []
                Just (x, r) -> x : vider r

      > triTas [5,2,8,1,9,2] ==> [1,2,2,5,8,9]
      > estTas (fusion (foldr ajouter Nil [4,7]) (foldr ajouter Nil [1,5,6])) ==> True
      ~~~
      <p>4. Induction. {{Bin x Nil Nil}} est un tas. Pour {{Bin y g d}} : la racine devient $m = \min(x, y)$, et on insère $M = \max(x, y)$ dans {{d}}, qui donne un tas par hypothèse, contenant les étiquettes de {{d}} et $M$. Toutes sont $\geq m$ : celles de {{d}} et de {{g}} sont $\geq y \geq m$, et $M \geq m$.</p>` },
    { id: 'huffman-main', title: 'Huffman à la main', diff: 2, gen: 'huffman', enonce: h`<p>Un texte contient les caractères A, B, C, D, E avec les fréquences 8, 3, 1, 4 et 2.</p><ol><li>Construis un arbre de Huffman et donne le code de chaque caractère.</li><li>Quelle est la longueur totale du texte codé ? Compare avec un code où chaque caractère occupe 3 bits.</li><li>Pourquoi 3 bits par caractère au minimum pour un code de longueur fixe ?</li></ol>`,
      correction: (() => { const F = [['A', 8], ['B', 3], ['C', 1], ['D', 4], ['E', 2]], H = huff(F), c = codes(H.t), L = F.reduce((s, [x, n]) => s + n * c[x].length, 0); return h`<p>Regroupements successifs : ${H.etapes.map(e => `${e[0]} + ${e[1]} = ${e[2]}`).join(' ; ')}.</p>${fig([svgN(hdraw(H.t, Object.fromEntries(F)))])}
      <p>${F.map(([x]) => `${x} : <b>${c[x]}</b>`).join(' — ')}</p>
      <p>2. ${'$' + F.map(([x, n]) => `${n} \\times ${c[x].length}`).join(' + ')} = ${L}$ bits, contre $18 \times 3 = 54$. Une autre façon de départager les égalités donnerait d'autres codes, mais la même longueur totale.</p>
      <p>3. Avec 2 bits, on n'a que $2^2 = 4$ codes pour 5 caractères.</p>
      ~~~
      > length (coder (construire [('A',8),('B',3),('C',1),('D',4),('E',2)]) "AAAAAAAABBBCDDDDEE") ==> ${L}
      ~~~`; })() },
    { id: 'huffman-code', title: 'Huffman : fréquences et taux de compression', diff: 3, enonce: h`<ol><li>Écris {{frequences :: String -> [(Char, Int)]}}, le nombre d'apparitions de chaque caractère.</li><li>Écris {{taux :: String -> Double}} : le nombre de bits du texte codé, divisé par le nombre de bits à raison de 8 par caractère.</li><li>Écris {{correct}}, qui vérifie qu'un texte codé puis décodé redonne le texte.</li><li>Que se passe-t-il pour le texte {{"aaaa"}} ?</li></ol>`,
      correction: h`~~~
      frequences :: String -> [(Char, Int)]
      frequences = foldr compte []
        where compte c [] = [(c, 1)]
              compte c ((x, n):fs)
                | c == x    = (x, n + 1) : fs
                | otherwise = (x, n) : compte c fs

      taux :: String -> Double
      taux texte = fromIntegral (length (coder arbre texte)) / fromIntegral (8 * length texte)
        where arbre = construire (frequences texte)

      correct :: String -> Bool
      correct texte = decoder arbre (coder arbre texte) == texte
        where arbre = construire (frequences texte)

      > frequences "banane" ==> [('e',1),('n',2),('a',2),('b',1)]
      > taux "aaabbbcc" ==> 0.203125
      > correct "un corbeau sur un arbre" ==> True
      > coder (construire (frequences "aaaa")) "aaaa" ==> ""
      ~~~
      <p>4. Un seul caractère : l'arbre est une feuille, le code est <b>vide</b>, et l'on ne sait plus combien de {{a}} écrire. Il faut traiter ce cas à part, par exemple en imposant le code {{"0"}}, ou en transmettant la longueur du texte.</p>` },
    { id: 'quad-op', title: 'Opérations sur les images', diff: 2, gen: 'quadtree', enonce: h`<p>Avec le type {{Quad}} du cours (quarts dans l'ordre NO, NE, SO, SE), écris :</p><ol><li>{{nbUni}} et {{profQ}} : nombre de feuilles et profondeur ;</li><li>{{retourner}} : symétrie gauche-droite ;</li><li>{{transposer}} : symétrie par rapport à la diagonale principale ;</li><li>{{quartTour}} : rotation d'un quart de tour dans le sens des aiguilles d'une montre. Peut-on l'obtenir à partir des deux précédentes ?</li></ol>`,
      correction: h`~~~
      nbUni :: Quad -> Int
      nbUni (Uni _)       = 1
      nbUni (Div a b c d) = sum (map nbUni [a, b, c, d])

      profQ :: Quad -> Int
      profQ (Uni _)       = 0
      profQ (Div a b c d) = 1 + maximum (map profQ [a, b, c, d])

      retourner :: Quad -> Quad
      retourner (Uni p)           = Uni p
      retourner (Div no ne so se) = Div (retourner ne) (retourner no) (retourner se) (retourner so)

      transposer :: Quad -> Quad
      transposer (Uni p)           = Uni p
      transposer (Div no ne so se) = Div (transposer no) (transposer so) (transposer ne) (transposer se)

      quartTour :: Quad -> Quad
      quartTour (Uni p)           = Uni p
      quartTour (Div no ne so se) = Div (quartTour so) (quartTour no) (quartTour se) (quartTour ne)

      > nbUni image1 ==> 7
      > profQ image1 ==> 2
      > quartTour image1 == retourner (transposer image1) ==> True
      > retourner (retourner image1) == image1 ==> True
      > versMatrice 1 (transposer (Div (Uni B) (Uni N) (Uni B) (Uni B))) ==> [[B,B],[N,B]]
      ~~~
      <p>4. Oui : une rotation d'un quart de tour est la composée de deux symétries, ici la transposition <b>puis</b> le retournement.</p>` },
    { id: 'quad-matrice', title: 'D\'une matrice de pixels à un quadtree', diff: 3, enonce: h`<p>La matrice est carrée, de côté $2^k$.</p><ol><li>Écris {{quarts}}, qui coupe une matrice en ses quatre quarts.</li><li>Écris {{depuisMatrice :: Matrice Pixel -> Quad}}.</li><li>Écris {{taille}}, qui donne {{k}} à partir de la matrice.</li><li>Dans quel cas le quadtree prend-il plus de place que la matrice ?</li></ol>`,
      indication: h`<p>2. Une image d'une seule couleur est une feuille. Sinon, on coupe et on recommence sur chaque quart.</p>`,
      correction: h`~~~
      quarts :: Matrice a -> (Matrice a, Matrice a, Matrice a, Matrice a)
      quarts m = (map (take n) haut, map (drop n) haut, map (take n) bas, map (drop n) bas)
        where n           = length m ´div´ 2
              (haut, bas) = splitAt n m

      depuisMatrice :: Matrice Pixel -> Quad
      depuisMatrice m
        | all (== p) (concat m) = Uni p
        | otherwise = Div (depuisMatrice a) (depuisMatrice b) (depuisMatrice c) (depuisMatrice d)
        where p            = head (head m)
              (a, b, c, d) = quarts m

      taille :: Matrice a -> Int
      taille m = length (takeWhile (< length m) (iterate (* 2) 1))

      > depuisMatrice (versMatrice 2 image1) == image1 ==> True
      > depuisMatrice [[N,N],[N,N]] ==> Uni N
      > taille (versMatrice 3 (Uni B)) ==> 3
      ~~~
      <p>4. Quand presque tous les pixels voisins diffèrent (un damier, par exemple) : autant de feuilles que de pixels, <b>plus</b> tous les nœuds internes.</p>` }
  ];

  const details = {
    'parcours': { but: '<p>Passer d\'une suite d\'insertions à un dessin, à une valeur Haskell et aux parcours.</p>', methode: '<p>Chaque nouvelle valeur part de la racine : plus petite à gauche, plus grande à droite, jusqu\'à une place libre.</p>', etapes: ['5 est la racine. 2 &lt; 5 à gauche, 8 &gt; 5 à droite.', '1 : gauche de 5, gauche de 2. 4 : gauche de 5, droite de 2. 9 : droite de 5, droite de 8.', h`En Haskell, on écrit racine, gauche, droite : {{Bin 5 (…) (…)}}. Le fils gauche de 8 est vide : {{Bin 8 Nil (Bin 9 Nil Nil)}}.`, 'Infixe : l\'ordre croissant, ce qui permet de <b>contrôler</b> le dessin.', h`Profondeur 5 avec 6 nœuds : un seul nœud par niveau, par exemple en insérant dans l'ordre croissant.`], retenir: '<p>Infixe croissant = la vérification à toujours faire.</p>' },
    'simples': { but: '<p>Maîtriser le schéma récursif sur les arbres.</p>', methode: h`<p>{{Nil}} : la valeur neutre. {{Bin x g d}} : combiner {{x}} et les résultats de {{g}} et {{d}}.</p>`, etapes: [h`{{somme}} : 0, puis {{x}} plus les deux sommes.`, h`{{nbFeuilles}} : une feuille est {{Bin _ Nil Nil}}, un motif à placer <b>avant</b> le cas général.`, h`{{miroir}} : le miroir de {{d}} passe à gauche. Il ne suffit pas d'échanger à la racine.`, h`{{mapArbre}} : même forme d'arbre, d'où un {{Bin}} dans le résultat.`, h`{{foldArbre f e}} : on remplace {{Nil}} par {{e}} et {{Bin}} par {{f}}. C'est {{foldr}} pour les arbres.`], retenir: h`<p>Attention : {{mapArbre f}} d'un ABR n'est pas toujours un ABR (essaie avec {{negate}}).</p>` },
    'est-abr': { but: '<p>Comprendre que la propriété d\'ABR est globale.</p>', methode: '<p>Chercher un petit-fils mal placé alors que chaque fils est bien placé par rapport à son père.</p>', etapes: [h`5 à la racine, 2 à gauche, 7 à droite de 2 : $2 < 5$ et $7 > 2$ passent les tests locaux, mais 7 est dans le sous-arbre gauche de 5.`, h`Un arbre est un ABR si et seulement si son parcours infixe est strictement croissant : on compare les voisins avec {{zipWith (<) l (tail l)}}.`, h`Bornes : en descendant à gauche de {{x}}, on doit rester sous {{x}} ; à droite, au-dessus. {{Nothing}} = pas de borne.`, h`{{estABR'}} s'arrête dès qu'un nœud est mal placé.`], retenir: '<p>« Pour tout nœud, <b>tout</b> le sous-arbre », pas seulement les fils.</p>' },
    'suppression': { but: '<p>Comparer deux façons de combler le trou laissé par un nœud.</p>', methode: '<p>Descendre jusqu\'au nœud comme pour une recherche, puis réunir ses deux sous-arbres.</p>', etapes: [h`Minimum : toujours tout à gauche. S'il n'y a pas de fils gauche, la racine est le minimum, et il reste {{d}}.`, h`{{joindre}} : on suit les fils droits du premier arbre jusqu'à {{Nil}}, qu'on remplace par {{t}}.`, h`Supprimer 8 dans {{t1}} : les deux sous-arbres ont pour racines 3 et 10. Avec {{joindre}}, 10 s'accroche à droite de 7 et se retrouve à profondeur 3, donc 14 à profondeur 4.`, 'Avec le minimum du sous-arbre droit, 10 remplace 8 et 14 remonte : personne ne descend.'], retenir: '<p>La profondeur est le coût des opérations : on préfère la méthode du minimum.</p>' },
    'chemin': { but: '<p>Exploiter l\'ordre pour ne visiter que le nécessaire.</p>', methode: '<p>Comparer avec la racine et décider quels sous-arbres peuvent contenir une réponse.</p>', etapes: [h`{{chemin}} : on choisit le côté avec {{if}}, puis on filtre le {{Maybe}} : l'échec se propage.`, h`{{entre}} : si {{x < a}}, tout le sous-arbre gauche est aussi trop petit, inutile d'y aller. De même à droite si {{x > b}}.`, h`Le résultat est trié, car on respecte l'ordre infixe.`, h`{{niveau}} : on diminue {{n}} à chaque étage ; il arrive à 0 au bon niveau.`], retenir: h`<p>Dans un ABR, une fonction efficace <b>élimine</b> un sous-arbre à chaque comparaison.</p>` },
    'equilibre': { but: '<p>Calculer deux informations en même temps.</p>', methode: '<p>Renvoyer à la fois « est-ce équilibré ? » et la profondeur, pour que le nœud parent puisse s\'en servir.</p>', etapes: [h`{{Maybe Int}} réunit les deux : {{Nothing}} = non équilibré, {{Just p}} = équilibré, de profondeur {{p}}.`, h`On filtre le <b>couple</b> des deux résultats : il faut deux {{Just}}, et un écart d'au plus 1.`, h`Le cas {{_}} ramasse tous les échecs : un sous-arbre non équilibré, ou un écart trop grand.`, 'Chaque nœud est visité une seule fois.'], retenir: '<p>Un calcul refait à chaque niveau ? <b>Fais-le remonter</b> avec le résultat.</p>' },
    'tas': { but: '<p>Écrire les opérations d\'une file de priorité.</p>', methode: '<p>La racine est le minimum ; tout le travail consiste à réunir deux tas.</p>', etapes: [h`{{fusion}} : on garde la plus petite racine, et on fusionne l'autre tas avec le sous-arbre droit. L'échange des côtés garde l'arbre bien réparti, comme dans {{ajouter}}.`, h`{{extraireMin}} : la racine est le minimum, le reste est la fusion des deux sous-arbres.`, h`{{triTas}} : tout ajouter, puis extraire jusqu'à ce que le tas soit vide.`, h`Preuve pour {{ajouter}} : on vérifie la racine, puis chaque sous-arbre (hypothèse d'induction pour celui qui a changé, hypothèse de départ pour l'autre).`], retenir: h`<p>{{ajouter x t}} est d'ailleurs {{fusion (Bin x Nil Nil) t}}, à la disposition près.</p>` },
    'huffman-main': { but: '<p>Dérouler l\'algorithme de Huffman.</p>', methode: '<p>À chaque étape, réunir les <b>deux</b> plus petits poids, remettre la somme dans la liste triée, et recommencer.</p>', etapes: ['Liste triée : C 1, E 2, B 3, D 4, A 8.', '1 + 2 = 3, à replacer parmi 3, 4, 8. Puis 3 + 3 = 6, puis 4 + 6 = 10, puis 8 + 10 = 18.', 'Codes : je lis 0 à gauche, 1 à droite, de la racine à la feuille.', 'Longueur totale : somme des fréquence × longueur du code. On peut aussi additionner les poids des nœuds internes : 3 + 6 + 10 + 18 = 37.', 'Contrôle : le caractère le plus fréquent a le code le plus court.'], retenir: '<p>Longueur totale = <b>somme des nœuds internes</b> : une vérification rapide.</p>' },
    'huffman-code': { but: '<p>Assembler les fonctions du cours en un programme complet.</p>', methode: '<p>Texte → fréquences → arbre → code. Chaque étape est une fonction.</p>', etapes: [h`{{frequences}} : un {{foldr}} dont le résultat est une liste de couples ; on augmente le compte existant ou on en crée un.`, h`{{taux}} : deux {{length}} sont des {{Int}}, d'où {{fromIntegral}} avant {{/}}.`, h`{{"aaabbbcc"}} : un des deux caractères présents trois fois a un code de 1 bit, les deux autres caractères de 2 bits, soit $3 + 6 + 4 = 13$ bits, et $13/64 = 0{,}203125$.`, h`Cas limite : une seule feuille, un chemin de longueur nulle.`], retenir: '<p>Pour être honnête, un taux réel doit aussi compter la place de l\'arbre, à transmettre avec le texte.</p>' },
    'quad-op': { but: '<p>Traduire des transformations géométriques.</p>', methode: '<p>Deux questions : où va chaque quart ? et que devient son contenu ? (La même transformation, donc un appel récursif.)</p>', etapes: [h`{{retourner}} : NO et NE s'échangent, SO et SE aussi. Et l'intérieur de chaque quart est lui aussi retourné.`, h`{{transposer}} : lignes et colonnes échangées, donc NE et SO s'échangent, NO et SE restent.`, h`{{quartTour}} (sens horaire) : le nouveau NO est l'ancien SO, le nouveau NE l'ancien NO, le nouveau SO l'ancien SE, le nouveau SE l'ancien NE.`, h`Composition : {{retourner (transposer …)}} donne en NO l'ancien SO : c'est cohérent.`], retenir: '<p>Oublier les appels récursifs déplace les quarts sans tourner leur contenu : c\'est l\'erreur classique.</p>' },
    'quad-matrice': { but: '<p>Écrire la réciproque de versMatrice.</p>', methode: '<p>Diviser pour régner : cas d\'une seule couleur, sinon quatre problèmes de taille moitié.</p>', etapes: [h`{{quarts}} : {{splitAt n}} sépare les lignes du haut et du bas ; {{map (take n)}} et {{map (drop n)}} séparent les colonnes.`, h`Couleur uniforme : tous les pixels sont égaux au premier. Un seul pixel est toujours uniforme : c'est ce qui assure l'arrêt.`, h`{{taille}} : on compte combien de puissances de 2 sont strictement inférieures au côté. Pour 8 : 1, 2, 4, soit 3.`, 'Damier : $4^k$ feuilles et $\\frac{4^k - 1}{3}$ nœuds internes.'], retenir: h`<p>Tester l'uniformité <b>avant</b> de couper garantit un quadtree le plus petit possible.</p>` }
  };

  const generateurs = {
    abrParcours: { title: 'Construire un ABR et le parcourir', diff: 1, make(r) {
      let xs, t; do { xs = r.sample(Array.from({ length: 20 }, (_, i) => i + 1), r.int(6, 7)); t = mk(xs); } while (prof(t) > 4);
      const q = r.pick([['prefixe', pre], ['postfixe', post]]);
      return { enonce: h`<ol><li>Dessine l'ABR obtenu en insérant successivement ${xs.join(', ')}.</li><li>Donne son parcours ${q[0].replace('prefixe', 'préfixe')} et son parcours infixe.</li><li>Quelle est sa profondeur (une feuille seule a pour profondeur 0) ?</li></ol>`,
        correction: h`${fig([svgBin(t)])}
~~~
> ${q[0]} (depuisListe ${sl(xs)}) ==> ${sl(q[1](t))}
> infixe (depuisListe ${sl(xs)}) ==> ${sl(inf(t))}
> profondeur (depuisListe ${sl(xs)}) ==> ${prof(t)}
~~~`,
        detail: { but: '<p>Placer chaque valeur, puis lire l\'arbre.</p>', methode: '<p>Plus petit à gauche, plus grand à droite, en partant de la racine à chaque fois.</p>',
          etapes: xs.map((x, i) => { if (!i) return `${x} devient la racine.`; const c = []; let a = mk(xs.slice(0, i)); while (a) { c.push(`${x < a.v ? 'gauche' : 'droite'} de ${a.v}`); a = x < a.v ? a.g : a.d; } return `${x} : ${c.join(', ')}.`; }).concat(['Contrôle : le parcours infixe doit être croissant.']), retenir: '<p>Préfixe : je note un nœud <b>la première fois</b> que je le rencontre. Postfixe : <b>la dernière fois</b>.</p>' } };
    } },
    abrSuppr: { title: 'Supprimer dans un ABR', diff: 2, make(r) {
      let xs, t, x, two; const cnt = (a, y) => (y === a.v ? (a.g ? 1 : 0) + (a.d ? 1 : 0) : cnt(y < a.v ? a.g : a.d, y));
      const want = r.chance(0.7) ? 2 : 1, tries = 60; let i = 0;
      do { xs = r.sample(Array.from({ length: 20 }, (_, k) => k + 1), 7); t = mk(xs); const c = xs.filter(y => cnt(t, y) === want); x = c.length ? r.pick(c) : null; } while ((x === null || prof(t) > 4) && ++i < tries);
      if (x === null) x = xs[0]; two = cnt(t, x); const u = sup(t, x); let nx = null; if (two === 2) { let a = t; while (a.v !== x) a = x < a.v ? a.g : a.d; nx = amin(a.d); }
      return { enonce: h`<p>Dans l'ABR ci-dessous, on supprime <b>${x}</b> (avec la méthode du minimum du sous-arbre droit). Dessine l'arbre obtenu et donne son parcours préfixe.</p>${fig([svgBin(t, [x])])}`,
        correction: h`${fig([svgBin(u, nx !== null ? [nx] : []), 'après suppression de ' + x])}
~~~
> prefixe (supprimer ${x} (${hsA(t)})) ==> ${sl(pre(u))}
~~~`,
        detail: { but: '<p>Appliquer le bon cas de suppression.</p>', methode: '<p>Je compte les fils du nœud à supprimer : 0 ou 1, il est remplacé par son éventuel fils ; 2, il est remplacé par le minimum du sous-arbre droit.</p>',
          etapes: [`${x} a ${two} fils.`, two === 2 ? `Minimum du sous-arbre droit : ${nx} (un pas à droite, puis toujours à gauche).` : two === 1 ? `Son unique sous-arbre remonte à sa place.` : 'C\'est une feuille : on l\'enlève.', two === 2 ? `${nx} prend la place de ${x}, et on supprime ${nx} de son ancienne position (il n'a pas de fils gauche).` : 'Le reste de l\'arbre ne change pas.', `Contrôle, parcours infixe : ${inf(u).join(', ')}, toujours croissant.`], retenir: '<p>Le minimum n\'a jamais de fils gauche : sa suppression est toujours facile.</p>' } };
    } },
    huffman: { title: 'Construire un code de Huffman', diff: 2, make(r) {
      const L = r.sample([...'ABCDEFGH'], 5).sort(), fs = L.map(c => [c, r.int(1, 15)]), H = huff(fs), c = codes(H.t), T = fs.reduce((s, [x, n]) => s + n * c[x].length, 0), N = fs.reduce((s, f) => s + f[1], 0);
      const mot = Array.from({ length: 4 }, () => r.pick(L)).join(''), bits = [...mot].map(x => c[x]).join('');
      return { enonce: h`<p>Fréquences : ${fs.map(([x, n]) => `${x} : ${n}`).join(' ; ')}.</p><ol><li>Construis un arbre de Huffman. Combien de bits occupe le texte codé ?</li><li>Avec l'arbre {{t}} ci-dessous (0 à gauche, 1 à droite), décode {{${bits}}}.</li></ol>
~~~
t :: Huff
t = ${hsH(H.t)}
~~~`,
        correction: h`<p>Regroupements : ${H.etapes.map(e => `${e[0]} + ${e[1]} = ${e[2]}`).join(' ; ')}.</p>${fig([svgN(hdraw(H.t, Object.fromEntries(fs)))])}<p>${fs.map(([x]) => `${x} : <b>${c[x]}</b>`).join(' — ')}</p><p>Longueur : <b>${T} bits</b>, au lieu de ${3 * N} avec 3 bits par caractère. Tes codes peuvent différer en cas d'égalité de poids, pas la longueur totale.</p>
~~~
> decoder t "${bits}" ==> "${mot}"
~~~`,
        detail: { but: '<p>Construire l\'arbre, puis lire des codes.</p>', methode: '<p>Toujours réunir les deux plus petits poids restants, y compris ceux des nœuds déjà créés.</p>', etapes: [`Poids triés : ${fs.map(f => f[1]).sort((a, b) => a - b).join(', ')}.`, ...H.etapes.map(e => `Je réunis ${e[0]} et ${e[1]} : nouveau nœud de poids ${e[2]}.`), `Longueur totale = somme des nœuds internes = ${H.etapes.map(e => e[2]).join(' + ')} = ${T}.`, h`Décodage de {{${bits}}} : je descends, et à chaque feuille je note le caractère et je repars de la racine : ${[...mot].map(x => `${c[x]} → ${x}`).join(', ')}.`], retenir: '<p>Le code étant préfixe, il n\'y a qu\'une seule façon de découper les bits.</p>' } };
    } },
    quadtree: { title: 'Lire et écrire un quadtree', diff: 2, make(r) {
      const Z = () => r.pick([['BB', 'BB'], ['NN', 'NN'], ['BN', 'NB'], ['NB', 'BB'], ['NN', 'BB'], ['BN', 'BN'], ['BN', 'NN']]);
      let M; do { const q = [Z(), Z(), Z(), Z()]; M = [q[0][0] + q[1][0], q[0][1] + q[1][1], q[2][0] + q[3][0], q[2][1] + q[3][1]]; } while (qf(quad(M)) < 7 || qf(quad(M)) > 13);
      const q = quad(M), noirs = M.join('').replace(/B/g, '').length;
      return { enonce: h`<p>Voici une image $4 \times 4$ (blanc = {{B}}, noir = {{N}}).</p>${fig([svgImg(M)])}<ol><li>Écris le quadtree associé, avec les constructeurs {{Uni}} et {{Div}} (ordre : NO, NE, SO, SE).</li><li>Combien a-t-il de feuilles ?</li><li>Retrouve le nombre de pixels noirs à partir du quadtree.</li></ol>`,
        correction: h`${fig([svgN(qdraw(q), 36)])}
~~~
q :: Quad
q = ${hsQ(q)}

> versMatrice 2 q ==> [${M.map(l => sl([...l])).join(',')}]
> nbNoirs 2 q ==> ${noirs}
~~~
<p>${qf(q)} feuilles, ${noirs} pixels noirs.</p>`,
        detail: { but: '<p>Découper l\'image récursivement.</p>', methode: '<p>Je coupe en quatre carrés $2 \\times 2$. Une seule couleur : une feuille. Sinon : quatre pixels dans l\'ordre NO, NE, SO, SE.</p>', etapes: q.map((x, i) => h`Quart ${['nord-ouest', 'nord-est', 'sud-ouest', 'sud-est'][i]} : ${typeof x === 'string' ? `uniforme (${x === 'N' ? 'noir' : 'blanc'}), donc ` : 'mélangé, donc '}{{${hsQ(x)}}}.`).concat(['Pixels noirs : une feuille noire à profondeur 1 compte pour 4 pixels, à profondeur 2 pour 1 pixel.']), retenir: '<p>L\'ordre des quarts est celui de la lecture : de gauche à droite, puis de haut en bas.</p>' } };
    } }
  };

  const plan = { intro: '<p>Un arbre est un type récursif : toute fonction suit ses constructeurs. La vraie question est ce qu\'on <b>combine</b> et ce qu\'on <b>évite de visiter</b>.</p>', etapes: [
    { titre: 'Lire le type', faire: '<p>Combien de constructeurs ? Où sont les données : aux nœuds, aux feuilles, aux deux ? Combien de sous-arbres ?</p>', questions: ['Y a-t-il un arbre vide, ou la plus petite valeur est-elle une feuille ?'] },
    { titre: 'Écrire le cas de base', faire: h`<p>{{Nil}} ou la feuille : valeur neutre, ou résultat direct. Vérifier la convention de profondeur sur l'exemple de l'énoncé.</p>` },
    { titre: 'Écrire le cas récursif', faire: '<p>Un appel par sous-arbre, puis combiner. Dans un ABR, comparer d\'abord : un seul côté suffit souvent.</p>', questions: ['Le résultat est-il un arbre (reconstruire) ou une valeur (combiner) ?', 'Puis-je éviter un sous-arbre ?'] },
    { titre: 'Vérifier l\'invariant', faire: '<p>Le résultat est-il encore un ABR, un tas, un arbre équilibré ? Contrôle rapide : le parcours infixe.</p>' },
    { titre: 'Estimer le coût', faire: '<p>Un appel par nœud, ou un par niveau ? Une fonction coûteuse appelée à chaque nœud ?</p>' }
  ] };
  const methodes = [
    { title: 'Écrire une fonction sur un arbre', cas: 'Compter, sommer, transformer, tester une propriété d\'un arbre', debut: h`J'écris {{f Nil = …}} et {{f (Bin x g d) = …}}`, gen: 'abrParcours',
      etapes: [h`Base : la réponse pour {{Nil}}.`, h`Je suppose connus {{f g}} et {{f d}}.`, h`Je combine avec {{x}}.`, h`Cas particulier des feuilles : le motif {{Bin x Nil Nil}}, placé avant.`],
      exemple: { enonce: '<p>Le plus grand nombre de nœuds sur un même chemin partant de la racine et dont les étiquettes sont toutes positives.</p>', solution: h`~~~
cheminPositif :: Arbre Int -> Int
cheminPositif Nil = 0
cheminPositif (Bin x g d)
  | x > 0     = 1 + max (cheminPositif g) (cheminPositif d)
  | otherwise = 0

> cheminPositif (Bin 3 (Bin 1 Nil Nil) (Bin (-2) (Bin 5 Nil Nil) Nil)) ==> 2
~~~` }, pieges: [h`{{f Bin x g d}} sans parenthèses.`, 'Oublier un des deux appels récursifs.'] },
    { title: 'Modifier un ABR', cas: 'Insérer, supprimer, fusionner dans un arbre binaire de recherche', debut: 'Trois gardes : plus petit, plus grand, égal', gen: 'abrSuppr',
      etapes: [h`{{x < y}} : {{Bin y (appel sur g) d}}.`, h`{{x > y}} : {{Bin y g (appel sur d)}}.`, 'Égal : le vrai travail.', 'Je vérifie que l\'infixe reste croissant.'],
      exemple: { enonce: '<p>Remplacer la suppression du minimum par celle du maximum.</p>', solution: h`~~~
supprimerMax :: Arbre a -> Arbre a
supprimerMax Nil           = Nil
supprimerMax (Bin _ g Nil) = g
supprimerMax (Bin x g d)   = Bin x g (supprimerMax d)

> infixe (supprimerMax t1) ==> [1,3,4,6,7,8,10]
~~~` }, pieges: [h`Écrire {{inserer x g}} au lieu de {{Bin y (inserer x g) d}} : on perd la racine et l'autre côté.`] },
    { title: 'Construire et utiliser un arbre de Huffman', cas: 'Des caractères avec des fréquences, un texte à compresser', debut: 'Je trie les poids et je réunis les deux plus petits', gen: 'huffman',
      etapes: ['Trier par fréquence croissante.', 'Réunir les deux premiers, replacer la somme à son rang, recommencer.', 'Étiqueter 0 à gauche, 1 à droite, et lire les codes.', 'Longueur totale : somme des poids des nœuds internes.'],
      exemple: { enonce: '<p>Fréquences x : 1, y : 1, z : 3.</p>', solution: h`<p>1 + 1 = 2, puis 2 + 3 = 5. {{z}} a un code de 1 bit, {{x}} et {{y}} de 2 bits. Total : 2 + 5 = 7 bits.</p>
~~~
> length (coder (construire [('x',1),('y',1),('z',3)]) "xyzzz") ==> 7
~~~` }, pieges: ['Réunir deux feuilles alors qu\'un nœud déjà créé est plus léger.'] },
    { title: 'Travailler sur un quadtree', cas: 'Une image carrée découpée en quatre', debut: 'Je traite la feuille uniforme, puis les quatre quarts dans l\'ordre NO, NE, SO, SE', gen: 'quadtree',
      etapes: ['Feuille : une couleur pour tout le carré ; sa taille dépend de la profondeur.', 'Nœud : quatre appels récursifs.', h`Si la taille compte, passer {{k}} en argument, et {{k - 1}} aux quarts.`, 'Transformation géométrique : déplacer les quarts <b>et</b> transformer leur contenu.'],
      exemple: { enonce: '<p>La couleur du pixel de coordonnées (ligne, colonne), pour une image de taille k.</p>', solution: h`~~~
pixel :: Int -> Quad -> (Int, Int) -> Pixel
pixel _ (Uni p) _ = p
pixel k (Div no ne so se) (i, j)
  | i < m && j < m = pixel (k - 1) no (i, j)
  | i < m          = pixel (k - 1) ne (i, j - m)
  | j < m          = pixel (k - 1) so (i - m, j)
  | otherwise      = pixel (k - 1) se (i - m, j - m)
  where m = 2 ^ (k - 1)

> pixel 2 image1 (2, 0) ==> N
> pixel 2 image1 (2, 1) ==> B
~~~` }, pieges: ['Confondre l\'ordre des quarts.', 'Oublier que la taille des feuilles varie.'] }
  ];
  const reperes = [
    { etape: 1, si: h`{{data T a = F a | N (T a) (T a)}}`, alors: h`les données sont aux <b>feuilles</b> : pas d'arbre vide, la base est {{F x}}` },
    { etape: 1, si: h`{{data T a = Nil | Bin a (T a) (T a)}}`, alors: h`les données sont aux <b>nœuds</b> : la base est {{Nil}}` },
    { etape: 2, si: 'l\'énoncé donne la profondeur d\'une feuille', alors: h`0 pour une feuille : {{Nil}} vaut $-1$ ; 1 pour une feuille : {{Nil}} vaut 0` },
    { etape: 2, si: 'une propriété à vérifier partout', alors: h`{{Nil}} → {{True}}, et {{&&}} entre les appels` },
    { etape: 3, si: 'le mot « ABR » dans l\'énoncé', alors: 'comparer avec la racine et ne descendre que d\'un côté' },
    { etape: 3, si: 'une liste triée à partir d\'un ABR', alors: h`le parcours infixe` },
    { etape: 3, si: 'il faut la liste des éléments d\'un arbre quelconque', alors: h`un parcours, puis les fonctions sur les listes`, ex: h`{{length (filter even (infixe t1)) ==> 5}}` },
    { etape: 3, si: 'un chemin de la racine à un élément', alors: h`{{y : chemin …}}, et {{Maybe}} si l'élément peut manquer` },
    { etape: 3, si: 'il faut repartir du début après une feuille (décodage)', alors: 'garder l\'arbre entier dans un argument qui ne change pas, ou dans la fonction englobante' },
    { etape: 4, si: 'on remplace un nœud à deux fils', alors: 'le minimum du sous-arbre droit (ou le maximum du gauche)' },
    { etape: 4, si: 'une liste triée à transformer en ABR', alors: h`mettre le <b>milieu</b> à la racine, sinon l'arbre est « en liste »` },
    { etape: 5, si: h`{{profondeur}} appelée à chaque nœud`, alors: 'faire remonter la profondeur en même temps que le résultat (couple ou Maybe)' },
    { etape: 5, si: h`{{infixe g ++ [x] ++ infixe d}} sur un très grand arbre`, alors: h`un accumulateur, pour éviter les {{++}} répétés`, ex: h`~~~
infixeAcc :: Arbre a -> [a]
infixeAcc t = aux t []
  where aux Nil acc         = acc
        aux (Bin x g d) acc = aux g (x : aux d acc)

> infixeAcc t1 ==> [1,3,4,6,7,8,10,14]
~~~` }
  ];

  L2.chapter('progfonc', 'arbres', {
    intro: '<p>Ce chapitre réunit tout ce qui précède : types récursifs, filtrage, ordre supérieur, Maybe. On y construit quatre structures classiques : l\'<b>arbre binaire de recherche</b> (chercher vite), le <b>tas</b> (trouver le minimum), l\'<b>arbre de Huffman</b> (compresser) et le <b>quadtree</b> (coder une image).</p>',
    cours, fiche, exercices, details, generateurs, methodes, plan, reperes
  });
})();
