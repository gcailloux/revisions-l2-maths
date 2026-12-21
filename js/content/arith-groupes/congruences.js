/* Arithmétique et Groupes — Chapitre 2 : Polynômes, équations ax + by = c, congruences */
(function () {
  'use strict';
  const R = String.raw;
  const { gcd, egcd, euclideTex, remontee, remonteeTex, comb2, mod, invMod, powMod, F } = ML;
  const par = x => (x < 0 ? '(' + x + ')' : String(x));
  const plus = x => (x < 0 ? ' - ' + (-x) : ' + ' + x);
  const cg = (a, b, n) => R`${a} \equiv ${b} \pmod{${n}}`;

  /* Polynômes à coefficients entiers, coefficients croissants */
  const P = c => ML.poly(c);
  const trim = c => { c = c.slice(); while (c.length > 1 && c[c.length - 1] === 0) c.pop(); return c; };
  const padd = (a, b) => trim(Array.from({ length: Math.max(a.length, b.length) }, (_, i) => (a[i] || 0) + (b[i] || 0)));
  const pmul = (a, b) => { const c = new Array(a.length + b.length - 1).fill(0); a.forEach((x, i) => b.forEach((y, j) => { c[i + j] += x * y; })); return trim(c); };
  const pneg = a => a.map(x => -x || 0);
  const pp = c => (c.filter(x => x).length > 1 || c.some(x => x < 0) ? '(' + P(c) + ')' : P(c));
  /* A = Q1 B + R1, B = Q2 R1 + G, R1 = Q3 G */
  function bezPoly(Q1, Q2, Q3, G) {
    const R1 = pmul(Q3, G), B = padd(pmul(Q2, R1), G), A = padd(pmul(Q1, B), R1), U = pneg(Q2), V = padd([1], pmul(Q1, Q2));
    const div = R`\begin{aligned} A &= ${pp(Q1)} \times B + ${pp(R1)} \\ B &= ${pp(Q2)} \times ${pp(R1)} + ${pp(G)} \\ ${P(R1)} &= ${pp(Q3)} \times ${pp(G)} + 0 \end{aligned}`;
    const rem = R`\begin{aligned} ${P(G)} &= B - ${pp(Q2)} \times ${pp(R1)} \\ &= B - ${pp(Q2)}\,\big(A - ${pp(Q1)}\,B\big) \\ &= ${pp(U)}\,A + ${pp(V)}\,B \end{aligned}`;
    return { A, B, R1, G, U, V, div, rem };
  }
  const EX = bezPoly([1, 1], [-2, 1], [0, 1], [1, 0, 1]);

  /* ------------------------------------------------------------------ */
  const cours = [
    { t: 'h', title: 'Division euclidienne et PGCD dans K[X]' },
    { t: 'p', body: R`<p>$\K$ désigne $\Q$, $\R$ ou $\C$. Dans $\K[X]$, le <strong>degré</strong> joue le rôle que joue la valeur absolue dans $\Z$, et les théorèmes du chapitre 1 se transposent mot à mot. On pose $\deg 0 = -\infty$.</p>` },
    { t: 'thm', title: 'division euclidienne', body: R`<p>Soient $A, B \in \K[X]$ avec $B \neq 0$. Il existe un <strong>unique</strong> couple $(Q, R)$ de polynômes tel que</p>$$A = BQ + R \qquad \text{et} \qquad \deg R < \deg B.$$`,
      proof: R`<p><em>Existence</em>, par récurrence sur $\deg A$ : si $\deg A < \deg B$, on prend $Q = 0$ et $R = A$. Sinon, on retranche à $A$ le polynôme $\frac{a}{b}X^{\deg A - \deg B}B$, où $a$ et $b$ sont les coefficients dominants de $A$ et $B$ : le degré diminue et on recommence.</p><p><em>Unicité</em> : $B(Q - Q') = R' - R$. Si $Q \ne Q'$, le membre de gauche a un degré $\ge \deg B$, et celui de droite un degré $< \deg B$ : impossible.</p>` },
    { t: 'cor', title: 'racines', body: R`<p>Le reste de la division de $A$ par $X - a$ est $A(a)$. Donc $X - a \mid A \iff A(a) = 0$.</p>`, proof: R`<p>$A = (X - a)Q + r$ avec $r$ constant ; on remplace $X$ par $a$.</p>` },
    { t: 'def', title: 'PGCD de deux polynômes', body: R`<p>Soient $A, B \in \K[X]$ non tous deux nuls. Leur <strong>PGCD</strong> $A \wedge B$ est le diviseur commun de plus grand degré qui est <strong>unitaire</strong> (coefficient dominant $1$). $A$ et $B$ sont <strong>premiers entre eux</strong> si $A \wedge B = 1$.</p>` },
    { t: 'thm', title: 'Euclide et Bézout', body: R`
      <p>L'algorithme d'Euclide s'applique : $A \wedge B$ est le <strong>dernier reste non nul, rendu unitaire</strong>. En remontant les divisions, on obtient $U, V \in \K[X]$ tels que</p>$$AU + BV = A \wedge B.$$
      <p>De plus $A \wedge B = 1 \iff \exists\, U, V \in \K[X],\ AU + BV = 1$, et le lemme de Gauss reste vrai : si $A \mid BC$ et $A \wedge B = 1$, alors $A \mid C$.</p>`,
      proof: R`<p>Mêmes preuves que dans $\Z$ : les diviseurs communs de $(A, B)$ sont ceux de $(B, A - BQ)$, et les degrés des restes décroissent strictement. Pour Gauss, on multiplie $AU + BV = 1$ par $C$.</p>` },
    { t: 'ex', body: R`
      <p>$A = ${P(EX.A)}$ et $B = ${P(EX.B)}$.</p>$$${EX.div}$$<p>Donc $A \wedge B = ${P(EX.G)}$, et en remontant :</p>$$${EX.rem}$$` },
    { t: 'warn', body: R`<p>Dans $\K[X]$, on peut <strong>multiplier un reste par une constante non nulle</strong> pour éviter les fractions : cela ne change pas le PGCD. Mais il faut en tenir compte dans la remontée.</p>` },

    { t: 'h', title: 'L’équation ax + by = c dans ℤ' },
    { t: 'thm', title: 'solutions entières', body: R`
      <p>Soient $a, b \in \Z$ non nuls, $c \in \Z$ et $d = a \wedge b$. L'équation $ax + by = c$, d'inconnue $(x, y) \in \Z^2$ :</p>
      <ul>
        <li>n'a <strong>aucune solution</strong> si $d \nmid c$ ;</li>
        <li>si $d \mid c$, elle a une solution particulière $(x_0, y_0)$, et ses solutions sont exactement
        $$(x, y) = \left(x_0 + k\,\frac bd,\ y_0 - k\,\frac ad\right), \qquad k \in \Z.$$</li>
      </ul>`,
      proof: R`<p>Si $(x, y)$ est une solution, $d$ divise $ax + by = c$. Supposons $d \mid c$, et posons $a = da'$, $b = db'$, $c = dc'$. Une relation de Bézout $au + bv = d$, multipliée par $c'$, donne la solution $(uc', vc')$.</p>
      <p>Soit $(x, y)$ une solution. En soustrayant $ax_0 + by_0 = c$ et en simplifiant par $d$ : $a'(x - x_0) = -b'(y - y_0)$. Donc $b' \mid a'(x - x_0)$ avec $a' \wedge b' = 1$ : par <strong>Gauss</strong>, $x - x_0 = kb'$, puis $y - y_0 = -ka'$. Réciproquement, ces couples sont bien solutions.</p>` },
    { t: 'ex', body: R`
      <p>$15x + 21y = 12$. On a $15 \wedge 21 = 3$ et $3 \mid 12$. On simplifie : $5x + 7y = 4$. Comme $5 \times 3 - 7 \times 2 = 1$, une solution est $(12, -8)$. Les solutions sont les $(12 + 7k, -8 - 5k)$, $k \in \Z$.</p>` },

    { t: 'h', title: 'Congruences' },
    { t: 'def', body: R`<p>Soit $n \ge 1$. On dit que $a$ et $b$ sont <strong>congrus modulo $n$</strong>, et on note $a \equiv b \pmod n$, si $n \mid a - b$. Cela revient à dire que $a$ et $b$ ont le <strong>même reste</strong> dans la division euclidienne par $n$.</p>` },
    { t: 'prop', title: 'calculer avec des congruences', body: R`
      <p>La congruence modulo $n$ est une relation d'équivalence. Si $a \equiv b$ et $c \equiv d \pmod n$, alors</p>
      $$a + c \equiv b + d, \qquad ac \equiv bd, \qquad a^k \equiv b^k \pmod n \quad (k \in \N).$$`,
      proof: R`<p>$(a + c) - (b + d) = (a - b) + (c - d)$ et $ac - bd = a(c - d) + d(a - b)$ sont des multiples de $n$. Les puissances s'obtiennent par récurrence.</p>` },
    { t: 'warn', body: R`
      <p>On ne peut <strong>pas</strong> :</p>
      <ul><li><strong>simplifier</strong> sans précaution : $2 \times 3 \equiv 2 \times 0 \pmod 6$, mais $3 \not\equiv 0 \pmod 6$ ;</li><li>réduire un <strong>exposant</strong> modulo $n$ : $2^5 \equiv 2 \pmod 5$, mais $2^0 = 1$.</li></ul>` },
    { t: 'prop', title: 'simplification', body: R`
      <p>Soit $c \ne 0$ et $d = c \wedge n$. Alors</p>$$ac \equiv bc \pmod n \iff a \equiv b \pmod{\tfrac nd}.$$<p>En particulier, on peut simplifier par $c$ <strong>si $c \wedge n = 1$</strong>.</p>`,
      proof: R`<p>$n \mid c(a - b) \iff \frac nd \mid \frac cd(a - b) \iff \frac nd \mid a - b$, par le lemme de Gauss, car $\frac nd \wedge \frac cd = 1$.</p>` },
    { t: 'meth', title: 'Reste d’une grande puissance', body: R`
      <p>On cherche une puissance congrue à $1$ (ou $-1$), puis on divise l'exposant. Reste de $3^{100}$ modulo $7$ : $3^3 = 27 \equiv -1$, donc $3^6 \equiv 1$. Or $100 = 6 \times 16 + 4$ : $3^{100} \equiv 3^4 = 81 \equiv 4 \pmod 7$.</p>` },
    { t: 'ex', title: 'critères de divisibilité', body: R`
      <p>Soit $N = \overline{c_k \dots c_1c_0}$ en base $10$, c'est-à-dire $N = \sum c_i10^i$. Comme $10 \equiv 1 \pmod 9$ et $10 \equiv -1 \pmod{11}$ :</p>
      $$N \equiv c_0 + c_1 + \dots + c_k \pmod 9 \text{ (et modulo } 3), \qquad N \equiv c_0 - c_1 + c_2 - \cdots \pmod{11}.$$` },
    { t: 'thm', title: 'équation ax ≡ b (mod n)', body: R`
      <p>Soit $d = a \wedge n$. La congruence $ax \equiv b \pmod n$ a des solutions <strong>si et seulement si $d \mid b$</strong>. Dans ce cas, elle équivaut à une congruence $x \equiv x_0 \pmod{\frac nd}$, ce qui fait $d$ solutions modulo $n$.</p>
      <p>Si $a \wedge n = 1$, il existe $a'$ tel que $a'a \equiv 1 \pmod n$, appelé <strong>inverse</strong> de $a$ modulo $n$, et $ax \equiv b \iff x \equiv a'b \pmod n$.</p>`,
      proof: R`<p>$ax \equiv b \pmod n$ signifie qu'il existe $y$ tel que $ax + ny = b$ : on applique le théorème précédent. L'inverse vient d'une relation de Bézout $au + nv = 1$ : modulo $n$, $au \equiv 1$.</p>` },
    { t: 'ex', body: R`
      <ul>
        <li>$7x \equiv 5 \pmod{10}$ : $7 \times 3 = 21 \equiv 1$, donc $x \equiv 3 \times 5 = 15 \equiv 5 \pmod{10}$.</li>
        <li>$6x \equiv 9 \pmod{15}$ : $6 \wedge 15 = 3$ divise $9$. On divise <strong>tout</strong> par $3$ : $2x \equiv 3 \pmod 5$, donc $x \equiv 4 \pmod 5$.</li>
        <li>$6x \equiv 4 \pmod{15}$ : $3 \nmid 4$, aucune solution.</li>
      </ul>` },

    { t: 'h', title: 'Théorème des restes chinois' },
    { t: 'thm', title: 'restes chinois', body: R`
      <p>Soient $m, n \ge 1$ <strong>premiers entre eux</strong>, et $a, b \in \Z$. Le système</p>
      $$\begin{cases} x \equiv a \pmod m \\ x \equiv b \pmod n \end{cases}$$
      <p>a des solutions, et elles forment <strong>une seule classe modulo $mn$</strong>. Si $mu + nv = 1$, une solution est</p>$$x_0 = a\,nv + b\,mu.$$`,
      proof: R`<p><em>Existence</em> : $nv = 1 - mu \equiv 1 \pmod m$ et $mu \equiv 0 \pmod m$, donc $x_0 \equiv a \pmod m$. De même $x_0 \equiv b \pmod n$.</p><p><em>Unicité</em> : si $x$ est une autre solution, $m$ et $n$ divisent $x - x_0$. Comme $m \wedge n = 1$, $mn \mid x - x_0$. Réciproquement, $x_0 + kmn$ est solution.</p>` },
    { t: 'warn', body: R`<p>Dans la formule, <strong>$a$ (condition modulo $m$) est multiplié par $nv$</strong>, le terme qui vaut $1$ modulo $m$. Les coefficients sont croisés.</p>` },
    { t: 'ex', body: R`
      <p>$x \equiv 2 \pmod 5$ et $x \equiv 3 \pmod 7$. On a $5 \times 3 - 7 \times 2 = 1$, donc $x_0 = 2 \times (-14) + 3 \times 15 = 17$. Les solutions sont les $x \equiv 17 \pmod{35}$.</p>
      <p><strong>Par substitution</strong> : $x = 2 + 5t$, et $2 + 5t \equiv 3 \pmod 7$ donne $5t \equiv 1$, soit $t \equiv 3 \pmod 7$ : $x = 2 + 5(3 + 7k) = 17 + 35k$.</p>` },
    { t: 'cor', title: 'plusieurs congruences', body: R`<p>Si $n_1, \dots, n_r$ sont premiers entre eux <strong>deux à deux</strong>, le système $x \equiv a_i \pmod{n_i}$ ($1 \le i \le r$) a une unique solution modulo $n_1n_2 \cdots n_r$.</p>`,
      proof: R`<p>On regroupe les deux premières congruences en une seule modulo $n_1n_2$, qui est premier avec $n_3$, et on recommence.</p>` },
    { t: 'prop', title: 'modules non premiers entre eux', body: R`<p>Soit $d = m \wedge n$. Le système $x \equiv a \pmod m$, $x \equiv b \pmod n$ a des solutions si et seulement si $a \equiv b \pmod d$ ; elles forment alors une classe modulo $m \vee n$.</p>`,
      proof: R`<p>$x = a + mt$ convient si et seulement si $mt \equiv b - a \pmod n$ : il y a des solutions si et seulement si $d \mid b - a$, et $t$ est alors déterminé modulo $\frac nd$, donc $x$ modulo $\frac{mn}d = m \vee n$.</p>` }
  ];

  /* ------------------------------------------------------------------ */
  const fiche = [
    { part: '1. Polynômes' },
    { k: 'thm', t: 'Division euclidienne', prio: true, hyp: R`$A, B \in \K[X]$, $B \ne 0$`, concl: [R`Unique $(Q, R)$ : $A = BQ + R$ et <u>$\deg R < \deg B$</u>`, R`Reste de $A$ par $X - a$ : $A(a)$`] },
    { k: 'thm', t: 'PGCD et Bézout', concl: [R`$A \wedge B$ = dernier reste non nul, <u>rendu unitaire</u>`, R`$AU + BV = A \wedge B$ ; Gauss reste vrai`] },
    { part: '2. Équation ax + by = c' },
    { k: 'thm', t: 'Solutions entières', prio: true, hyp: R`$d = a \wedge b$`, concl: [R`Des solutions $\iff$ <u>$d \mid c$</u>`, R`$\left(x_0 + k\frac bd,\ y_0 - k\frac ad\right)$, $k \in \Z$`], b: R`$(x_0, y_0)$ : Bézout multiplié par $\frac cd$. Preuve de la forme générale : <b>Gauss</b>.` },
    { part: '3. Congruences' },
    { k: 'def', t: 'Congruence', prio: true, hyp: R`$a \equiv b \pmod n \iff n \mid a - b$`, concl: [R`Compatible avec $+$, $\times$ et les puissances`, R`Simplifier par $c$ : <u>seulement si $c \wedge n = 1$</u> ; sinon le module devient $\frac{n}{c \wedge n}$`] },
    { k: 'thm', t: R`$ax \equiv b \pmod n$`, prio: true, hyp: R`$d = a \wedge n$`, concl: [R`Solutions $\iff$ <u>$d \mid b$</u> ; une seule classe modulo $\frac nd$`, R`$d = 1$ : multiplier par l'<u>inverse</u> de $a$ (Bézout avec $n$)`] },
    { part: '4. Restes chinois' },
    { k: 'thm', t: 'Théorème', prio: true, hyp: R`<u>$m \wedge n = 1$</u>, $mu + nv = 1$`, concl: [R`$x \equiv a \pmod m$ et $x \equiv b \pmod n$ $\iff$ $x \equiv \mathbf{a}\,nv + \mathbf{b}\,mu \pmod{mn}$`, R`Ou par substitution : $x = a + mt$`], b: R`Si $m \wedge n = d > 1$ : solutions $\iff a \equiv b \pmod d$, classe modulo $m \vee n$.` }
  ];

  /* ------------------------------------------------------------------ */
  const S1 = bezPoly([-1, 1], [1, 2], [2, 1], [1]);
  const exercices = [
    { id: 'bezout-poly', title: 'Bézout pour deux polynômes', diff: 2, gen: 'bezpoly',
      enonce: R`<p>Dans $\R[X]$, soient $A = ${P(S1.A)}$ et $B = ${P(S1.B)}$.</p><ol><li>Montre que $A$ et $B$ sont premiers entre eux.</li><li>Trouve $U, V \in \R[X]$ tels que $AU + BV = 1$.</li><li>Montre que c'est le seul couple tel que $AU + BV = 1$, $\deg U < \deg B$ et $\deg V < \deg A$.</li></ol>`,
      correction: R`<p>1. $$${S1.div}$$ Le dernier reste non nul est $1$ : $A \wedge B = 1$.</p><p>2. $$${S1.rem}$$ Donc $U = ${P(S1.U)}$ et $V = ${P(S1.V)}$.</p><p>3. Ce couple vérifie les conditions de degré ($1 < 2$ et $2 < 3$). Soit $(U_1, V_1)$ un autre couple. En soustrayant : $A(U - U_1) = B(V_1 - V)$. Donc $B$ divise $A(U - U_1)$ avec $A \wedge B = 1$ : par Gauss, $B \mid U - U_1$. Or $\deg(U - U_1) < \deg B$, donc $U = U_1$, puis $V = V_1$ car $B \neq 0$.</p>` },
    { id: 'reste-poly', title: 'Reste de Xⁿ', diff: 2,
      enonce: R`<p>Soit $n \ge 2$. Détermine le reste de la division euclidienne de $X^n$ par :</p><ol><li>$X^2 - 3X + 2$ ;</li><li>$(X - 1)^2$.</li><li>Déduis-en une expression de $M^n$ pour une matrice $M$ telle que $M^2 - 3M + 2I = 0$.</li></ol>`,
      indication: R`<p>Le reste est de la forme $\alpha X + \beta$ : évalue l'égalité en des valeurs bien choisies.</p>`,
      correction: R`<p>1. $X^n = (X - 1)(X - 2)Q + \alpha X + \beta$. En $1$ : $\alpha + \beta = 1$. En $2$ : $2\alpha + \beta = 2^n$. Donc $\alpha = 2^n - 1$, $\beta = 2 - 2^n$ : le reste est $(2^n - 1)X + 2 - 2^n$.</p>
        <p>2. $X^n = (X - 1)^2Q + \alpha X + \beta$. En $1$ : $\alpha + \beta = 1$. On <strong>dérive</strong> puis on évalue en $1$ : $n = \alpha$. Le reste est $nX + 1 - n$.</p>
        <p>3. On remplace $X$ par $M$ dans l'égalité de la question 1 : $M^n = (2^n - 1)M + (2 - 2^n)I$.</p>` },
    { id: 'mult-poly', title: 'Racines multiples et PGCD', diff: 2,
      enonce: R`<ol><li>Montre qu'un nombre $a \in \C$ est racine multiple de $P \in \C[X]$ si et seulement si $a$ est racine de $P \wedge P'$.</li><li>Calcule $P \wedge P'$ pour $P = X^3 - 3X + 2$, puis factorise $P$.</li></ol>`,
      correction: R`<p>1. $a$ est racine multiple $\iff P(a) = P'(a) = 0 \iff X - a$ divise $P$ et $P'$ $\iff X - a$ divise $P \wedge P'$.</p>
        <p>2. $P' = 3X^2 - 3 = 3(X^2 - 1)$ ; on peut remplacer $P'$ par $X^2 - 1$. Division : $X^3 - 3X + 2 = X(X^2 - 1) + (-2X + 2)$. Ce reste vaut $-2(X - 1)$, et $X - 1$ divise $X^2 - 1$ : $P \wedge P' = X - 1$. Donc $1$ est racine double : $P = (X - 1)^2(X + 2)$.</p>` },
    { id: 'dioph', title: 'Équation ax + by = c', diff: 1, gen: 'dioph',
      enonce: R`<p>Résous dans $\Z^2$ :</p><ol><li>$17x + 13y = 4$ ;</li><li>$391x + 299y = 92$ ;</li><li>$391x + 299y = 100$.</li></ol>`,
      correction: R`<p>1. $17 = 13 + 4$ et $13 = 3 \times 4 + 1$, donc $1 = 13 - 3(17 - 13) = 4 \times 13 - 3 \times 17$. On multiplie par $4$ : $17 \times (-12) + 13 \times 16 = 4$. Si $(x, y)$ est solution, $17(x + 12) = 13(16 - y)$ ; $13 \wedge 17 = 1$, donc par Gauss $x + 12 = 13k$, puis $16 - y = 17k$. Solutions : $(-12 + 13k,\ 16 - 17k)$, $k \in \Z$ (la réciproque est immédiate).</p>
        <p>2. $391 \wedge 299 = 23$ et $92 = 4 \times 23$. En divisant par $23$, on retrouve l'équation 1 : <strong>mêmes solutions</strong>.</p>
        <p>3. $23 \nmid 100$ : aucune solution.</p>` },
    { id: 'pieces', title: 'Solutions positives', diff: 2,
      enonce: R`<p>Un club achète des livres à 11 € et des cahiers à 7 €, pour un total de 150 €. Combien a-t-il pu acheter de livres et de cahiers ?</p>`,
      correction: R`<p>On cherche $x, y \in \N$ avec $11x + 7y = 150$. Comme $11 \times 2 - 7 \times 3 = 1$, une solution particulière est $(300, -450)$, et les solutions entières sont $(300 + 7k, -450 - 11k)$.</p><p>Il faut $300 + 7k \ge 0$, soit $k \ge -42$ (car $-300/7 \approx -42{,}9$), et $-450 - 11k \ge 0$, soit $k \le -41$ (car $-450/11 \approx -40{,}9$). Donc $k = -42$ ou $k = -41$ : <strong>6 livres et 12 cahiers</strong>, ou <strong>13 livres et 1 cahier</strong>.</p>` },
    { id: 'puissances', title: 'Restes et chiffres', diff: 1, gen: 'puissance',
      enonce: R`<ol><li>Quel est le reste de $7\,394\,827$ dans la division par $9$ ? par $11$ ?</li><li>Quels sont les deux derniers chiffres de $7^{2026}$ ?</li><li>Quel est le reste de $5^{2026}$ dans la division par $13$ ?</li></ol>`,
      correction: R`<p>1. Somme des chiffres : $7 + 3 + 9 + 4 + 8 + 2 + 7 = 40 \equiv 4 \pmod 9$ : reste $4$. Somme alternée à partir des unités : $7 - 2 + 8 - 4 + 9 - 3 + 7 = 22 \equiv 0 \pmod{11}$ : reste $0$.</p>
        <p>2. On travaille modulo $100$ : $7^2 = 49$ et $7^4 = 2401 \equiv 1$. Comme $2026 = 4 \times 506 + 2$, $7^{2026} \equiv 7^2 = 49$ : les deux derniers chiffres sont <strong>49</strong>.</p>
        <p>3. $5^2 = 25 \equiv -1 \pmod{13}$, donc $5^{2026} = (5^2)^{1013} \equiv (-1)^{1013} = -1 \equiv 12$ : reste $12$.</p>` },
    { id: 'divis-n', title: 'Divisibilité pour tout n', diff: 2,
      enonce: R`<p>Montre que pour tout $n \in \N$ :</p><ol><li>$7 \mid 3^{2n+1} + 2^{n+2}$ ;</li><li>$11 \mid 3^{5n+2} + 2$ ;</li><li>$42 \mid n^7 - n$.</li></ol>`,
      indication: R`<p>3. $42 = 2 \times 3 \times 7$.</p>`,
      correction: R`<p>1. $3^{2n+1} = 3 \times 9^n \equiv 3 \times 2^n \pmod 7$ et $2^{n+2} = 4 \times 2^n$ : la somme est congrue à $7 \times 2^n \equiv 0$.</p>
        <p>2. $3^5 = 243 = 22 \times 11 + 1 \equiv 1 \pmod{11}$. Donc $3^{5n+2} + 2 \equiv 9 + 2 \equiv 0$.</p>
        <p>3. $n^7 - n = n(n^6 - 1) = n(n^2 - 1)(n^4 + n^2 + 1)$. Il contient $(n - 1)n(n + 1)$, divisible par $2$ et par $3$. Modulo $7$ : si $n \equiv 0$, c'est clair ; sinon $n \equiv \pm1, \pm2, \pm3$, donc $n^2 \equiv 1, 4, 2$ et $n^6 \equiv 1, 64, 8$, tous congrus à $1$. Comme $2$, $3$ et $7$ sont premiers entre eux deux à deux, leur produit $42$ divise $n^7 - n$.</p>` },
    { id: 'lineaires', title: 'Congruences ax ≡ b', diff: 1, gen: 'lineaire',
      enonce: R`<p>Résous dans $\Z$ :</p><ol><li>$${cg('5x', 3, 17)}$ ;</li><li>$${cg('6x', 4, 15)}$ ;</li><li>$${cg('14x', 21, 35)}$ ;</li><li>$${cg('12x', 8, 20)}$.</li></ol>`,
      correction: R`<p>1. $5 \times 7 = 35 \equiv 1 \pmod{17}$ : l'inverse de $5$ est $7$. $x \equiv 7 \times 3 = 21 \equiv 4 \pmod{17}$.</p>
        <p>2. $6 \wedge 15 = 3$ ne divise pas $4$ : aucune solution.</p>
        <p>3. $14 \wedge 35 = 7$ divise $21$ : $2x \equiv 3 \pmod 5$. L'inverse de $2$ modulo $5$ est $3$ : $x \equiv 9 \equiv 4 \pmod 5$.</p>
        <p>4. $12 \wedge 20 = 4$ divise $8$ : $3x \equiv 2 \pmod 5$, l'inverse de $3$ est $2$ : $x \equiv 4 \pmod 5$.</p>` },
    { id: 'chinois', title: 'Système de congruences', diff: 2, gen: 'chinois',
      enonce: R`<p>Résous dans $\Z$ le système</p>$$\begin{cases} x \equiv 2 \pmod 5 \\ x \equiv 3 \pmod 7 \\ 3x \equiv 1 \pmod 8 \end{cases}$$`,
      correction: R`<p>$3 \times 3 = 9 \equiv 1 \pmod 8$, donc la troisième congruence équivaut à $x \equiv 3 \pmod 8$. Les modules $5, 7, 8$ sont premiers entre eux deux à deux : il y a une unique solution modulo $280$.</p>
        <p>$x \equiv 3 \pmod 7$ et $x \equiv 3 \pmod 8$ équivaut à $x \equiv 3 \pmod{56}$. On pose $x = 3 + 56t$ : modulo $5$, $3 + t \equiv 2$, donc $t \equiv 4 \pmod 5$ et $x = 3 + 56 \times 4 = 227$.</p><p>Solutions : $x \equiv 227 \pmod{280}$.</p>` },
    { id: 'non-premiers', title: 'Modules non premiers entre eux, paramètre', diff: 3,
      enonce: R`<ol><li>Résous $x \equiv 5 \pmod{12}$, $x \equiv 11 \pmod{18}$.</li><li>Résous $x \equiv 5 \pmod{12}$, $x \equiv 4 \pmod{18}$.</li><li>Pour quelles valeurs de $a \in \Z$ le système $x \equiv a \pmod{15}$, $2x \equiv 1 \pmod{21}$ a-t-il des solutions ? Résous-le pour $a = 2$.</li></ol>`,
      correction: R`<p>1. $12 \wedge 18 = 6$ et $5 \equiv 11 \pmod 6$ : il y a des solutions. $x = 5 + 12t$ : $12t \equiv 6 \pmod{18}$, soit $2t \equiv 1 \pmod 3$ et $t \equiv 2 \pmod 3$. Donc $x \equiv 29 \pmod{36}$.</p>
        <p>2. $5 \not\equiv 4 \pmod 6$ : aucune solution (la première impose $x$ impair, la seconde $x$ pair).</p>
        <p>3. $2 \times 11 = 22 \equiv 1 \pmod{21}$ : la seconde équivaut à $x \equiv 11 \pmod{21}$. Comme $15 \wedge 21 = 3$, il y a des solutions si et seulement si $a \equiv 11 \equiv 2 \pmod 3$. Pour $a = 2$ : $x = 11 + 21t$ avec $21t \equiv -9 \pmod{15}$, soit $7t \equiv -3 \pmod 5$, donc $2t \equiv 2$ et $t \equiv 1 \pmod 5$ : $x \equiv 32 \pmod{105}$.</p>` },
    { id: 'panier', title: 'Le panier d’œufs', diff: 2,
      enonce: R`<p>Une fermière range ses œufs. Par 2, par 3, par 4, par 5 ou par 6, il en reste toujours un. Par 7, il n'en reste aucun. Combien a-t-elle d'œufs, au minimum ?</p>`,
      correction: R`<p>Soit $x$ le nombre d'œufs. $2, 3, 4, 5, 6$ divisent $x - 1$, donc leur PPCM $60$ aussi : les cinq premières conditions équivalent à $x \equiv 1 \pmod{60}$. Reste $x \equiv 0 \pmod 7$.</p><p>$x = 1 + 60t$ avec $60t \equiv -1 \pmod 7$. Comme $60 \equiv 4$ : $4t \equiv 6$, et l'inverse de $4$ est $2$ : $t \equiv 12 \equiv 5 \pmod 7$. Donc $x \equiv 301 \pmod{420}$ : au minimum <strong>301 œufs</strong>.</p>` },
    { id: 'carres-mod', title: 'Type examen : sommes de carrés', diff: 3,
      enonce: R`<ol><li>Quels sont les restes possibles d'un carré modulo $8$ ?</li><li>Montre que si $n \equiv 7 \pmod 8$, alors $n$ n'est pas la somme de trois carrés d'entiers. Est-ce que $2023$ est la somme de trois carrés ?</li><li>Montre que l'équation $x^2 - 5y^2 = 3$ n'a pas de solution dans $\Z^2$.</li></ol>`,
      correction: R`<p>1. Il suffit de tester $x \equiv 0, \pm1, \pm2, \pm3, 4$ : $x^2 \equiv 0, 1, 4, 1, 0$. Restes possibles : <strong>$0$, $1$, $4$</strong>.</p>
        <p>2. Pour une somme de trois termes pris dans $\{0, 1, 4\}$ : sans $4$, elle vaut au plus $3$ ; avec un seul $4$, elle vaut $4$, $5$ ou $6$ ; avec deux, $8$ ou $9$, soit $0$ ou $1$ ; avec trois, $12 \equiv 4$. Jamais $7$. Comme $2023 = 8 \times 252 + 7$, la réponse est non.</p>
        <p>3. Modulo $5$, on aurait $x^2 \equiv 3$. Or les carrés modulo $5$ sont $0, 1, 4$ : impossible.</p>` }
  ];

  const details = {
    'bezout-poly': { but: '<p>Appliquer Euclide aux polynômes.</p>', methode: '<p>Divisions successives en posant les calculs, puis remontée en gardant les quotients factorisés.</p>', etapes: [R`Je pose la division de $A$ par $B$ : quotient $${P([-1, 1])}$, reste $${P(S1.R1)}$, de degré $1 < 2$.`, R`Je divise $B$ par ce reste : quotient $${P([1, 2])}$, reste $1$.`, 'Un reste constant non nul suffit : les polynômes sont premiers entre eux.', R`Remontée : j'isole $1$, puis je remplace $${P(S1.R1)}$ par $A - (${P([-1, 1])})B$.`, R`Coefficient de $B$ : $1 + (${P([1, 2])})(${P([-1, 1])}) = ${P(S1.V)}$. Vérification rapide en $X = 0$ : $A(0)U(0) + B(0)V(0) = ${S1.A[0]} \times ${par(S1.U[0])} + ${S1.B[0]} \times ${par(S1.V[0])} = 1$.`, R`Unicité : je soustrais les deux relations, Gauss donne une divisibilité, et le <strong>degré</strong> permet de conclure.`], retenir: '<p>Évaluer en $0$ et en $1$ permet de contrôler une relation de Bézout sans tout développer.</p>' },
    'reste-poly': { but: '<p>Trouver un reste sans faire la division.</p>', methode: '<p>J’écris la division avec un reste de degré strictement inférieur, à coefficients inconnus, et j’évalue là où le diviseur s’annule.</p>', etapes: [R`$X^2 - 3X + 2 = (X - 1)(X - 2)$ : en $1$ et en $2$, le terme avec $Q$ disparaît.`, 'Deux équations, deux inconnues.', R`Pour une racine double, une seule évaluation ne suffit pas : je dérive. La dérivée de $(X - 1)^2Q$ s'annule encore en $1$.`, R`Dans une matrice, la constante $\beta$ devient $\beta I$.`], retenir: '<p>Racine simple : évaluer. Racine double : évaluer <b>et dériver</b>.</p>' },
    'mult-poly': { but: '<p>Relier PGCD et racines communes.</p>', methode: R`<p>$X - a$ divise le PGCD si et seulement s'il divise les deux polynômes.</p>`, etapes: [R`Rappel : $a$ est racine multiple si et seulement si $P(a) = 0$ et $P'(a) = 0$.`, R`Je remplace $3X^2 - 3$ par $X^2 - 1$ : multiplier par une constante ne change pas le PGCD.`, R`Le reste $-2X + 2$ est aussi remplacé par $X - 1$.`, R`$P$ est divisible par $(X - 1)^2$ ; le dernier facteur se lit sur le terme constant : $1 \times 2 = 2$.`], retenir: R`<p>$P \wedge P' = 1$ signifie que toutes les racines complexes de $P$ sont simples.</p>` },
    'dioph': { but: '<p>Rédiger une équation diophantienne complète.</p>', methode: '<p>PGCD → existence ; Bézout → solution particulière ; Gauss → toutes les solutions.</p>', etapes: [R`Je calcule le PGCD et je teste s'il divise le second membre.`, 'Je simplifie l’équation par le PGCD : les calculs sont plus petits.', R`Bézout donne le second membre $1$ ; je multiplie $u$ <strong>et</strong> $v$ par $c$.`, R`Je soustrais les deux égalités : $17(x - x_0) + 13(y - y_0) = 0$.`, R`J'applique Gauss en citant l'hypothèse $13 \wedge 17 = 1$.`, R`Je vérifie avec $k = 1$ : $(1, -1)$, et $17 - 13 = 4$ ✓.`], retenir: '<p>La phrase « par le lemme de Gauss, car … sont premiers entre eux » est attendue dans une copie.</p>' },
    'pieces': { but: '<p>Garder les solutions qui ont un sens.</p>', methode: '<p>Je résous dans ℤ, puis je traduis $x \\ge 0$ et $y \\ge 0$ en un encadrement de $k$.</p>', etapes: [R`$11 \times 2 = 22 = 21 + 1$ : la relation de Bézout se voit directement.`, 'Je multiplie par $150$ ; peu importe que la solution soit très grande.', R`Deux inégalités sur $k$, attention au sens quand on divise par $-11$.`, R`Vérification : $66 + 84 = 150$ et $143 + 7 = 150$.`], retenir: R`<p>Autre méthode rapide : réduire modulo $7$. $4x \equiv 3$, donc $x \equiv 6 \pmod 7$, et on teste $x = 6, 13$.</p>` },
    'puissances': { but: '<p>Calculer sur les restes plutôt que sur les nombres.</p>', methode: R`<p>Chiffres : remplacer $10$ par son reste. Puissances : chercher un exposant qui donne $1$ ou $-1$.</p>`, etapes: [R`Modulo $9$, chaque $10^i$ vaut $1$ ; modulo $11$, il vaut $(-1)^i$. Pour $11$, je commence par les <strong>unités</strong>.`, 'Deux derniers chiffres = reste modulo $100$.', R`Je calcule les premières puissances de $7$ : $7, 49, 343 \equiv 43, 301 \equiv 1$.`, R`Je divise l'exposant par $4$ : seul le reste $2$ compte.`, R`Modulo $13$, $25 = 26 - 1$ : obtenir $-1$ est aussi pratique que $1$.`], retenir: R`<p>Si $a^k \equiv 1$, l'exposant se réduit modulo <b>$k$</b>, jamais modulo $n$.</p>` },
    'divis-n': { but: '<p>Démontrer une divisibilité pour tout $n$ sans récurrence.</p>', methode: R`<p>Tout réduire modulo le diviseur. S'il est composé, le découper en facteurs premiers entre eux.</p>`, etapes: [R`1. J'écris $3^{2n+1} = 3 \times (3^2)^n$ pour faire apparaître une puissance $n$-ième, et $9 \equiv 2$.`, R`2. Je cherche une puissance de $3$ congrue à $1$ : l'énoncé suggère $3^5$.`, R`3. Modulo $7$, tester $n = 0, \dots, 6$ suffit. Prendre $\pm1, \pm2, \pm3$ divise le travail par deux.`, R`Je conclus avec : « $a \mid c$, $b \mid c$, $a \wedge b = 1 \Rightarrow ab \mid c$ ».`], retenir: R`<p>Une propriété modulo $n$ se vérifie sur <b>$n$ cas</b> : c'est une vraie démonstration.</p>` },
    'lineaires': { but: '<p>Résoudre une congruence du premier degré.</p>', methode: R`<p>Je calcule d'abord $a \wedge n$ : il décide de tout.</p>`, etapes: [R`PGCD égal à $1$ : je cherche l'inverse (à vue, ou par Bézout) et je multiplie.`, R`PGCD $d > 1$ qui ne divise pas $b$ : aucune solution, c'est fini.`, R`PGCD $d > 1$ qui divise $b$ : je divise $a$, $b$ <strong>et $n$</strong> par $d$.`, R`Vérification de 3 avec $x = 4$ : $56 = 35 + 21$ ✓.`], retenir: '<p>Oublier de diviser le <b>module</b> est l’erreur la plus fréquente.</p>' },
    'chinois': { but: '<p>Résoudre un système de trois congruences.</p>', methode: '<p>Mettre chaque ligne sous la forme $x \\equiv \\dots$, vérifier les modules, puis réunir les congruences deux par deux.</p>', etapes: [R`Troisième ligne : je multiplie par l'inverse de $3$ modulo $8$, qui est $3$.`, R`Je cite le théorème : modules premiers entre eux deux à deux, donc une unique solution modulo $5 \times 7 \times 8 = 280$.`, R`Astuce : deux congruences ont le même second membre $3$, donc $x - 3$ est divisible par $7$ et $8$.`, R`Substitution : $x = 3 + 56t$, et $56 \equiv 1 \pmod 5$.`, R`Vérification : $227 = 45 \times 5 + 2 = 32 \times 7 + 3$, et $3 \times 227 = 681 = 85 \times 8 + 1$ ✓.`], retenir: '<p>Commencer par les plus grands modules rend la substitution plus courte.</p>' },
    'non-premiers': { but: '<p>Traiter le cas où le théorème chinois ne s’applique pas directement.</p>', methode: R`<p>Condition de compatibilité modulo $m \wedge n$, puis substitution.</p>`, etapes: [R`$x \equiv 5 \pmod{12}$ impose $x \equiv 5 \pmod 6$, et $x \equiv 11 \pmod{18}$ impose $x \equiv 5 \pmod 6$ : compatible.`, R`Dans $12t \equiv 6 \pmod{18}$, je divise tout par $6$, module compris.`, R`Le résultat est modulo le PPCM : $36$, et non $216$.`, R`Paramètre : je n'écris la condition qu'après avoir résolu $2x \equiv 1$.`], retenir: R`<p>« Des solutions $\iff a \equiv b \pmod{m \wedge n}$ » : la solution est alors unique modulo $m \vee n$.</p>` },
    'panier': { but: '<p>Traduire un énoncé en congruences.</p>', methode: '<p>Une condition par phrase, puis je regroupe celles qui ont le même reste.</p>', etapes: [R`« Il en reste un » par 2, 3, 4, 5, 6 : $x - 1$ est multiple de chacun, donc de leur PPCM.`, R`$2 \vee 3 \vee 4 \vee 5 \vee 6 = 60$. On ne multiplie pas les nombres : ils ne sont pas premiers entre eux.`, R`$60 \wedge 7 = 1$ : le théorème chinois s'applique.`, R`Vérification : $301 = 7 \times 43$.`], retenir: R`<p>$x \equiv r$ modulo plusieurs nombres $\iff x \equiv r$ modulo leur <b>PPCM</b>.</p>` },
    'carres-mod': { but: '<p>Montrer qu’une équation n’a pas de solution.</p>', methode: '<p>Je réduis modulo un entier bien choisi, pour lequel les carrés prennent peu de valeurs.</p>', etapes: [R`Tableau des carrés modulo $8$ : $0, 1, 4, 1, 0, 1, 4, 1$.`, R`Je passe en revue les sommes selon le nombre de $4$.`, R`Pour $x^2 - 5y^2$, le module $5$ fait disparaître $y$.`, R`Carrés modulo $5$ : $0, 1, 4, 4, 1$. Le reste $3$ n'y est pas.`], retenir: R`<p>Modules à essayer : $3$, $4$, $8$, ou un coefficient de l'équation. Une contradiction modulo <b>un seul</b> $n$ suffit.</p>` }
  };

  /* ------------------------------------------------------------------ */
  const redPuiss = (a, n) => { const L = []; let x = 1; for (let k = 1; k <= 40; k++) { x = mod(x * a, n); L.push(x); if (x === 1) return { k, L }; } return null; };
  const generateurs = {
    bezpoly: { title: 'Bézout pour deux polynômes', diff: 2, make(r) {
      const G = r.pick([[1], [1], [1, 1], [-1, 1], [1, 0, 1], [2, 1]]), l = () => [r.int(-2, 2), 1]; let e, t = 0;
      do { e = bezPoly(l(), [r.int(-2, 2), r.pick([1, 1, 2, -1])], l(), G); } while (Math.max(...e.A.concat(e.B, e.V).map(Math.abs)) > 12 && ++t < 200);
      const { A, B, U, V } = e;
      return { enonce: R`<p>Soient $A = ${P(A)}$ et $B = ${P(B)}$. Calcule $A \wedge B$ et trouve deux polynômes $U, V$ tels que $AU + BV = A \wedge B$.</p>`,
        correction: R`<p>Algorithme d'Euclide :</p>$$${e.div}$$<p>Donc $A \wedge B = ${P(G)}$. En remontant :</p>$$${e.rem}$$<p>$U = ${P(U)}$ et $V = ${P(V)}$.</p>`,
        detail: { but: '<p>Euclide et Bézout dans $\\R[X]$.</p>', methode: '<p>Je divise suivant les puissances décroissantes, en n’oubliant pas d’écrire les termes nuls.</p>', etapes: [R`$A$ divisé par $B$ : le reste $${P(e.R1)}$ a un degré strictement plus petit que $B$.`, R`$B$ divisé par ce reste : nouveau reste $${P(G)}$.`, 'La division suivante tombe juste : ce reste est le PGCD (il est déjà unitaire).', R`Je remplace le premier reste par $A - QB$ et je regroupe les facteurs de $A$ et de $B$.`, R`Contrôle en $X = 1$ : $A(1)U(1) + B(1)V(1) = ${A.reduce((x, y) => x + y)} \times ${par(U.reduce((x, y) => x + y))} + ${par(B.reduce((x, y) => x + y))} \times ${par(V.reduce((x, y) => x + y))} = ${G.reduce((x, y) => x + y)}$.`], retenir: R`<p>$\deg U < \deg B$ et $\deg V < \deg A$ : un bon contrôle.</p>` },
        verif: () => { return P(padd(pmul(A, U), pmul(B, V))) === P(G) && G[G.length - 1] === 1 && e.R1.length < B.length && G.length < e.R1.length && U.length <= B.length; } };
    } },
    dioph: { title: 'Équation ax + by = c', diff: 1, make(r) {
      let a, b, g, c, m; do { g = r.pick([1, 1, 2, 3, 5]); a = g * r.int(7, 40); b = g * r.int(5, 35); m = ML.euclide(Math.max(a, b), Math.min(a, b)).length; } while (gcd(a, b) !== g || a <= b || m < 3 || m > 5);
      const impossible = g > 1 && r.chance(0.25); c = impossible ? g * r.int(1, 9) + r.int(1, g - 1) : g * r.int(2, 9);
      if (impossible) return { enonce: R`<p>Résous dans $\Z^2$ l'équation $${a}x + ${b}y = ${c}$.</p>`, correction: R`<p>$${a} \wedge ${b} = ${g}$. Pour tous $x, y \in \Z$, $${g}$ divise $${a}x + ${b}y$, mais $${g} \nmid ${c}$ : l'équation n'a <strong>aucune solution</strong>.</p>`, detail: { but: '<p>Penser à la condition d’existence.</p>', methode: R`<p>Je calcule $a \wedge b$ avant tout.</p>`, etapes: [R`$${a} = ${g} \times ${a / g}$ et $${b} = ${g} \times ${b / g}$.`, R`$${c} = ${g} \times ${Math.floor(c / g)} + ${c % g}$ : non divisible.`], retenir: '<p>Une ligne suffit : inutile de chercher Bézout.</p>' }, verif: () => { for (let x = 0; x < b; x++) if (mod(c - a * x, b) === 0) return false; return true; } };
      const A = a / g, B = b / g, C = c / g, t = remontee(A, B), x0 = t.u * C, y0 = t.v * C;
      return { enonce: R`<p>Résous dans $\Z^2$ l'équation $${a}x + ${b}y = ${c}$.</p>`,
        correction: R`<p>$${a} \wedge ${b} = ${g}$ ${g > 1 ? R`divise $${c}$ : l'équation équivaut à $${A}x + ${B}y = ${C}$.` : ': il y a des solutions.'}</p><p>Algorithme d'Euclide et remontée :</p>$$${euclideTex(A, B)}$$$$${remonteeTex(A, B)}$$
        <p>En multipliant par $${C}$, on obtient une solution particulière : $(x_0, y_0) = (${x0}, ${y0})$.</p>
        <p>Si $(x, y)$ est solution, $${A}(x${plus(-x0)}) = -${B}(y${plus(-y0)})$. Comme $${A} \wedge ${B} = 1$, le lemme de Gauss donne $x${plus(-x0)} = ${B}k$, puis $y${plus(-y0)} = -${A}k$. Réciproquement, ces couples conviennent :</p>$$(x, y) = (${x0} + ${B}k,\ ${y0} - ${A}k), \quad k \in \Z.$$`,
        detail: { but: '<p>Existence, solution particulière, solution générale.</p>', methode: '<p>PGCD, Bézout, puis Gauss.</p>', etapes: [R`PGCD : $${g}$, et $${c} = ${g} \times ${C}$.`, R`Bézout : $${comb2(t.u, A, t.v, B)} = 1$.`, R`Je multiplie les deux coefficients par $${C}$.`, 'Je soustrais l’équation et la solution particulière, et j’applique Gauss.', R`Plus petite solution avec $x \ge 0$ : $x = ${mod(x0, B)}$, $y = ${(C - A * mod(x0, B)) / B}$. C'est un autre point de départ possible.`], retenir: R`<p>$x$ varie de $\frac bd$ en $\frac bd$, et $y$ de $\frac ad$ en $\frac ad$ dans l'autre sens.</p>` },
        verif: () => { for (let k = -5; k <= 5; k++) if (a * (x0 + B * k) + b * (y0 - A * k) !== c) return false; let nb = 0; for (let x = 0; x < 6 * B; x++) if (mod(c - a * x, b) === 0) { nb++; if (mod(x - x0, B)) return false; } return nb === 6; } };
    } },
    puissance: { title: 'Reste d’une grande puissance', diff: 1, make(r) {
      let a, n, t; do { n = r.pick([7, 9, 10, 11, 13, 15, 17, 19, 20, 21, 23]); a = r.int(2, n - 2); t = gcd(a, n) === 1 ? redPuiss(a, n) : null; } while (!t || t.k < 3 || t.k > 11);
      const E = r.int(100, 3000), q = Math.floor(E / t.k), s = E % t.k, x = powMod(a, E, n), A = a + n * r.int(0, 5);
      return { enonce: R`<p>Quel est le reste de $${A}^{${E}}$ dans la division euclidienne par $${n}$ ?</p>`,
        correction: R`<p>${A !== a ? R`$${A} \equiv ${a} \pmod{${n}}$. ` : ''}Puissances successives de $${a}$ modulo $${n}$ : $${t.L.join(R`,\ `)}$. Donc $${a}^{${t.k}} \equiv 1$.</p><p>$${E} = ${t.k} \times ${q} + ${s}$, d'où $${A}^{${E}} \equiv (${a}^{${t.k}})^{${q}} \times ${a}^{${s}} \equiv ${a}^{${s}} \equiv ${x} \pmod{${n}}$. Le reste est <strong>$${x}$</strong>.</p>`,
        detail: { but: '<p>Réduire l’exposant.</p>', methode: '<p>Je calcule les puissances une par une, en réduisant à chaque étape, jusqu’à trouver $1$.</p>', etapes: [R`Base réduite : $${a}$.`, R`Chaque terme s'obtient en multipliant le précédent par $${a}$, puis en prenant le reste.`, R`$1$ apparaît à l'exposant $${t.k}$.`, R`Division de l'exposant : reste $${s}$, donc le résultat est ${s ? `le terme numéro $${s}$ de la liste` : '$1$'}.`], retenir: '<p>Si $-1$ apparaît à l’exposant $j$, alors $1$ apparaît à l’exposant $2j$ : on gagne la moitié du calcul.</p>' },
        verif: () => { let y = 1; for (let i = 0; i < E; i++) y = y * A % n; return y === x; } };
    } },
    lineaire: { title: 'Résoudre ax ≡ b (mod n)', diff: 1, make(r) {
      let n, a, g; do { g = r.pick([1, 1, 1, 2, 3, 4, 5]); n = g * r.int(7, 25); a = r.int(3, n - 2); } while (gcd(a, n) !== g || a === g);
      const bad = g > 1 && r.chance(0.3), b = bad ? g * r.int(0, Math.floor(n / g) - 1) + r.int(1, g - 1) : g * r.int(1, Math.floor(n / g) - 1);
      const A = a / g, N = n / g, B = b / g; const en = R`<p>Résous dans $\Z$ la congruence $${cg(a + 'x', b, n)}$.</p>`;
      const verif = s => () => { for (let x = 0; x < n; x++) if ((mod(a * x - b, n) === 0) !== (s !== null && mod(x, N) === s)) return false; return true; };
      if (bad) return { enonce: en, correction: R`<p>$${a} \wedge ${n} = ${g}$ ne divise pas $${b}$ : <strong>aucune solution</strong>.</p>`, detail: { but: '<p>Tester l’existence.</p>', methode: R`<p>$ax \equiv b \pmod n$ a des solutions si et seulement si $a \wedge n \mid b$.</p>`, etapes: [R`Si $x$ était solution, $${b} = ${a}x + ${n}y$ serait divisible par $${g}$.`, R`Or $${b} = ${g} \times ${Math.floor(b / g)} + ${b % g}$.`], retenir: '<p>Toujours calculer le PGCD en premier.</p>' }, verif: verif(null) };
      const i = invMod(A, N), s = mod(i * B, N), e = remontee(Math.max(A, N), Math.min(A, N));
      return { enonce: en,
        correction: R`<p>$${a} \wedge ${n} = ${g}$${g > 1 ? R` divise $${b}$ : on divise tout par $${g}$ et la congruence équivaut à $${cg(A + 'x', B, N)}$` : R` : il y a une unique solution modulo $${n}$`}.</p>${A === 1 ? '' : R`<p>Inverse de $${A}$ modulo $${N}$ : $${A} \times ${i} = ${A * i} = ${N} \times ${(A * i - 1) / N} + 1$, donc c'est $${i}$.</p>`}<p>$x \equiv ${i} \times ${B}${i * B === s ? ' = ' + s : ' = ' + i * B + ' \\equiv ' + s} \pmod{${N}}$.</p><p>Solutions : $x = ${s} + ${N}k$, $k \in \Z$.</p>`,
        detail: { but: '<p>Isoler $x$ en multipliant par un inverse.</p>', methode: '<p>PGCD, simplification, inverse, multiplication.</p>', etapes: [g > 1 ? R`Je divise $${a}$, $${b}$ et le module $${n}$ par $${g}$.` : 'Le PGCD vaut $1$ : pas de simplification.', A === 1 ? 'Le coefficient vaut déjà $1$.' : e.lignes.length ? R`Si l'inverse ne se voit pas, Bézout le donne : $${comb2(e.u, Math.max(A, N), e.v, Math.min(A, N))} = 1$.` : R`L'inverse se trouve en essayant les multiples de $${A}$.`, R`Je multiplie les deux membres par $${i}$ et je réduis.`, R`Vérification : $${a} \times ${s} = ${a * s}$, et $${a * s} - ${b} = ${a * s - b} = ${n} \times ${(a * s - b) / n}$.`], retenir: R`<p>${g > 1 ? 'Une classe modulo $' + N + '$, c’est $' + g + '$ classes modulo $' + n + '$.' : 'On ne « divise » jamais par $a$ : on multiplie par son inverse.'}</p>` }, verif: verif(s) };
    } },
    chinois: { title: 'Système de congruences', diff: 2, make(r) {
      const k = r.chance(0.6) ? 2 : 3; let ms; do { ms = r.sample([4, 5, 7, 8, 9, 11, 13, 15, 16, 17], k); } while (ms.some((m, i) => ms.some((n, j) => j > i && gcd(m, n) > 1)) || ms.reduce((x, y) => x * y) > 1500);
      ms.sort((x, y) => y - x); const as = ms.map(m => r.int(1, m - 1)), j = r.chance(0.6) ? k - 1 : -1; let c = 1; if (j >= 0) do { c = r.int(2, ms[j] - 1); } while (gcd(c, ms[j]) > 1);
      const d = j >= 0 ? mod(c * as[j], ms[j]) : 0;
      const lig = ms.map((m, i) => (i === j ? cg(c + 'x', d, m) : cg('x', as[i], m)));
      let x = as[0], M = ms[0]; const etapes = [];
      for (let i = 1; i < k; i++) { const m = ms[i], iv = invMod(M, m), rhs = mod(as[i] - x, m), t = mod(iv * rhs, m); etapes.push(R`$x = ${x} + ${M}t$. Modulo $${m}$ : $${mod(M, m) === 1 ? '' : mod(M, m)}t \equiv ${as[i]} - ${x} \equiv ${rhs}$${mod(M, m) === 1 ? '' : R`. L'inverse de $${mod(M, m)}$ est $${iv}$`}, donc $t \equiv ${t} \pmod{${m}}$ et $x \equiv ${x} + ${M} \times ${t} = ${x + M * t} \pmod{${M * m}}$.`); x += M * t; M *= m; }
      const X = x, N = M;
      return { enonce: R`<p>Résous dans $\Z$ le système</p>$$\begin{cases} ${lig.join(R` \\ `)} \end{cases}$$`,
        correction: (j >= 0 ? R`<p>On isole $x$ : $${c} \times ${invMod(c, ms[j])} \equiv 1 \pmod{${ms[j]}}$, donc $${lig[j]}$ équivaut à $${cg('x', as[j], ms[j])}$.</p>` : '') + R`<p>$${ms.join(', ')}$ sont premiers entre eux${k > 2 ? ' deux à deux' : ''} : d'après le théorème des restes chinois, il y a une unique solution modulo $${N}$.</p>` + etapes.map(e => '<p>' + e + '</p>').join('') + R`<p>Solutions : <strong>$x \equiv ${X} \pmod{${N}}$</strong>.</p>`,
        detail: { but: '<p>Réunir toutes les congruences en une seule.</p>', methode: '<p>Je paramètre les solutions de la première ligne, et je remplace dans la suivante.</p>', etapes: [j >= 0 ? R`D'abord, chaque ligne sous la forme $x \equiv \dots$ : je multiplie par un inverse.` : R`Toutes les lignes sont déjà de la forme $x \equiv \dots$.`, 'Je vérifie que les modules sont premiers entre eux deux à deux, et je cite le théorème.', ...etapes, R`Vérification : ${ms.map((m, i) => R`$${X} = ${m} \times ${Math.floor(X / m)} + ${as[i]}$`).join(', ')}.`], retenir: R`<p>Avec la formule : si $mu + nv = 1$, $x_0 = a\,nv + b\,mu$. Les deux méthodes donnent la même classe.</p>` },
        verif: () => { const s = []; for (let y = 0; y < N; y++) if (ms.every((m, i) => (i === j ? mod(c * y - d, m) : mod(y - as[i], m)) === 0)) s.push(y); return s.length === 1 && s[0] === X; } };
    } }
  };

  /* ------------------------------------------------------------------ */
  const methodes = [
    { title: 'PGCD et Bézout de polynômes', gen: 'bezpoly', cas: R`Deux polynômes $A$ et $B$`, debut: R`<b>Je divise celui de plus grand degré par l'autre</b>, puis j'enchaîne.`, etapes: ['Poser les divisions en écrivant les termes nuls.', 'S’arrêter au reste nul ; rendre unitaire le reste précédent.', 'Remonter en gardant les quotients entre parenthèses.', 'Contrôler en évaluant en $0$ et en $1$.'],
      exemple: { enonce: R`<p>$A = X^2 + 1$ et $B = X$.</p>`, solution: R`<p>$X^2 + 1 = X \times X + 1$ : $A \wedge B = 1$ et $1 = 1 \times A - X \times B$.</p>` }, pieges: ['Oublier un terme nul dans la division posée.', 'Annoncer un PGCD non unitaire.'] },
    { title: 'Résoudre ax + by = c dans ℤ²', gen: 'dioph', cas: R`Une équation linéaire à deux inconnues entières`, debut: R`<b>Je calcule $d = a \wedge b$ et je teste $d \mid c$.</b>`, etapes: [R`Simplifier par $d$.`, 'Bézout, puis multiplier pour obtenir une solution particulière.', 'Soustraire, appliquer Gauss.', 'Écrire toutes les solutions et vérifier une valeur de $k$.'],
      exemple: { enonce: R`<p>$4x + 6y = 10$.</p>`, solution: R`<p>$2x + 3y = 5$, solution évidente $(1, 1)$ : solutions $(1 + 3k, 1 - 2k)$.</p>` }, pieges: ['S’arrêter à la solution particulière.', R`Écrire $x_0 + kb$ sans avoir divisé par $d$ : on perd des solutions.`] },
    { title: 'Résoudre une congruence linéaire', gen: 'lineaire', cas: R`$ax \equiv b \pmod n$`, debut: R`<b>Je calcule $a \wedge n$.</b>`, etapes: [R`S'il ne divise pas $b$ : pas de solution.`, R`Sinon diviser $a$, $b$ et $n$.`, R`Multiplier par l'inverse de $a$.`],
      exemple: { enonce: R`<p>$8x \equiv 4 \pmod{12}$.</p>`, solution: R`<p>PGCD $4$ : $2x \equiv 1 \pmod 3$, donc $x \equiv 2 \pmod 3$.</p>` }, pieges: ['Diviser sans toucher au module.'] },
    { title: 'Résoudre un système de congruences', gen: 'chinois', cas: 'Plusieurs restes imposés au même entier', debut: R`<b>Je mets chaque ligne sous la forme $x \equiv a_i \pmod{n_i}$</b> et je vérifie les modules.`, etapes: ['Modules premiers entre eux : citer le théorème chinois.', R`Écrire $x = a_1 + n_1t$ et remplacer dans la ligne suivante.`, R`Trouver $t$ modulo $n_2$, puis $x$ modulo $n_1n_2$.`, 'Vérifier dans chaque ligne.'],
      exemple: { enonce: R`<p>$x \equiv 1 \pmod 4$, $x \equiv 2 \pmod 3$.</p>`, solution: R`<p>$x = 1 + 4t$, $1 + t \equiv 2 \pmod 3$, $t = 1$ : $x \equiv 5 \pmod{12}$.</p>` }, pieges: ['Intervertir les coefficients dans la formule.', 'Donner une solution sans préciser le module.'] },
    { title: 'Reste d’une puissance, divisibilité pour tout n', gen: 'puissance', cas: R`$a^N$ avec un exposant énorme, ou variable`, debut: R`<b>Je cherche $k$ tel que $a^k \equiv \pm1$.</b>`, etapes: ['Réduire la base.', 'Calculer les premières puissances.', R`Diviser l'exposant par $k$.`],
      exemple: { enonce: R`<p>Chiffre des unités de $3^{2026}$.</p>`, solution: R`<p>Modulo $10$ : $3^2 \equiv -1$, $3^4 \equiv 1$ et $2026 = 4 \times 506 + 2$ : $3^2 = 9$.</p>` }, pieges: [R`Réduire l'exposant modulo $n$.`] }
  ];
  const plan = { etapes: [
    { titre: 'Mettre en équation', faire: R`Traduire en <b>$ax + by = c$</b> ou en <b>congruences</b>.`, questions: ['Combien d’inconnues entières ?', 'Quels sont les modules ?'] },
    { titre: 'Tester l’existence', faire: R`Un <b>PGCD</b> décide : $a \wedge b \mid c$, $a \wedge n \mid b$, $a \equiv b \pmod{m \wedge n}$.` },
    { titre: 'Trouver une solution', faire: R`<b>Bézout</b>, inverse modulo $n$, ou solution évidente.` },
    { titre: 'Les trouver toutes', faire: R`<b>Gauss</b> pour $ax + by = c$, unicité modulo $mn$ pour un système.` },
    { titre: 'Vérifier', faire: 'Remplacer dans l’équation de départ, et relire la question (solutions positives ? la plus petite ?).' }
  ] };
  const reperes = [
    { etape: 1, si: '« Il en reste… », « le reste est… »', alors: R`Une congruence $x \equiv r \pmod n$.` },
    { etape: 1, si: 'Dernier chiffre, deux derniers chiffres', alors: R`Travailler modulo $10$, modulo $100$.` },
    { etape: 1, si: R`$n \mid$ une expression en $n$ avec des puissances`, alors: 'Tout réduire modulo le diviseur ; ramener chaque terme à la même puissance.' },
    { etape: 2, si: R`Montrer qu'une équation n'a <b>pas</b> de solution`, alors: R`La réduire modulo un petit entier ($3$, $4$, $5$, $8$).`, ex: R`<p>$x^2 = 3y + 2$ : modulo $3$, un carré vaut $0$ ou $1$, jamais $2$.</p>` },
    { etape: 2, si: 'Modules non premiers entre eux', alors: 'Comparer les seconds membres modulo le PGCD des modules.' },
    { etape: 3, si: R`Le même reste $r$ modulo plusieurs nombres`, alors: R`$x \equiv r$ modulo leur PPCM.` },
    { etape: 3, si: R`Un reste $n - 1$`, alors: R`L'écrire $-1$ : les calculs deviennent faciles.`, ex: R`<p>$10^{35} \pmod{11}$ : $(-1)^{35} = -1 \equiv 10$.</p>` },
    { etape: 3, si: R`Reste d'une division par $(X - a)(X - b)$`, alors: R`Poser $R = \alpha X + \beta$ et évaluer en $a$ et $b$.` },
    { etape: 4, si: R`$a'(x - x_0) = -b'(y - y_0)$`, alors: R`Gauss, en citant $a' \wedge b' = 1$.` },
    { etape: 4, si: R`Montrer que deux polynômes de Bézout sont uniques`, alors: R`Imposer $\deg U < \deg B$ et utiliser Gauss puis les degrés.` },
    { etape: 5, si: '« Positif », « au minimum »', alors: R`Encadrer $k$ à la fin, jamais au début.` }
  ];

  L2.chapter('arith-groupes', 'congruences', {
    intro: '<p>Bézout et Gauss au travail : d’abord dans <b>K[X]</b>, où tout se passe comme dans ℤ, puis pour résoudre les équations <b>ax + by = c</b>, les <b>congruences</b> et les systèmes du <b>théorème des restes chinois</b>, présents dans presque tous les examens.</p>',
    cours, fiche, exercices, details, generateurs, methodes, plan, reperes
  });
})();
