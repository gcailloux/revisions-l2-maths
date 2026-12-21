/* Arithmétique et Groupes — Chapitre 1 : Arithmétique dans Z */
(function () {
  'use strict';
  const R = String.raw;
  const { gcd, lcm, egcd, factor, factorTex, euclideTex, remontee, remonteeTex, comb2, divisors, mod } = ML;
  const tab = (tete, lignes) => '<table class="t"><tr>' + tete.map(x => '<th>' + x + '</th>').join('') + '</tr>' + lignes.map(l => '<tr>' + l.map(x => '<td>' + x + '</td>').join('') + '</tr>').join('') + '</table>';
  const liste = l => (l.length > 1 ? l.slice(0, -1).join(', ') + ' et ' + l[l.length - 1] : l.join(''));

  /* ------------------------------------------------------------------ */
  const cours = [
    { t: 'h', title: 'Divisibilité et division euclidienne' },
    { t: 'def', title: 'divisibilité', body: R`
      <p>Soient $a, b \in \Z$. On dit que <strong>$a$ divise $b$</strong>, et on note $a \mid b$, s'il existe $k \in \Z$ tel que $b = ka$. On dit aussi que $a$ est un <strong>diviseur</strong> de $b$, ou que $b$ est un <strong>multiple</strong> de $a$.</p>` },
    { t: 'rem', body: R`
      <ul>
        <li>$1$ et $-1$ divisent tous les entiers. Tout entier divise $0$, mais $0$ ne divise que $0$.</li>
        <li>« $a \mid b$ » est une <strong>phrase</strong> (vraie ou fausse) ; « $\frac ba$ » est un nombre. On évite les fractions : on écrit $b = ka$.</li>
      </ul>` },
    { t: 'prop', title: 'règles de calcul', body: R`
      <p>Soient $a, b, c, d \in \Z$.</p>
      <ol>
        <li>Si $a \mid b$ et $b \mid c$, alors $a \mid c$.</li>
        <li>Si $d \mid a$ et $d \mid b$, alors $d \mid au + bv$ <strong>pour tous</strong> $u, v \in \Z$.</li>
        <li>Si $a \mid b$ et $b \neq 0$, alors $|a| \le |b|$.</li>
        <li>Si $a \mid b$ et $b \mid a$, alors $a = b$ ou $a = -b$.</li>
      </ol>`,
      proof: R`<p>1. $b = ka$ et $c = \ell b$ donnent $c = (\ell k)a$.</p><p>2. $a = kd$ et $b = \ell d$ donnent $au + bv = (ku + \ell v)d$.</p><p>3. $b = ka$ avec $k \ne 0$, donc $|k| \ge 1$ et $|b| = |k||a| \ge |a|$.</p><p>4. Si $a = 0$, alors $b = 0$. Sinon $b \neq 0$, et le point 3 dans les deux sens donne $|a| = |b|$.</p>` },
    { t: 'thm', title: 'division euclidienne', body: R`
      <p>Soient $a \in \Z$ et $b \in \Z$ avec $b \neq 0$. Il existe un <strong>unique</strong> couple $(q, r) \in \Z^2$ tel que</p>
      $$a = bq + r \qquad \text{et} \qquad 0 \le r < |b|.$$
      <p>$q$ est le <strong>quotient</strong>, $r$ le <strong>reste</strong>. On a $b \mid a$ si et seulement si $r = 0$.</p>`,
      proof: R`<p><em>Existence</em>, pour $b > 0$ : soit $q$ le plus grand entier tel que $bq \le a$ (il existe : $q = \lfloor a/b \rfloor$). Alors $bq \le a < b(q + 1)$, donc $r = a - bq$ vérifie $0 \le r < b$. Pour $b < 0$, on divise $a$ par $-b$ et on change $q$ en $-q$.</p>
      <p><em>Unicité</em> : si $bq + r = bq' + r'$, alors $b(q - q') = r' - r$ avec $|r' - r| < |b|$. Un multiple de $b$ strictement plus petit que $|b|$ en valeur absolue est nul : $r = r'$, puis $q = q'$.</p>` },
    { t: 'warn', body: R`<p>Le reste est toujours <strong>positif ou nul</strong>, même si $a < 0$ : $-17 = 5 \times (-4) + 3$. L'écriture $-17 = 5 \times (-3) - 2$ n'est <strong>pas</strong> une division euclidienne.</p>` },

    { t: 'h', title: 'PGCD, algorithme d’Euclide, identité de Bézout' },
    { t: 'def', title: 'PGCD', body: R`
      <p>Soient $a, b \in \Z$ non tous deux nuls. Leur <strong>PGCD</strong>, noté $a \wedge b$ (ou $\mathrm{pgcd}(a, b)$), est le plus grand entier qui divise à la fois $a$ et $b$. On pose $0 \wedge 0 = 0$.</p>
      <p>En particulier $a \wedge b \ge 0$, $a \wedge b = |a| \wedge |b|$ et $a \wedge 0 = |a|$.</p>` },
    { t: 'lem', title: 'à la base de l’algorithme', body: R`<p>Pour tous $a, b, q \in \Z$ : $\;a \wedge b = b \wedge (a - bq)$.</p>`,
      proof: R`<p>Si $d$ divise $a$ et $b$, il divise $b$ et $a - bq$. Réciproquement, si $d$ divise $b$ et $a - bq$, il divise $a = (a - bq) + bq$. Les deux couples ont les mêmes diviseurs communs, donc le même plus grand.</p>` },
    { t: 'algo', title: 'Algorithme d’Euclide', body: R`
      <p>Pour $a \ge b > 0$, on divise $a$ par $b$, puis $b$ par le reste, puis ce reste par le suivant, et ainsi de suite jusqu'à un reste nul. <strong>Le PGCD est le dernier reste non nul.</strong></p>
      <p>Exemple avec $252$ et $198$ :</p>
      $$${euclideTex(252, 198)}$$
      <p>Donc $252 \wedge 198 = 18$.</p>`,
      proof: R`<p>D'après le lemme, le PGCD de deux termes consécutifs ne change pas d'une ligne à l'autre. Les restes sont des entiers positifs strictement décroissants : on arrive à $0$, et $g \wedge 0 = g$.</p>` },
    { t: 'thm', title: 'identité de Bézout', body: R`<p>Pour tous $a, b \in \Z$, il existe $u, v \in \Z$ tels que</p>$$au + bv = a \wedge b.$$`,
      proof: R`<p>Chaque reste de l'algorithme d'Euclide est une combinaison entière de $a$ et $b$ : c'est vrai pour $a$ et $b$, et si $r_{k-1}$ et $r_k$ le sont, alors $r_{k+1} = r_{k-1} - q r_k$ l'est aussi. Le dernier reste non nul, qui est le PGCD, est donc de la forme $au + bv$. Les cas où $a$ ou $b$ est négatif ou nul s'en déduisent en changeant des signes.</p>` },
    { t: 'meth', title: 'Trouver u et v : la remontée', body: R`
      <p>On part de l'avant-dernière division et on remplace chaque reste par son expression, <strong>sans jamais effectuer les produits qui contiennent un reste</strong>. Pour $252$ et $198$ :</p>
      $$${remonteeTex(252, 198)}$$
      <p>On vérifie : $${comb2(remontee(252, 198).u, 252, remontee(252, 198).v, 198)} = ${252 * remontee(252, 198).u} - ${-198 * remontee(252, 198).v} = 18$.</p>
      <p>Le couple $(u, v)$ n'est <strong>pas unique</strong> : $(u + 198k, v - 252k)$ convient aussi.</p>` },
    { t: 'cor', title: 'diviseurs communs', body: R`<p>$d$ divise $a$ et $b$ <strong>si et seulement si</strong> $d$ divise $a \wedge b$.</p>`,
      proof: R`<p>Si $d$ divise $a$ et $b$, il divise $au + bv = a \wedge b$. La réciproque vient de la transitivité.</p>` },
    { t: 'prop', body: R`<p>Pour tous $a, b, c \in \Z$ : $\;(ca) \wedge (cb) = |c|\,(a \wedge b)$.</p>`,
      proof: R`<p>Prenons $c > 0$ et posons $g = a \wedge b$. L'entier $cg$ divise $ca$ et $cb$, donc il divise $D = (ca) \wedge (cb)$. Et $D$ divise $cau + cbv = cg$. Deux entiers positifs qui se divisent mutuellement sont égaux.</p>` },

    { t: 'h', title: 'Entiers premiers entre eux, lemme de Gauss, PPCM' },
    { t: 'def', body: R`<p>$a$ et $b$ sont <strong>premiers entre eux</strong> si $a \wedge b = 1$, c'est-à-dire si leurs seuls diviseurs communs sont $1$ et $-1$.</p>` },
    { t: 'thm', title: 'théorème de Bézout', body: R`$$a \wedge b = 1 \iff \exists\, u, v \in \Z, \quad au + bv = 1.$$`,
      proof: R`<p>($\Rightarrow$) C'est l'identité de Bézout. ($\Leftarrow$) Un diviseur commun de $a$ et $b$ divise $au + bv = 1$ : c'est $\pm 1$.</p>` },
    { t: 'warn', body: R`<p>L'équivalence n'est vraie que pour $1$. Si $au + bv = 6$, on sait seulement que $a \wedge b$ <strong>divise</strong> $6$. Par exemple $5 \times 2 - 4 \times 1 = 6$ alors que $5 \wedge 4 = 1$.</p>` },
    { t: 'prop', title: 'se ramener à des entiers premiers entre eux', body: R`<p>Si $g = a \wedge b \neq 0$, on peut écrire $a = ga'$ et $b = gb'$ avec $a' \wedge b' = 1$.</p>`,
      proof: R`<p>$g = (ga') \wedge (gb') = g\,(a' \wedge b')$, et on simplifie par $g \ne 0$.</p>` },
    { t: 'thm', title: 'lemme de Gauss', body: R`<p>Si $a \mid bc$ et $a \wedge b = 1$, alors $a \mid c$.</p>`,
      proof: R`<p>Soient $u, v$ tels que $au + bv = 1$. En multipliant par $c$ : $c = a(uc) + (bc)v$. L'entier $a$ divise les deux termes, donc il divise $c$.</p>` },
    { t: 'cor', body: R`
      <ol>
        <li>Si $a \mid c$, $b \mid c$ et $a \wedge b = 1$, alors $ab \mid c$.</li>
        <li>Si $a \wedge b = 1$ et $a \wedge c = 1$, alors $a \wedge (bc) = 1$.</li>
      </ol>`,
      proof: R`<p>1. $c = ka$, et $b \mid ka$ avec $b \wedge a = 1$ : par Gauss, $b \mid k$. Donc $k = \ell b$ et $c = \ell ab$.</p><p>2. $au + bv = 1$ et $au' + cv' = 1$. En multipliant ces égalités : $a(\dots) + bc\,(vv') = 1$, et on conclut avec Bézout.</p>` },
    { t: 'warn', body: R`<p>L'hypothèse « premiers entre eux » est indispensable : $6 \mid 12$ et $4 \mid 12$, mais $24 \nmid 12$. De même $6 \mid 4 \times 3$ sans que $6$ divise $4$ ni $3$.</p>` },
    { t: 'def', title: 'PPCM', body: R`<p>Soient $a, b$ non nuls. Leur <strong>PPCM</strong>, noté $a \vee b$, est le plus petit entier strictement positif qui est à la fois multiple de $a$ et de $b$.</p>` },
    { t: 'prop', body: R`
      <p>Pour $a, b$ non nuls :</p>
      $$(a \wedge b)(a \vee b) = |ab|,$$
      <p>et un entier $m$ est multiple de $a$ et de $b$ <strong>si et seulement si</strong> $a \vee b$ divise $m$.</p>`,
      proof: R`<p>On suppose $a, b > 0$ et on écrit $a = ga'$, $b = gb'$ avec $a' \wedge b' = 1$. Posons $M = ga'b'$ : c'est un multiple commun. Soit $m$ un multiple commun : $m = ga'k$, et $gb' \mid ga'k$ donne $b' \mid a'k$, donc $b' \mid k$ par Gauss. Ainsi $M \mid m$. Le plus petit multiple commun positif est donc $M$, et $gM = ga' \times gb' = ab$.</p>` },

    { t: 'h', title: 'Nombres premiers et décomposition' },
    { t: 'def', body: R`<p>Un entier $p \ge 2$ est <strong>premier</strong> si ses seuls diviseurs positifs sont $1$ et $p$. ($1$ n'est pas premier.)</p>` },
    { t: 'prop', body: R`
      <ol>
        <li>Si $p$ est premier et ne divise pas $a$, alors $p \wedge a = 1$.</li>
        <li><strong>Lemme d'Euclide</strong> : si $p$ est premier et $p \mid ab$, alors $p \mid a$ ou $p \mid b$.</li>
        <li>Tout entier $n \ge 2$ a un diviseur premier. S'il n'est pas premier, il en a un qui vérifie $p \le \sqrt n$.</li>
      </ol>`,
      proof: R`<p>1. $p \wedge a$ divise $p$ : c'est $1$ ou $p$, et ce n'est pas $p$ puisque $p \nmid a$.</p><p>2. Si $p \nmid a$, alors $p \wedge a = 1$ et Gauss donne $p \mid b$.</p><p>3. Soit $p$ le plus petit diviseur de $n$ supérieur ou égal à $2$ : un diviseur de $p$ divise aussi $n$, donc $p$ est premier. Si $n$ n'est pas premier, $n = pm$ avec $m \ge p$ (car $m \geq 2$ divise $n$), donc $n \ge p^2$.</p>` },
    { t: 'thm', title: 'Euclide', body: R`<p>Il existe une infinité de nombres premiers.</p>`,
      proof: R`<p>Supposons qu'il n'y en ait qu'un nombre fini, $p_1, \dots, p_n$. L'entier $N = p_1p_2 \cdots p_n + 1 \ge 2$ a un diviseur premier, qui est l'un des $p_i$. Il divise alors $N - p_1 \cdots p_n = 1$ : absurde.</p>` },
    { t: 'thm', title: 'théorème fondamental de l’arithmétique', body: R`<p>Tout entier $n \ge 2$ s'écrit</p>$$n = p_1^{\alpha_1} p_2^{\alpha_2} \cdots p_k^{\alpha_k}$$<p>avec $p_1 < \dots < p_k$ premiers et $\alpha_i \ge 1$. Cette écriture est <strong>unique</strong>.</p>`,
      proof: R`<p><em>Existence</em>, par récurrence forte : $n$ est premier, ou $n = ab$ avec $2 \le a, b < n$, qui sont des produits de nombres premiers.</p><p><em>Unicité</em> : si $p_1 \cdots p_r = q_1 \cdots q_s$ (facteurs premiers, avec répétition), alors $p_1$ divise l'un des $q_j$ par le lemme d'Euclide, donc lui est égal. On simplifie et on recommence.</p>` },
    { t: 'def', title: 'valuation', body: R`<p>Pour $p$ premier et $n \neq 0$, la <strong>valuation</strong> $v_p(n)$ est l'exposant de $p$ dans la décomposition de $|n|$ : c'est le plus grand $k$ tel que $p^k \mid n$. Elle vaut $0$ si $p \nmid n$.</p>` },
    { t: 'prop', title: 'tout lire sur les exposants', body: R`
      <p>Soient $a, b \ge 1$. Pour tout nombre premier $p$ :</p>
      <ul>
        <li>$v_p(ab) = v_p(a) + v_p(b)$ ;</li>
        <li>$a \mid b$ si et seulement si $v_p(a) \le v_p(b)$ <strong>pour tout</strong> $p$ ;</li>
        <li>$v_p(a \wedge b) = \min(v_p(a), v_p(b))$ et $v_p(a \vee b) = \max(v_p(a), v_p(b))$.</li>
      </ul>
      <p>L'entier $n = p_1^{\alpha_1} \cdots p_k^{\alpha_k}$ a exactement $(\alpha_1 + 1)(\alpha_2 + 1) \cdots (\alpha_k + 1)$ diviseurs positifs.</p>`,
      proof: R`<p>Le premier point vient de l'unicité de la décomposition. Si $b = ka$, alors $v_p(b) = v_p(k) + v_p(a) \ge v_p(a)$ ; réciproquement, si les inégalités ont lieu, $k = \prod p^{v_p(b) - v_p(a)}$ est un entier et $b = ka$. Les formules du PGCD et du PPCM s'en déduisent. Un diviseur positif de $n$ correspond au choix, pour chaque $i$, d'un exposant entre $0$ et $\alpha_i$.</p>` },
    { t: 'ex', body: R`
      <p>$360 = 2^3 \times 3^2 \times 5$ et $84 = 2^2 \times 3 \times 7$. Donc $360 \wedge 84 = 2^2 \times 3 = 12$ et $360 \vee 84 = 2^3 \times 3^2 \times 5 \times 7 = 2520$. Le nombre $360$ a $4 \times 3 \times 2 = 24$ diviseurs positifs.</p>` },
    { t: 'meth', title: 'Quelle méthode pour le PGCD ?', body: R`<p>Petits nombres, ou nombres faciles à factoriser : la décomposition. Sinon, ou si l'on a besoin de $u$ et $v$ : l'algorithme d'Euclide, qui est très rapide même pour de très grands nombres.</p>` }
  ];

  /* ------------------------------------------------------------------ */
  const fiche = [
    { part: '1. Divisibilité' },
    { k: 'def', t: 'Divisibilité', hyp: R`$a \mid b \iff \exists k \in \Z,\ b = ka$`, concl: [R`$d \mid a$ et $d \mid b \Rightarrow$ <u>$d \mid au + bv$ pour tous $u, v$</u>`, R`$a \mid b$ et $b \ne 0 \Rightarrow |a| \le |b|$`] },
    { k: 'thm', t: 'Division euclidienne', prio: true, hyp: R`$a \in \Z$, $b \neq 0$`, concl: [R`Unique $(q, r)$ avec $a = bq + r$ et <u>$0 \le r < |b|$</u>`, R`Attention aux négatifs : $-17 = 5 \times (-4) + 3$`] },
    { part: '2. PGCD et Bézout' },
    { k: 'thm', t: 'Algorithme d’Euclide', prio: true, hyp: R`$a \wedge b = b \wedge (a - bq)$`, concl: [R`PGCD = <u>dernier reste non nul</u>`, R`En remontant : $u, v$ tels que <u>$au + bv = a \wedge b$</u>`] },
    { k: 'thm', t: 'Théorème de Bézout', prio: true, hyp: R`$a \wedge b = 1 \iff \exists\, u, v,\ au + bv = 1$`, concl: [R`Équivalence <u>seulement pour $1$</u> : $au + bv = d$ donne $a \wedge b \mid d$`, R`$a = ga'$, $b = gb'$ avec $g = a \wedge b$ : alors $a' \wedge b' = 1$`] },
    { part: '3. Gauss et PPCM' },
    { k: 'thm', t: 'Lemme de Gauss', prio: true, hyp: R`$a \mid bc$ et <u>$a \wedge b = 1$</u>`, concl: [R`$a \mid c$`], b: R`Preuve : multiplier $au + bv = 1$ par $c$.` },
    { k: 'cor', t: 'Conséquence', prio: true, hyp: R`$a \mid c$, $b \mid c$ et <u>$a \wedge b = 1$</u>`, concl: [R`$ab \mid c$`] },
    { k: 'prop', t: 'PPCM', concl: [R`$(a \wedge b)(a \vee b) = |ab|$`, R`$a \mid m$ et $b \mid m \iff a \vee b \mid m$`] },
    { part: '4. Nombres premiers' },
    { k: 'prop', t: 'Lemme d’Euclide', hyp: R`<u>$p$ premier</u>, $p \mid ab$`, concl: [R`$p \mid a$ ou $p \mid b$`] },
    { k: 'thm', t: 'Décomposition', prio: true, hyp: R`$n = p_1^{\alpha_1} \cdots p_k^{\alpha_k}$, unique`, concl: [R`$a \mid b \iff v_p(a) \le v_p(b)$ pour tout $p$`, R`PGCD : <u>min</u> des exposants ; PPCM : <u>max</u>`, R`Nombre de diviseurs : $(\alpha_1 + 1) \cdots (\alpha_k + 1)$`, R`$n$ non premier $\Rightarrow$ un facteur premier $\le \sqrt n$`] }
  ];

  /* ------------------------------------------------------------------ */
  const exercices = [
    { id: 'vraifaux', title: 'Vrai ou faux ?', diff: 1,
      enonce: R`<p>Démontre chaque affirmation, ou donne un contre-exemple ($a, b, c, d \in \Z$).</p><ol><li>Si $a \mid b$ et $a \mid c$, alors $a^2 \mid bc$.</li><li>Si $a \mid b + c$, alors $a \mid b$ ou $a \mid c$.</li><li>Si $a \mid b + c$ et $a \mid b - c$, alors $a \mid 2b$.</li><li>Si $a \mid c$ et $b \mid c$, alors $ab \mid c$.</li><li>Si $a^2 \mid b^2$, alors $a \mid b$.</li></ol>`,
      indication: R`<p>5. Pense aux valuations.</p>`,
      correction: R`<ol><li><strong>Vrai.</strong> $b = ka$ et $c = \ell a$ : $bc = k\ell a^2$.</li><li><strong>Faux.</strong> $2 \mid 1 + 1$.</li><li><strong>Vrai.</strong> $a$ divise la somme $(b + c) + (b - c) = 2b$.</li><li><strong>Faux.</strong> $a = b = c = 2$. C'est vrai si $a \wedge b = 1$.</li><li><strong>Vrai.</strong> Si $b = 0$, c'est clair ; sinon $a \ne 0$ et, pour tout $p$ premier, $2v_p(a) \le 2v_p(b)$, donc $v_p(a) \le v_p(b)$.</li></ol>` },
    { id: 'euclide', title: 'Euclide et Bézout', diff: 1, gen: 'bezout',
      enonce: R`<ol><li>Calcule $391 \wedge 299$ par l'algorithme d'Euclide.</li><li>Trouve $u, v \in \Z$ tels que $391u + 299v = 391 \wedge 299$.</li><li>Déduis-en le PPCM de $391$ et $299$, puis leurs décompositions en facteurs premiers.</li></ol>`,
      correction: R`<p>1. $$${euclideTex(391, 299)}$$ Le dernier reste non nul est $23$ : $391 \wedge 299 = 23$.</p>
        <p>2. $$${remonteeTex(391, 299)}$$ Donc $u = ${remontee(391, 299).u}$ et $v = ${remontee(391, 299).v}$.</p>
        <p>3. $391 = 23 \times 17$ et $299 = 23 \times 13$, où $13$, $17$ et $23$ sont premiers. Donc $391 \vee 299 = \frac{391 \times 299}{23} = 17 \times 299 = 5083$.</p>` },
    { id: 'param', title: 'PGCD dépendant d’un entier n', diff: 2, gen: 'pgcdn',
      enonce: R`<p>Pour $n \in \N$, on pose $a_n = 5n + 3$ et $b_n = 2n - 1$.</p><ol><li>Montre que $a_n \wedge b_n$ divise $11$.</li><li>Détermine $a_n \wedge b_n$ selon $n$.</li><li>Pour quels $n$ la fraction $\frac{5n + 3}{2n - 1}$ est-elle un entier ?</li></ol>`,
      indication: R`<p>1. Cherche une combinaison de $a_n$ et $b_n$ où $n$ disparaît.</p>`,
      correction: R`<p>1. $2a_n - 5b_n = 6 + 5 = 11$ : tout diviseur commun de $a_n$ et $b_n$ divise $11$.</p>
        <p>2. Le PGCD vaut $1$ ou $11$. Il vaut $11$ si et seulement si $11$ divise $a_n$ et $b_n$. Si $11 \mid 2n - 1$, alors $11 \mid 2n - 1 + 11 = 2(n + 5)$, donc $11 \mid n + 5$ par Gauss, c'est-à-dire que $n$ s'écrit $11k + 6$. Réciproquement, si $n = 11k + 6$ : $a_n = 55k + 33$ et $b_n = 22k + 11$ sont divisibles par $11$. Donc
        $$a_n \wedge b_n = \begin{cases} 11 & \text{si } n = 11k + 6, \\ 1 & \text{sinon.} \end{cases}$$</p>
        <p>3. Il faut $b_n \mid a_n$, c'est-à-dire $a_n \wedge b_n = |b_n|$, donc $|2n - 1| \in \{1, 11\}$ : $n = 0$, $n = 1$ ou $n = 6$ (dans $\N$). On vérifie : $\frac{3}{-1} = -3$, $\frac{8}{1} = 8$, $\frac{33}{11} = 3$.</p>` },
    { id: 'systemes', title: 'Retrouver deux entiers', diff: 2, gen: 'retrouver',
      enonce: R`<p>Trouve tous les couples d'entiers naturels $(x, y)$ avec $x \le y$ tels que :</p><ol><li>$x + y = 216$ et $x \wedge y = 18$ ;</li><li>$xy = 2700$ et $x \wedge y = 15$ ;</li><li>$x \wedge y = 6$ et $x \vee y = 210$ ;</li><li>$x + y = 72$ et $x \vee y = 210$.</li></ol>`,
      indication: R`<p>Écris $x = gx'$, $y = gy'$ avec $x' \wedge y' = 1$. Pour 4, montre d'abord que $(x + y) \wedge (x \vee y) = x \wedge y$.</p>`,
      correction: R`<p>On pose toujours $x = gx'$, $y = gy'$ avec $g = x \wedge y$ et $x' \wedge y' = 1$.</p>
        <p>1. $x' + y' = 12$ et $x' \wedge y' = 1$ : $(1, 11)$ ou $(5, 7)$. Donc $(18, 198)$ et $(90, 126)$.</p>
        <p>2. $225\,x'y' = 2700$, soit $x'y' = 12$ : $(1, 12)$ ou $(3, 4)$ ; $(2, 6)$ est exclu. Donc $(15, 180)$ et $(45, 60)$.</p>
        <p>3. $xy = 6 \times 210$, soit $36x'y' = 1260$ et $x'y' = 35$ : $(1, 35)$ ou $(5, 7)$. Donc $(6, 210)$ et $(30, 42)$.</p>
        <p>4. $x + y = g(x' + y')$ et $x \vee y = gx'y'$. Un nombre premier qui divise $x'y'$ et $x' + y'$ divise l'un des deux, donc l'autre : impossible. Ainsi $(x' + y') \wedge x'y' = 1$, et $g = 72 \wedge 210 = 6$. Il reste $x' + y' = 12$ et $x'y' = 35$, donc $(5, 7)$ : $(x, y) = (30, 42)$.</p>` },
    { id: 'diviseurs', title: 'Compter des diviseurs', diff: 2, gen: 'diviseurs',
      enonce: R`<ol><li>Combien $10^{12}$ a-t-il de diviseurs positifs ?</li><li>Combien d'entre eux sont des carrés ? des cubes ?</li><li>Combien ne sont ni des carrés, ni des cubes ?</li><li>Montre qu'un entier $n \ge 1$ a un nombre <strong>impair</strong> de diviseurs positifs si et seulement si c'est un carré.</li></ol>`,
      correction: R`<p>1. $10^{12} = 2^{12} \times 5^{12}$ : $13 \times 13 = 169$ diviseurs $2^i5^j$.</p>
        <p>2. Carrés : $i$ et $j$ pairs entre $0$ et $12$, soit $7 \times 7 = 49$. Cubes : $i$ et $j$ multiples de $3$, soit $5 \times 5 = 25$.</p>
        <p>3. Carrés et cubes à la fois : $i$ et $j$ multiples de $6$, soit $3 \times 3 = 9$. Il reste $169 - (49 + 25 - 9) = 104$.</p>
        <p>4. $n = \prod p_i^{\alpha_i}$ a $\prod(\alpha_i + 1)$ diviseurs. Ce produit est impair si et seulement si tous les $\alpha_i$ sont pairs, c'est-à-dire si $n$ est un carré.</p>` },
    { id: 'pgcd-theorie', title: 'PGCD et carrés', diff: 2,
      enonce: R`<p>Soient $a, b \in \N^*$.</p><ol><li>On suppose $a \wedge b = 1$. Montre que $a \wedge b^2 = 1$, puis que $a^2 \wedge b^2 = 1$.</li><li>On suppose $a \wedge b = 1$. Montre que $(a + b) \wedge ab = 1$.</li><li>En général, on pose $d = a \wedge b$. Que vaut $a^2 \wedge b^2$ ?</li><li>Montre que si $n \in \N^*$ n'est pas un carré, alors $\sqrt n$ est irrationnel.</li></ol>`,
      correction: R`<p>1. $a$ est premier avec $b$ et avec $b$, donc avec $b \times b$. De même $b^2$ est premier avec $a$, donc avec $a^2$.</p>
        <p>2. Soit $p$ un nombre premier qui divise $a + b$ et $ab$. Il divise $a$ ou $b$, par exemple $a$ ; alors il divise $(a + b) - a = b$. C'est impossible car $a \wedge b = 1$. Deux entiers sans facteur premier commun sont premiers entre eux.</p>
        <p>3. $a = da'$, $b = db'$ avec $a' \wedge b' = 1$ : $a^2 \wedge b^2 = d^2(a'^2 \wedge b'^2) = d^2$.</p>
        <p>4. Supposons $\sqrt n = \frac ab$ avec $a \wedge b = 1$. Alors $a^2 = nb^2$, donc $b^2 \mid a^2$ et $a^2 \wedge b^2 = b^2$. Or ce PGCD vaut $1$ : $b = 1$ et $n = a^2$ est un carré.</p>` },
    { id: 'factorielle', title: 'Exposant d’un premier dans une factorielle', diff: 2, gen: 'legendre',
      enonce: R`<ol><li>Combien y a-t-il de multiples de $7$ entre $1$ et $200$ ? de $49$ ? de $343$ ?</li><li>Déduis-en $v_7(200!)$.</li><li>Par combien de zéros se termine l'écriture décimale de $100!$ ?</li></ol>`,
      indication: R`<p>Chaque multiple de $7$ apporte un facteur $7$ ; chaque multiple de $49$ en apporte un de plus.</p>`,
      correction: R`<p>1. $\lfloor 200/7 \rfloor = 28$, $\lfloor 200/49 \rfloor = 4$, et $0$.</p>
        <p>2. $v_7(200!) = \sum_{k=1}^{200} v_7(k)$. Les 28 multiples de $7$ comptent chacun une fois, et les 4 multiples de $49$ une fois de plus : $v_7(200!) = 28 + 4 = 32$.</p>
        <p>3. Il faut la plus grande puissance de $10 = 2 \times 5$ qui divise $100!$. $v_5(100!) = 20 + 4 = 24$, et $v_2(100!) = 50 + 25 + 12 + 6 + 3 + 1 = 97$. Le minimum est $24$ : <strong>24 zéros</strong>.</p>` },
    { id: 'carres', title: 'Différence de deux carrés', diff: 2,
      enonce: R`<ol><li>Trouve toutes les solutions dans $\N^2$ de $x^2 - y^2 = 45$.</li><li>Montre que $x^2 - y^2 = 14$ n'a pas de solution entière.</li><li>Soient $x > y > 0$ des entiers tels que $x^2 - y^2$ soit premier. Que peut-on dire de $x$ et $y$ ?</li></ol>`,
      correction: R`<p>1. $(x - y)(x + y) = 45$ avec $x + y \ge x - y$ et $x + y > 0$ : $(x - y, x + y) \in \{(1, 45), (3, 15), (5, 9)\}$. On obtient $(x, y) = (23, 22), (9, 6), (7, 2)$.</p>
        <p>2. $x - y$ et $x + y$ ont la <strong>même parité</strong> (leur différence $2y$ est paire). S'ils sont impairs, leur produit est impair ; s'ils sont pairs, il est divisible par $4$. Or $14$ est pair et non divisible par $4$.</p>
        <p>3. $(x - y)(x + y)$ est premier et $x + y > x - y \geq 1$, donc $x - y = 1$ : $x$ et $y$ sont <strong>consécutifs</strong>.</p>` },
    { id: 'mersenne', title: 'Les nombres aⁿ − 1', diff: 3,
      enonce: R`<p>Soit $a \ge 2$ un entier, et $m, n \in \N^*$.</p><ol><li>Montre que si $n \mid m$, alors $a^n - 1 \mid a^m - 1$.</li><li>Montre que si $a^m - 1$ est premier et $m \ge 2$, alors $a = 2$ et $m$ est premier.</li><li>Soit $m = nq + r$ la division euclidienne de $m$ par $n$. Montre que $(a^m - 1) \wedge (a^n - 1) = (a^n - 1) \wedge (a^r - 1)$.</li><li>Déduis-en $(a^m - 1) \wedge (a^n - 1) = a^{m \wedge n} - 1$, puis calcule $(2^{30} - 1) \wedge (2^{18} - 1)$.</li></ol>`,
      indication: R`<p>1. $X^k - 1 = (X - 1)(X^{k-1} + \dots + X + 1)$ avec $X = a^n$.</p>`,
      correction: R`<p>1. $m = nk$ : $a^m - 1 = (a^n)^k - 1 = (a^n - 1)\left((a^n)^{k-1} + \dots + a^n + 1\right)$.</p>
        <p>2. $a - 1$ divise $a^m - 1$ (question 1 avec $n = 1$) et $a - 1 < a^m - 1$, donc $a - 1 = 1$ et $a = 2$. Si $m = nk$ avec $1 < n < m$, alors $2^n - 1$ divise $2^m - 1$ avec $1 < 2^n - 1 < 2^m - 1$ : contradiction.</p>
        <p>3. $a^m - 1 = a^r(a^{nq} - 1) + (a^r - 1)$, et $a^{nq} - 1$ est un multiple de $a^n - 1$. On applique le lemme $x \wedge y = y \wedge (x - yk)$.</p>
        <p>4. C'est l'algorithme d'Euclide sur les <strong>exposants</strong> : le couple $(m, n)$ devient $(n, r)$, et ainsi de suite jusqu'à $(m \wedge n, 0)$. À la fin, $(a^{m \wedge n} - 1) \wedge (a^0 - 1) = a^{m \wedge n} - 1$. Comme $30 \wedge 18 = 6$, on trouve $2^6 - 1 = 63$.</p>` },
    { id: 'fibonacci', title: 'La suite de Fibonacci', diff: 2,
      enonce: R`<p>On pose $F_0 = 0$, $F_1 = 1$ et $F_{n+1} = F_n + F_{n-1}$.</p><ol><li>Montre que $F_n \wedge F_{n+1} = 1$ pour tout $n$.</li><li>Quels sont les quotients dans l'algorithme d'Euclide appliqué à $F_{n+1}$ et $F_n$ ($n \ge 3$) ?</li><li>Montre par récurrence que $F_{n+1}F_{n-1} - F_n^2 = (-1)^n$ pour $n \ge 1$. Quelle relation de Bézout obtient-on ?</li></ol>`,
      correction: R`<p>1. $F_{n+1} \wedge F_n = F_n \wedge (F_{n+1} - F_n) = F_n \wedge F_{n-1}$. De proche en proche, c'est $F_1 \wedge F_0 = 1 \wedge 0 = 1$.</p>
        <p>2. $F_{n+1} = 1 \times F_n + F_{n-1}$ avec $0 \le F_{n-1} < F_n$ dès que $n \ge 3$ : tous les quotients valent $1$, sauf le dernier ($F_3 = 2 = 2 \times 1 + 0$). C'est le cas où l'algorithme est le plus lent.</p>
        <p>3. Pour $n = 1$ : $F_2F_0 - F_1^2 = -1$. Si c'est vrai au rang $n$ : $F_{n+2}F_n - F_{n+1}^2 = (F_{n+1} + F_n)F_n - F_{n+1}^2 = F_n^2 - F_{n+1}(F_{n+1} - F_n) = F_n^2 - F_{n+1}F_{n-1} = -(-1)^n$. On obtient $(-1)^nF_{n-1} \times F_{n+1} + (-1)^{n+1}F_n \times F_n = 1$ : une relation de Bézout entre $F_{n+1}$ et $F_n$.</p>` },
    { id: 'infinite', title: 'Type examen : infinité de premiers de la forme 6k + 5', diff: 3,
      enonce: R`<ol><li>Quels sont les restes possibles dans la division par $6$ d'un nombre premier $p \ge 5$ ?</li><li>Montre qu'un produit d'entiers de la forme $6k + 1$ est encore de cette forme.</li><li>On suppose qu'il n'y a qu'un nombre fini de nombres premiers de la forme $6k + 5$ : $p_1, \dots, p_n$. On pose $N = 6p_1 \cdots p_n - 1$. Montre que $N$ a un diviseur premier de la forme $6k + 5$.</li><li>Conclus.</li></ol>`,
      correction: R`<p>1. Restes $0$, $2$, $4$ : $p$ serait pair. Reste $3$ : $p$ serait divisible par $3$. Il reste <strong>$1$ et $5$</strong>.</p>
        <p>2. $(6k + 1)(6\ell + 1) = 6(6k\ell + k + \ell) + 1$, puis par récurrence sur le nombre de facteurs.</p>
        <p>3. $N \geq 2$, et $N$ n'est divisible ni par $2$ ni par $3$ (il diviserait $1 = 6p_1 \cdots p_n - N$). Ses facteurs premiers sont donc de la forme $6k + 1$ ou $6k + 5$. S'ils étaient tous de la forme $6k + 1$, $N$ aussi. Or $N = 6(p_1 \cdots p_n - 1) + 5$ : contradiction.</p>
        <p>4. Ce diviseur premier est l'un des $p_i$. Il divise $N$ et $6p_1 \cdots p_n$, donc leur différence $1$ : absurde. (L'ensemble de départ n'est pas vide : $5$ y est.) Il y a donc une <strong>infinité</strong> de tels nombres premiers.</p>` }
  ];

  const details = {
    'vraifaux': { but: '<p>Manipuler la définition sans passer par des fractions.</p>', methode: R`<p>Pour démontrer : j'écris $b = ka$. Pour réfuter : je cherche un contre-exemple avec de tout petits nombres.</p>`, etapes: [R`1. Deux égalités $b = ka$ et $c = \ell a$, avec des lettres <strong>différentes</strong> : le produit fait apparaître $a^2$.`, R`2. La divisibilité d'une somme ne dit rien sur chaque terme : $1 + 1 = 2$.`, R`3. J'additionne pour éliminer $c$. De même $a \mid 2c$ en soustrayant.`, R`4. Le même facteur peut être compté deux fois : c'est pour cela qu'il faut $a \wedge b = 1$.`, R`5. Un carré double toutes les valuations, et on peut simplifier par $2$ dans une inégalité.`], retenir: R`<p>« $a \mid b$ » se traduit toujours par une <b>égalité</b> $b = ka$.</p>` },
    'euclide': { but: '<p>Dérouler l’algorithme d’Euclide et la remontée.</p>', methode: '<p>Divisions successives : à chaque ligne, le diviseur devient le dividende et le reste devient le diviseur.</p>', etapes: [R`$391 = 299 \times 1 + 92$, puis je divise $299$ par $92$, puis $92$ par $23$ : reste nul.`, R`Pour la remontée, je pars de la ligne dont le reste est $23$, et je l'isole.`, R`Je remplace ensuite le reste précédent ($92$) par $391 - 299$, et je regroupe les $391$ et les $299$.`, R`Vérification : $391 \times (-3) = -1173$ et $299 \times 4 = 1196$ ; la somme est bien $23$.`, R`PPCM : $\frac{ab}{a \wedge b}$, en simplifiant <strong>avant</strong> de multiplier.`], retenir: '<p>Toujours vérifier la relation de Bézout : cela prend dix secondes et évite de propager une erreur.</p>' },
    'param': { but: R`<p>Calculer un PGCD qui dépend de $n$.</p>`, methode: R`<p>J'élimine $n$ par une combinaison : le PGCD divise alors un nombre fixe, donc il n'y a que quelques valeurs possibles.</p>`, etapes: [R`Coefficients de $n$ : $5$ et $2$. Je calcule $2a_n - 5b_n$ pour les faire disparaître : il reste $11$.`, R`$11$ est premier, donc le PGCD vaut $1$ ou $11$.`, R`Je cherche quand $11$ divise $b_n = 2n - 1$ : c'est $n = 6, 17, 28, \dots$`, R`Je vérifie que $11$ divise alors aussi $a_n$.`, R`Question 3 : « $b_n$ divise $a_n$ » veut dire que le PGCD est $|b_n|$. Je n'oublie pas $n = 0$, où $b_0 = -1$.`], retenir: '<p>Un PGCD divise <b>toutes</b> les combinaisons : je choisis celle qui m’arrange.</p>' },
    'systemes': { but: '<p>Se ramener à des entiers premiers entre eux.</p>', methode: R`<p>$x = gx'$, $y = gy'$, $x' \wedge y' = 1$. Le système devient un petit problème sur $x'$ et $y'$, que je résous en listant les cas.</p>`, etapes: [R`Je traduis chaque donnée : $x + y = g(x' + y')$, $xy = g^2x'y'$, $x \vee y = gx'y'$.`, R`Je liste les couples possibles, puis j'<strong>élimine ceux qui ne sont pas premiers entre eux</strong> ($(2, 10)$, $(3, 9)$, $(4, 8)$, $(6, 6)$ pour la somme $12$).`, R`Question 4 : $g$ est inconnu. Comme $x' + y'$ et $x'y'$ sont premiers entre eux, $g$ est le PGCD de la somme et du PPCM.`, R`Je vérifie chaque couple dans l'énoncé : $30 + 42 = 72$ et $30 \vee 42 = 210$.`], retenir: R`<p>Oublier la condition $x' \wedge y' = 1$ donne de fausses solutions.</p>` },
    'diviseurs': { but: '<p>Compter grâce aux exposants.</p>', methode: R`<p>Un diviseur de $2^{12}5^{12}$ est un couple $(i, j)$ d'exposants entre $0$ et $12$ : je compte les couples.</p>`, etapes: [R`De $0$ à $12$, il y a <strong>13</strong> valeurs, pas 12.`, R`Carré : exposants pairs $0, 2, \dots, 12$ (7 valeurs). Cube : $0, 3, 6, 9, 12$ (5 valeurs).`, R`« Carré ou cube » : je retire ceux comptés deux fois (exposants multiples de $6$).`, R`Question 4 : un produit est impair si et seulement si tous ses facteurs le sont.`], retenir: R`<p>Nombre de diviseurs : $\prod(\alpha_i + 1)$, le $+1$ venant de l'exposant $0$.</p>` },
    'pgcd-theorie': { but: '<p>Raisonner sur des entiers premiers entre eux.</p>', methode: R`<p>Deux outils : le corollaire de Gauss sur les produits, et le raisonnement par un <strong>facteur premier commun</strong>.</p>`, etapes: [R`1. J'applique « $a \wedge b = 1$ et $a \wedge c = 1 \Rightarrow a \wedge bc = 1$ » avec $c = b$, puis en échangeant les rôles.`, R`2. Je prends un facteur premier $p$ commun et je montre qu'il divise $a$ et $b$. Prendre $p$ <strong>premier</strong> permet le lemme d'Euclide.`, R`3. Je factorise par $d^2$ et j'utilise la question 1.`, R`4. Fraction irréductible, puis élévation au carré : $b^2$ divise $a^2$ et lui est premier, donc $b^2 = 1$.`], retenir: '<p>Pour montrer que deux entiers sont premiers entre eux : supposer un <b>diviseur premier</b> commun et trouver une contradiction.</p>' },
    'factorielle': { but: R`<p>Calculer $v_p(n!)$ sans calculer $n!$.</p>`, methode: R`<p>$v_p(n!) = \left\lfloor \frac np \right\rfloor + \left\lfloor \frac n{p^2} \right\rfloor + \left\lfloor \frac n{p^3} \right\rfloor + \cdots$ (somme finie).</p>`, etapes: [R`Le nombre de multiples de $k$ entre $1$ et $n$ est $\lfloor n/k \rfloor$.`, R`Un entier de valuation $2$ est compté dans les multiples de $7$ <strong>et</strong> dans ceux de $49$ : cela fait bien $2$.`, R`Pour les zéros : un zéro final correspond à un facteur $10$, donc à un $2$ et un $5$. Il y a toujours plus de $2$ que de $5$ dans une factorielle.`, R`Calcul rapide : $100 \to 20 \to 4 \to 0$ (divisions par $5$ successives).`], retenir: '<p>Compter les multiples, puis les multiples du carré, puis du cube…</p>' },
    'carres': { but: R`<p>Résoudre $x^2 - y^2 = n$ en entiers.</p>`, methode: '<p>Factoriser : une équation « produit = constante » n’a qu’un nombre fini de cas, les diviseurs.</p>', etapes: [R`$(x - y)(x + y) = 45$ : je liste les façons d'écrire $45$ comme produit de deux entiers positifs.`, R`Pour chaque cas, $x = \frac{s + d}{2}$ et $y = \frac{s - d}{2}$ avec $s = x + y$, $d = x - y$ : il faut que $s$ et $d$ aient la même parité.`, R`Pour $14 = 1 \times 14 = 2 \times 7$, les facteurs n'ont jamais la même parité.`, R`Un nombre premier n'a qu'une décomposition : $1 \times p$.`], retenir: '<p>En arithmétique, <b>factoriser</b> est presque toujours le premier réflexe.</p>' },
    'mersenne': { but: '<p>Transférer une propriété des exposants aux puissances.</p>', methode: '<p>Tout repose sur la factorisation de $X^k - 1$ et sur l’algorithme d’Euclide appliqué aux exposants.</p>', etapes: [R`1. J'applique l'identité géométrique à $X = a^n$.`, R`2. Un diviseur strict de $a^m - 1$ est interdit : cela élimine $a > 2$, puis $m$ composé.`, R`3. J'ajoute et je retranche $a^r$ : $a^{nq + r} - 1 = a^r(a^{nq} - 1) + a^r - 1$.`, R`4. Les exposants subissent exactement les divisions d'Euclide de $m$ par $n$. $30 = 18 + 12$, $18 = 12 + 6$, $12 = 2 \times 6$.`], retenir: R`<p>La réciproque de 2 est fausse : $11$ est premier, mais $2^{11} - 1 = 2047 = 23 \times 89$.</p>` },
    'fibonacci': { but: '<p>Voir l’algorithme d’Euclide à l’œuvre sur une suite.</p>', methode: R`<p>Le lemme $a \wedge b = b \wedge (a - b)$ se lit directement sur la relation de récurrence.</p>`, etapes: [R`1. $F_{n+1} - F_n = F_{n-1}$ : le PGCD de deux termes consécutifs ne change pas quand $n$ diminue.`, R`2. Il faut $F_{n-1} < F_n$ pour que ce soit la division euclidienne ; c'est faux pour $n = 2$, où $F_1 = F_2 = 1$.`, R`3. Récurrence : je remplace $F_{n+2}$ par sa définition, puis je factorise par $F_{n+1}$.`, R`Exemple : $F_6 = 8$, $F_5 = 5$, $F_4 = 3$ : $8 \times 3 - 5 \times 5 = -1$.`], retenir: '<p>Une relation « déterminant » $= \\pm 1$ est une relation de Bézout toute faite.</p>' },
    'infinite': { but: '<p>Adapter la preuve d’Euclide, un classique d’examen.</p>', methode: R`<p>Par l'absurde : à partir de tous les nombres premiers de la forme voulue, je fabrique un entier dont un facteur premier a cette forme, sans être dans la liste.</p>`, etapes: [R`1. Un nombre premier $\ge 5$ n'est divisible ni par $2$, ni par $3$ : j'élimine les restes.`, R`2. C'est la clé : la forme $6k + 1$ est stable par produit, la forme $6k + 5$ ne l'est pas ($5 \times 5 = 25 = 6 \times 4 + 1$).`, R`3. $N$ est de la forme $6k + 5$, donc ses facteurs ne peuvent pas tous être de la forme $6k + 1$.`, R`4. Le facteur trouvé est dans la liste, donc divise $6p_1 \cdots p_n$ et $N$, donc $1$.`], retenir: R`<p>La même preuve marche pour $4k + 3$ avec $N = 4p_1 \cdots p_n - 1$. Elle ne marche <b>pas</b> pour $6k + 1$ ou $4k + 1$.</p>` }
  };

  /* ------------------------------------------------------------------ */
  const generateurs = {
    bezout: { title: 'Euclide et Bézout', diff: 1, make(r) {
      let a, b, n; do { const g = r.pick([1, 1, 2, 3, 5, 6, 7, 12]); a = g * r.int(25, 90); b = g * r.int(12, 60); if (a < b) [a, b] = [b, a]; n = ML.euclide(a, b).length; } while (n < 3 || n > 5);
      const t = remontee(a, b), g = gcd(a, b);
      return { enonce: R`<ol><li>Calcule $${a} \wedge ${b}$ par l'algorithme d'Euclide.</li><li>Trouve $u, v \in \Z$ tels que $${a}u + ${b}v = ${a} \wedge ${b}$.</li><li>Calcule $${a} \vee ${b}$.</li></ol>`,
        correction: R`<p>1. $$${euclideTex(a, b)}$$ Donc $${a} \wedge ${b} = ${g}$${g === 1 ? ' : ils sont premiers entre eux' : ''}.</p><p>2. $$${remonteeTex(a, b)}$$ Une solution est $u = ${t.u}$, $v = ${t.v}$ (il y en a une infinité).</p><p>3. $${a} \vee ${b} = \dfrac{${a} \times ${b}}{${g}} = ${lcm(a, b)}$.</p>`,
        detail: { but: '<p>PGCD, relation de Bézout et PPCM en un seul calcul.</p>', methode: '<p>Divisions en descendant, puis remplacement des restes en remontant.</p>', etapes: ML.euclide(a, b).map(s => R`Je divise $${s.a}$ par $${s.b}$ : quotient $${s.q}$, reste $${s.r}$.`).concat([R`Dernier reste non nul : $${g}$.`, R`En remontant, je garde toujours le résultat sous la forme (nombre) $\times$ (reste) $\pm$ (nombre) $\times$ (reste).`, R`Vérification : $${a} \times ${t.u < 0 ? '(' + t.u + ')' : t.u} = ${a * t.u}$ et $${b} \times ${t.v < 0 ? '(' + t.v + ')' : t.v} = ${b * t.v}$, somme $${a * t.u + b * t.v}$.`]), retenir: R`<p>Dans l'exercice, $u$ et $v$ sont toujours de <b>signes contraires</b> (ou l'un est nul).</p>` },
        verif: () => a * t.u + b * t.v === g && divisors(a).filter(d => b % d === 0).pop() === g && lcm(a, b) % a === 0 && lcm(a, b) % b === 0 && lcm(a, b) * g === a * b };
    } },
    pgcdn: { title: 'PGCD dépendant de n', diff: 2, make(r) {
      let a, b, c, e, p; do { a = r.int(2, 9); c = r.int(2, 9); b = r.nz(-7, 9); e = r.nz(-7, 9); p = Math.abs(a * e - b * c); } while (![5, 7, 11, 13, 17, 19, 23, 29].includes(p) || a % p === 0 || c % p === 0 || gcd(a, c) !== 1);
      const n0 = mod(-e * ML.invMod(c, p), p), A = ML.poly([b, a], 'n'), B = ML.poly([e, c], 'n'), s = c * b - a * e;
      const inv = ML.invMod(c, p);
      return { enonce: R`<p>Détermine, selon $n \in \Z$, le PGCD de $${A}$ et $${B}$.</p>`,
        correction: R`<p>On élimine $n$ : $${c}(${A}) - ${a}(${B}) = ${s}$. Le PGCD divise donc $${p}$, qui est premier : il vaut $1$ ou $${p}$.</p><p>$${p} \mid ${B}$ si et seulement si $n$ est de la forme $${p}k${n0 ? ' + ' + n0 : ''}$ (en testant les restes de $n$ modulo $${p}$, ou en multipliant par $${inv}$, car $${c} \times ${inv} = ${c * inv}$ a pour reste $1$). Dans ce cas, $${p}$ divise aussi $${c}(${A})$, donc $${A}$ par le lemme de Gauss.</p><p>Conclusion : le PGCD vaut $${p}$ si $n = ${p}k${n0 ? ' + ' + n0 : ''}$ avec $k \in \Z$, et $1$ sinon.</p>`,
        detail: { but: '<p>Trouver les valeurs possibles, puis dire quand chacune est atteinte.</p>', methode: R`<p>Une combinaison sans $n$ donne un nombre fixe, multiple du PGCD.</p>`, etapes: [R`Coefficients de $n$ : $${a}$ et $${c}$. Je multiplie en croix et je soustrais.`, R`Il reste $${s}$, donc le PGCD divise $${p}$.`, R`Je cherche le reste de $n$ modulo $${p}$ pour lequel $${B}$ est divisible par $${p}$ : c'est $${n0}$.`, R`Vérification avec $n = ${n0}$ : $${A}$ vaut $${a * n0 + b}$ et $${B}$ vaut $${c * n0 + e}$.`], retenir: '<p>« Divise un nombre premier » ne laisse que deux possibilités.</p>' },
        verif: () => { for (let n = -40; n <= 40; n++) if (gcd(a * n + b, c * n + e) !== (mod(n, p) === n0 ? p : 1)) return false; return true; } };
    } },
    retrouver: { title: 'Retrouver deux entiers', diff: 2, make(r) {
      const k = r.int(0, 2), g = r.pick([4, 6, 7, 9, 12, 15, 18]); let S, sol, txt, red, val;
      if (k === 0) { S = r.pick([8, 9, 10, 12, 14, 15, 16, 18, 20]); sol = []; for (let i = 1; 2 * i <= S; i++) if (gcd(i, S - i) === 1) sol.push([i, S - i]); txt = `x + y = ${g * S}`; red = `x' + y' = ${S}`; }
      else { S = r.pick([6, 10, 12, 15, 20, 21, 24, 30, 35, 36]); sol = []; for (let i = 1; i * i <= S; i++) if (S % i === 0 && gcd(i, S / i) === 1) sol.push([i, S / i]); txt = k === 1 ? `xy = ${g * g * S}` : R`x \vee y = ${g * S}`; red = `x'y' = ${S}`; }
      val = sol.map(([i, j]) => `(${g * i}, ${g * j})`);
      return { enonce: R`<p>Trouve tous les couples d'entiers strictement positifs $(x, y)$, avec $x \le y$, tels que $${txt}$ et $x \wedge y = ${g}$.</p>`,
        correction: R`<p>On écrit $x = ${g}x'$ et $y = ${g}y'$ avec $x' \wedge y' = 1$. La condition devient $${red}$.</p><p>Couples premiers entre eux avec $x' \le y'$ : $${sol.map(c => `(${c.join(', ')})`).join(R`,\ `)}$.</p><p>Donc $(x, y) \in \left\{${val.join(R`,\ `)}\right\}$.</p>`,
        detail: { but: '<p>Se ramener à deux entiers premiers entre eux.</p>', methode: '<p>Je mets le PGCD en facteur, je traduis la deuxième condition, je liste.</p>', etapes: [k === 0 ? R`$x + y = ${g}(x' + y')$, donc $x' + y' = ${S}$.` : k === 1 ? R`$xy = ${g}^2x'y' = ${g * g}\,x'y'$, donc $x'y' = ${S}$.` : R`$x \vee y = \frac{xy}{x \wedge y} = ${g}x'y'$, donc $x'y' = ${S}$.`, R`Je passe en revue les valeurs de $x'$ à partir de $1$.`, R`Je ne garde que les couples premiers entre eux : il en reste ${sol.length}.`, R`Je remultiplie par $${g}$, et je vérifie un couple.`], retenir: R`<p>Sans la condition $x' \wedge y' = 1$, le PGCD serait plus grand que $${g}$.</p>` },
        verif: () => { const f = []; const M = k === 0 ? g * S : k === 1 ? g * g * S : g * S; for (let x = 1; x <= M; x++) { const y = k === 0 ? M - x : k === 1 ? M / x : null; if (y !== null) { if (Number.isInteger(y) && y >= x && gcd(x, y) === g) f.push(`(${x}, ${y})`); } else if (M % x === 0) for (let z = x; z <= M; z++) if (lcm(x, z) === M && gcd(x, z) === g) f.push(`(${x}, ${z})`); } return f.join() === val.join(); } };
    } },
    diviseurs: { title: 'Décomposition, PGCD, PPCM, diviseurs', diff: 1, make(r) {
      let a, b; do { const f = () => [2, 3, 5, 7].reduce((x, p) => x * p ** r.pick(p === 2 ? [0, 1, 2, 3, 4] : p === 3 ? [0, 1, 2, 3] : [0, 0, 1, 1, 2]), 1); a = f(); b = f(); } while (a > 3000 || b > 3000 || a < 60 || b < 60 || a === b || factor(a).length < 2 || factor(b).length < 2 || gcd(a, b) === 1);
      const g = gcd(a, b), m = lcm(a, b), nd = x => factor(x).reduce((s, [, e]) => s * (e + 1), 1), nt = x => factor(x).map(([, e]) => `(${e} + 1)`).join('');
      return { enonce: R`<ol><li>Décompose $${a}$ et $${b}$ en facteurs premiers.</li><li>Déduis-en leur PGCD et leur PPCM.</li><li>Combien $${a}$ a-t-il de diviseurs positifs ?</li><li>Combien $${a}$ et $${b}$ ont-ils de diviseurs positifs communs ?</li></ol>`,
        correction: R`<p>1. $${a} = ${factorTex(a)}$ et $${b} = ${factorTex(b)}$.</p><p>2. PGCD (plus petits exposants) : $${factorTex(g)}${factor(g).length > 1 || factor(g)[0][1] > 1 ? ' = ' + g : ''}$. PPCM (plus grands exposants) : $${factorTex(m)} = ${m}$.</p><p>3. $${nt(a)} = ${nd(a)}$ diviseurs positifs.</p><p>4. Ce sont les diviseurs du PGCD : il y en a $${nt(g)} = ${nd(g)}$.</p>`,
        detail: { but: '<p>Tout lire sur les exposants.</p>', methode: '<p>Je divise par 2 tant que c’est possible, puis par 3, 5, 7…</p>', etapes: [R`Décompositions : $${a} = ${factorTex(a)}$, $${b} = ${factorTex(b)}$.`, 'PGCD : je garde les facteurs communs, avec le plus petit exposant.', 'PPCM : je garde tous les facteurs, avec le plus grand exposant.', R`Contrôle : $${g} \times ${m} = ${g * m} = ${a} \times ${b}$.`, R`Diviseurs communs = diviseurs du PGCD.`], retenir: '<p>Exposant $\\alpha$ : $\\alpha + 1$ choix, de $0$ à $\\alpha$.</p>' },
        verif: () => divisors(a).length === nd(a) && divisors(a).filter(d => b % d === 0).length === nd(g) && divisors(a).filter(d => b % d === 0).pop() === g && g * m === a * b };
    } },
    legendre: { title: 'Valuation d’une factorielle', diff: 2, make(r) {
      const p = r.pick([2, 3, 5, 7]), n = r.int(p === 2 ? 20 : 40, p === 2 ? 70 : 300), t = []; for (let q = p; q <= n; q *= p) t.push([q, Math.floor(n / q)]);
      const v = t.reduce((s, x) => s + x[1], 0);
      return { enonce: R`<p>Quel est l'exposant de $${p}$ dans la décomposition en facteurs premiers de $${n}!$ ?</p>`,
        correction: R`<p>On compte les multiples de $${p}$, puis de ses puissances, entre $1$ et $${n}$ :</p>$$v_{${p}}(${n}!) = ${t.map(([q]) => R`\left\lfloor \tfrac{${n}}{${q}} \right\rfloor`).join(' + ')} = ${t.map(x => x[1]).join(' + ')}${t.length > 1 ? ' = ' + v : ''}.$$`,
        detail: { but: '<p>Compter les facteurs sans calculer la factorielle.</p>', methode: R`<p>Un entier divisible par $p^k$ exactement est compté $k$ fois : parmi les multiples de $p$, de $p^2$, …, de $p^k$.</p>`, etapes: t.map(([q, m]) => R`Multiples de $${q}$ jusqu'à $${n}$ : $${m}$.`).concat([R`La puissance suivante, $${p ** (t.length + 1)}$, dépasse $${n}$ : on s'arrête.`, R`Total : $${v}$.`]), retenir: R`<p>Calcul rapide : diviser par $${p}$ encore et encore, en gardant la partie entière, et additionner.</p>` },
        verif: () => { let s = 0; for (let i = 1; i <= n; i++) { let x = i; while (x % p === 0) { x /= p; s++; } } return s === v; } };
    } }
  };

  /* ------------------------------------------------------------------ */
  const methodes = [
    { title: 'Calculer un PGCD et une relation de Bézout', gen: 'bezout', cas: R`On demande $a \wedge b$, puis $u, v$ tels que $au + bv = a \wedge b$`, debut: R`<b>J'écris les divisions euclidiennes successives</b>, une par ligne, bien alignées.`,
      etapes: ['Diviser jusqu’au reste nul ; le PGCD est le dernier reste non nul.', 'Isoler ce reste dans sa ligne.', 'Remplacer le reste précédent par son expression, regrouper, recommencer.', 'Vérifier numériquement.'],
      exemple: { enonce: R`<p>$44$ et $17$.</p>`, solution: R`$$${euclideTex(44, 17)}$$ $$${remonteeTex(44, 17)}$$` }, pieges: [R`Développer $17 \times 2$ trop tôt : on perd les coefficients.`, R`Une erreur de signe dans $-(\dots)$ : garder des parenthèses.`] },
    { title: 'Montrer une divisibilité', cas: R`« Montrer que $a$ divise … »`, debut: R`<b>Je cherche un facteur premier avec $a$</b> (Gauss), ou je découpe $a$ en facteurs premiers entre eux.`,
      etapes: [R`Écrire l'hypothèse sous forme d'égalité $b = ka$.`, R`Si $a \mid bc$ : vérifier $a \wedge b = 1$ et appliquer Gauss.`, R`Si $a = mn$ avec $m \wedge n = 1$ : montrer séparément $m \mid x$ et $n \mid x$.`],
      exemple: { enonce: R`<p>Montrer que $6 \mid n(n + 1)(2n + 1)$ pour tout $n \in \N$.</p>`, solution: R`<p>$2$ : l'un des entiers $n$, $n + 1$ est pair. $3$ : si $n = 3k$ ou $n = 3k + 2$, alors $3$ divise $n$ ou $n + 1$ ; si $n = 3k + 1$, alors $2n + 1 = 3(2k + 1)$. Comme $2 \wedge 3 = 1$, $6$ divise le produit.</p>` }, pieges: [R`Appliquer Gauss sans vérifier $a \wedge b = 1$.`, R`Conclure $ab \mid c$ sans que $a$ et $b$ soient premiers entre eux.`] },
    { title: 'PGCD d’expressions en n', gen: 'pgcdn', cas: R`Deux expressions qui dépendent de $n$`, debut: R`<b>Je forme une combinaison où $n$ disparaît.</b>`,
      etapes: ['Le PGCD divise la constante obtenue.', 'Lister les diviseurs de cette constante.', R`Pour chacun, chercher les restes de $n$ qui conviennent.`],
      exemple: { enonce: R`<p>$(n + 4) \wedge n$.</p>`, solution: R`<p>Il divise $(n + 4) - n = 4$ : c'est $1$, $2$ ou $4$. Il vaut $4$ si $4 \mid n$, $2$ si $n$ est pair non multiple de $4$, $1$ si $n$ est impair. (C'est $n \wedge 4$.)</p>` }, pieges: ['Croire que le PGCD est égal à la constante : il la divise seulement.'] },
    { title: 'Trouver x et y connaissant leur PGCD', gen: 'retrouver', cas: 'Un système avec somme, produit, PGCD, PPCM', debut: R`<b>Je pose $x = gx'$, $y = gy'$ avec $x' \wedge y' = 1$.</b>`,
      etapes: [R`Traduire chaque condition sur $x', y'$.`, 'Lister les couples possibles.', 'Éliminer ceux qui ne sont pas premiers entre eux.', R`Revenir à $x, y$ et vérifier.`],
      exemple: { enonce: R`<p>$x \wedge y = 5$, $xy = 150$, $x \le y$.</p>`, solution: R`<p>$25x'y' = 150$, $x'y' = 6$ : $(1, 6)$ ou $(2, 3)$. Donc $(5, 30)$ ou $(10, 15)$.</p>` }, pieges: [R`Oublier que $xy$ fait apparaître $g^2$, mais que $x \vee y$ ne fait apparaître que $g$.`] },
    { title: 'Compter ou lire avec les exposants', gen: 'diviseurs', cas: 'Diviseurs, carrés, factorielles, PGCD de grandes puissances', debut: '<b>Je décompose en facteurs premiers</b> et je ne travaille plus que sur les exposants.',
      etapes: [R`$n = \prod p_i^{\alpha_i}$.`, R`Diviseur : exposants entre $0$ et $\alpha_i$. Carré : exposants pairs.`, 'Multiplier les nombres de choix.'],
      exemple: { enonce: R`<p>Diviseurs impairs de $720$ ?</p>`, solution: R`<p>$720 = 2^4 \times 3^2 \times 5$ ; l'exposant de $2$ doit être $0$ : $3 \times 2 = 6$ diviseurs impairs ($1, 3, 5, 9, 15, 45$).</p>` }, pieges: [R`Oublier l'exposant $0$.`] }
  ];
  const plan = { etapes: [
    { titre: 'Traduire', faire: R`Remplacer les mots par des égalités : <b>$b = ka$</b>, $a = bq + r$, $au + bv = 1$, $x = gx'$.`, questions: ['Travaille-t-on dans ℕ ou dans ℤ ?', 'Les entiers peuvent-ils être nuls ou négatifs ?'] },
    { titre: 'Factoriser ou combiner', faire: R`<b>Factoriser</b> (produit = constante), ou former une <b>combinaison</b> $au + bv$ qui simplifie.`, questions: ['Y a-t-il une identité remarquable ?', 'Quelle combinaison fait disparaître l’inconnue ?'] },
    { titre: 'Choisir l’outil', faire: R`<b>Bézout</b> pour montrer « premiers entre eux », <b>Gauss</b> pour simplifier une divisibilité, <b>valuations</b> pour les puissances et les carrés.` },
    { titre: 'Traiter les cas', faire: 'Un diviseur d’un nombre fixé n’a qu’un nombre fini de valeurs : les passer toutes en revue.' },
    { titre: 'Vérifier', faire: 'Remplacer par les valeurs trouvées ; tester un énoncé général sur un petit exemple.' }
  ] };
  const reperes = [
    { etape: 1, si: '« Premiers entre eux » dans l’énoncé', alors: R`Écrire une relation de <b>Bézout</b> $au + bv = 1$, ou préparer le <b>lemme de Gauss</b>.` },
    { etape: 1, si: R`$g = a \wedge b$ dans l'énoncé`, alors: R`Poser $a = ga'$, $b = gb'$ avec $a' \wedge b' = 1$.` },
    { etape: 1, si: '« Est rationnel »', alors: R`Écrire $\frac ab$ avec $a \wedge b = 1$ et chercher une contradiction.` },
    { etape: 2, si: R`$x^2 - y^2$, $a^n - 1$, $xy + x + y$`, alors: 'Factoriser, quitte à ajouter 1 de chaque côté.', ex: R`<p>$xy + x + y = 14 \iff (x + 1)(y + 1) = 15$.</p>` },
    { etape: 2, si: R`Un PGCD où figure $n$`, alors: R`Éliminer $n$ : le PGCD divise une constante.` },
    { etape: 3, si: R`$a \mid bc$`, alors: R`Gauss si $a \wedge b = 1$ ; lemme d'Euclide si $a$ est premier.` },
    { etape: 3, si: R`$a \mid x$ et $b \mid x$`, alors: R`$a \vee b \mid x$ ; et $ab \mid x$ si $a \wedge b = 1$.` },
    { etape: 3, si: 'Montrer que deux entiers sont premiers entre eux', alors: R`Trouver $au + bv = 1$, ou supposer un <b>diviseur premier</b> commun.` },
    { etape: 3, si: 'Des carrés, des cubes, des puissances', alors: 'Comparer les <b>valuations</b>.', ex: R`<p>$a^3 \mid b^3 \Rightarrow 3v_p(a) \le 3v_p(b) \Rightarrow a \mid b$.</p>` },
    { etape: 3, si: '« Il existe une infinité de nombres premiers… »', alors: R`Raisonner par l'absurde avec $N = (\text{produit}) \pm 1$.` },
    { etape: 4, si: 'Tester si un nombre est premier', alors: R`Essayer les nombres premiers jusqu'à $\sqrt n$ seulement.`, ex: R`<p>$211$ : $\sqrt{211} < 15$. Ni $2, 3, 5, 7, 11, 13$ ne le divisent : $211$ est premier.</p>` }
  ];

  L2.chapter('arith-groupes', 'entiers', {
    intro: '<p>Tout le semestre repose sur trois résultats de ce chapitre : la <b>division euclidienne</b>, l’<b>identité de Bézout</b> et le <b>lemme de Gauss</b>. Ils reviendront avec les polynômes, les congruences et jusque dans les groupes.</p>',
    cours, fiche, exercices, details, generateurs, methodes, plan, reperes
  });
})();
