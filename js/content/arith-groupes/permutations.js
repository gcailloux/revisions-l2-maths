/* Arithmétique et Groupes — Chapitre 4 : Permutations.
   Convention : στ = σ∘τ (on applique d'abord τ, à droite). */
(function () {
  'use strict';
  const R = String.raw;
  const { gcd, perm } = ML, { mul, inv, cycles, from, ordre, sign, type, pow, cyc, tex, mat } = perm;
  const S = n => R`\mathfrak{S}_{${n}}`, An = n => R`\mathfrak{A}_{${n}}`;
  const tab = (tete, lignes) => '<table class="t"><tr>' + tete.map(x => '<th>' + x + '</th>').join('') + '</tr>' + lignes.map(l => '<tr>' + l.map(x => '<td>' + x + '</td>').join('') + '</tr>').join('') + '</table>';
  const fact = n => (n < 2 ? 1 : n * fact(n - 1));
  const tcy = l => l.map(cyc).join('');
  const longueurs = p => cycles(p).map(c => c.length);
  const signTex = p => longueurs(p).map(k => `(-1)^{${k - 1}}`).join(R` \times `);
  // nombre de permutations de type donné (liste des longueurs, points fixes compris)
  const mult = t => { const m = {}; t.forEach(k => { m[k] = (m[k] || 0) + 1; }); return Object.entries(m).map(([k, v]) => [+k, v]).sort((a, b) => b[0] - a[0]); };
  const nbType = t => mult(t).reduce((x, [k, m]) => x / (k ** m * fact(m)), fact(t.reduce((a, b) => a + b, 0)));
  const nbTypeTex = t => R`\dfrac{${t.reduce((a, b) => a + b, 0)}!}{${mult(t).map(([k, m]) => (m > 1 ? `${k}^{${m}} \\times ${m}!` : k)).join(R` \times `)}}`;
  const typeTex = t => '[' + t.join(', ') + ']';
  const trajet = (p, x) => { const c = [x]; let y = p[x - 1]; while (y !== x) { c.push(y); y = p[y - 1]; } return c.concat(x).join(R` \to `); };
  const toutes = n => { if (n === 0) return [[]]; const r = []; (function rec(p, reste) { if (!reste.length) { r.push(p); return; } reste.forEach((x, i) => rec(p.concat(x), reste.slice(0, i).concat(reste.slice(i + 1)))); })([], perm.id(n)); return r; };
  const eg = (p, q) => p.join() === q.join();

  const E1 = [3, 5, 7, 9, 2, 6, 1, 4, 8];

  /* ------------------------------------------------------------------ */
  const cours = [
    { t: 'h', title: 'Le groupe symétrique' },
    { t: 'def', body: R`
      <p>Une <strong>permutation</strong> de $\{1, \dots, n\}$ est une bijection de cet ensemble dans lui-même. On note $${S('n')}$ l'ensemble de ces permutations. On écrit</p>
      $$\sigma = \begin{pmatrix} 1 & 2 & \cdots & n \\ \sigma(1) & \sigma(2) & \cdots & \sigma(n) \end{pmatrix}.$$` },
    { t: 'prop', title: 'structure de groupe', body: R`
      <p>Pour la composition, notée comme un produit $\sigma\tau = \sigma \circ \tau$ :</p>
      <ul><li>$\sigma\tau$ est une permutation, et $(\sigma\tau)\rho = \sigma(\tau\rho)$ ;</li><li>l'identité $\mathrm{id}$ est neutre ;</li><li>chaque $\sigma$ a un inverse $\sigma^{-1}$, sa bijection réciproque.</li></ul>
      <p>$${S('n')}$ est un <strong>groupe</strong>, de cardinal $n!$.</p>`,
      proof: R`<p>La composée de deux bijections est une bijection, et la composition est associative. Pour le cardinal : $n$ choix pour $\sigma(1)$, puis $n - 1$ pour $\sigma(2)$, etc.</p>` },
    { t: 'warn', body: R`
      <p>On lit un produit <strong>de droite à gauche</strong> : $(\sigma\tau)(x) = \sigma(\tau(x))$. Pour $n \ge 3$, l'ordre compte :</p>
      $$${tex([2, 1, 3])}\,${tex([1, 3, 2])} = ${tex(mul([2, 1, 3], [1, 3, 2]))}, \qquad ${tex([1, 3, 2])}\,${tex([2, 1, 3])} = ${tex(mul([1, 3, 2], [2, 1, 3]))}.$$
      <p>Certains livres lisent dans l'autre sens : vérifie la convention de ton cours.</p>` },
    { t: 'def', title: 'support', body: R`<p>Le <strong>support</strong> de $\sigma$ est l'ensemble des $x$ tels que $\sigma(x) \neq x$. Les autres sont les <strong>points fixes</strong>.</p>` },
    { t: 'prop', body: R`<p>Deux permutations à <strong>supports disjoints</strong> commutent : $\sigma\tau = \tau\sigma$.</p>`,
      proof: R`<p>D'abord, $\sigma$ envoie son support dans lui-même : si $\sigma(x) \ne x$, alors $\sigma(\sigma(x)) \neq \sigma(x)$ par injectivité. Soit $x$ dans le support de $\sigma$ : $x$ et $\sigma(x)$ sont fixes par $\tau$, donc $\sigma\tau(x) = \sigma(x) = \tau\sigma(x)$. De même si $x$ est dans le support de $\tau$. Sinon, $x$ est fixe par les deux.</p>` },

    { t: 'h', title: 'Cycles, orbites et décomposition' },
    { t: 'def', title: 'cycle', body: R`
      <p>Soient $a_1, \dots, a_k$ distincts ($k \ge 2$). Le <strong>$k$-cycle</strong> $(a_1\ a_2\ \dots\ a_k)$ est la permutation</p>
      $$a_1 \mapsto a_2 \mapsto \cdots \mapsto a_k \mapsto a_1,$$
      <p>qui laisse fixes les autres éléments. $k$ est sa <strong>longueur</strong>. Un $2$-cycle est une <strong>transposition</strong>.</p>` },
    { t: 'rem', body: R`<p>Un même $k$-cycle a $k$ écritures : $(1\ 4\ 2) = (4\ 2\ 1) = (2\ 1\ 4)$. Mais $(1\ 4\ 2) \neq (1\ 2\ 4)$. L'inverse se lit à l'envers : $(a_1\ a_2\ \dots\ a_k)^{-1} = (a_k\ \dots\ a_2\ a_1)$.</p>` },
    { t: 'def', title: 'orbite', body: R`<p>L'<strong>orbite</strong> de $x$ sous $\sigma$ est l'ensemble $\{\sigma^k(x) \mid k \in \Z\}$. Les orbites forment une <strong>partition</strong> de $\{1, \dots, n\}$. Les points fixes sont les orbites à un élément.</p>` },
    { t: 'thm', title: 'décomposition en cycles disjoints', body: R`<p>Toute permutation $\sigma \neq \mathrm{id}$ est un produit de <strong>cycles à supports disjoints</strong>. Cette écriture est <strong>unique</strong> à l'ordre des facteurs près.</p>`,
      proof: R`<p><em>Existence.</em> Soit $x$ un élément, et $k \geq 1$ le plus petit entier tel que $\sigma^k(x) \in \{x, \sigma(x), \dots, \sigma^{k-1}(x)\}$. Si $\sigma^k(x) = \sigma^i(x)$ avec $i \ge 1$, alors $\sigma^{k-1}(x) = \sigma^{i-1}(x)$ par injectivité, ce qui contredit la minimalité. Donc $\sigma^k(x) = x$ : l'orbite de $x$ est $\{x, \sigma(x), \dots, \sigma^{k-1}(x)\}$, et $\sigma$ y agit comme le cycle $(x\ \sigma(x)\ \dots\ \sigma^{k-1}(x))$. Le produit de ces cycles, un par orbite non réduite à un point, coïncide avec $\sigma$ sur chaque orbite.</p>
      <p><em>Unicité.</em> Dans une telle écriture, le cycle qui contient $x$ est forcément $(x\ \sigma(x)\ \sigma^2(x)\ \dots)$.</p>` },
    { t: 'meth', title: 'Décomposer une permutation', body: R`
      <p>On part de $1$ et on suit ses images jusqu'à revenir à $1$ ; puis on recommence avec le plus petit nombre pas encore rencontré.</p>
      $$\sigma = ${mat(E1)}$$
      <p>$${trajet(E1, 1)}$, puis $${trajet(E1, 2)}$, puis $${trajet(E1, 4)}$, et $6$ est fixe : $\sigma = ${tex(E1)}$.</p>` },

    { t: 'h', title: 'Ordre d’une permutation' },
    { t: 'def', body: R`<p>L'<strong>ordre</strong> de $\sigma$ est le plus petit entier $k \ge 1$ tel que $\sigma^k = \mathrm{id}$. Comme pour les inversibles de $\Z/n\Z$ : $\sigma^m = \mathrm{id} \iff$ l'ordre divise $m$.</p>` },
    { t: 'thm', title: 'calcul de l’ordre', body: R`<p>Un $k$-cycle est d'ordre $k$. L'ordre d'un produit de cycles <strong>à supports disjoints</strong> est le <strong>PPCM</strong> de leurs longueurs.</p>`,
      proof: R`<p>Soit $c = (a_1\ \dots\ a_k)$. $c^j(a_1) = a_{1+j} \neq a_1$ pour $1 \le j < k$, et $c^k = \mathrm{id}$. Soit $\sigma = c_1 \cdots c_r$, à supports disjoints : les $c_i$ commutent, donc $\sigma^m = c_1^m \cdots c_r^m$. Les supports étant disjoints, $\sigma^m = \mathrm{id}$ si et seulement si chaque $c_i^m = \mathrm{id}$, c'est-à-dire si $m$ est multiple de chaque longueur.</p>` },
    { t: 'ex', body: R`<p>$${tex(E1)}$ est d'ordre $3 \vee 2 \vee 3 = 6$. Ainsi $\sigma^{100} = \sigma^4$, car $100 = 6 \times 16 + 4$ ; et $\sigma^4 = ${tex(pow(E1, 4))}$ en calculant cycle par cycle.</p>` },
    { t: 'warn', body: R`<p>Si les supports ne sont <strong>pas</strong> disjoints, la formule est fausse : $(1\ 2)(2\ 3) = ${tex(from([[1, 2], [2, 3]], 3))}$ est d'ordre $3$, et non $2$.</p>` },

    { t: 'h', title: 'Conjugaison et type' },
    { t: 'def', title: 'conjugaison, type', body: R`
      <p>$\sigma$ et $\tau$ sont <strong>conjuguées</strong> s'il existe $\rho \in ${S('n')}$ tel que $\tau = \rho\sigma\rho^{-1}$.</p>
      <p>Le <strong>type</strong> de $\sigma$ est la liste des longueurs de ses cycles disjoints, par ordre décroissant, points fixes comptés pour $1$ (certains cours ne les écrivent pas). Le type de $${tex(E1)}$ dans $${S(9)}$ est $${typeTex(type(E1))}$.</p>` },
    { t: 'prop', title: 'formule clé', body: R`$$\rho\,(a_1\ a_2\ \dots\ a_k)\,\rho^{-1} = (\rho(a_1)\ \rho(a_2)\ \dots\ \rho(a_k)).$$`,
      proof: R`<p>Soit $c$ le cycle. $\rho c\rho^{-1}(\rho(a_i)) = \rho(c(a_i)) = \rho(a_{i+1})$. Si $y$ n'est pas l'un des $\rho(a_i)$, alors $\rho^{-1}(y)$ est fixe par $c$, donc $\rho c\rho^{-1}(y) = y$.</p>` },
    { t: 'thm', title: 'classes de conjugaison', body: R`<p>Deux permutations de $${S('n')}$ sont conjuguées <strong>si et seulement si</strong> elles ont le <strong>même type</strong>.</p>`,
      proof: R`<p>Si $\sigma = c_1 \cdots c_r$, alors $\rho\sigma\rho^{-1} = (\rho c_1\rho^{-1}) \cdots (\rho c_r\rho^{-1})$ : cycles disjoints de mêmes longueurs. Réciproquement, on écrit les deux décompositions l'une sous l'autre (points fixes compris), cycles de même longueur en face ; la permutation $\rho$ qui envoie chaque élément du haut sur celui du bas convient.</p>` },
    { t: 'prop', title: 'compter les permutations d’un type', body: R`
      <p>Le nombre de permutations de $${S('n')}$ ayant $m_i$ cycles de longueur $i$ (pour chaque $i \ge 1$, points fixes compris) est</p>$$\frac{n!}{\prod_i i^{m_i}\,m_i!}.$$
      <p>En particulier, il y a $\dfrac{n!}{k\,(n-k)!}$ $k$-cycles dans $${S('n')}$ ($k \geq 2$).</p>`,
      proof: R`<p>On remplit avec $1, \dots, n$ les places d'un modèle de décomposition : $n!$ façons. Une même permutation est obtenue plusieurs fois : chaque cycle de longueur $i$ a $i$ écritures, et on peut échanger entre eux les $m_i$ cycles de longueur $i$.</p>` },

    { t: 'h', title: 'Signature' },
    { t: 'prop', body: R`<p>Toute permutation est un produit de transpositions : $(a_1\ a_2\ \dots\ a_k) = (a_1\ a_2)(a_2\ a_3) \cdots (a_{k-1}\ a_k)$.</p>`,
      proof: R`<p>On applique le membre de droite en partant de la droite. $a_k \mapsto a_{k-1} \mapsto \dots \mapsto a_1$. Pour $i < k$, $a_i$ n'est déplacé que par $(a_i\ a_{i+1})$, qui l'envoie sur $a_{i+1}$, puis il n'est plus touché.</p>` },
    { t: 'def', title: 'signature', body: R`
      <p>Une <strong>inversion</strong> de $\sigma$ est un couple $i < j$ tel que $\sigma(i) > \sigma(j)$. Si $\sigma$ a $I(\sigma)$ inversions, sa <strong>signature</strong> est</p>
      $$\varepsilon(\sigma) = (-1)^{I(\sigma)} = \prod_{1 \le i < j \le n} \frac{\sigma(j) - \sigma(i)}{j - i} \in \{-1, 1\}.$$
      <p>$\sigma$ est <strong>paire</strong> si $\varepsilon(\sigma) = 1$, <strong>impaire</strong> si $\varepsilon(\sigma) = -1$.</p>` },
    { t: 'thm', title: 'la signature est un morphisme', body: R`
      <p>Pour tous $\sigma, \tau \in ${S('n')}$ : $\;\varepsilon(\sigma\tau) = \varepsilon(\sigma)\,\varepsilon(\tau)$. De plus :</p>
      <ul><li>une transposition est impaire ;</li><li>un $k$-cycle a pour signature $(-1)^{k-1}$ ;</li><li>deux permutations conjuguées ont la même signature.</li></ul>`,
      proof: R`<p>On écrit $\frac{\sigma\tau(j) - \sigma\tau(i)}{j - i} = \frac{\sigma(\tau(j)) - \sigma(\tau(i))}{\tau(j) - \tau(i)} \times \frac{\tau(j) - \tau(i)}{j - i}$ et on fait le produit sur toutes les paires $\{i, j\}$. Le second facteur donne $\varepsilon(\tau)$. Le premier ne dépend que de la paire $\{\tau(i), \tau(j)\}$, qui parcourt toutes les paires : il donne $\varepsilon(\sigma)$.</p>
      <p>Donc $\varepsilon(\rho\sigma\rho^{-1}) = \varepsilon(\rho)\varepsilon(\sigma)\varepsilon(\rho)^{-1} = \varepsilon(\sigma)$. $(1\ 2)$ a une seule inversion, et toutes les transpositions lui sont conjuguées. Un $k$-cycle est un produit de $k - 1$ transpositions.</p>` },
    { t: 'def', title: 'groupe alterné', body: R`<p>$${An('n')}$ est l'ensemble des permutations paires de $${S('n')}$. C'est un groupe, de cardinal $\frac{n!}2$ pour $n \ge 2$.</p>`,
      proof: R`<p>$\varepsilon(\sigma\tau) = \varepsilon(\sigma)\varepsilon(\tau)$ montre que les permutations paires sont stables par produit et inverse. L'application $\sigma \mapsto (1\ 2)\sigma$ est une bijection entre permutations paires et impaires : il y en a autant.</p>` },
    { t: 'meth', title: 'Calculer une signature', body: R`<p>On décompose en cycles : $\varepsilon(\sigma) = (-1)^{\text{nombre de cycles de longueur paire}}$. (Un cycle de longueur <strong>paire</strong> est une permutation <strong>impaire</strong>.) Pour $${tex(E1)}$ : un seul cycle de longueur paire, donc $\varepsilon(\sigma) = -1$. Pas besoin de cycles disjoints pour utiliser la formule du produit.</p>` }
  ];

  /* ------------------------------------------------------------------ */
  const fiche = [
    { part: '1. Cycles' },
    { k: 'def', t: 'Produit et cycles', prio: true, hyp: R`$\sigma\tau = \sigma \circ \tau$ : <u>de droite à gauche</u>`, concl: [R`$(a_1\ \dots\ a_k)$ : $a_1 \mapsto a_2 \mapsto \cdots \mapsto a_k \mapsto a_1$`, R`Inverse : à l'envers, $(a_k\ \dots\ a_1)$`, R`Supports disjoints $\Rightarrow$ commutent`] },
    { k: 'thm', t: 'Décomposition', prio: true, hyp: R`Toute $\sigma \in ${S('n')}$`, concl: ['Produit de cycles <u>à supports disjoints</u>, unique à l’ordre près', R`Pratique : suivre $1 \to \sigma(1) \to \cdots$, puis le premier nombre oublié`] },
    { k: 'thm', t: 'Ordre', prio: true, hyp: '<u>Cycles disjoints</u>', concl: [R`Ordre = <u>PPCM des longueurs</u>`, R`$\sigma^m$ : réduire $m$ modulo la longueur de chaque cycle`] },
    { part: '2. Conjugaison' },
    { k: 'thm', t: 'Conjugaison', prio: true, hyp: R`$\rho\,(a_1\ \dots\ a_k)\,\rho^{-1} = (\rho(a_1)\ \dots\ \rho(a_k))$`, concl: [R`Conjuguées $\iff$ <u>même type</u>`, R`Trouver $\rho$ : écrire les cycles <u>l'un sous l'autre</u>`] },
    { k: 'form', t: 'Dénombrement', concl: [R`$m_i$ cycles de longueur $i$ : $\dfrac{n!}{\prod i^{m_i}m_i!}$ permutations`, R`$k$-cycles : $\dfrac{n!}{k(n-k)!}$`], b: R`Points fixes compris ($i = 1$).` },
    { part: '3. Signature' },
    { k: 'thm', t: 'Signature', prio: true, hyp: R`$\varepsilon(\sigma\tau) = \varepsilon(\sigma)\varepsilon(\tau)$`, concl: [R`$k$-cycle : <u>$(-1)^{k-1}$</u> ; transposition : $-1$`, R`$\varepsilon(\sigma) = (-1)^{\text{nombre de cycles de longueur paire}}$`, R`$${An('n')}$ : permutations paires, cardinal $\frac{n!}2$`] }
  ];

  /* ------------------------------------------------------------------ */
  const P2 = [[1, 3, 5], [2, 5, 4], [1, 2]], p2 = from(P2, 6), P2b = [[1, 2, 3, 4], [3, 5], [2, 6, 3]], p2b = from(P2b, 6);
  const A4 = from([[1, 5, 2], [3, 4]], 5), B4 = from([[2, 4, 3], [1, 5]], 5), rho4 = [2, 3, 1, 5, 4];
  const X = [4, 8, 6, 9, 2, 10, 7, 5, 1, 3], Y = [6, 1, 9, 3, 7, 2, 5, 8, 10, 4];
  const exercices = [
    { id: 'decomposer', title: 'Décomposer, ordre, signature', diff: 1, gen: 'decomp',
      enonce: R`<p>On donne dans $${S(9)}$ : $\sigma = ${mat([4, 7, 1, 3, 5, 9, 8, 2, 6])}$.</p><ol><li>Décompose $\sigma$ en produit de cycles à supports disjoints. Donne son type, son ordre et sa signature.</li><li>Calcule $\sigma^{-1}$ et $\sigma^{2026}$.</li></ol>`,
      correction: (() => { const p = [4, 7, 1, 3, 5, 9, 8, 2, 6], o = ordre(p); return R`<p>1. $${cycles(p).map(c => trajet(p, c[0])).join('$ ; $')}$ ; $5$ est fixe. Donc $\sigma = ${tex(p)}$, de type $${typeTex(type(p))}$, d'ordre $3 \vee 3 \vee 2 = ${o}$, de signature $${signTex(p)} = ${sign(p)}$.</p>
        <p>2. $\sigma^{-1} = ${tex(inv(p))}$ (cycles lus à l'envers). $2026 = ${o} \times ${Math.floor(2026 / o)} + ${2026 % o}$, donc $\sigma^{2026} = \sigma^{${2026 % o}}$. Cycle par cycle, avec $4 \equiv 1 \pmod 3$ et $4 \equiv 0 \pmod 2$ : $\sigma^4 = ${tex(pow(p, 4))}$.</p>`; })() },
    { id: 'produits', title: 'Produits de cycles non disjoints', diff: 1, gen: 'produit',
      enonce: R`<p>Décompose en cycles à supports disjoints, puis donne l'ordre et la signature :</p><ol><li>$\sigma = ${tcy(P2)} \in ${S(6)}$ ;</li><li>$\tau = ${tcy(P2b)} \in ${S(6)}$ ;</li><li>$\sigma\tau$.</li></ol>`,
      correction: R`<ol>${[[R`\sigma`, p2], [R`\tau`, p2b], [R`\sigma\tau`, mul(p2, p2b)]].map(([l, p]) => R`<li>$${l} = ${tex(p)}$, d'ordre $${ordre(p)}$, de signature $${sign(p)}$.</li>`).join('')}</ol><p>Exemple de calcul pour $\sigma(1)$ : on part de la droite, $(1\ 2)$ envoie $1$ sur $2$, puis $(2\ 5\ 4)$ envoie $2$ sur $5$, puis $(1\ 3\ 5)$ envoie $5$ sur $1$ : $\sigma(1) = 1$. Contrôle des signatures : $\varepsilon(\sigma) = 1 \times 1 \times (-1)$, $\varepsilon(\tau) = (-1) \times (-1) \times 1$, et $\varepsilon(\sigma\tau) = \varepsilon(\sigma)\varepsilon(\tau)$.</p>` },
    { id: 'ordres7', title: 'Ordres possibles dans 𝔖₇', diff: 2, gen: 'compter',
      enonce: R`<ol><li>Quels sont les ordres possibles des éléments de $${S(7)}$ ?</li><li>Quel est le plus petit $m \ge 1$ tel que $\sigma^m = \mathrm{id}$ pour tout $\sigma \in ${S(7)}$ ?</li><li>Combien $${S(7)}$ a-t-il d'éléments d'ordre $10$ ? d'ordre $12$ ? d'ordre $6$ ?</li></ol>`,
      indication: R`<p>Liste les types : les façons d'écrire $7$ comme somme d'entiers positifs.</p>`,
      correction: R`<p>1. L'ordre est le PPCM des longueurs, de somme $7$ (points fixes compris). Un cycle : $1, 2, \dots, 7$. Avec plusieurs cycles, on obtient en plus $5 \vee 2 = 10$ et $4 \vee 3 = 12$ ; les autres types ($[3, 2, 2]$, $[3, 2, 1, 1]$, $[3, 3, 1]$, $[4, 2, 1]$, …) redonnent $6$, $3$, $4$, $2$. Ordres : <strong>$1, 2, 3, 4, 5, 6, 7, 10, 12$</strong>.</p>
        <p>2. C'est le PPCM de ces ordres : $4 \times 3 \times 5 \times 7 = 420$.</p>
        <p>3. Ordre $10$ : type $[5, 2]$, $${nbTypeTex([5, 2])} = ${nbType([5, 2])}$. Ordre $12$ : type $[4, 3]$, $${nbTypeTex([4, 3])} = ${nbType([4, 3])}$. Ordre $6$ : types $[6, 1]$, $[3, 2, 2]$ et $[3, 2, 1, 1]$, soit $${nbType([6, 1])} + ${nbType([3, 2, 2])} + ${nbType([3, 2, 1, 1])} = ${nbType([6, 1]) + nbType([3, 2, 2]) + nbType([3, 2, 1, 1])}$.</p>` },
    { id: 'conjuguer', title: 'Trouver une permutation qui conjugue', diff: 2, gen: 'conj',
      enonce: R`<p>Dans $${S(5)}$, soient $\sigma = ${tex(A4)}$ et $\tau = ${tex(B4)}$.</p><ol><li>Pourquoi $\sigma$ et $\tau$ sont-elles conjuguées ? Trouve $\rho$ telle que $\rho\sigma\rho^{-1} = \tau$.</li><li>Combien y a-t-il de telles permutations $\rho$ ?</li><li>Combien de permutations de $${S(5)}$ sont conjuguées à $\sigma$ ?</li></ol>`,
      correction: (() => { const c1 = cycles(A4).sort((a, b) => b.length - a.length), c2 = cycles(B4).sort((a, b) => b.length - a.length), rho = []; c1.flat().forEach((x, i) => { rho[x - 1] = c2.flat()[i]; }); return R`<p>1. Elles ont le même type $[3, 2]$. On écrit les cycles de même longueur l'un sous l'autre :</p>$$\begin{array}{c} ${tcy(c1)} \\ ${tcy(c2)} \end{array}$$<p>et $\rho$ envoie chaque nombre du haut sur celui du bas : $${c1.flat().map((x, i) => `${x} \\mapsto ${c2.flat()[i]}`).join(R`,\ `)}$. Donc $\rho = ${tex(rho)}$.</p>
        <p>2. Le cycle $${cyc(c2[0])}$ a $3$ écritures, et $${cyc(c2[1])}$ en a $2$. Chaque façon d'écrire $\tau$ sous $\sigma$ donne un $\rho$ différent : <strong>6</strong> permutations.</p>
        <p>3. $${nbTypeTex([3, 2])} = ${nbType([3, 2])}$ (y compris $\sigma$ elle-même).</p>`; })() },
    { id: 'cycle-puissance', title: 'Puissances d’un cycle', diff: 2, gen: 'puissance',
      enonce: R`<p>Soit $c = ${cyc([1, 2, 3, 4, 5, 6, 7, 8])} \in ${S(8)}$.</p><ol><li>Décompose $c^2$, $c^3$, $c^4$ et $c^6$.</li><li>Pour quels $r$ la permutation $c^r$ est-elle un $8$-cycle ?</li><li>Soit $c$ un $k$-cycle et $r \ge 1$. Montre que $c^r$ est un produit de $d = k \wedge r$ cycles disjoints de longueur $\frac kd$ (si $k \nmid r$).</li></ol>`,
      correction: (() => { const c = from([[1, 2, 3, 4, 5, 6, 7, 8]], 8); return R`<p>1. $c^r$ avance de $r$ positions : $${[2, 3, 4, 6].map(k => `c^${k} = ${tex(pow(c, k))}`).join('$, $')}$.</p>
        <p>2. D'après la question 3, si et seulement si $8 \wedge r = 1$, c'est-à-dire $r$ impair.</p>
        <p>3. Notons $c = (a_0\ a_1\ \dots\ a_{k-1})$, indices modulo $k$ : $c^r(a_i) = a_{i+r}$. L'orbite de $a_i$ se referme après $m$ étapes, où $m$ est le plus petit entier $\ge 1$ tel que $k \mid mr$. Avec $k = dk'$, $r = dr'$ et $k' \wedge r' = 1$ : $k \mid mr \iff k' \mid mr' \iff k' \mid m$. Toutes les orbites du support ont donc $k' = \frac kd$ éléments, et il y en a $\frac{k}{k'} = d$.</p>`; })() },
    { id: 'racines', title: 'Racines carrées de permutations', diff: 3,
      enonce: R`<p>Résous l'équation $x^2 = \sigma$ dans les cas suivants :</p><ol><li>$\sigma = (1\ 2\ 3\ 4\ 5)$ dans $${S(5)}$ ;</li><li>$\sigma = (1\ 2)$ dans $${S('n')}$ ;</li><li>$\sigma = (1\ 2)(3\ 4)$ dans $${S(4)}$ ;</li><li>$\sigma = (1\ 2\ 3\ 4)(5\ 6)$ dans $${S(6)}$.</li></ol>`,
      indication: R`<p>Que devient un cycle quand on l'élève au carré ? Distingue longueur paire et longueur impaire.</p>`,
      correction: (() => { const s = toutes(4).filter(x => eg(mul(x, x), from([[1, 2], [3, 4]], 4))); return R`<p><strong>Principe.</strong> Le carré d'un cycle de longueur impaire est un cycle de même longueur ; le carré d'un cycle de longueur $2m$ est un produit de deux cycles de longueur $m$ (exercice précédent). Dans un carré, les cycles de <strong>longueur paire vont donc par paires de même longueur</strong>.</p>
        <p>1. $x$ doit être un $5$-cycle, donc $x^5 = \mathrm{id}$ et $x = x^6 = (x^2)^3 = \sigma^3 = ${tex(pow(from([[1, 2, 3, 4, 5]], 5), 3))}$. Réciproquement $(\sigma^3)^2 = \sigma^6 = \sigma$ : <strong>une seule</strong> solution.</p>
        <p>2. $\varepsilon(x^2) = \varepsilon(x)^2 = 1$, mais $\varepsilon((1\ 2)) = -1$ : aucune solution.</p>
        <p>3. $x$ est un $4$-cycle dont le carré est $(1\ 2)(3\ 4)$ : $x = (1\ a\ 2\ b)$ avec $\{a, b\} = \{3, 4\}$. Solutions : $${s.map(tex).join('$ et $')}$.</p>
        <p>4. $\sigma$ est paire, mais elle a <strong>un seul</strong> cycle de longueur $4$ : d'après le principe, aucune solution.</p>`; })() },
    { id: 'equation-p', title: 'Compter les solutions de σᵖ = id', diff: 2,
      enonce: R`<ol><li>Quelles permutations vérifient $\sigma^3 = \mathrm{id}$ ? Combien y en a-t-il dans $${S(6)}$ ?</li><li>Soit $p$ un nombre premier. Montre que l'équation $\sigma^p = \mathrm{id}$ a $1 + (p - 1)!$ solutions dans $${S('p')}$.</li></ol>`,
      correction: R`<p>1. L'ordre divise $3$ : c'est $1$ ou $3$, donc tous les cycles sont de longueur $3$ (ou des points fixes). Dans $${S(6)}$ : l'identité, les types $[3, 1, 1, 1]$ ($${nbTypeTex([3, 1, 1, 1])} = ${nbType([3, 1, 1, 1])}$) et $[3, 3]$ ($${nbTypeTex([3, 3])} = ${nbType([3, 3])}$). Total : <strong>81</strong>.</p>
        <p>2. L'ordre est $1$ ou $p$. S'il vaut $p$ (premier), tous les cycles sont de longueur $p$, et il n'y a la place que pour un seul. Il y a $\frac{p!}p = (p - 1)!$ $p$-cycles, plus l'identité.</p>` },
    { id: 'commuter', title: 'Permutations qui commutent', diff: 3,
      enonce: R`<ol><li>Montre que $\rho$ commute avec $\sigma$ si et seulement si $\rho\sigma\rho^{-1} = \sigma$.</li><li>Trouve deux permutations de $${S(4)}$ qui commutent, distinctes, différentes de l'identité, et dont les supports ne sont pas disjoints.</li><li>Quelles permutations de $${S(5)}$ commutent avec $(1\ 2\ 3\ 4\ 5)$ ?</li><li>Soit $n \ge 3$. Montre que seule l'identité commute avec <strong>toutes</strong> les permutations de $${S('n')}$.</li></ol>`,
      correction: R`<p>1. On multiplie $\rho\sigma = \sigma\rho$ à droite par $\rho^{-1}$.</p>
        <p>2. $(1\ 2)(3\ 4)$ et $(1\ 3)(2\ 4)$ : les deux produits valent $${tex(mul(from([[1, 2], [3, 4]], 4), from([[1, 3], [2, 4]], 4)))}$. Autre exemple : une permutation et son carré.</p>
        <p>3. $\rho(1\ 2\ 3\ 4\ 5)\rho^{-1} = (\rho(1)\ \dots\ \rho(5))$ doit être une des $5$ écritures du même cycle. $\rho(1)$ détermine tout : il y a $5$ solutions. Les puissances $\mathrm{id}, c, c^2, c^3, c^4$ en sont $5$ : ce sont <strong>exactement les puissances de $c$</strong>.</p>
        <p>4. Supposons $\sigma(a) = b \neq a$, et soit $c \notin \{a, b\}$ (possible car $n \ge 3$). Soit $\tau = (b\ c)$. Alors $\tau\sigma(a) = c$ et $\sigma\tau(a) = \sigma(a) = b$ : $\sigma$ ne commute pas avec $\tau$.</p>` },
    { id: 'generateurs', title: 'Engendrer 𝔖ₙ et 𝔄ₙ', diff: 3,
      enonce: R`<p>Soit $n \ge 3$.</p><ol><li>Écris $(i\ j)$ à l'aide des transpositions $(1\ i)$ et $(1\ j)$. Déduis-en que toute permutation est un produit de transpositions de la forme $(1\ k)$.</li><li>Soit $c = (1\ 2\ \dots\ n)$. Calcule $c^k(1\ 2)c^{-k}$ pour $0 \le k \le n - 2$.</li><li>Montre que tout élément de $${An('n')}$ est un produit de $3$-cycles.</li></ol>`,
      correction: R`<p>1. Formule de conjugaison : $(1\ i)(1\ j)(1\ i) = (i\ j)$, car $(1\ i)$ envoie $1$ sur $i$ et fixe $j$ ($i, j, 1$ distincts). Toute permutation est un produit de transpositions, donc de transpositions $(1\ k)$.</p>
        <p>2. $c^k$ envoie $1$ sur $k + 1$ et $2$ sur $k + 2$ : $c^k(1\ 2)c^{-k} = (k + 1\ \ k + 2)$. (Avec un peu plus de travail, on en déduit que $(1\ 2)$ et $c$ suffisent à engendrer $${S('n')}$.)</p>
        <p>3. Une permutation paire est un produit d'un nombre <strong>pair</strong> de transpositions : on les regroupe deux par deux. Si elles sont égales, le produit est $\mathrm{id}$. Si elles ont un élément commun : $(a\ b)(b\ c) = (a\ b\ c)$. Si elles sont disjointes : $(a\ b)(c\ d) = (a\ b)(b\ c)\,(b\ c)(c\ d) = (a\ b\ c)(b\ c\ d)$.</p>` },
    { id: 'cartes', title: 'Le mélange parfait', diff: 2,
      enonce: R`<p>On coupe un paquet de $8$ cartes en deux moitiés, $1\,2\,3\,4$ et $5\,6\,7\,8$, puis on intercale parfaitement : l'ordre devient $1\,5\,2\,6\,3\,7\,4\,8$.</p><ol><li>Soit $\sigma(i)$ la nouvelle position de la carte qui était en position $i$. Décompose $\sigma$ en cycles.</li><li>Au bout de combien de mélanges retrouve-t-on l'ordre de départ ?</li><li>Quelle est la signature de $\sigma$ ? Peut-on, en répétant ce mélange, seulement échanger deux cartes ?</li></ol>`,
      correction: (() => { const s = [1, 3, 5, 7, 2, 4, 6, 8]; return R`<p>1. $\sigma = ${mat(s)} = ${tex(s)}$ ; les cartes $1$ et $8$ ne bougent pas.</p>
        <p>2. L'ordre est $3 \vee 3 = 3$ : après <strong>3 mélanges</strong>.</p>
        <p>3. Deux $3$-cycles : $\varepsilon(\sigma) = 1$. Toutes les puissances de $\sigma$ sont paires, alors qu'une transposition est impaire : impossible.</p>`; })() },
    { id: 'a4', title: 'Le groupe alterné 𝔄₄', diff: 2,
      enonce: R`<ol><li>Donne, pour chaque type de permutation de $${S(4)}$, leur nombre, leur ordre et leur signature.</li><li>Décris $${An(4)}$.</li><li>On pose $V = \{\mathrm{id}, (1\ 2)(3\ 4), (1\ 3)(2\ 4), (1\ 4)(2\ 3)\}$. Montre que le produit de deux éléments de $V$ est dans $V$, et que $\rho\sigma\rho^{-1} \in V$ pour tous $\sigma \in V$ et $\rho \in ${S(4)}$.</li></ol>`,
      correction: R`<p>1.</p>${tab(['Type', 'Nombre', 'Ordre', 'Signature'], [[1, 1, 1, 1], [2, 1, 1], [2, 2], [3, 1], [4]].map(t => ['$' + typeTex(t) + '$', '$' + nbType(t) + '$', '$' + t.reduce(ML.lcm) + '$', '$' + (t.reduce((s, k) => s + k - 1, 0) % 2 ? '-1' : '1') + '$']))}<p>Total : $1 + 6 + 3 + 8 + 6 = 24 = 4!$.</p>
        <p>2. Les permutations paires : l'identité, les $3$ doubles transpositions et les $8$ $3$-cycles, soit $12 = \frac{4!}2$.</p>
        <p>3. Chaque élément de $V$ est son propre inverse, et $(1\ 2)(3\ 4) \times (1\ 3)(2\ 4) = (1\ 4)(2\ 3)$ ; les autres produits se calculent de même : le produit de deux éléments distincts, différents de $\mathrm{id}$, est le troisième. Pour la conjugaison : $\rho\sigma\rho^{-1}$ a le même type que $\sigma$, et $V$ contient <strong>toutes</strong> les permutations de type $[2, 2]$.</p>` },
    { id: 'examen', title: 'Type examen : deux permutations de 𝔖₁₀', diff: 2,
      enonce: R`<p>Soient $\alpha = ${mat(X)}$ et $\beta = ${mat(Y)}$.</p><ol><li>Décompose $\alpha$, $\beta$, $\alpha\beta$ et $\alpha^2$ en cycles à supports disjoints.</li><li>Calcule leurs ordres et leurs signatures.</li><li>$\alpha$ et $\beta$ sont-elles conjuguées ? Combien de permutations de $${S(10)}$ sont conjuguées à $\alpha$ ?</li><li>Existe-t-il $\gamma \in ${S(10)}$ telle que $\gamma^2 = \alpha$ ?</li></ol>`,
      correction: R`<p>1 et 2.</p>${tab(['', 'Décomposition', 'Ordre', 'Signature'], [[R`$\alpha$`, X], [R`$\beta$`, Y], [R`$\alpha\beta$`, mul(X, Y)], [R`$\alpha^2$`, mul(X, X)]].map(([l, p]) => [l, '$' + tex(p) + '$', '$' + ordre(p) + '$', '$' + sign(p) + '$']))}
        <p>Contrôle : $\varepsilon(\alpha\beta) = \varepsilon(\alpha)\varepsilon(\beta)$ et $\varepsilon(\alpha^2) = 1$.</p>
        <p>3. Types : $${typeTex(type(X))}$ pour $\alpha$ et $${typeTex(type(Y))}$ pour $\beta$ : ${eg(type(X), type(Y)) ? 'elles sont conjuguées' : 'ils sont différents, donc elles ne sont <strong>pas</strong> conjuguées'}. Nombre de conjuguées de $\alpha$ : $${nbTypeTex(type(X))} = ${ML.big(BigInt(Math.round(nbType(type(X)))))}$.</p>
        <p>4. Tous les cycles de $\alpha$ sont de longueur impaire, donc son ordre $m = ${ordre(X)}$ est impair. $\gamma = \alpha^{\frac{m+1}2}$ convient : $\gamma^2 = \alpha^{m+1} = \alpha$. Ici $\gamma = \alpha^{${(ordre(X) + 1) / 2}} = ${tex(pow(X, (ordre(X) + 1) / 2))}$.</p>` }
  ];

  const details = {
    'decomposer': { but: '<p>Les quatre calculs de base sur une permutation.</p>', methode: '<p>Tout se lit sur la décomposition en cycles disjoints : je commence toujours par elle.</p>', etapes: [R`Je suis les images à partir de $1$ : $1 \to 4 \to 3 \to 1$. Je ferme la parenthèse quand je reviens au départ.`, 'Je repars du plus petit nombre non utilisé : $2$, puis $5$ (fixe), puis $6$.', 'Ordre : PPCM des longueurs. Signature : un seul cycle de longueur paire.', R`Puissance : je divise $2026$ par l'ordre, puis je réduis encore l'exposant cycle par cycle.`, 'Contrôle : chaque nombre de $1$ à $9$ apparaît une fois et une seule, points fixes compris.'], retenir: '<p>Je n’écris les points fixes que dans le <b>type</b>.</p>' },
    'produits': { but: '<p>Multiplier des cycles qui se chevauchent.</p>', methode: '<p>Pour chaque nombre, je traverse tous les cycles <b>de droite à gauche</b>.</p>', etapes: [R`Je pars de $1$, je note son image finale, et je continue avec cette image : la décomposition se construit toute seule.`, 'Si un nombre n’est pas dans un cycle, il traverse sans changer.', 'Quand je reviens au départ, je ferme le cycle et je reprends avec le plus petit nombre oublié.', 'Signature : je peux l’obtenir directement sur l’écriture de départ, sans décomposer.', 'Ordre : seulement après avoir décomposé en cycles <strong>disjoints</strong>.'], retenir: '<p>Les deux façons de calculer la signature doivent donner le même résultat : bon contrôle.</p>' },
    'ordres7': { but: '<p>Passer des types aux ordres, et compter.</p>', methode: '<p>Un type est une partition de $7$. L’ordre est le PPCM de ses parts.</p>', etapes: [R`Je cherche surtout les PPCM nouveaux : parts premières entre elles, comme $5 + 2$ et $4 + 3$.`, R`Un ordre $8$ ou $9$ demanderait un cycle de longueur $8$ ou $9$ : impossible.`, R`« Pour tout $\sigma$ » : $m$ doit être multiple de tous les ordres.`, R`Pour l'ordre $6$, je liste tous les types de PPCM $6$ : ne pas en oublier.`, R`Type $[3, 2, 2]$ : deux cycles de longueur $2$, donc $2^2 \times 2!$ au dénominateur.`], retenir: R`<p>L'ordre maximal dans $${S(7)}$ est $12$, plus grand que $7$.</p>` },
    'conjuguer': { but: R`<p>Construire $\rho$ explicitement.</p>`, methode: '<p>Écrire les deux décompositions l’une sous l’autre, cycles de même longueur en face, et lire verticalement.</p>', etapes: ['Même type : condition nécessaire et suffisante.', R`Lecture verticale : chaque nombre du haut va sur celui du bas. J'inclus les points fixes s'il y en a.`, R`Vérification : $\rho$ appliquée aux éléments du cycle de $\sigma$ donne le cycle de $\tau$.`, R`Nombre de $\rho$ : nombre de façons d'écrire $\tau$ (rotations des cycles, échanges de cycles de même longueur).`, R`Contrôle : (nombre de conjuguées) $\times$ (nombre de $\rho$) $= 20 \times 6 = 120 = 5!$.`], retenir: R`<p>$\rho$ n'est jamais unique : en donner <b>une</b> suffit, sauf si l'énoncé les demande toutes.</p>` },
    'cycle-puissance': { but: '<p>Comprendre ce que devient un cycle quand on l’élève à une puissance.</p>', methode: R`<p>Placer les éléments sur un cercle : $c^r$ fait avancer de $r$ crans.</p>`, etapes: [R`$c^2$ : $1 \to 3 \to 5 \to 7 \to 1$ et $2 \to 4 \to 6 \to 8 \to 2$.`, R`$c^3$ passe par tous les éléments, car $3 \wedge 8 = 1$.`, R`$c^6 = c^{-2}$ : les mêmes orbites que $c^2$, parcourues à l'envers.`, R`Cas général : le nombre de pas pour revenir est $\frac{k}{k \wedge r}$, l'ordre de $r$ dans $\Z/k\Z$.`], retenir: R`<p>$c^r$ : $k \wedge r$ cycles de longueur $\frac{k}{k \wedge r}$.</p>` },
    'racines': { but: '<p>Résoudre une équation dans 𝔖ₙ.</p>', methode: R`<p>Comprendre l'effet du carré sur les cycles ; utiliser la signature pour éliminer vite.</p>`, etapes: ['Premier réflexe : la signature d’un carré vaut $1$.', R`Cycle de longueur impaire $m$ : sa racine est sa puissance $\frac{m+1}2$. Ici $m = 5$ : puissance $3$.`, R`1. Pourquoi un $5$-cycle ? Si $x$ avait plusieurs cycles, $x^2$ aussi, ou avec des points fixes.`, R`3. $(1\ a\ 2\ b)^2$ envoie $1$ sur $2$ et $a$ sur $b$ : c'est bien $(1\ 2)(a\ b)$. Un produit de transpositions disjointes a pour carré $\mathrm{id}$, il ne convient pas.`, '4. La signature ne suffit pas : il faut l’argument sur les longueurs.'], retenir: '<p>σ est un carré si et seulement si, pour chaque longueur <b>paire</b>, le nombre de cycles de cette longueur est pair.</p>' },
    'equation-p': { but: R`<p>Traduire $\sigma^p = \mathrm{id}$ en types.</p>`, methode: '<p>L’ordre divise $p$ premier, donc les cycles sont de longueur $1$ ou $p$.</p>', etapes: [R`Dans $${S(6)}$ : zéro, un ou deux $3$-cycles.`, R`Un $3$-cycle : $\frac{6!}{3 \times 3!} = 40$. On peut aussi choisir $3$ éléments ($20$ façons) puis le sens ($2$).`, R`Deux $3$-cycles : $\frac{6!}{3^2 \times 2!} = 40$ ; ne pas oublier le $2!$.`, 'Je n’oublie pas l’identité.'], retenir: R`<p>Pour $p = 5$ : $1 + 4! = 25$ solutions. Ce nombre est toujours un multiple de $p$ : c'est le théorème de Wilson.</p>` },
    'commuter': { but: '<p>Relier commutation et conjugaison.</p>', methode: R`<p>$\rho\sigma\rho^{-1}$ se calcule en appliquant $\rho$ à l'intérieur des cycles : commuter veut dire que cette opération ne change pas $\sigma$.</p>`, etapes: ['« Supports disjoints » est une condition suffisante, pas nécessaire.', R`3. Le cycle $(\rho(1)\ \dots\ \rho(5))$ doit être égal à $(1\ 2\ 3\ 4\ 5)$ : c'est une rotation.`, R`J'ai trouvé au plus $5$ solutions et j'en connais $5$ : c'est fini.`, R`4. Je cherche une transposition qui bouge l'image de $a$ sans bouger $a$. Il faut un troisième élément, d'où $n \ge 3$.`], retenir: R`<p>Pour $n = 2$, $${S(2)}$ est commutatif : l'hypothèse $n \ge 3$ sert vraiment.</p>` },
    'generateurs': { but: '<p>Écrire toute permutation avec peu d’éléments de base.</p>', methode: '<p>La formule de conjugaison fabrique de nouveaux cycles à partir d’anciens.</p>', etapes: [R`$\rho(1\ j)\rho^{-1} = (\rho(1)\ \rho(j))$ avec $\rho = (1\ i)$, qui est son propre inverse.`, R`Je vérifie sur un exemple : $(1\ 2)(1\ 3)(1\ 2)$ envoie $2 \to 1 \to 3 \to 3$, et $3 \to 3 \to 1 \to 2$.`, R`3. Trois cas selon le nombre d'éléments communs aux deux transpositions : 2, 1 ou 0.`, R`Dans le dernier cas, j'insère $(b\ c)(b\ c) = \mathrm{id}$ au milieu.`], retenir: '<p>Insérer un élément et son inverse est une astuce qui revient souvent dans les groupes.</p>' },
    'cartes': { but: '<p>Modéliser une situation par une permutation.</p>', methode: '<p>Bien fixer ce que représente σ, puis décomposer.</p>', etapes: [R`La carte $2$ se retrouve en position $3$ : $\sigma(2) = 3$. La carte $5$ passe en position $2$ : $\sigma(5) = 2$.`, R`$2 \to 3 \to 5 \to 2$ et $4 \to 7 \to 6 \to 4$.`, 'Répéter le mélange, c’est composer σ avec elle-même.', 'La signature est un <strong>invariant</strong> : on ne peut pas quitter les permutations paires.'], retenir: '<p>Avec 52 cartes, il faut 8 mélanges parfaits : l’ordre de $2$ modulo $51$.</p>' },
    'a4': { but: R`<p>Connaître $${S(4)}$ et $${An(4)}$, exemples favoris des examens.</p>`, methode: '<p>Classer par type : tout (ordre, signature, conjugaison) ne dépend que de lui.</p>', etapes: [R`Types = partitions de $4$ : $1+1+1+1$, $2+1+1$, $2+2$, $3+1$, $4$.`, R`Je contrôle le total : $24$.`, 'Paires : un nombre pair de cycles de longueur paire.', R`Pour $V$, la conjugaison conserve le type : c'est pour cela que $V$ est stable. Ce serait faux avec $\{\mathrm{id}, (1\ 2)(3\ 4)\}$.`], retenir: R`<p>$V$ sera un exemple de <b>sous-groupe distingué</b> au chapitre 5.</p>` },
    'examen': { but: '<p>Un exercice complet comme en contrôle.</p>', methode: '<p>Décomposer d’abord ; toutes les autres questions en découlent.</p>', etapes: [R`$\alpha$ : je suis $1 \to 4 \to 9 \to 1$, puis $2$, puis $3$ ; $7$ est fixe.`, R`$\alpha\beta(x) = \alpha(\beta(x))$ : je lis d'abord la ligne de $\beta$, puis celle de $\alpha$. Par exemple $\beta(1) = 6$ et $\alpha(6) = 10$.`, R`$\alpha^2$ : le carré d'un $3$-cycle est son inverse.`, 'Je compare les types, points fixes compris.', R`Pour la racine carrée : ordre impair $m$, donc $\alpha^{m+1} = \alpha$ avec $m + 1$ pair.`], retenir: '<p>Citer les résultats du cours : « même type », « PPCM », « la signature est un morphisme ».</p>' }
  };

  /* ------------------------------------------------------------------ */
  const typesDe = (n, max) => { const r = []; (function rec(s, m, t) { if (!s) { r.push(t); return; } for (let k = Math.min(s, m); k >= 1; k--) rec(s - k, k, t.concat(k)); })(n, max || n, []); return r; };
  const auHasard = (r, t) => { const n = t.reduce((a, b) => a + b, 0), l = r.shuffle(perm.id(n)), cs = []; t.forEach(k => cs.push(l.splice(0, k))); return { cs, p: from(cs.filter(c => c.length > 1), n) }; };
  const generateurs = {
    decomp: { title: 'Décomposer, ordre, signature', diff: 1, make(r) {
      const n = r.int(7, 9), T = typesDe(n).filter(t => t.length <= 4 && t.length >= 2 && t[1] >= 2), t = r.pick(T), { p } = auHasard(r, t), o = ordre(p), fix = perm.id(n).filter(x => p[x - 1] === x);
      return { enonce: R`<p>Décompose $\sigma = ${mat(p)} \in ${S(n)}$ en cycles à supports disjoints. Donne son type, son ordre, sa signature et son inverse.</p>`,
        correction: R`<p>${cycles(p).map(c => '$' + trajet(p, c[0]) + '$').join(' ; ')}${fix.length ? ' ; point' + (fix.length > 1 ? 's fixes' : ' fixe') + ' : ' + fix.map(x => '$' + x + '$').join(', ') : ''}.</p><p>$\sigma = ${tex(p)}$, de type $${typeTex(type(p))}$.</p><ul><li>Ordre : $${longueurs(p).join(R` \vee `)} = ${o}$.</li><li>Signature : $${signTex(p)} = ${sign(p)}$.</li><li>Inverse : $\sigma^{-1} = ${tex(inv(p))}$.</li></ul>`,
        detail: { but: '<p>Lire une permutation donnée par son tableau.</p>', methode: '<p>Suivre les images jusqu’au retour au point de départ.</p>', etapes: cycles(p).map(c => R`Je pars de $${c[0]}$ : cycle $${cyc(c)}$, de longueur $${c.length}$.`).concat(['Ordre : PPCM des longueurs.', R`Cycles de longueur paire : ${longueurs(p).filter(k => k % 2 === 0).length}. La signature est donc $${sign(p)}$.`, 'Inverse : je lis chaque cycle à l’envers (l’écriture ci-dessus commence par son plus petit élément).']), retenir: '<p>Vérifier que la somme des longueurs du type vaut $n$.</p>' },
        verif: () => { let q = p, k = 1; while (!eg(q, perm.id(n))) { q = p.map(x => q[x - 1]); k++; } let I = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (p[i] > p[j]) I++; return k === o && (I % 2 ? -1 : 1) === sign(p) && eg(from(cycles(p), n), p) && p.every((x, i) => inv(p)[x - 1] === i + 1); } };
    } },
    produit: { title: 'Produit de cycles', diff: 1, make(r) {
      const n = r.int(5, 7); let cs, p; do { cs = Array.from({ length: r.int(2, 3) }, () => r.sample(perm.id(n), r.int(2, 4))); p = from(cs, n); } while (cycles(p).length === 0 || !cs.slice(1).some((c, i) => c.some(x => cs[i].includes(x))));
      const x = cs[cs.length - 1][0], ch = [x]; cs.slice().reverse().forEach(c => { const y = ch[ch.length - 1], i = c.indexOf(y); ch.push(i < 0 ? y : c[(i + 1) % c.length]); });
      return { enonce: R`<p>Dans $${S(n)}$, décompose $\sigma = ${tcy(cs)}$ en cycles à supports disjoints. Donne son ordre et sa signature.</p>`,
        correction: R`<p>On calcule les images de droite à gauche : $\sigma = ${mat(p)}$.</p><p>$\sigma = ${tex(p)}$, d'ordre $${ordre(p)}$ et de signature $${sign(p)}$.</p>`,
        detail: { but: '<p>Composer des cycles.</p>', methode: '<p>Le cycle de droite agit en premier.</p>', etapes: [R`Exemple pour $${x}$ : $${ch.join(R` \to `)}$ (un cycle à chaque flèche, en commençant par celui de droite).`, R`Je continue avec l'image trouvée jusqu'à refermer chaque cycle : $${tex(p)}$.`, R`Ordre : PPCM des longueurs $${longueurs(p).join(', ')}$.`, R`Contrôle de la signature sur l'énoncé : $${cs.map(c => `(-1)^{${c.length - 1}}`).join(R` \times `)} = ${sign(p)}$.`], retenir: '<p>Ne jamais calculer l’ordre sur des cycles qui se chevauchent.</p>' },
        verif: () => { const im = y => cs.slice().reverse().reduce((z, c) => { const i = c.indexOf(z); return i < 0 ? z : c[(i + 1) % c.length]; }, y); return perm.id(n).every(y => im(y) === p[y - 1]) && ch[ch.length - 1] === p[x - 1] && cs.reduce((s, c) => s * (c.length % 2 ? 1 : -1), 1) === sign(p); } };
    } },
    puissance: { title: 'Puissance d’une permutation', diff: 2, make(r) {
      const t = r.pick([[3, 2, 1], [4, 2, 1], [4, 3], [5, 2], [5, 3], [3, 3, 2], [6, 2], [4, 3, 1], [5, 3, 1], [6, 3]]), { p } = auHasard(r, t), o = ordre(p), N = r.int(50, 999), q = pow(p, N % o), n = p.length;
      return { enonce: R`<p>Soit $\sigma = ${tex(p)} \in ${S(n)}$. Calcule $\sigma^{${N}}$.</p>`,
        correction: R`<p>Les cycles sont disjoints, donc commutent : on calcule la puissance de chacun, en réduisant l'exposant modulo sa longueur.</p><ul>${cycles(p).map(c => { const k = N % c.length, pc = pow(from([c], n), k); return R`<li>$${cyc(c)}^{${N}} = ${cyc(c)}^{${k}} = ${tex(pc)}$, car $${N} = ${c.length} \times ${Math.floor(N / c.length)} + ${k}$.</li>`; }).join('')}</ul><p>Donc $\sigma^{${N}} = ${tex(q)}$.</p>`,
        detail: { but: '<p>Éviter de multiplier des centaines de fois.</p>', methode: '<p>Un cycle de longueur $k$ élevé à la puissance $r$ avance de $r$ crans.</p>', etapes: [R`Je traite chaque cycle séparément.`, ...cycles(p).map(c => R`Longueur $${c.length}$ : j'avance de $${N % c.length}$ cran${N % c.length > 1 ? 's' : ''} dans $${cyc(c)}$.`), R`Autre méthode : l'ordre de $\sigma$ est $${o}$, donc $\sigma^{${N}} = \sigma^{${N % o}}$.`], retenir: '<p>$c^{k-1} = c^{-1}$ pour un $k$-cycle : on lit à l’envers.</p>' },
        verif: () => eg(pow(p, N), q) };
    } },
    conj: { title: 'Conjuguer deux permutations', diff: 2, make(r) {
      const t = r.pick([[3, 2], [4, 1], [3, 1, 1], [2, 2, 1], [3, 2, 1], [4, 2], [3, 3], [5, 1], [4, 3], [3, 2, 2]]), n = t.reduce((a, b) => a + b, 0); let a, b; do { a = auHasard(r, t); b = auHasard(r, t); } while (eg(a.p, b.p));
      const rho = []; a.cs.flat().forEach((x, i) => { rho[x - 1] = b.cs.flat()[i]; }); const cent = mult(t).reduce((x, [k, m]) => x * k ** m * fact(m), 1);
      const nf = cs => cs.filter(c => c.length > 1), li = cs => cs.map(cyc).join('');
      return { enonce: R`<p>Dans $${S(n)}$, soient $\sigma = ${li(nf(a.cs))}$ et $\tau = ${li(nf(b.cs))}$. Montre qu'elles sont conjuguées, trouve $\rho$ telle que $\rho\sigma\rho^{-1} = \tau$, et compte les permutations conjuguées à $\sigma$.</p>`,
        correction: R`<p>Elles ont le même type $${typeTex(t)}$, donc sont conjuguées. On écrit, points fixes compris :</p>$$\begin{array}{c} ${li(a.cs)} \\ ${li(b.cs)} \end{array}$$<p>On lit verticalement $\rho = ${mat(rho)} = ${tex(rho)}$.</p><p>Nombre de conjuguées : $${nbTypeTex(t)} = ${nbType(t)}$.</p><p>(Ta permutation $\rho$ peut être différente : il y en a $${cent}$ possibles.)</p>`,
        detail: { but: R`<p>Construire $\rho$ et compter une classe de conjugaison.</p>`, methode: '<p>Mettre les cycles de même longueur l’un sous l’autre.</p>', etapes: ['Même type : cité comme critère du cours.', R`Lecture verticale : $${a.cs.flat().map((x, i) => `${x} \\mapsto ${b.cs.flat()[i]}`).join(R`,\ `)}$.`, R`Vérification sur le premier cycle : $\rho$ transforme $${cyc(a.cs[0])}$ en $${cyc(b.cs[0])}$.`, R`Comptage : au dénominateur, $i^{m_i}m_i!$ pour chaque longueur $i$.`], retenir: R`<p>$${nbType(t)} \times ${cent} = ${n}!$ : (nombre de conjuguées) × (nombre de $\rho$ possibles).</p>` },
        verif: () => eg(mul(mul(rho, a.p), inv(rho)), b.p) && (() => { let c = 0, z = 0; toutes(n).forEach(x => { if (type(x).join() === t.join()) c++; if (eg(mul(x, a.p), mul(b.p, x))) z++; }); return c === nbType(t) && z === cent; })() };
    } },
    compter: { title: 'Compter des permutations', diff: 2, make(r) {
      const n = r.int(5, 7), T = typesDe(n), ords = {}; T.forEach(t => { const o = t.reduce(ML.lcm, 1); (ords[o] = ords[o] || []).push(t); }); const o = +r.pick(Object.keys(ords).filter(k => +k > 1)), L = ords[o], tot = L.reduce((s, t) => s + nbType(t), 0), sg = t => t.reduce((s, k) => s + k - 1, 0) % 2, pair = L.filter(t => !sg(t)).reduce((s, t) => s + nbType(t), 0);
      return { enonce: R`<p>Combien $${S(n)}$ contient-il de permutations d'ordre $${o}$ ? Combien sont paires ?</p>`,
        correction: R`<p>Types dont le PPCM des longueurs vaut $${o}$ :</p>${tab(['Type', 'Nombre', 'Signature'], L.map(t => ['$' + typeTex(t) + '$', `$${nbTypeTex(t)} = ${nbType(t)}$`, sg(t) ? '$-1$' : '$1$']))}<p>Total : <strong>$${tot}$</strong>, dont <strong>$${pair}$</strong> paires.</p>`,
        detail: { but: '<p>Énumérer les types, puis compter chacun.</p>', methode: R`<p>Je cherche les partitions de $${n}$ dont le PPCM est $${o}$.</p>`, etapes: [R`Les parts doivent diviser $${o}$, et leur PPCM doit être exactement $${o}$.`, ...L.map(t => R`$${typeTex(t)}$ : $${nbType(t)}$ permutations.`), R`Signature : $(-1)^{\text{nombre de longueurs paires}}$.`], retenir: '<p>Ne pas oublier les points fixes dans la formule : $1^{m_1} \\times m_1!$.</p>' },
        verif: () => { let c = 0, d = 0; toutes(n).forEach(x => { if (ordre(x) === o) { c++; if (sign(x) === 1) d++; } }); return c === tot && d === pair; } };
    } }
  };

  /* ------------------------------------------------------------------ */
  const methodes = [
    { title: 'Décomposer en cycles disjoints', gen: 'decomp', cas: 'Une permutation donnée par un tableau', debut: R`<b>Je pars de $1$ et je suis ses images.</b>`, etapes: ['Fermer le cycle au retour au départ.', 'Reprendre avec le plus petit nombre non utilisé.', 'En déduire type, ordre (PPCM), signature.'],
      exemple: { enonce: R`<p>$${mat([2, 4, 3, 1, 5])}$</p>`, solution: R`<p>$1 \to 2 \to 4 \to 1$ ; $3$ et $5$ fixes : $(1\ 2\ 4)$, d'ordre $3$, paire.</p>` }, pieges: ['Oublier un nombre.'] },
    { title: 'Calculer un produit de cycles', gen: 'produit', cas: 'Des cycles qui ont des éléments communs', debut: '<b>Je lis de droite à gauche</b>, nombre par nombre.', etapes: ['Suivre un nombre à travers tous les cycles.', 'Recommencer avec son image.', 'Contrôler la signature.'],
      exemple: { enonce: R`<p>$(1\ 2)(2\ 3)$</p>`, solution: R`<p>$1 \to 1 \to 2$ ; $2 \to 3 \to 3$ ; $3 \to 2 \to 1$ : $(1\ 2\ 3)$.</p>` }, pieges: ['Lire de gauche à droite.', 'Utiliser le PPCM avant d’avoir des cycles disjoints.'] },
    { title: 'Calculer une grande puissance', gen: 'puissance', cas: R`$\sigma^{N}$`, debut: '<b>Je décompose en cycles disjoints</b>, puis je réduis l’exposant modulo chaque longueur.', etapes: [R`$\sigma^N = c_1^N \cdots c_r^N$.`, R`$c^N = c^{N \bmod k}$ pour un $k$-cycle.`, 'Avancer du bon nombre de crans.'],
      exemple: { enonce: R`<p>$\left((1\ 2\ 3)(4\ 5)\right)^{11}$</p>`, solution: R`<p>$11 \equiv 2 \pmod 3$, $11 \equiv 1 \pmod 2$ : $(1\ 3\ 2)(4\ 5)$.</p>` }, pieges: [R`Croire que $c^2$ d'un $4$-cycle est un $4$-cycle.`] },
    { title: 'Conjugaison', gen: 'conj', cas: R`« $\sigma$ et $\tau$ sont-elles conjuguées ? » « Trouver $\rho$ »`, debut: '<b>Je compare les types.</b>', etapes: ['Écrire les cycles l’un sous l’autre, longueurs égales en face, points fixes compris.', R`Lire $\rho$ verticalement.`, R`Vérifier $\rho\sigma\rho^{-1} = \tau$ sur un cycle.`],
      exemple: { enonce: R`<p>$(1\ 2)$ et $(2\ 3)$ dans $${S(3)}$.</p>`, solution: R`<p>$(1\ 2)(3)$ au-dessus de $(2\ 3)(1)$ : $\rho = (1\ 2\ 3)$.</p>` }, pieges: [R`Oublier de définir $\rho$ sur les points fixes.`] },
    { title: 'Compter des permutations', gen: 'compter', cas: R`Nombre d'éléments d'ordre donné, de type donné`, debut: '<b>Je liste les types possibles</b> (partitions de $n$).', etapes: ['Garder ceux dont le PPCM convient.', R`Appliquer $\frac{n!}{\prod i^{m_i}m_i!}$.`, 'Additionner.'],
      exemple: { enonce: R`<p>Éléments d'ordre $2$ de $${S(4)}$.</p>`, solution: R`<p>$[2, 1, 1]$ : $6$ ; $[2, 2]$ : $3$. Total $9$.</p>` }, pieges: [R`Oublier le $m_i!$ quand plusieurs cycles ont la même longueur.`] }
  ];
  const plan = { etapes: [
    { titre: 'Décomposer', faire: '<b>Cycles à supports disjoints</b>, toujours en premier.', questions: ['Les cycles donnés sont-ils déjà disjoints ?', 'Dans quel sens lit-on le produit ?'] },
    { titre: 'Lire le type', faire: 'Longueurs, <b>points fixes compris</b>. Ordre, signature et conjugaison en découlent.' },
    { titre: 'Choisir l’outil', faire: R`Ordre pour les puissances, <b>signature</b> pour une impossibilité, <b>formule de conjugaison</b> pour transformer un cycle.` },
    { titre: 'Compter', faire: 'Lister les types, appliquer la formule à chacun.' },
    { titre: 'Contrôler', faire: R`Somme des longueurs $= n$ ; $\varepsilon(\sigma\tau) = \varepsilon(\sigma)\varepsilon(\tau)$ ; total $n!$.` }
  ] };
  const reperes = [
    { etape: 1, si: 'Un tableau à deux lignes', alors: 'Suivre les images à partir de 1.' },
    { etape: 1, si: 'Des cycles avec un élément commun', alors: 'Calculer le produit de droite à gauche avant toute autre chose.' },
    { etape: 2, si: R`« Ordre de $\sigma$ »`, alors: 'PPCM des longueurs des cycles disjoints.' },
    { etape: 2, si: R`« Ordre maximal », « ordres possibles »`, alors: R`Partitions de $n$ avec des parts premières entre elles.`, ex: R`<p>$${S(8)}$ : $5 + 3$ donne $15$, le maximum.</p>` },
    { etape: 3, si: R`Une équation $x^2 = \sigma$`, alors: R`Signature d'abord ; puis les cycles de longueur paire doivent aller par paires.` },
    { etape: 3, si: R`$\rho\sigma\rho^{-1}$`, alors: R`Ne pas multiplier : appliquer $\rho$ à chaque élément des cycles de $\sigma$.`, ex: R`<p>$\rho = (1\ 3)$ : $\rho(1\ 2\ 4)\rho^{-1} = (3\ 2\ 4)$.</p>` },
    { etape: 3, si: R`« $\rho$ commute avec $\sigma$ »`, alors: R`$\rho\sigma\rho^{-1} = \sigma$ : compter les écritures de $\sigma$.` },
    { etape: 3, si: 'Montrer que quelque chose est impossible', alors: 'Chercher un invariant : la <b>signature</b>.' },
    { etape: 3, si: 'Un produit de transpositions à simplifier', alors: R`$(a\ b)(b\ c) = (a\ b\ c)$.` },
    { etape: 4, si: 'Plusieurs cycles de même longueur', alors: R`Diviser par $m_i!$.` }
  ];

  L2.chapter('arith-groupes', 'permutations', {
    intro: R`<p>Les permutations sont le premier exemple de groupe <b>non commutatif</b>. Tout se lit sur la <b>décomposition en cycles disjoints</b> : ordre, signature, conjugaison. Dans ce chapitre, un produit se lit de <b>droite à gauche</b> : $\sigma\tau = \sigma \circ \tau$.</p>`,
    cours, fiche, exercices, details, generateurs, methodes, plan, reperes
  });
})();
