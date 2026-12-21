/* Arithmétique et Groupes — Chapitre 3 : L'anneau Z/nZ, indicatrice d'Euler, RSA */
(function () {
  'use strict';
  const R = String.raw;
  const { gcd, mod, invMod, powMod, ordMod, phi, factor, factorTex, divisors, euclideTex, remontee, remonteeTex, comb2 } = ML;
  const Zn = n => R`\Z/${n}\Z`, U = n => R`(\Z/${n}\Z)^\times`, cl = x => R`\overline{${x}}`;
  const tab = (tete, lignes) => '<table class="t"><tr>' + tete.map(x => '<th>' + x + '</th>').join('') + '</tr>' + lignes.map(l => '<tr>' + l.map(x => '<td>' + x + '</td>').join('') + '</tr>').join('') + '</table>';
  const phiProd = n => factor(n).map(([p, e]) => (e === 1 ? `(${p} - 1)` : `${p}^{${e - 1}}(${p} - 1)`)).join(R` \times `);
  const inversibles = n => Array.from({ length: n }, (_, i) => i).filter(i => gcd(i, n) === 1);

  /* Exponentiation rapide : carrés successifs */
  function carres(a, k, n) {
    const L = []; let e = 1, x = mod(a, n); while (e <= k) { L.push([e, x]); x = x * x % n; e *= 2; }
    const bits = L.filter(([e2]) => Math.floor(k / e2) % 2 === 1);
    return { L, bits, val: powMod(a, k, n), texte: '$' + L.map(([e2, y]) => `${a}^{${e2}} \\equiv ${y}`).join('$, $') + '$', dec: bits.map(b => b[0]).reverse().join(' + '), prod: bits.map(b => b[1]).reverse().join(R` \times `) };
  }
  const calcPuiss = (a, k, n) => { const c = carres(a, k, n); return R`Carrés successifs modulo $${n}$ : ${c.texte}. Comme $${k}${c.bits.length > 1 ? ' = ' + c.dec : ''}$, $${a}^{${k}} \equiv ${c.prod}${c.bits.length > 1 ? R` \equiv ` + c.val : ''} \pmod{${n}}$.`; };

  /* ------------------------------------------------------------------ */
  const cours = [
    { t: 'p', body: R`<p>Dans tout le chapitre, $n \ge 2$ est un entier.</p>` },
    { t: 'h', title: 'L’anneau ℤ/nℤ et ses éléments inversibles' },
    { t: 'def', title: R`classes modulo $n$`, body: R`
      <p>La <strong>classe</strong> de $a \in \Z$ modulo $n$ est l'ensemble $\overline a = \{a + kn \mid k \in \Z\}$ des entiers congrus à $a$. On note $\Z/n\Z$ l'ensemble des classes. Il a exactement <strong>$n$ éléments</strong> :</p>
      $$\Z/n\Z = \{\overline 0, \overline 1, \dots, \overline{n-1}\}, \qquad \overline a = \overline b \iff a \equiv b \pmod n.$$` },
    { t: 'prop', title: 'structure d’anneau', body: R`
      <p>Les opérations $\overline a + \overline b = \overline{a + b}$ et $\overline a \times \overline b = \overline{ab}$ sont <strong>bien définies</strong>. Elles font de $\Z/n\Z$ un anneau commutatif, de neutres $\overline 0$ et $\overline 1$.</p>`,
      proof: R`<p>« Bien définies » : le résultat ne dépend pas des représentants choisis. Si $\overline a = \overline{a'}$ et $\overline b = \overline{b'}$, alors $a + b \equiv a' + b'$ et $ab \equiv a'b' \pmod n$ par compatibilité des congruences. Les règles de calcul viennent de celles de $\Z$.</p>` },
    { t: 'thm', title: 'éléments inversibles', body: R`<p>$\overline a$ est <strong>inversible</strong> dans $\Z/n\Z$ (il existe $\overline u$ tel que $\overline a\,\overline u = \overline 1$) <strong>si et seulement si $a \wedge n = 1$</strong>. L'inverse est la classe de $u$ dans une relation de Bézout $au + nv = 1$.</p>`,
      proof: R`<p>$\overline a\,\overline u = \overline 1 \iff \exists\, v \in \Z,\ au + nv = 1$. Il existe un tel couple $(u, v)$ si et seulement si $a \wedge n = 1$ (Bézout).</p>` },
    { t: 'def', body: R`<p>On note $(\Z/n\Z)^\times$ l'ensemble des éléments inversibles. Le produit de deux inversibles est inversible, et l'inverse aussi : $(\Z/n\Z)^\times$ est un <strong>groupe</strong> pour la multiplication.</p>` },
    { t: 'cor', body: R`<p>$\Z/n\Z$ est un <strong>corps</strong> si et seulement si $n$ est <strong>premier</strong>.</p>`,
      proof: R`<p>Si $n$ est premier, tout $a \in \{1, \dots, n-1\}$ est premier avec $n$, donc $\overline a$ est inversible. Sinon, $n = ab$ avec $1 < a, b < n$ : $\overline a\,\overline b = \overline 0$ avec $\overline a, \overline b \ne \overline 0$, ce qui est impossible dans un corps.</p>` },
    { t: 'warn', body: R`<p>Si $n$ n'est pas premier, un produit peut être nul sans qu'aucun facteur le soit : dans $\Z/6\Z$, $\overline 2 \times \overline 3 = \overline 0$. L'équation $x^2 = \overline 1$ peut avoir plus de deux solutions : dans $\Z/8\Z$, ce sont $\overline 1, \overline 3, \overline 5, \overline 7$.</p>` },

    { t: 'h', title: 'Restes chinois : deuxième version' },
    { t: 'thm', title: 'restes chinois', body: R`
      <p>Si $m \wedge n = 1$, l'application</p>$$f : \Z/mn\Z \to \Z/m\Z \times \Z/n\Z, \qquad \overline x \mapsto (x \bmod m,\ x \bmod n)$$
      <p>est bien définie, <strong>bijective</strong>, et compatible avec l'addition et la multiplication : c'est un <strong>isomorphisme d'anneaux</strong>.</p>`,
      proof: R`<p>Si $x \equiv y \pmod{mn}$, alors $x \equiv y$ modulo $m$ et modulo $n$ : $f$ est bien définie. Elle est compatible avec les opérations, car calculer sur les classes revient à calculer sur les représentants. Enfin, le théorème du chapitre 2 dit que chaque couple a un antécédent et un seul.</p>` },
    { t: 'ex', body: R`
      <p>$\Z/6\Z \simeq \Z/2\Z \times \Z/3\Z$ :</p>${tab(['$x$ dans $\\Z/6\\Z$', '0', '1', '2', '3', '4', '5'], [['$(x \\bmod 2, x \\bmod 3)$', ...[0, 1, 2, 3, 4, 5].map(x => `(${x % 2}, ${x % 3})`)]])}
      <p>Les six couples apparaissent chacun une fois. En revanche, dans $\Z/2\Z \times \Z/2\Z$, tout élément vérifie $x + x = 0$ : il n'est pas isomorphe à $\Z/4\Z$. L'hypothèse $m \wedge n = 1$ est nécessaire.</p>` },
    { t: 'meth', title: 'Découper une équation', body: R`<p>Pour résoudre une équation dans $\Z/mn\Z$ avec $m \wedge n = 1$ : la résoudre dans $\Z/m\Z$ et dans $\Z/n\Z$, puis recoller <strong>chaque couple</strong> de solutions. S'il y a $r$ solutions modulo $m$ et $s$ modulo $n$, il y en a $rs$ modulo $mn$.</p>` },

    { t: 'h', title: 'Indicatrice d’Euler' },
    { t: 'def', title: 'indicatrice d’Euler', body: R`<p>Pour $n \ge 2$, $\varphi(n)$ est le nombre d'éléments inversibles de $\Z/n\Z$, c'est-à-dire le nombre d'entiers $a \in \{1, \dots, n\}$ tels que $a \wedge n = 1$. On pose $\varphi(1) = 1$.</p>` },
    { t: 'prop', title: 'puissance d’un nombre premier', body: R`<p>Si $p$ est premier et $k \ge 1$ : $\;\varphi(p) = p - 1\;$ et $\;\varphi(p^k) = p^k - p^{k-1} = p^{k-1}(p - 1)$.</p>`,
      proof: R`<p>Un entier n'est pas premier avec $p^k$ si et seulement s'il est multiple de $p$. Entre $1$ et $p^k$, il y a $p^{k-1}$ multiples de $p$.</p>` },
    { t: 'thm', title: 'φ est multiplicative', body: R`<p>Si <strong>$m \wedge n = 1$</strong>, alors $\varphi(mn) = \varphi(m)\varphi(n)$. Donc, si $n = p_1^{\alpha_1} \cdots p_k^{\alpha_k}$ :</p>$$\varphi(n) = \prod_{i=1}^k p_i^{\alpha_i - 1}(p_i - 1) = n\prod_{i=1}^k\left(1 - \frac1{p_i}\right).$$`,
      proof: R`<p>L'isomorphisme $\Z/mn\Z \simeq \Z/m\Z \times \Z/n\Z$ transforme les inversibles en inversibles. Or un couple $(x, y)$ est inversible si et seulement si $x$ et $y$ le sont : il y a $\varphi(m)\varphi(n)$ tels couples. On applique ensuite ce résultat aux facteurs $p_i^{\alpha_i}$, premiers entre eux deux à deux.</p>` },
    { t: 'ex', body: R`<p>$\varphi(360) = \varphi(2^3)\varphi(3^2)\varphi(5) = 4 \times 6 \times 4 = 96$. Attention : $\varphi(4) = 2$, alors que $\varphi(2) \times \varphi(2) = 1$.</p>` },

    { t: 'h', title: 'Ordre d’un inversible, théorème d’Euler-Fermat' },
    { t: 'thm', title: 'Euler-Fermat', body: R`
      <p><strong>Euler</strong> : si $a \wedge n = 1$, alors $a^{\varphi(n)} \equiv 1 \pmod n$.</p>
      <p><strong>Fermat</strong> : si $p$ est premier et $p \nmid a$, alors $a^{p-1} \equiv 1 \pmod p$. Pour <strong>tout</strong> $a \in \Z$ : $a^p \equiv a \pmod p$.</p>`,
      proof: R`<p>La multiplication par $\overline a$ est une bijection de $(\Z/n\Z)^\times$ dans lui-même (sa réciproque est la multiplication par $\overline a^{-1}$). Soit $P$ le produit de tous les éléments de $(\Z/n\Z)^\times$. En multipliant chaque facteur par $\overline a$, on retrouve les mêmes facteurs dans un autre ordre : $P = \overline a^{\varphi(n)}P$. Comme $P$ est inversible, $\overline a^{\varphi(n)} = \overline 1$.</p><p>Pour $n = p$, $\varphi(p) = p - 1$. En multipliant par $a$, on obtient $a^p \equiv a$, vrai aussi si $p \mid a$.</p>` },
    { t: 'def', title: 'ordre', body: R`<p>Soit $a \wedge n = 1$. L'<strong>ordre</strong> de $\overline a$ dans $(\Z/n\Z)^\times$ est le plus petit entier $k \ge 1$ tel que $a^k \equiv 1 \pmod n$. (Il existe, d'après le théorème d'Euler.)</p>` },
    { t: 'prop', title: 'propriété fondamentale de l’ordre', body: R`
      <p>Soit $r$ l'ordre de $\overline a$. Alors</p>$$a^k \equiv 1 \pmod n \iff r \mid k, \qquad a^i \equiv a^j \pmod n \iff i \equiv j \pmod r.$$<p>En particulier, <strong>$r$ divise $\varphi(n)$</strong>.</p>`,
      proof: R`<p>Division euclidienne : $k = rq + s$ avec $0 \le s < r$, donc $a^k = (a^r)^qa^s \equiv a^s$. Si $a^k \equiv 1$, alors $a^s \equiv 1$ avec $s < r$ : par minimalité de $r$, $s = 0$. La réciproque est claire. La deuxième équivalence s'en déduit en multipliant par l'inverse de $a^j$ (pour $i \geq j$).</p>` },
    { t: 'meth', title: 'Trouver un ordre rapidement', body: R`<p>L'ordre divise $\varphi(n)$ : il suffit de tester les <strong>diviseurs de $\varphi(n)$</strong>. Ordre de $3$ modulo $17$ : $\varphi(17) = 16$, on teste $1, 2, 4, 8$. On a $3^2 = 9$, $3^4 \equiv 81 \equiv 13$, $3^8 \equiv 169 \equiv 16 = -1$ : l'ordre est $16$.</p>` },
    { t: 'meth', title: 'Réduire un exposant', body: R`<p>Si $a \wedge n = 1$, l'exposant se réduit <strong>modulo $\varphi(n)$</strong>. Exemple : $3^{1000}$ modulo $35$. $\varphi(35) = 24$ et $1000 = 24 \times 41 + 16$, donc $3^{1000} \equiv 3^{16}$. Puis $3^4 = 81 \equiv 11$, $3^8 \equiv 121 \equiv 16$ et $3^{16} \equiv 256 \equiv 11 \pmod{35}$.</p>` },
    { t: 'warn', body: R`<p>Le théorème d'Euler exige $a \wedge n = 1$ : $2^{\varphi(6)} = 4 \not\equiv 1 \pmod 6$. Et la réciproque du théorème de Fermat est fausse : $2^{340} \equiv 1 \pmod{341}$ alors que $341 = 11 \times 31$.</p>` },

    { t: 'h', title: 'Le chiffrement RSA' },
    { t: 'algo', title: 'RSA', body: R`
      <p><strong>Préparation</strong> (Alice, qui veut recevoir des messages) :</p>
      <ol><li>elle choisit deux nombres premiers distincts $p$ et $q$, et calcule $n = pq$ et $\varphi(n) = (p - 1)(q - 1)$ ;</li><li>elle choisit $e$ premier avec $\varphi(n)$, et calcule son inverse $d$ : $ed \equiv 1 \pmod{\varphi(n)}$ ;</li><li>elle publie $(n, e)$, la <strong>clé publique</strong>, et garde secrets $d$ (la <strong>clé privée</strong>), $p$ et $q$.</li></ol>
      <p><strong>Chiffrement</strong> (Bob) : pour un message $M \in \{0, \dots, n - 1\}$, il envoie $C \equiv M^e \pmod n$.</p>
      <p><strong>Déchiffrement</strong> (Alice) : elle calcule $C^d \equiv M \pmod n$.</p>` },
    { t: 'thm', title: 'RSA fonctionne', body: R`<p>Si $n = pq$ avec $p \ne q$ premiers et $ed \equiv 1 \pmod{\varphi(n)}$, alors pour <strong>tout</strong> $M \in \Z$ : $\;M^{ed} \equiv M \pmod n$.</p>`,
      proof: R`<p>On écrit $ed = 1 + k(p - 1)(q - 1)$ avec $k \in \N$. Modulo $p$ : si $p \mid M$, les deux membres sont nuls. Sinon $M^{p-1} \equiv 1$ par Fermat, donc $M^{ed} = M\left(M^{p-1}\right)^{k(q-1)} \equiv M$. De même modulo $q$. Ainsi $p$ et $q$, premiers entre eux, divisent $M^{ed} - M$ : leur produit $n$ aussi.</p>` },
    { t: 'rem', title: 'Pourquoi est-ce sûr ?', body: R`<p>Pour trouver $d$ à partir de $(n, e)$, il faut $\varphi(n)$, donc en pratique les facteurs $p$ et $q$. Or on ne connaît pas de méthode rapide pour factoriser un nombre de plusieurs centaines de chiffres, alors que multiplier et calculer des puissances est rapide.</p>` },
    { t: 'meth', title: 'Exponentiation rapide', body: R`<p>Pour $a^k$ modulo $n$, on élève au carré sans cesse, et on multiplie les puissances utiles (écriture de $k$ en base $2$). Pour $5^{13}$ modulo $21$ : ${calcPuiss(5, 13, 21)}</p>` }
  ];

  /* ------------------------------------------------------------------ */
  const fiche = [
    { part: '1. L’anneau ℤ/nℤ' },
    { k: 'thm', t: 'Inversibles', prio: true, hyp: R`$\overline a$ inversible dans $\Z/n\Z \iff$ <u>$a \wedge n = 1$</u>`, concl: [R`Inverse : $u$ dans <u>$au + nv = 1$</u>`, R`$\Z/n\Z$ est un corps $\iff n$ est premier`, R`Sinon : produits nuls possibles, $\overline 2 \times \overline 3 = \overline 0$ dans $\Z/6\Z$`] },
    { k: 'thm', t: 'Restes chinois', hyp: R`<u>$m \wedge n = 1$</u>`, concl: [R`$\Z/mn\Z \simeq \Z/m\Z \times \Z/n\Z$ (isomorphisme d'anneaux)`, 'Résoudre modulo $m$ et modulo $n$, puis recoller tous les couples'] },
    { part: '2. Euler' },
    { k: 'def', t: 'Indicatrice d’Euler', prio: true, hyp: R`$\varphi(n)$ = nombre d'inversibles de $\Z/n\Z$`, concl: [R`$\varphi(p) = p - 1$ ; $\varphi(p^k) = p^{k-1}(p - 1)$`, R`$\varphi(mn) = \varphi(m)\varphi(n)$ <u>si $m \wedge n = 1$</u>`, R`$\varphi(n) = n\prod_{p \mid n}\left(1 - \frac 1p\right)$`] },
    { k: 'thm', t: 'Euler-Fermat', prio: true, hyp: R`<u>$a \wedge n = 1$</u>`, concl: [R`$a^{\varphi(n)} \equiv 1 \pmod n$`, R`$p$ premier : $a^{p-1} \equiv 1$ si $p \nmid a$ ; $a^p \equiv a$ toujours`, R`L'exposant se réduit <u>modulo $\varphi(n)$</u>`] },
    { k: 'def', t: 'Ordre', prio: true, hyp: R`$r$ = plus petit $k \ge 1$ tel que $a^k \equiv 1$`, concl: [R`$a^k \equiv 1 \iff r \mid k$`, R`$r \mid \varphi(n)$ : <u>ne tester que les diviseurs</u>`] },
    { part: '3. RSA' },
    { k: 'form', t: 'Le procédé', prio: true, hyp: R`$n = pq$, $\varphi(n) = (p - 1)(q - 1)$, $ed \equiv 1 \pmod{\varphi(n)}$`, concl: [R`Public : $(n, e)$ ; secret : $d$, $p$, $q$`, R`Chiffrer : $C \equiv M^e \pmod n$ ; déchiffrer : $M \equiv C^d \pmod n$`], b: R`$d$ se calcule modulo <u>$\varphi(n)$</u>, les messages modulo <u>$n$</u>.` }
  ];

  /* ------------------------------------------------------------------ */
  const rsaC = carres(42, 5, 247);
  const exercices = [
    { id: 'inverses', title: 'Éléments inversibles', diff: 1, gen: 'inverse',
      enonce: R`<ol><li>Donne la liste des éléments inversibles de $\Z/20\Z$ et leurs inverses.</li><li>Calcule l'inverse de $\overline{17}$ dans $\Z/60\Z$.</li><li>Résous $\overline{17}\,x = \overline{4}$ dans $\Z/60\Z$.</li></ol>`,
      correction: R`<p>1. Ce sont les classes des entiers premiers avec $20$ : ${inversibles(20).map(x => '$' + cl(x) + '$').join(', ')} ($\varphi(20) = 8$). Inverses :</p>${tab(['$a$', ...inversibles(20)], [['$a^{-1}$', ...inversibles(20).map(x => invMod(x, 20))]])}
        <p>2. $$${euclideTex(60, 17)}$$ $$${remonteeTex(60, 17)}$$ Modulo $60$ : $17 \times (${remontee(60, 17).v}) \equiv 1$. L'inverse est $${cl(remontee(60, 17).v)}${remontee(60, 17).v < 0 ? ' = ' + cl(invMod(17, 60)) : ''}$.</p>
        <p>3. $x = ${cl(invMod(17, 60))} \times \overline 4 = ${cl(4 * invMod(17, 60))} = ${cl(mod(4 * invMod(17, 60), 60))}$.</p>` },
    { id: 'phi-calc', title: 'Calculer φ(n)', diff: 1, gen: 'phi',
      enonce: R`<p>Calcule $\varphi(72)$, $\varphi(210)$, $\varphi(1000)$ et $\varphi(1001)$.</p>`,
      correction: '<ul>' + [72, 210, 1000, 1001].map(n => R`<li>$${n} = ${factorTex(n)}$, donc $\varphi(${n}) = ${phiProd(n)} = ${phi(n)}$.</li>`).join('') + '</ul>' },
    { id: 'phi-eq', title: 'Équations avec φ', diff: 3,
      enonce: R`<ol><li>Montre que si $p$ est un nombre premier qui divise $n$, alors $p - 1$ divise $\varphi(n)$.</li><li>Trouve tous les $n$ tels que $\varphi(n) = 4$.</li><li>Montre que $\varphi(n) = 14$ n'a pas de solution.</li><li>Montre que $\varphi(n)$ est pair pour tout $n \ge 3$.</li></ol>`,
      correction: R`<p>1. C'est la formule $\varphi(n) = \prod p_i^{\alpha_i - 1}(p_i - 1)$.</p>
        <p>2. $p - 1 \mid 4$ donne $p \in \{2, 3, 5\}$. Si $5 \mid n$ : $25 \nmid n$ (sinon $5 \mid \varphi(n)$), donc $n = 5m$ avec $5 \nmid m$ et $\varphi(m) = 1$, soit $m = 1$ ou $2$ : $n = 5$ ou $10$. Sinon $n = 2^a3^b$ avec $b \le 1$ (sinon $3 \mid \varphi(n)$). Si $b = 1$, $\varphi(2^a) = 2$, donc $a = 2$ et $n = 12$. Si $b = 0$, $2^{a-1} = 4$ et $n = 8$. Solutions : <strong>$5, 8, 10, 12$</strong>.</p>
        <p>3. $p - 1 \mid 14$ donne $p - 1 \in \{1, 2, 7, 14\}$, et $8$ et $15$ ne sont pas premiers : $p \in \{2, 3\}$. Alors $\varphi(n)$ n'a pour facteurs premiers que $2$ et $3$ : ce n'est pas $14 = 2 \times 7$.</p>
        <p>4. Si $n$ a un facteur premier impair $p$, $p - 1$ est pair et divise $\varphi(n)$. Sinon $n = 2^k$ avec $k \ge 2$ et $\varphi(n) = 2^{k-1}$ est pair.</p>` },
    { id: 'equations', title: 'Équations dans ℤ/15ℤ', diff: 2, gen: 'carre',
      enonce: R`<p>Résous dans $\Z/15\Z$ :</p><ol><li>$x^2 = \overline 1$ ;</li><li>$x^2 = x$ ;</li><li>$\overline 6\,x = \overline 9$.</li></ol>`,
      indication: R`<p>$15 = 3 \times 5$ : résous dans les corps $\Z/3\Z$ et $\Z/5\Z$, puis recolle.</p>`,
      correction: R`<p>1. Dans un corps, $x^2 = 1 \iff (x - 1)(x + 1) = 0 \iff x = \pm1$. Il faut donc $x \equiv \pm1 \pmod 3$ et $x \equiv \pm1 \pmod 5$ : quatre systèmes, de solutions $${[1, 4, 11, 14].map(cl).join(', ')}$.</p>
        <p>2. $x(x - 1) = 0$ : $x \equiv 0$ ou $1$ modulo $3$, et modulo $5$. Solutions : $${[0, 1, 6, 10].map(cl).join(', ')}$.</p>
        <p>3. $\overline 6$ n'est pas inversible. On traduit : $6x \equiv 9 \pmod{15} \iff 2x \equiv 3 \pmod 5 \iff x \equiv 4 \pmod 5$. Solutions dans $\Z/15\Z$ : $${[4, 9, 14].map(cl).join(', ')}$.</p>` },
    { id: 'ordres', title: 'Ordres modulo 13', diff: 2, gen: 'ordre',
      enonce: R`<ol><li>Quels sont les ordres possibles des éléments de $(\Z/13\Z)^\times$ ?</li><li>Montre que l'ordre de $\overline 2$ est $12$.</li><li>Déduis-en, pour chaque élément, son ordre.</li></ol>`,
      indication: R`<p>3. Tous les éléments sont des puissances de $\overline 2$. L'ordre de $\overline 2^k$ est le plus petit $m \ge 1$ tel que $12 \mid km$.</p>`,
      correction: R`<p>1. Les diviseurs de $\varphi(13) = 12$ : $1, 2, 3, 4, 6, 12$.</p>
        <p>2. Il suffit de vérifier que $2^4 \not\equiv 1$ et $2^6 \not\equiv 1$ (tout diviseur strict de $12$ divise $4$ ou $6$). Or $2^4 = 16 \equiv 3$ et $2^6 = 64 \equiv -1$.</p>
        <p>3. Les $12$ puissances $2^1, \dots, 2^{12}$ sont distinctes, donc donnent tous les éléments. L'ordre de $2^k$ est $\frac{12}{12 \wedge k}$ :</p>
        ${tab(['$k$', ...Array.from({ length: 12 }, (_, i) => i + 1)], [['$2^k$', ...Array.from({ length: 12 }, (_, i) => powMod(2, i + 1, 13))], ['ordre', ...Array.from({ length: 12 }, (_, i) => 12 / gcd(12, i + 1))]])}` },
    { id: 'puiss', title: 'Grandes puissances avec Euler', diff: 2, gen: 'euler',
      enonce: R`<ol><li>Calcule le reste de $2^{2026}$ modulo $15$.</li><li>Trouve les deux derniers chiffres de $3^{2026}$.</li><li>Calcule le reste de $6^{2026}$ modulo $15$. Peut-on utiliser le théorème d'Euler ?</li></ol>`,
      correction: R`<p>1. $2 \wedge 15 = 1$ et $\varphi(15) = 8$. $2026 = 8 \times 253 + 2$, donc $2^{2026} \equiv 2^2 = 4$.</p>
        <p>2. $\varphi(100) = 40$ et $2026 = 40 \times 50 + 26$ : $3^{2026} \equiv 3^{26} \pmod{100}$. $3^5 = 243 \equiv 43$, $3^{10} \equiv 43^2 = 1849 \equiv 49$, $3^{20} \equiv 49^2 = 2401 \equiv 1$. Donc $3^{26} \equiv 3^6 = 729 \equiv 29$ : les deux derniers chiffres sont <strong>29</strong>.</p>
        <p>3. $6 \wedge 15 = 3$ : le théorème d'Euler <strong>ne s'applique pas</strong>. Mais $6^2 = 36 \equiv 6 \pmod{15}$, donc $6^k \equiv 6$ pour tout $k \ge 1$ : le reste est $6$.</p>` },
    { id: 'wilson', title: 'Théorème de Wilson', diff: 2,
      enonce: R`<p>Soit $p$ un nombre premier impair.</p><ol><li>Quels éléments de $(\Z/p\Z)^\times$ sont égaux à leur inverse ?</li><li>Déduis-en que $(p - 1)! \equiv -1 \pmod p$.</li><li>Soit $n > 4$ non premier. Montre que $(n - 1)! \equiv 0 \pmod n$.</li><li>Que vaut le reste de $20!$ modulo $23$ ?</li></ol>`,
      correction: R`<p>1. $x = x^{-1} \iff x^2 = \overline 1 \iff (x - \overline 1)(x + \overline 1) = \overline 0$. $\Z/p\Z$ est un corps, donc $x = \overline 1$ ou $x = -\overline 1 = \overline{p - 1}$ (distincts car $p \neq 2$).</p>
        <p>2. $(p - 1)!$ est le produit de tous les éléments de $(\Z/p\Z)^\times$. Les éléments autres que $\pm\overline 1$ se regroupent par paires $\{x, x^{-1}\}$ de produit $\overline 1$. Il reste $\overline 1 \times (-\overline 1) = -\overline 1$.</p>
        <p>3. $n = ab$ avec $1 < a \le b < n$. Si $a < b$, les deux figurent dans $(n - 1)!$, donc $ab \mid (n-1)!$. Si $a = b$, $n = a^2$ avec $a \ge 3$ : $a$ et $2a < a^2$ figurent dans le produit, donc $a^2$ le divise.</p>
        <p>4. $22! \equiv -1 \pmod{23}$ et $22! = 20! \times 21 \times 22 \equiv 20! \times (-2)(-1) = 2 \times 20!$. L'inverse de $2$ est $12$ : $20! \equiv -12 \equiv 11 \pmod{23}$.</p>` },
    { id: 'racine', title: 'Racines cubiques modulo p', diff: 3,
      enonce: R`<p>Soit $p$ un nombre premier et $e \ge 1$ un entier premier avec $p - 1$.</p><ol><li>Montre qu'il existe $d \ge 1$ tel que $x^{ed} = x$ pour tout $x \in \Z/p\Z$.</li><li>Déduis-en que $x \mapsto x^e$ est une bijection de $\Z/p\Z$.</li><li>Résous $x^3 = \overline 5$ dans $\Z/17\Z$.</li><li>Combien $x^3 = \overline 1$ a-t-elle de solutions dans $\Z/7\Z$ ? Commente.</li></ol>`,
      correction: R`<p>1. $e$ est inversible modulo $p - 1$ : soit $d \ge 1$ avec $ed = 1 + k(p - 1)$. Si $x \ne \overline 0$, $x^{ed} = x\,(x^{p-1})^k = x$ par Fermat ; et c'est vrai pour $x = \overline 0$.</p>
        <p>2. Les applications $x \mapsto x^e$ et $x \mapsto x^d$ sont réciproques l'une de l'autre.</p>
        <p>3. $3 \wedge 16 = 1$, et $3 \times 11 = 33 = 2 \times 16 + 1$ : $d = 11$. La solution unique est $x = \overline 5^{11}$. $5^2 \equiv 8$, $5^4 \equiv 64 \equiv 13$, $5^8 \equiv 169 \equiv -1$, donc $5^{11} = 5^8 \times 5^2 \times 5 \equiv -40 \equiv 11$. Vérification : $11^3 = 1331 = 17 \times 78 + 5$ ✓.</p>
        <p>4. $1, 2, 4$ conviennent ($2^3 = 8$, $4^3 = 64$), et $3^3$, $5^3$, $6^3$ valent $6$ : <strong>trois</strong> solutions. Ici $3 \wedge 6 = 3 \neq 1$, l'hypothèse n'est pas vérifiée.</p>` },
    { id: 'rsa', title: 'RSA pas à pas', diff: 2, gen: 'rsa',
      enonce: R`<p>Alice choisit $p = 13$, $q = 19$ et $e = 5$.</p><ol><li>Calcule $n$ et $\varphi(n)$, et vérifie que $e$ convient. Calcule la clé privée $d$.</li><li>Bob envoie le message $M = 42$. Quel nombre $C$ transmet-il ?</li><li>Un espion apprend $n = 247$ et $\varphi(n) = 216$. Montre qu'il retrouve $p$ et $q$ sans tâtonner.</li></ol>`,
      correction: R`<p>1. $n = 247$, $\varphi(n) = 12 \times 18 = 216$, et $5 \wedge 216 = 1$. $216 = 5 \times 43 + 1$, donc $5 \times (-43) \equiv 1$ : $d = 216 - 43 = 173$. (Vérification : $5 \times 173 = 865 = 4 \times 216 + 1$.)</p>
        <p>2. ${calcPuiss(42, 5, 247)} Bob transmet $C = ${rsaC.val}$.</p>
        <p>3. $\varphi(n) = pq - (p + q) + 1$, donc $p + q = n + 1 - \varphi(n) = 32$, et $pq = 247$. Ainsi $p$ et $q$ sont les racines de $X^2 - 32X + 247$, de discriminant $1024 - 988 = 36$ : $\frac{32 \pm 6}2$, soit $13$ et $19$.</p>` },
    { id: 'carmichael', title: 'Un faux nombre premier', diff: 3,
      enonce: R`<p>On pose $n = 561$.</p><ol><li>Décompose $n$ en facteurs premiers.</li><li>Montre que pour tout $a \in \Z$ : $a^{561} \equiv a \pmod{561}$.</li><li>Que dire du « test » : « si $a^n \equiv a \pmod n$ pour tout $a$, alors $n$ est premier » ?</li></ol>`,
      correction: R`<p>1. $561 = 3 \times 11 \times 17$.</p>
        <p>2. Soit $p \in \{3, 11, 17\}$. Si $p \mid a$, $a^{561} \equiv 0 \equiv a \pmod p$. Sinon $a^{p-1} \equiv 1$, et $p - 1 \in \{2, 10, 16\}$ divise $560 = 2 \times 280 = 10 \times 56 = 16 \times 35$ : $a^{560} \equiv 1$ et $a^{561} \equiv a \pmod p$. Comme $3$, $11$ et $17$ sont premiers entre eux deux à deux, $561 \mid a^{561} - a$.</p>
        <p>3. Il est <strong>faux</strong> : la réciproque du théorème de Fermat n'est pas vraie. (On appelle ces entiers les nombres de Carmichael ; $561$ est le plus petit.)</p>` },
    { id: 'mersenne-ordre', title: 'Type examen : diviseurs de 2^q − 1', diff: 3,
      enonce: R`<ol><li>Calcule $\varphi(9)$ et l'ordre de $\overline 2$ dans $(\Z/9\Z)^\times$. Quel est le reste de $2^{100}$ modulo $9$ ?</li><li>Soit $q$ un nombre premier impair, et $p$ un nombre premier qui divise $2^q - 1$. Montre que l'ordre de $\overline 2$ dans $(\Z/p\Z)^\times$ est $q$.</li><li>Déduis-en que $p \equiv 1 \pmod{2q}$.</li><li>Factorise $2^{11} - 1 = 2047$.</li></ol>`,
      correction: R`<p>1. $\varphi(9) = 6$. L'ordre divise $6$ ; $2^2 = 4$ et $2^3 = 8$ ne sont pas congrus à $1$ : l'ordre est $6$. $100 = 6 \times 16 + 4$, donc $2^{100} \equiv 2^4 = 16 \equiv 7 \pmod 9$.</p>
        <p>2. $p$ est impair, car $2^q - 1$ l'est. $2^q \equiv 1 \pmod p$, donc l'ordre divise $q$, qui est premier : c'est $1$ ou $q$. Si c'était $1$, on aurait $2 \equiv 1 \pmod p$ : impossible. L'ordre est $q$.</p>
        <p>3. L'ordre divise $\varphi(p) = p - 1$ : $q \mid p - 1$. De plus $2 \mid p - 1$, et $2 \wedge q = 1$, donc $2q \mid p - 1$.</p>
        <p>4. Un facteur premier de $2047$ est congru à $1$ modulo $22$ : on essaie $23$. $2047 = 23 \times 89$, et $89$ est premier.</p>` },
    { id: 'phi-vf', title: 'Vrai ou faux avec φ', diff: 2,
      enonce: R`<ol><li>Si $m \mid n$, alors $\varphi(m) \mid \varphi(n)$.</li><li>Pour tous $m, n$ : $\varphi(mn) = \varphi(m)\varphi(n)$.</li><li>Si $\varphi(n) = n - 1$, alors $n$ est premier ($n \ge 2$).</li><li>Si $n$ est impair, $\varphi(2n) = \varphi(n)$.</li><li>Pour tout $n \geq 1$, $\varphi(n^2) = n\varphi(n)$.</li></ol>`,
      correction: R`<ol><li><strong>Vrai.</strong> Pour chaque premier $p$ de $m$, avec $1 \le \alpha \le \beta$ les exposants dans $m$ et $n$, $p^{\alpha - 1}(p - 1)$ divise $p^{\beta - 1}(p - 1)$. On fait le produit.</li><li><strong>Faux.</strong> $\varphi(4) = 2 \ne \varphi(2)^2 = 1$. Il faut $m \wedge n = 1$.</li><li><strong>Vrai.</strong> $n - 1$ entiers entre $1$ et $n$ sont premiers avec $n$ : tous sauf $n$. Donc $n$ n'a pas de diviseur entre $2$ et $n - 1$.</li><li><strong>Vrai.</strong> $2 \wedge n = 1$ et $\varphi(2) = 1$.</li><li><strong>Vrai.</strong> $n$ et $n^2$ ont les mêmes facteurs premiers : $\varphi(n^2) = n^2\prod\left(1 - \frac 1p\right) = n\varphi(n)$.</li></ol>` }
  ];

  const details = {
    'inverses': { but: '<p>Reconnaître et calculer des inverses.</p>', methode: R`<p>Inversible $\iff$ premier avec $n$. L'inverse se trouve à vue pour les petits nombres, par Bézout sinon.</p>`, etapes: [R`$20 = 2^2 \times 5$ : je garde les nombres impairs qui ne finissent pas par $5$.`, R`À vue : $3 \times 7 = 21$, $9 \times 9 = 81$, $13 \times 17 = 221$. Et $\overline{19} = -\overline 1$ est son propre inverse.`, R`Astuce : l'inverse de $-a$ est l'opposé de l'inverse de $a$.`, R`Dans la relation de Bézout, je réduis modulo $60$ : le terme en $60$ disparaît.`, R`Je donne un représentant entre $0$ et $59$, et je vérifie : $17 \times 53 = 901 = 15 \times 60 + 1$.`], retenir: R`<p>Une équation $\overline a x = \overline b$ avec $\overline a$ inversible a <b>une seule</b> solution : $\overline a^{-1}\overline b$.</p>` },
    'phi-calc': { but: '<p>Appliquer la formule.</p>', methode: '<p>Décomposer en facteurs premiers, puis traiter chaque facteur.</p>', etapes: [R`Facteur $p^\alpha$ : je baisse l'exposant de $1$ et je multiplie par $p - 1$.`, R`$72 = 2^3 \times 3^2$ : $2^2 \times 1$ puis $3 \times 2$.`, R`$1001 = 7 \times 11 \times 13$, une décomposition à connaître.`, R`Autre écriture : $\varphi(1000) = 1000 \times \frac12 \times \frac45 = 400$.`], retenir: '<p>Seuls les facteurs premiers <b>distincts</b> comptent dans $\\prod(1 - 1/p)$.</p>' },
    'phi-eq': { but: R`<p>Remonter de $\varphi(n)$ à $n$.</p>`, methode: R`<p>Chaque facteur premier $p$ de $n$ vérifie $p - 1 \mid \varphi(n)$ : il n'y a qu'un nombre fini de candidats.</p>`, etapes: [R`Je liste les diviseurs de $\varphi(n)$, j'ajoute $1$, et je garde les nombres premiers.`, R`J'utilise aussi : si $p^2 \mid n$, alors $p \mid \varphi(n)$. Cela limite les exposants.`, R`Je sépare selon le plus grand facteur premier.`, R`Vérification : $\varphi(5) = \varphi(8) = \varphi(10) = \varphi(12) = 4$.`], retenir: R`<p>$\varphi(m) = 1 \iff m \in \{1, 2\}$.</p>` },
    'equations': { but: '<p>Résoudre des équations dans un anneau qui n’est pas un corps.</p>', methode: '<p>Découper $15 = 3 \\times 5$. Dans chaque corps, un produit nul a un facteur nul.</p>', etapes: [R`Je n'écris surtout pas « $x^2 = 1$ donc $x = \pm1$ » dans $\Z/15\Z$.`, R`Modulo $3$ : $x = \pm1$. Modulo $5$ : $x = \pm1$. Cela fait $2 \times 2 = 4$ couples.`, R`Recollement : $x \equiv 1 \pmod 3$ et $x \equiv -1 \pmod 5$ donne $4$ ; le couple opposé donne $-4 = 11$.`, R`Pour $6x = 9$, je reviens aux congruences et je divise par $3$, module compris ; puis je remonte les solutions modulo $5$ en trois classes modulo $15$.`], retenir: R`<p>Nombre de solutions = <b>produit</b> des nombres de solutions modulo chaque facteur.</p>` },
    'ordres': { but: '<p>Calculer tous les ordres à partir d’un seul élément.</p>', methode: R`<p>Si $\overline 2$ est d'ordre $12$, tout élément s'écrit $\overline 2^k$, et son ordre se lit sur $k$.</p>`, etapes: [R`Pour montrer que l'ordre est exactement $12$, je teste $12/2 = 6$ et $12/3 = 4$ : cela élimine tous les diviseurs stricts.`, R`$(2^k)^m = 1 \iff 12 \mid km \iff \frac{12}{12 \wedge k} \mid m$ (Gauss).`, R`Je remplis le tableau en doublant à chaque fois et en réduisant modulo $13$.`, R`Contrôle : il y a $\varphi(12) = 4$ éléments d'ordre $12$ : $2, 6, 7, 11$.`], retenir: R`<p>Ordre de $a^k$ : $\dfrac{r}{r \wedge k}$, où $r$ est l'ordre de $a$.</p>` },
    'puiss': { but: '<p>Réduire l’exposant grâce au théorème d’Euler.</p>', methode: R`<p>Vérifier $a \wedge n = 1$, calculer $\varphi(n)$, diviser l'exposant.</p>`, etapes: [R`Modulo $15$ : l'ordre de $2$ est même $4$ ; Euler donne $8$, ce qui suffit.`, R`Deux derniers chiffres = modulo $100 = 2^2 \times 5^2$, $\varphi(100) = 2 \times 20 = 40$.`, R`Je calcule $3^{26}$ en repérant que $3^{20} \equiv 1$.`, 'Question 3 : quand la base n’est pas première avec $n$, je calcule les premières puissances à la main.'], retenir: R`<p>Toujours écrire « $a \wedge n = 1$ » avant de citer Euler.</p>` },
    'wilson': { but: '<p>Un produit calculé par regroupement.</p>', methode: '<p>Associer chaque élément à son inverse : leur produit vaut $1$.</p>', etapes: [R`Il faut savoir quels éléments sont seuls : ceux tels que $x^2 = 1$. Dans un <strong>corps</strong>, il n'y en a que deux.`, R`Exemple $p = 7$ : $2 \times 4 = 8 \equiv 1$, $3 \times 5 = 15 \equiv 1$, reste $1 \times 6 \equiv -1$.`, R`Pour $n$ composé, je cherche $a$ et $b$ dans la factorielle. Le cas $n = a^2$ est à part ; $n = 4$ est exclu, car $3! = 6 \equiv 2$.`, R`$21 \equiv -2$ et $22 \equiv -1$ : j'utilise les restes négatifs.`], retenir: R`<p>$(n - 1)! \equiv -1 \pmod n \iff n$ premier.</p>` },
    'racine': { but: '<p>Comprendre l’idée de RSA dans un cas simple.</p>', methode: R`<p>Élever à la puissance $e$ s'annule en élevant à la puissance $d$, l'inverse de $e$ modulo $p - 1$.</p>`, etapes: [R`Bézout : $ed + k'(p - 1) = 1$ ; on peut choisir $d \geq 1$ en ajoutant un multiple de $p - 1$.`, R`Je sépare $x = 0$, où Fermat ne s'applique pas.`, R`Une application qui a une réciproque est bijective.`, R`$11 = 8 + 2 + 1$ : exponentiation rapide.`, R`Question 4 : sans l'hypothèse, plusieurs éléments ont le même cube.`], retenir: R`<p>L'exposant se calcule modulo $p - 1$, la base modulo $p$.</p>` },
    'rsa': { but: '<p>Dérouler toutes les étapes de RSA.</p>', methode: R`<p>$n$ et $\varphi(n)$, puis $d$ par Bézout modulo $\varphi(n)$, puis des puissances modulo $n$.</p>`, etapes: [R`$\varphi(247) = (13 - 1)(19 - 1)$.`, R`Bézout entre $5$ et $216$ : une seule division suffit ici.`, R`Je choisis $d$ positif : $-43 + 216 = 173$.`, R`Chiffrement : $42^4 = (42^2)^2$, avec des restes négatifs pour alléger ($237 \equiv -10$).`, R`Somme et produit connus : ce sont les racines d'un trinôme.`], retenir: R`<p>Connaître $\varphi(n)$ équivaut à connaître $p$ et $q$ : c'est ce que protège RSA.</p>` },
    'carmichael': { but: '<p>Voir que Fermat ne caractérise pas les nombres premiers.</p>', methode: '<p>Travailler modulo chaque facteur premier, puis réunir.</p>', etapes: [R`$5 + 6 + 1 = 12$ : $3$ divise $561 = 3 \times 187$, et $187 = 11 \times 17$.`, R`Je sépare toujours les cas $p \mid a$ et $p \nmid a$.`, R`Le point clé : $p - 1 \mid 560$ pour les trois facteurs.`, R`$p \mid x$, $q \mid x$, $r \mid x$ et premiers entre eux deux à deux donnent $pqr \mid x$.`], retenir: R`<p>Pour montrer une congruence modulo $n = pq\cdots$, la montrer modulo <b>chaque</b> facteur.</p>` },
    'mersenne-ordre': { but: '<p>Tirer parti de l’ordre d’un élément.</p>', methode: R`<p>« $a^q \equiv 1$ » donne « l'ordre divise $q$ », et Fermat donne « l'ordre divise $p - 1$ ».</p>`, etapes: [R`Pour l'ordre modulo $9$, je ne teste que $1, 2, 3, 6$.`, R`$q$ premier : l'ordre est $1$ ou $q$. L'ordre $1$ signifie $\overline 2 = \overline 1$, donc $p \mid 1$.`, R`Je réunis $q \mid p - 1$ et $2 \mid p - 1$, avec $q$ impair.`, R`Candidats pour $2047$ : $23, 67, \dots$ (congrus à $1$ modulo $22$) inférieurs à $\sqrt{2047} \approx 45$ : seulement $23$.`], retenir: '<p>Dès qu’une puissance vaut $1$, penser à l’<b>ordre</b>.</p>' },
    'phi-vf': { but: R`<p>Tester sa compréhension de la formule de $\varphi$.</p>`, methode: '<p>Écrire la formule par facteurs premiers, ou chercher un petit contre-exemple.</p>', etapes: [R`1. Exemple : $\varphi(6) = 2$ divise $\varphi(12) = 4$.`, R`2. Le plus petit contre-exemple est $m = n = 2$.`, R`3. Je reviens à la définition : compter les entiers premiers avec $n$.`, R`4. Exemple : $\varphi(5) = \varphi(10) = 4$.`, R`5. Le produit $\prod(1 - 1/p)$ ne dépend que des facteurs premiers.`], retenir: R`<p>La multiplicativité exige toujours des entiers premiers entre eux.</p>` }
  };

  /* ------------------------------------------------------------------ */
  const generateurs = {
    inverse: { title: 'Inverse dans ℤ/nℤ', diff: 1, make(r) {
      let n, a, m; do { n = r.int(25, 130); a = r.int(6, n - 5); m = gcd(a, n) === 1 ? ML.euclide(n, a).length : 0; } while (m < 3 || m > 5);
      const t = remontee(n, a), i = invMod(a, n), b = r.int(2, 9), s = mod(i * b, n);
      return { enonce: R`<ol><li>Montre que $${cl(a)}$ est inversible dans $${Zn(n)}$ et calcule son inverse.</li><li>Résous $${cl(a)}\,x = ${cl(b)}$ dans $${Zn(n)}$.</li></ol>`,
        correction: R`<p>1. $$${euclideTex(n, a)}$$ $${a} \wedge ${n} = 1$ : $${cl(a)}$ est inversible. On remonte :</p>$$${remonteeTex(n, a)}$$<p>Modulo $${n}$ : $${a} \times ${t.v < 0 ? '(' + t.v + ')' : t.v} \equiv 1$. L'inverse est $${cl(t.v)}${t.v !== i ? ' = ' + cl(i) : ''}$.</p><p>2. $x = ${cl(i)} \times ${cl(b)} = ${cl(i * b)}${s !== i * b ? ' = ' + cl(s) : ''}$.</p>`,
        detail: { but: '<p>Calculer un inverse avec Bézout.</p>', methode: R`<p>$au + nv = 1$ donne $\overline a\,\overline u = \overline 1$.</p>`, etapes: ['Euclide : dernier reste non nul égal à $1$.', R`Remontée : $${comb2(t.u, n, t.v, a)} = 1$.`, R`Le coefficient de $${a}$ est $${t.v}$${t.v < 0 ? R` ; j'ajoute $${n}$ pour un représentant positif : $${i}$` : ''}.`, R`Vérification : $${a} \times ${i} = ${a * i} = ${n} \times ${(a * i - 1) / n} + 1$.`, R`Pour l'équation, je multiplie par l'inverse.`], retenir: R`<p>Je prends le coefficient de $a$, pas celui de $n$.</p>` },
        verif: () => { const s1 = [], s2 = []; for (let x = 0; x < n; x++) { if (a * x % n === 1) s1.push(x); if (a * x % n === b % n) s2.push(x); } return s1.join() === String(i) && s2.join() === String(s) && mod(t.v, n) === i; } };
    } },
    phi: { title: 'Calculer φ(n)', diff: 1, make(r) {
      let n; do { n = [2, 3, 5, 7, 11, 13].reduce((x, p) => x * p ** r.pick(p === 2 ? [0, 1, 2, 3] : p === 3 ? [0, 1, 2] : [0, 0, 0, 1, 1, p < 7 ? 2 : 1]), 1); } while (n < 40 || n > 3000 || factor(n).length < 2);
      return { enonce: R`<p>Calcule $\varphi(${n})$. Combien $${Zn(n)}$ a-t-il d'éléments <strong>non</strong> inversibles ?</p>`,
        correction: R`<p>$${n} = ${factorTex(n)}$, donc $\varphi(${n}) = ${phiProd(n)} = ${phi(n)}$.</p><p>Il y a $${n} - ${phi(n)} = ${n - phi(n)}$ éléments non inversibles (dont $\overline 0$).</p>`,
        detail: { but: '<p>Appliquer la formule facteur par facteur.</p>', methode: R`<p>$\varphi(p^\alpha) = p^{\alpha - 1}(p - 1)$, puis multiplicativité.</p>`, etapes: factor(n).map(([p, e]) => R`$\varphi(${e > 1 ? p + '^{' + e + '}' : p}) = ${e > 1 ? p + '^{' + (e - 1) + R`} \times ` : ''}${p - 1}${e > 1 ? ' = ' + phi(p ** e) : ''}$.`).concat([R`Produit : $${factor(n).map(([p, e]) => phi(p ** e)).join(R` \times `)} = ${phi(n)}$.`]), retenir: R`<p>Autre calcul : $${n} \times ${factor(n).map(([p]) => R`\frac{${p - 1}}{${p}}`).join(R` \times `)}$.</p>` },
        verif: () => inversibles(n).length === phi(n) };
    } },
    carre: { title: 'Équation du second degré dans ℤ/pqℤ', diff: 2, make(r) {
      const [p, q] = r.sample([3, 5, 7, 11, 13], 2).sort((x, y) => x - y), n = p * q; let a, b; do { a = r.int(0, n - 1); b = r.int(0, n - 1); } while (mod(a - b, p) === 0 || mod(a - b, q) === 0 || a >= b || a > 12 || b > 14);
      const S = mod(a + b, n), Pr = mod(a * b, n), pol = 'x^2' + (S ? ` - ${S}x` : '') + (Pr ? ` + ${Pr}` : ''), sp = [mod(a, p), mod(b, p)], sq = [mod(a, q), mod(b, q)], sol = [];
      const rec = []; sp.forEach(u => sq.forEach(v => { let x = 0; while (x % p !== u || x % q !== v) x++; sol.push(x); rec.push([u, v, x]); })); sol.sort((x, y) => x - y);
      return { enonce: R`<p>Résous dans $${Zn(n)}$ l'équation $${pol} = \overline 0$.</p>`,
        correction: R`<p>On remarque que $(x - ${a})(x - ${b})$ se développe en $${pol}$ modulo $${n}$. Or $${n} = ${p} \times ${q}$ : on résout dans les corps $${Zn(p)}$ et $${Zn(q)}$, où un produit nul a un facteur nul.</p><ul><li>Modulo $${p}$ : $x \equiv ${sp[0]}$ ou $x \equiv ${sp[1]}$.</li><li>Modulo $${q}$ : $x \equiv ${sq[0]}$ ou $x \equiv ${sq[1]}$.</li></ul><p>On recolle les quatre couples (restes chinois) :</p>${tab(['modulo $' + p + '$', 'modulo $' + q + '$', 'modulo $' + n + '$'], rec)}<p>Solutions : $${sol.map(cl).join(R`,\ `)}$.</p>`,
        detail: { but: '<p>Quatre solutions pour une équation du second degré.</p>', methode: '<p>Trouver deux racines, puis passer par les corps.</p>', etapes: [R`Je cherche deux nombres de somme $${S}$ et de produit $${Pr}$ modulo $${n}$ : $${a}$ et $${b}$.`, R`Modulo $${p}$, je réduis : $${sp.join('$ et $')}$. Modulo $${q}$ : $${sq.join('$ et $')}$.`, R`Exemple de recollement : $x \equiv ${rec[1][0]} \pmod{${p}}$ et $x \equiv ${rec[1][1]} \pmod{${q}}$ donnent $x \equiv ${rec[1][2]}$.`, 'Deux solutions sont celles trouvées au début, les deux autres sont « croisées ».'], retenir: '<p>Dans un anneau qui n’est pas un corps, un polynôme de degré 2 peut avoir plus de deux racines.</p>' },
        verif: () => { const s = []; for (let x = 0; x < n; x++) if (mod(x * x - S * x + Pr, n) === 0) s.push(x); return s.join() === sol.join(); } };
    } },
    ordre: { title: 'Ordre d’un inversible', diff: 2, make(r) {
      let n, a, o; do { n = r.pick([11, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 25, 27, 29, 31]); a = r.int(2, n - 2); o = ordMod(a, n); } while (!o || o < 3);
      const f = phi(n), D = divisors(f).filter(d => d <= o), E = r.int(200, 2000), x = powMod(a, E, n);
      return { enonce: R`<ol><li>Détermine l'ordre de $${cl(a)}$ dans $${U(n)}$.</li><li>Déduis-en le reste de $${a}^{${E}}$ modulo $${n}$.</li></ol>`,
        correction: R`<p>1. $\varphi(${n}) = ${f}$ : l'ordre divise $${f}$. On teste les diviseurs $${divisors(f).join(', ')}$ dans l'ordre :</p>${tab(['$k$', ...D.map(d => '$' + d + '$')], [[`$${a}^k$ modulo $${n}$`, ...D.map(d => powMod(a, d, n))]])}<p>L'ordre est <strong>$${o}$</strong>.</p><p>2. $${E} = ${o} \times ${Math.floor(E / o)} + ${E % o}$, donc $${a}^{${E}} \equiv ${a}^{${E % o}} \equiv ${x} \pmod{${n}}$.</p>`,
        detail: { but: '<p>Trouver un ordre avec le moins de calculs possible.</p>', methode: R`<p>Seuls les diviseurs de $\varphi(n)$ sont possibles.</p>`, etapes: [R`$${n} = ${factorTex(n)}$, $\varphi(${n}) = ${f}$.`, R`Je calcule les puissances utiles par produits et carrés, en réduisant à chaque fois.`, R`Le premier exposant qui donne $1$ est $${o}$.`, R`L'exposant $${E}$ se réduit modulo l'ordre : il reste $${E % o}$.`], retenir: R`<p>Réduire modulo l'ordre est plus efficace que modulo $\varphi(n)$.</p>` },
        verif: () => { let y = 1, k = 0; do { y = y * a % n; k++; } while (y !== 1); let z = 1; for (let i = 0; i < E; i++) z = z * a % n; return k === o && z === x; } };
    } },
    euler: { title: 'Grande puissance avec Euler', diff: 2, make(r) {
      let n, a, f, E; do { n = r.pick([14, 15, 18, 20, 21, 22, 24, 26, 28, 33, 35, 36, 39, 45]); a = r.int(2, n - 2); f = phi(n); E = r.int(300, 5000); } while (gcd(a, n) !== 1 || E % f < 3 || E % f > 13);
      const s = E % f, x = powMod(a, E, n);
      return { enonce: R`<p>Calcule le reste de $${a}^{${E}}$ dans la division par $${n}$.</p>`,
        correction: R`<p>$${a} \wedge ${n} = 1$ et $\varphi(${n}) = ${phiProd(n)} = ${f}$. Par le théorème d'Euler, $${a}^{${f}} \equiv 1 \pmod{${n}}$.</p><p>$${E} = ${f} \times ${Math.floor(E / f)} + ${s}$, donc $${a}^{${E}} \equiv ${a}^{${s}}$. ${calcPuiss(a, s, n)}</p><p>Le reste est <strong>$${x}$</strong>.</p>`,
        detail: { but: '<p>Utiliser Euler puis l’exponentiation rapide.</p>', methode: R`<p>Hypothèse, $\varphi(n)$, division de l'exposant, calcul.</p>`, etapes: [R`Je vérifie que $${a}$ et $${n} = ${factorTex(n)}$ n'ont pas de facteur commun.`, R`$\varphi(${n}) = ${f}$.`, R`Exposant réduit : $${s}$.`, R`Je décompose $${s}$ en puissances de $2$ et je multiplie les restes correspondants.`], retenir: R`<p>Remplacer un reste par un nombre négatif plus petit allège souvent les produits.</p>` },
        verif: () => { let z = 1; for (let i = 0; i < E; i++) z = z * a % n; return z === x; } };
    } },
    rsa: { title: 'RSA', diff: 2, make(r) {
      let p, q, n, f, e, d, t; do { [p, q] = r.sample([5, 7, 11, 13, 17, 19, 23], 2).sort((x, y) => x - y); n = p * q; f = (p - 1) * (q - 1); e = r.pick([3, 5, 7, 11, 13]); d = gcd(e, f) === 1 ? invMod(e, f) : null; } while (!d || n < 50 || d === e || e >= f); t = remontee(f, e);
      const M = r.int(2, n - 2), C = powMod(M, e, n);
      return { enonce: R`<p>On choisit $p = ${p}$, $q = ${q}$ et l'exposant public $e = ${e}$.</p><ol><li>Calcule $n$, $\varphi(n)$ et la clé privée $d$.</li><li>Chiffre le message $M = ${M}$.</li><li>Quel calcul permet de déchiffrer ?</li></ol>`,
        correction: R`<p>1. $n = ${p} \times ${q} = ${n}$ et $\varphi(n) = ${p - 1} \times ${q - 1} = ${f}$. On cherche $d$ tel que $${e}d \equiv 1 \pmod{${f}}$ :</p>$$${euclideTex(f, e)}$$${t.lignes.length ? '$$' + remonteeTex(f, e) + '$$' : ''}<p>Donc $d = ${t.v !== d ? t.v + ' + ' + f + ' = ' : ''}${d}$. (Vérification : $${e} \times ${d} = ${e * d} = ${f} \times ${(e * d - 1) / f} + 1$.)</p><p>2. ${calcPuiss(M, e, n)} On envoie $C = ${C}$.</p><p>3. $M \equiv C^d$ : $${C}^{${d}} \equiv ${M} \pmod{${n}}$.</p>`,
        detail: { but: '<p>Créer des clés RSA et chiffrer.</p>', methode: R`<p>Deux modules à ne pas confondre : $\varphi(n)$ pour les exposants, $n$ pour les messages.</p>`, etapes: [R`$n = ${n}$, $\varphi(n) = ${f}$.`, R`Bézout entre $${e}$ et $${f}$ : le coefficient de $${e}$ est $${t.v}$${t.v < 0 ? ', que je rends positif' : ''}.`, R`$C \equiv ${M}^{${e}} \pmod{${n}}$, par carrés successifs.`, R`Le destinataire calcule $C^{${d}}$ : c'est le théorème RSA.`], retenir: '<p>Clé publique : $(n, e)$. Tout le reste est secret.</p>' },
        verif: () => e * d % f === 1 && powMod(C, d, n) === M && (() => { let z = 1; for (let i = 0; i < e; i++) z = z * M % n; return z === C; })() && mod(t.v, f) === d };
    } }
  };

  /* ------------------------------------------------------------------ */
  const methodes = [
    { title: 'Inverse et équation dans ℤ/nℤ', gen: 'inverse', cas: R`$\overline a\,x = \overline b$, ou « calculer $\overline a^{-1}$ »`, debut: R`<b>Je calcule $a \wedge n$ par Euclide.</b>`, etapes: [R`S'il vaut $1$ : remonter, lire le coefficient de $a$.`, R`$x = \overline a^{-1}\,\overline b$.`, R`Sinon : revenir à la congruence $ax \equiv b \pmod n$ et diviser par le PGCD.`],
      exemple: { enonce: R`<p>$\overline 7^{-1}$ dans $\Z/9\Z$.</p>`, solution: R`<p>$7 \times 4 = 28 = 27 + 1$ : c'est $\overline 4$.</p>` }, pieges: [R`Écrire $\frac{b}{a}$ dans $\Z/n\Z$.`, 'Simplifier par un élément non inversible.'] },
    { title: 'Équation dans ℤ/nℤ, n composé', gen: 'carre', cas: R`$x^2 = \overline a$, $x^2 = x$, polynôme dans $\Z/n\Z$`, debut: R`<b>Je décompose $n$ en facteurs premiers entre eux.</b>`, etapes: ['Résoudre modulo chaque facteur (corps si le facteur est premier).', 'Former tous les couples de solutions.', 'Recoller chacun par les restes chinois.'],
      exemple: { enonce: R`<p>$x^2 = \overline 4$ dans $\Z/21\Z$.</p>`, solution: R`<p>$x \equiv \pm2$ modulo $3$ et modulo $7$ : $x \in \{\overline 2, \overline 5, \overline{16}, \overline{19}\}$.</p>` }, pieges: [R`Écrire « produit nul, donc un facteur nul » dans $\Z/n\Z$ avec $n$ composé.`] },
    { title: 'Calculer une grande puissance', gen: 'euler', cas: R`$a^N$ modulo $n$`, debut: R`<b>Je vérifie $a \wedge n = 1$ et je calcule $\varphi(n)$.</b>`, etapes: [R`Remplacer $N$ par son reste modulo $\varphi(n)$ (ou modulo l'ordre de $a$).`, 'Finir par carrés successifs.', R`Si $a \wedge n \ne 1$ : découper $n$, ou observer les premières puissances.`],
      exemple: { enonce: R`<p>$5^{75}$ modulo $14$.</p>`, solution: R`<p>$\varphi(14) = 6$, $75 = 6 \times 12 + 3$ : $5^3 = 125 \equiv 13 \pmod{14}$.</p>` }, pieges: [R`Réduire l'exposant modulo $n$.`] },
    { title: 'Déterminer un ordre', gen: 'ordre', cas: R`Ordre de $\overline a$ dans $(\Z/n\Z)^\times$`, debut: R`<b>L'ordre divise $\varphi(n)$ : je liste ses diviseurs.</b>`, etapes: ['Tester les diviseurs dans l’ordre croissant.', R`Pour montrer que l'ordre est $m$ : $a^m \equiv 1$, et $a^{m/\ell} \not\equiv 1$ pour chaque premier $\ell \mid m$.`],
      exemple: { enonce: R`<p>Ordre de $\overline 3$ dans $(\Z/10\Z)^\times$.</p>`, solution: R`<p>$\varphi(10) = 4$, $3^2 = 9 \not\equiv 1$ : l'ordre est $4$.</p>` }, pieges: [R`Conclure « l'ordre est $k$ » parce que $a^k \equiv 1$, sans vérifier les exposants plus petits.`] },
    { title: 'Chiffrer et déchiffrer avec RSA', gen: 'rsa', cas: R`$p$, $q$, $e$ donnés`, debut: R`<b>$n = pq$, $\varphi(n) = (p - 1)(q - 1)$, puis $d$ = inverse de $e$ modulo $\varphi(n)$.</b>`, etapes: [R`Vérifier $e \wedge \varphi(n) = 1$.`, R`Bézout pour $d$, choisi positif.`, R`$C \equiv M^e$ et $M \equiv C^d \pmod n$, par carrés successifs.`],
      exemple: { enonce: R`<p>$p = 3$, $q = 11$, $e = 7$, $M = 2$.</p>`, solution: R`<p>$n = 33$, $\varphi(n) = 20$, $d = 3$ ($21 = 20 + 1$). $C \equiv 2^7 = 128 \equiv 29$, et $29^3 \equiv (-4)^3 = -64 \equiv 2$ ✓.</p>` }, pieges: [R`Calculer $d$ modulo $n$.`] },
    { title: 'Calculer ou exploiter φ(n)', gen: 'phi', cas: R`$\varphi(n)$, ou une équation sur $\varphi$`, debut: '<b>Je décompose $n$ en facteurs premiers.</b>', etapes: [R`$p^\alpha \to p^{\alpha - 1}(p - 1)$.`, R`Équation $\varphi(n) = m$ : $p - 1 \mid m$ pour tout premier $p \mid n$.`],
      exemple: { enonce: R`<p>$\varphi(100)$.</p>`, solution: R`<p>$100 = 2^2 \times 5^2$ : $2 \times 20 = 40$.</p>` }, pieges: [R`$\varphi(p^2) = (p - 1)^2$ est faux.`] }
  ];
  const plan = { etapes: [
    { titre: 'Repérer l’anneau', faire: R`$n$ est-il <b>premier</b> ? Si oui, on est dans un corps. Sinon, le <b>décomposer</b>.`, questions: [R`Les éléments sont-ils inversibles ?`] },
    { titre: 'Simplifier', faire: R`Réduire les bases modulo $n$, les <b>exposants modulo $\varphi(n)$</b> ou modulo l'ordre.`, questions: [R`Ai-je vérifié $a \wedge n = 1$ ?`] },
    { titre: 'Calculer', faire: 'Bézout pour un inverse, carrés successifs pour une puissance, restes négatifs pour alléger.' },
    { titre: 'Recoller', faire: R`<b>Restes chinois</b> : tous les couples de solutions, puis une classe modulo $n$.` },
    { titre: 'Vérifier', faire: R`Remplacer ; contrôler que l'ordre divise $\varphi(n)$ ; compter les solutions.` }
  ] };
  const reperes = [
    { etape: 1, si: R`« Montrer que $\overline a$ est inversible »`, alors: R`Montrer $a \wedge n = 1$, ou exhiber un $b$ tel que $ab \equiv 1$.` },
    { etape: 1, si: R`Une congruence à prouver modulo $n = pq$`, alors: R`La prouver modulo $p$ et modulo $q$, en séparant $p \mid a$ et $p \nmid a$.` },
    { etape: 1, si: R`Un produit nul dans $\Z/n\Z$`, alors: R`Conclure « l'un est nul » <b>seulement si $n$ est premier</b>.` },
    { etape: 2, si: R`$a^{p-1}$ ou $a^p$ avec $p$ premier`, alors: 'Fermat.' },
    { etape: 2, si: R`$a^k \equiv 1$ dans l'énoncé`, alors: R`L'ordre de $a$ divise $k$ ; il divise aussi $\varphi(n)$.`, ex: R`<p>$a^{15} \equiv 1 \pmod{17}$ : l'ordre divise $15$ et $16$, donc $a \equiv 1$.</p>` },
    { etape: 2, si: 'Chiffre des unités, deux derniers chiffres', alors: R`$\varphi(10) = 4$, $\varphi(100) = 40$ (base première avec $10$).` },
    { etape: 3, si: R`Une équation $x^e = \overline a$ modulo $p$`, alors: R`Si $e \wedge (p - 1) = 1$ : $x = \overline a^d$ avec $ed \equiv 1 \pmod{p - 1}$.` },
    { etape: 3, si: 'Un produit de tous les inversibles', alors: 'Regrouper chaque élément avec son inverse (Wilson).' },
    { etape: 4, si: R`$\varphi(n)$ et $n$ connus, $n = pq$`, alors: R`$p + q = n + 1 - \varphi(n)$ : racines d'un trinôme.` },
    { etape: 5, si: R`$\varphi(n)$ impair pour $n \ge 3$`, alors: 'Il y a une erreur de calcul.' }
  ];

  L2.chapter('arith-groupes', 'znz', {
    intro: R`<p>On calcule maintenant directement sur les <b>classes</b> modulo $n$. La question centrale est : quels éléments sont <b>inversibles</b>, combien y en a-t-il ($\varphi(n)$), et que donnent leurs <b>puissances</b> ? La réponse, le théorème d'Euler-Fermat, est à la base du chiffrement RSA.</p>`,
    cours, fiche, exercices, details, generateurs, methodes, plan, reperes
  });
})();
