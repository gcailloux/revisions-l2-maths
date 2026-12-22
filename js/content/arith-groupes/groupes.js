/* Arithmétique et Groupes — Chapitre 5 : Groupes.
   Conventions : classe à droite Ha, classe à gauche aH ; |G| = ordre de G ; o(g) = ordre de g. */
(function () {
  'use strict';
  const R = String.raw;
  const { gcd, lcm, mod, phi, divisors, ordMod, powMod, perm } = ML, { mul, inv, from, tex } = perm;
  const Zn = n => R`\Z/${n}\Z`, U = n => R`(\Z/${n}\Z)^\times`, cl = x => R`\overline{${x}}`, ens = l => R`\{${l.join(R`, `)}\}`, S = n => R`\mathfrak{S}_{${n}}`, eng = x => R`\langle ${x} \rangle`;
  const tab = (tete, lignes) => '<table class="t"><tr>' + tete.map(x => '<th>' + x + '</th>').join('') + '</tr>' + lignes.map(l => '<tr>' + l.map(x => '<td>' + x + '</td>').join('') + '</tr>').join('') + '</table>';
  const uns = n => Array.from({ length: n }, (_, i) => i).filter(i => gcd(i, n) === 1);
  const mults = (d, n) => Array.from({ length: n / d }, (_, i) => i * d);
  const engU = (a, n) => { const l = []; let x = 1; do { l.push(x); x = x * a % n; } while (x !== 1); return l.sort((x, y) => x - y); };
  const prim = p => { for (let g = 2; ; g++) if (ordMod(g, p) === p - 1) return g; };
  // tous les sous-groupes engendrés par au plus 2 éléments, par clôture (force brute)
  const cloture = (gens, op, e) => { const s = new Set([e]); let ch = true; while (ch) { ch = false; for (const x of [...s]) for (const g of gens) { const y = op(x, g); if (!s.has(y)) { s.add(y); ch = true; } } } return [...s].sort((a, b) => a - b); };

  /* ------------------------------------------------------------------ */
  const s3 = [[1, 2, 3], [2, 1, 3], [3, 2, 1], [1, 3, 2], [2, 3, 1], [3, 1, 2]], t12 = [2, 1, 3], t13 = [3, 2, 1], t23 = [1, 3, 2];
  const lst = l => ens(l.map(tex));

  const cours = [
    { t: 'h', title: 'Groupes et sous-groupes' },
    { t: 'def', title: 'groupe', body: R`
      <p>Un <strong>groupe</strong> est un ensemble $G$ muni d'une loi interne $(x, y) \mapsto xy$ telle que :</p>
      <ol><li>la loi est <strong>associative</strong> : $(xy)z = x(yz)$ ;</li><li>il existe un <strong>élément neutre</strong> $e$ : $xe = ex = x$ pour tout $x \in G$ ;</li><li>tout $x \in G$ a un <strong>inverse</strong> $x^{-1}$ : $xx^{-1} = x^{-1}x = e$.</li></ol>
      <p>Si de plus $xy = yx$ pour tous $x, y$, le groupe est <strong>abélien</strong> (commutatif). L'<strong>ordre</strong> d'un groupe fini est son cardinal, noté $|G|$.</p>` },
    { t: 'ex', body: R`
      <ul>
        <li>$(\Z, +)$, $(\R, +)$, $(\Z/n\Z, +)$ : notation <strong>additive</strong>, neutre $0$, « inverse » $-x$ (l'opposé).</li>
        <li>$(\R^*, \times)$, $(\C^*, \times)$, $((\Z/n\Z)^\times, \times)$ : abéliens.</li>
        <li>$${S('n')}$ (ordre $n!$) et $GL_n(\R)$ : non abéliens pour $n \ge 3$, respectivement $n \ge 2$.</li>
        <li>$(\N, +)$ n'est pas un groupe (pas d'opposés), $(\R, \times)$ non plus ($0$ n'a pas d'inverse).</li>
      </ul>` },
    { t: 'prop', title: 'premières propriétés', body: R`
      <p>Dans un groupe $G$ :</p>
      <ol><li>l'élément neutre et l'inverse de chaque élément sont uniques ;</li><li>on peut simplifier : $ax = ay \Rightarrow x = y$, et $xa = ya \Rightarrow x = y$ ;</li><li>$(xy)^{-1} = y^{-1}x^{-1}$ (<strong>l'ordre s'inverse</strong>).</li></ol>`,
      proof: R`<p>1. Si $e$ et $e'$ sont neutres, $e = ee' = e'$. Si $y$ et $z$ sont inverses de $x$, $y = ye = y(xz) = (yx)z = z$.</p><p>2. On multiplie à gauche (ou à droite) par $a^{-1}$.</p><p>3. $(xy)(y^{-1}x^{-1}) = x(yy^{-1})x^{-1} = e$, et de même dans l'autre sens.</p>` },
    { t: 'def', title: 'sous-groupe', body: R`<p>Un <strong>sous-groupe</strong> de $G$ est une partie $H \subset G$ qui est un groupe pour la loi de $G$.</p>` },
    { t: 'prop', title: 'critère', body: R`
      <p>$H \subset G$ est un sous-groupe de $G$ si et seulement si</p>
      <ol><li>$e \in H$ ;</li><li>pour tous $x, y \in H$ : $\;xy^{-1} \in H$.</li></ol>
      <p>(On peut aussi vérifier séparément $xy \in H$ et $x^{-1} \in H$.)</p>`,
      proof: R`<p>Le sens direct est clair (le neutre de $H$ est $e$ : $e_He_H = e_H$, et on simplifie). Réciproquement, avec $x = e$ : $y^{-1} \in H$. Puis $xy = x(y^{-1})^{-1} \in H$. L'associativité vient de $G$.</p>` },
    { t: 'prop', title: 'intersection', body: R`<p>Une intersection de sous-groupes est un sous-groupe. En revanche, une <strong>réunion</strong> n'en est pas un en général : $2 + 3 = 5 \notin 2\Z \cup 3\Z$.</p>`,
      proof: R`<p>$e$ est dans chacun ; si $x$ et $y$ sont dans chacun, $xy^{-1}$ aussi.</p>` },
    { t: 'thm', title: 'sous-groupes de ℤ', body: R`<p>Les sous-groupes de $(\Z, +)$ sont exactement les $n\Z = \{nk \mid k \in \Z\}$, avec $n \in \N$.</p>`,
      proof: R`<p>$n\Z$ est un sous-groupe. Soit $H \ne \{0\}$ un sous-groupe, et $n$ son plus petit élément strictement positif (il existe, car $H$ contient les opposés). Alors $n\Z \subset H$. Si $a \in H$, $a = nq + r$ avec $0 \le r < n$, et $r = a - nq \in H$ : par minimalité, $r = 0$ et $a \in n\Z$.</p>` },

    { t: 'h', title: 'Ordre d’un élément, groupes monogènes et cycliques' },
    { t: 'def', title: 'sous-groupe engendré, ordre', body: R`
      <p>Soit $g \in G$. $\langle g \rangle = \{g^k \mid k \in \Z\}$ est un sous-groupe : le <strong>sous-groupe engendré par $g$</strong>. C'est le plus petit sous-groupe qui contient $g$.</p>
      <p>S'il existe $k \ge 1$ tel que $g^k = e$, le plus petit s'appelle l'<strong>ordre</strong> de $g$, noté $o(g)$. Sinon, $g$ est d'ordre infini.</p>` },
    { t: 'prop', body: R`
      <p>Si $g$ est d'ordre $n$ : $\;g^k = e \iff n \mid k$, et $\langle g \rangle = \{e, g, \dots, g^{n-1}\}$ a exactement <strong>$n$ éléments</strong>. De plus $o(g^k) = \dfrac{n}{n \wedge k}$.</p>`,
      proof: R`<p>$k = nq + r$ donne $g^k = g^r$, égal à $e$ seulement si $r = 0$ (minimalité de $n$). Donc $\langle g \rangle = \{g^0, \dots, g^{n-1}\}$, et ces éléments sont distincts : $g^i = g^j$ avec $0 \leq i \leq j < n$ donne $n \mid j - i$, donc $i = j$. Enfin $(g^k)^m = e \iff n \mid km \iff \frac{n}{n \wedge k} \mid m$ par Gauss.</p>` },
    { t: 'def', title: 'monogène, cyclique', body: R`<p>$G$ est <strong>monogène</strong> s'il existe $g$ tel que $G = \langle g \rangle$ ; $g$ est alors un <strong>générateur</strong>. $G$ est <strong>cyclique</strong> s'il est monogène et <strong>fini</strong>.</p><p>Un groupe fini $G$ est cyclique si et seulement s'il a un élément d'ordre $|G|$.</p>` },
    { t: 'ex', body: R`<p>$\Z = \langle 1 \rangle$ est monogène infini. $\Z/n\Z = \langle \overline 1 \rangle$ est cyclique d'ordre $n$. $(\Z/7\Z)^\times = \langle \overline 3 \rangle$ : $3, 2, 6, 4, 5, 1$. En revanche $(\Z/8\Z)^\times = \{\overline 1, \overline 3, \overline 5, \overline 7\}$ n'est pas cyclique : tous ses éléments vérifient $x^2 = \overline 1$.</p>` },
    { t: 'thm', title: 'sous-groupes d’un groupe monogène', body: R`
      <p>Tout sous-groupe d'un groupe monogène est monogène. Si $G = \langle g \rangle$ est <strong>cyclique d'ordre $n$</strong> :</p>
      <ul><li>pour chaque diviseur $d$ de $n$, $G$ a <strong>un seul</strong> sous-groupe d'ordre $d$ : $\langle g^{n/d} \rangle$ ; il n'y en a pas d'autres ;</li><li>$g^k$ est un générateur $\iff k \wedge n = 1$ : il y a <strong>$\varphi(n)$ générateurs</strong>.</li></ul>`,
      proof: R`<p>Soit $H$ un sous-groupe de $\langle g \rangle$. $\{k \in \Z \mid g^k \in H\}$ est un sous-groupe de $\Z$, donc de la forme $m\Z$ : $H = \langle g^m \rangle$. Si $G$ est d'ordre $n$, $g^n = e \in H$ donc $m \mid n$, et $H$ est d'ordre $d = \frac nm$ : $H = \langle g^{n/d} \rangle$ est déterminé par $d$. Enfin $o(g^k) = n \iff n \wedge k = 1$.</p>` },
    { t: 'ex', body: R`<p>Sous-groupes de $\Z/6\Z$ : $\{\overline 0\}$, $\langle \overline 3 \rangle = \{\overline 0, \overline 3\}$, $\langle \overline 2 \rangle = \{\overline 0, \overline 2, \overline 4\}$ et $\Z/6\Z$. Générateurs : $\overline 1$ et $\overline 5$.</p>` },
    { t: 'rem', body: R`<p>Résultat admis : si $p$ est premier, $(\Z/p\Z)^\times$ est cyclique, d'ordre $p - 1$. En exercice, on le montre pour un $p$ donné en exhibant un élément d'ordre $p - 1$.</p>` },

    { t: 'h', title: 'Morphismes de groupes' },
    { t: 'def', body: R`
      <p>Une application $f : G \to G'$ entre deux groupes est un <strong>morphisme</strong> si $f(xy) = f(x)f(y)$ pour tous $x, y \in G$. Un morphisme bijectif est un <strong>isomorphisme</strong> ; on note alors $G \simeq G'$.</p>
      <p>Son <strong>noyau</strong> est $\Ker f = \{x \in G \mid f(x) = e'\}$ et son <strong>image</strong> $\Imm f = f(G)$.</p>` },
    { t: 'prop', body: R`
      <p>Soit $f : G \to G'$ un morphisme.</p>
      <ol><li>$f(e) = e'$, $f(x^{-1}) = f(x)^{-1}$ et $f(x^k) = f(x)^k$ pour $k \in \Z$.</li><li>$\Ker f$ est un sous-groupe de $G$, $\Imm f$ un sous-groupe de $G'$.</li><li><strong>$f$ est injectif $\iff \Ker f = \{e\}$.</strong></li><li>Si $x$ est d'ordre fini, $o(f(x))$ <strong>divise</strong> $o(x)$, avec égalité si $f$ est injectif.</li></ol>`,
      proof: R`<p>1. $f(e) = f(e)f(e)$ : on simplifie. Puis $f(x)f(x^{-1}) = f(e) = e'$.</p><p>2. Si $x, y \in \Ker f$, $f(xy^{-1}) = e'e'^{-1} = e'$. De même $f(x)f(y)^{-1} = f(xy^{-1}) \in \Imm f$.</p><p>3. $f(x) = f(y) \iff f(xy^{-1}) = e' \iff xy^{-1} \in \Ker f$.</p><p>4. $f(x)^{o(x)} = f(e) = e'$. Si $f$ est injectif, $f(x)^k = e' \Rightarrow x^k = e$.</p>` },
    { t: 'ex', body: R`
      <ul>
        <li>$\exp : (\R, +) \to (\R_+^*, \times)$ est un isomorphisme.</li>
        <li>$\det : GL_n(\R) \to \R^*$, de noyau $SL_n(\R)$ (matrices de déterminant $1$).</li>
        <li>$\varepsilon : ${S('n')} \to \{-1, 1\}$, de noyau le groupe alterné $\mathfrak{A}_n$.</li>
        <li>$\Z \to \Z/n\Z$, $x \mapsto \overline x$, de noyau $n\Z$.</li>
      </ul>` },
    { t: 'thm', title: 'groupes monogènes', body: R`<p>Un groupe monogène infini est isomorphe à $\Z$ ; un groupe cyclique d'ordre $n$ est isomorphe à $\Z/n\Z$.</p>`,
      proof: R`<p>Soit $G = \langle g \rangle$. Si $g$ est d'ordre infini, $k \mapsto g^k$ est un morphisme surjectif de $\Z$ dans $G$, de noyau $\{0\}$. Si $o(g) = n$, $\overline k \mapsto g^k$ est bien définie sur $\Z/n\Z$ (car $g^n = e$), c'est un morphisme surjectif, et injectif car $g^k = e \iff n \mid k$.</p>` },
    { t: 'meth', title: 'Morphismes qui partent d’un groupe cyclique', body: R`<p>Un morphisme $f : \Z/m\Z \to G'$ est déterminé par $y = f(\overline 1)$, puisque $f(\overline k) = y^k$. Une valeur $y$ convient <strong>si et seulement si $y^m = e'$</strong> (sinon $f$ n'est pas bien définie).</p>` },

    { t: 'h', title: 'Classes modulo un sous-groupe, théorème de Lagrange' },
    { t: 'def', title: 'classes', body: R`
      <p>Soit $H$ un sous-groupe de $G$ et $a \in G$. La <strong>classe à droite</strong> de $a$ modulo $H$ est $Ha = \{ha \mid h \in H\}$ ; sa <strong>classe à gauche</strong> est $aH = \{ah \mid h \in H\}$.</p>` },
    { t: 'warn', body: R`<p>Le vocabulaire varie d'un livre à l'autre (certains échangent « droite » et « gauche ») : vérifie la définition de ton cours. En notation additive, on écrit $a + H$.</p>` },
    { t: 'prop', body: R`
      <p>Les classes à droite modulo $H$ forment une <strong>partition</strong> de $G$, et chacune a <strong>autant d'éléments que $H$</strong>. De plus</p>$$Ha = Hb \iff ab^{-1} \in H.$$`,
      proof: R`<p>La relation « $ab^{-1} \in H$ » est une relation d'équivalence : réflexive ($e \in H$), symétrique ($ba^{-1} = (ab^{-1})^{-1}$), transitive ($ac^{-1} = ab^{-1}\,bc^{-1}$). La classe de $b$ est $\{a \mid ab^{-1} \in H\} = Hb$. Enfin $h \mapsto ha$ est une bijection de $H$ sur $Ha$, puisqu'on peut simplifier par $a$.</p>` },
    { t: 'thm', title: 'Lagrange', body: R`<p>Soit $G$ un groupe <strong>fini</strong> et $H$ un sous-groupe. Alors <strong>$|H|$ divise $|G|$</strong>. Le nombre de classes, $\frac{|G|}{|H|}$, s'appelle l'<strong>indice</strong> de $H$ dans $G$.</p>`,
      proof: R`<p>$G$ est la réunion disjointe de ses classes à droite, qui ont toutes $|H|$ éléments. S'il y en a $r$, $|G| = r|H|$.</p>` },
    { t: 'cor', body: R`
      <p>Soit $G$ un groupe fini.</p>
      <ol><li>L'ordre de tout élément divise $|G|$, et <strong>$g^{|G|} = e$</strong>.</li><li>Si $|G| = p$ est premier, $G$ est cyclique, et tout élément différent de $e$ l'engendre.</li><li>Le théorème d'Euler est un cas particulier : $a^{\varphi(n)} = 1$ dans $(\Z/n\Z)^\times$.</li></ol>`,
      proof: R`<p>1. $o(g) = |\langle g \rangle|$ divise $|G|$. 2. Si $g \neq e$, $o(g)$ divise $p$ et vaut plus que $1$ : $o(g) = p$, donc $\langle g \rangle = G$. 3. $|(\Z/n\Z)^\times| = \varphi(n)$.</p>` },
    { t: 'warn', body: R`<p>La réciproque de Lagrange est fausse : si $d$ divise $|G|$, il n'existe pas toujours un sous-groupe d'ordre $d$ ($\mathfrak{A}_4$, d'ordre $12$, n'a pas de sous-groupe d'ordre $6$). Elle est vraie dans un groupe <strong>cyclique</strong>.</p>` },

    { t: 'h', title: 'Sous-groupes distingués et groupes quotients' },
    { t: 'def', title: 'sous-groupe distingué', body: R`<p>Un sous-groupe $H$ de $G$ est <strong>distingué</strong> si $gH = Hg$ pour tout $g \in G$, c'est-à-dire si <strong>$ghg^{-1} \in H$ pour tous $g \in G$ et $h \in H$</strong>. On note $H \triangleleft G$.</p>`,
      proof: R`<p>Équivalence : si $gH = Hg$, alors $gh = h'g$, donc $ghg^{-1} = h' \in H$. Réciproquement, si $gHg^{-1} \subset H$ pour tout $g$, alors $gH \subset Hg$ ; en appliquant l'hypothèse à $g^{-1}$, $g^{-1}Hg \subset H$, donc $Hg \subset gH$.</p>` },
    { t: 'prop', body: R`
      <ul><li>Dans un groupe abélien, tout sous-groupe est distingué.</li><li>Le <strong>noyau</strong> d'un morphisme est distingué.</li><li>Un sous-groupe d'<strong>indice $2$</strong> est distingué.</li></ul>`,
      proof: R`<p>Noyau : si $f(h) = e'$, $f(ghg^{-1}) = f(g)e'f(g)^{-1} = e'$. Indice $2$ : les classes à droite sont $H$ et son complémentaire ; les classes à gauche aussi. Donc $gH = Hg$ pour tout $g$.</p>` },
    { t: 'thm', title: 'groupe quotient', body: R`
      <p>Si $H$ est distingué dans $G$, l'ensemble $G/H$ des classes est un groupe pour la loi $(aH)(bH) = (ab)H$, et $\pi : a \mapsto aH$ est un morphisme surjectif de noyau $H$. Si $G$ est fini, $|G/H| = \frac{|G|}{|H|}$.</p>`,
      proof: R`<p>Le point à vérifier est que la loi est <strong>bien définie</strong>. Si $a' = ah$ et $b' = bk$ avec $h, k \in H$, alors $a'b' = ahbk = ab\,(b^{-1}hb)\,k$, et $b^{-1}hb \in H$ car $H$ est distingué : $a'b'H = abH$. Les axiomes de groupe passent aux classes. $\pi(a) = H \iff a \in H$.</p>` },
    { t: 'thm', title: 'théorème d’isomorphisme', body: R`<p>Si $f : G \to G'$ est un morphisme, alors $G/\Ker f \simeq \Imm f$. Si $G$ est fini : $|G| = |\Ker f| \times |\Imm f|$.</p>`,
      proof: R`<p>Soit $K = \Ker f$. $aK = bK \iff b^{-1}a \in K \iff f(a) = f(b)$. L'application $aK \mapsto f(a)$ est donc bien définie et injective ; c'est un morphisme, d'image $\Imm f$.</p>` },
    { t: 'ex', body: R`<p>$\Z/n\Z$ est le quotient de $\Z$ par $n\Z$ : la notation vient de là. $${S('n')}/\mathfrak{A}_n \simeq \{-1, 1\}$ pour $n \ge 2$. Avec $f : \R \to \C^*$, $t \mapsto e^{2i\pi t}$, de noyau $\Z$ : $\R/\Z$ est isomorphe au groupe des nombres complexes de module $1$.</p>` }
  ];

  /* ------------------------------------------------------------------ */
  const fiche = [
    { part: '1. Groupes et sous-groupes' },
    { k: 'def', t: 'Groupe', hyp: 'Loi interne associative, neutre $e$, inverses', concl: [R`$(xy)^{-1} = y^{-1}x^{-1}$ ; on peut simplifier`, 'Abélien = commutatif'] },
    { k: 'prop', t: 'Critère de sous-groupe', prio: true, hyp: R`$H \subset G$`, concl: [R`<u>$e \in H$</u> et <u>$x, y \in H \Rightarrow xy^{-1} \in H$</u>`, R`Intersection : oui ; réunion : non en général`, R`Sous-groupes de $\Z$ : les $n\Z$`] },
    { part: '2. Ordre et groupes cycliques' },
    { k: 'prop', t: 'Ordre d’un élément', prio: true, hyp: R`$o(g) = n$ : plus petit $k \ge 1$ avec $g^k = e$`, concl: [R`$g^k = e \iff n \mid k$ ; $|\langle g \rangle| = n$`, R`$o(g^k) = \dfrac{n}{n \wedge k}$`] },
    { k: 'thm', t: 'Groupe cyclique d’ordre n', prio: true, hyp: R`$G = \langle g \rangle \simeq \Z/n\Z$`, concl: [R`<u>Un seul sous-groupe par diviseur $d$ de $n$</u> : $\langle g^{n/d} \rangle$`, R`$\varphi(n)$ générateurs : les $g^k$ avec $k \wedge n = 1$`] },
    { part: '3. Morphismes' },
    { k: 'prop', t: 'Morphisme', prio: true, hyp: R`$f(xy) = f(x)f(y)$`, concl: [R`Injectif $\iff$ <u>$\Ker f = \{e\}$</u>`, R`$o(f(x)) \mid o(x)$`, R`$\Z/m\Z \to G'$ : choisir $y = f(\overline 1)$ avec <u>$y^m = e'$</u>`] },
    { part: '4. Lagrange' },
    { k: 'thm', t: 'Lagrange', prio: true, hyp: R`$G$ <u>fini</u>, $H$ sous-groupe`, concl: [R`<u>$|H|$ divise $|G|$</u>`, R`$o(g) \mid |G|$ et $g^{|G|} = e$`, R`$|G|$ premier $\Rightarrow$ $G$ cyclique`], b: R`Preuve : les classes $Ha$ partitionnent $G$ et ont toutes $|H|$ éléments.` },
    { part: '5. Quotients' },
    { k: 'def', t: 'Distingué', prio: true, hyp: R`$ghg^{-1} \in H$ pour tous $g \in G$, $h \in H$`, concl: ['Noyaux, sous-groupes d’indice 2, tout sous-groupe d’un groupe abélien', R`Alors $G/H$ est un groupe, d'ordre $\frac{|G|}{|H|}$`, R`$G/\Ker f \simeq \Imm f$`] }
  ];

  /* ------------------------------------------------------------------ */
  const g11 = prim(11);
  const lignesSG = n => divisors(n).map(d => ['$' + d + '$', '$' + eng(cl(n / d === n ? 0 : n / d)) + '$', '$' + ens(mults(n / d, n).map(cl)) + '$']);
  const exercices = [
    { id: 'sg', title: 'Sous-groupe ou non ?', diff: 1,
      enonce: R`<p>Dans chaque cas, $H$ est-il un sous-groupe de $G$ ?</p><ol><li>$G = (\C^*, \times)$, $H = \{z \mid |z| = 1\}$ ;</li><li>$G = (\C^*, \times)$, $H = \{z \mid |z| = 2\}$ ;</li><li>$G = (\Q, +)$, $H = \left\{\frac{a}{2^k} \mid a \in \Z,\ k \in \N\right\}$ ;</li><li>$G = ${S('n')}$ ($n \ge 3$), $H = \{\sigma \mid \sigma^2 = \mathrm{id}\}$ ;</li><li>$G = ${S('n')}$ ($n \ge 2$), $H = \{\sigma \mid \sigma(n) = n\}$ ;</li><li>$G = (\Z, +)$, $H = \N$.</li></ol>`,
      correction: R`<ol><li><strong>Oui.</strong> $|1| = 1$, et $|zw^{-1}| = \frac{|z|}{|w|} = 1$.</li><li><strong>Non.</strong> Le neutre $1$ n'y est pas.</li><li><strong>Oui.</strong> $0 \in H$, et $\frac{a}{2^k} - \frac{b}{2^\ell} = \frac{2^\ell a - 2^kb}{2^{k+\ell}} \in H$.</li><li><strong>Non.</strong> $(1\ 2)$ et $(2\ 3)$ sont dans $H$, mais $(1\ 2)(2\ 3) = (1\ 2\ 3)$ est d'ordre $3$.</li><li><strong>Oui.</strong> $\mathrm{id}(n) = n$ ; si $\sigma(n) = \tau(n) = n$, alors $\tau^{-1}(n) = n$ et $\sigma\tau^{-1}(n) = n$.</li><li><strong>Non.</strong> $1 \in \N$ mais $-1 \notin \N$.</li></ol>` },
    { id: 'loi', title: 'Une loi inhabituelle', diff: 1,
      enonce: R`<p>Sur $G = \R \setminus \{-1\}$, on pose $x * y = x + y + xy$.</p><ol><li>Montre que $1 + x * y = (1 + x)(1 + y)$, et que $*$ est une loi interne sur $G$.</li><li>Montre que $(G, *)$ est un groupe abélien.</li><li>Résous $2 * x * 3 = 5$.</li><li>Trouve un isomorphisme de $(G, *)$ sur $(\R^*, \times)$.</li></ol>`,
      correction: R`<p>1. $(1 + x)(1 + y) = 1 + x + y + xy$. Si $x, y \ne -1$, ce produit n'est pas nul, donc $x * y \neq -1$.</p>
        <p>2. <em>Associative</em> : $1 + (x * y) * z = (1 + x)(1 + y)(1 + z) = 1 + x * (y * z)$. <em>Commutative</em> : la formule est symétrique. <em>Neutre</em> : $x * 0 = x$. <em>Inverse</em> : $(1 + x)(1 + y) = 1 \iff y = \frac{1}{1 + x} - 1 = \frac{-x}{1 + x}$, qui est bien différent de $-1$.</p>
        <p>3. $3 \times (1 + x) \times 4 = 6$, donc $1 + x = \frac12$ et $x = -\frac12$.</p>
        <p>4. $f(x) = 1 + x$ : bijective de $G$ sur $\R^*$, et $f(x * y) = f(x)f(y)$ d'après la question 1.</p>` },
    { id: 'centre', title: 'Le centre d’un groupe', diff: 2,
      enonce: R`<p>Soit $G$ un groupe. Son <strong>centre</strong> est $Z(G) = \{g \in G \mid \forall h \in G,\ gh = hg\}$.</p><ol><li>Montre que $Z(G)$ est un sous-groupe de $G$, et qu'il est distingué.</li><li>Quel est le centre d'un groupe abélien ? de $${S('n')}$ pour $n \geq 3$ ?</li><li>On fixe $a \in G$. Montre que $C(a) = \{g \in G \mid ga = ag\}$ est un sous-groupe contenant $\langle a \rangle$ et $Z(G)$.</li></ol>`,
      correction: R`<p>1. $eh = he$. Soient $g, g' \in Z(G)$ et $h \in G$. De $g'h = hg'$, en multipliant à gauche et à droite par $g'^{-1}$ : $hg'^{-1} = g'^{-1}h$. Donc $gg'^{-1}h = ghg'^{-1} = hgg'^{-1}$. Distingué : si $z \in Z(G)$, $gzg^{-1} = zgg^{-1} = z \in Z(G)$.</p>
        <p>2. Si $G$ est abélien, $Z(G) = G$. $Z(${S('n')}) = \{\mathrm{id}\}$ pour $n \ge 3$ (chapitre 4, « Permutations qui commutent »).</p>
        <p>3. Le même calcul avec $h = a$ montre que c'est un sous-groupe. Il contient $a$, donc $\langle a \rangle$ ; et un élément du centre commute avec tout, donc avec $a$.</p>` },
    { id: 'ordre-conj', title: 'Ordres et conjugaison', diff: 2,
      enonce: R`<p>Soit $G$ un groupe et $x, y, a, b \in G$.</p><ol><li>Montre que $(yxy^{-1})^n = yx^ny^{-1}$ pour tout $n \in \N$. Déduis-en $o(yxy^{-1}) = o(x)$ si $x$ est d'ordre fini.</li><li>Montre que si $ab$ est d'ordre fini, alors $o(ab) = o(ba)$.</li><li>On suppose $ab = ba$, $o(a) = m$, $o(b) = n$ et $m \wedge n = 1$. Montre que $o(ab) = mn$.</li><li>Donne un exemple où $o(a) = o(b) = 2$ et $o(ab) = 3$.</li></ol>`,
      indication: R`<p>2. $ba = b(ab)b^{-1}$. 3. Si $(ab)^k = e$, élève à la puissance $m$.</p>`,
      correction: R`<p>1. $(yxy^{-1})(yxy^{-1}) \cdots (yxy^{-1})$ : les $y^{-1}y$ se simplifient, il reste $yx^ny^{-1}$ (récurrence). Donc $(yxy^{-1})^n = e \iff yx^ny^{-1} = e \iff x^n = y^{-1}y = e$ : mêmes exposants, même ordre.</p>
        <p>2. $ba = b(ab)b^{-1}$ : on applique la question 1.</p>
        <p>3. $(ab)^{mn} = (a^m)^n(b^n)^m = e$ car $a$ et $b$ commutent. Si $(ab)^k = e$, alors $e = (ab)^{km} = a^{km}b^{km} = b^{km}$, donc $n \mid km$ et, par Gauss, $n \mid k$. De même $m \mid k$. Comme $m \wedge n = 1$, $mn \mid k$.</p>
        <p>4. $a = (1\ 2)$ et $b = (2\ 3)$ : $ab = (1\ 2\ 3)$. (Elles ne commutent pas.)</p>` },
    { id: 'cycliques', title: 'Sous-groupes de ℤ/12ℤ', diff: 1, gen: 'sgzn',
      enonce: R`<ol><li>Donne l'ordre de chaque élément de $(\Z/12\Z, +)$.</li><li>Quels sont ses générateurs ?</li><li>Donne la liste de ses sous-groupes. Lesquels sont inclus dans les autres ?</li></ol>`,
      correction: R`<p>1. $\overline k$ est d'ordre $\frac{12}{12 \wedge k}$ :</p>${tab(['$k$', ...Array.from({ length: 12 }, (_, i) => i)], [['ordre', ...Array.from({ length: 12 }, (_, i) => 12 / gcd(12, i))]])}
        <p>2. Les éléments d'ordre $12$ : $${ens(uns(12).map(cl))}$ ($\varphi(12) = 4$).</p>
        <p>3. Un sous-groupe par diviseur de $12$ :</p>${tab(['Ordre', 'Générateur', 'Éléments'], lignesSG(12))}<p>Le sous-groupe d'ordre $d$ est inclus dans celui d'ordre $d'$ si et seulement si $d \mid d'$. Par exemple $\langle \overline 6 \rangle \subset \langle \overline 3 \rangle$ (ordres $2$ et $4$), mais $\langle \overline 4 \rangle \not\subset \langle \overline 3 \rangle$ (ordres $3$ et $4$).</p>` },
    { id: 'unites', title: 'Le groupe (ℤ/11ℤ)ˣ', diff: 2, gen: 'unites',
      enonce: R`<ol><li>Montre que $(\Z/11\Z)^\times$ est cyclique.</li><li>Détermine tous ses générateurs.</li><li>Détermine tous ses sous-groupes.</li><li>Le groupe $(\Z/12\Z)^\times$ est-il cyclique ?</li></ol>`,
      correction: R`<p>1. Il est d'ordre $10$. L'ordre de $\overline 2$ divise $10$ ; $2^2 = 4$ et $2^5 = 32 \equiv -1$ : l'ordre n'est ni $1$, ni $2$, ni $5$, donc c'est $10$. Le groupe est cyclique, engendré par $\overline 2$.</p>${tab(['$k$', ...Array.from({ length: 10 }, (_, i) => i + 1)], [['$2^k$', ...Array.from({ length: 10 }, (_, i) => powMod(2, i + 1, 11))]])}
        <p>2. Les $\overline 2^k$ avec $k \wedge 10 = 1$, soit $k = 1, 3, 7, 9$ : $${ens([1, 3, 7, 9].map(k => powMod(2, k, 11)).sort((a, b) => a - b).map(cl))}$.</p>
        <p>3. Un par diviseur de $10$ : $\{\overline 1\}$ ; $\langle \overline 2^5 \rangle = ${ens(engU(10, 11).map(cl))}$ ; $\langle \overline 2^2 \rangle = ${ens(engU(4, 11).map(cl))}$ ; et le groupe entier.</p>
        <p>4. $(\Z/12\Z)^\times = ${ens(uns(12).map(cl))}$ est d'ordre $4$, et $5^2 = 25$, $7^2 = 49$, $11^2 = 121$ sont congrus à $1$ : aucun élément d'ordre $4$, il n'est <strong>pas cyclique</strong>.</p>` },
    { id: 'morphismes', title: 'Morphisme, noyau, image', diff: 1,
      enonce: R`<p>Lesquelles de ces applications sont des morphismes de groupes ? Donne alors leur noyau et leur image.</p><ol><li>$f_1 : (\C^*, \times) \to (\C^*, \times)$, $z \mapsto z^3$ ;</li><li>$f_2 : (\Z, +) \to (\Z, +)$, $n \mapsto 3n + 1$ ;</li><li>$f_3 : (\Z, +) \to (\C^*, \times)$, $n \mapsto i^n$ ;</li><li>$f_4 : ${S(3)} \to ${S(3)}$, $\sigma \mapsto \sigma^2$ ;</li><li>$f_5 : (\R^*, \times) \to (\R^*, \times)$, $x \mapsto |x|$.</li></ol>`,
      correction: R`<ol><li><strong>Oui</strong> : $(zw)^3 = z^3w^3$. Noyau : les racines cubiques de l'unité $\{1, j, j^2\}$. Image : $\C^*$ (tout complexe non nul a une racine cubique).</li><li><strong>Non</strong> : $f_2(0) = 1 \neq 0$.</li><li><strong>Oui</strong> : $i^{n+m} = i^ni^m$. Noyau : $4\Z$. Image : $\{1, i, -1, -i\}$.</li><li><strong>Non</strong> : avec $\sigma = (1\ 2)$ et $\tau = (2\ 3)$, $f_4(\sigma)f_4(\tau) = \mathrm{id}$, mais $f_4(\sigma\tau) = (1\ 2\ 3)^2 = (1\ 3\ 2)$.</li><li><strong>Oui</strong> : $|xy| = |x||y|$. Noyau : $\{-1, 1\}$. Image : $\R_+^*$.</li></ol>` },
    { id: 'homs', title: 'Trouver tous les morphismes', diff: 3, gen: 'homs',
      enonce: R`<p>Détermine tous les morphismes de groupes (lois additives) :</p><ol><li>de $\Z$ dans $\Z$ ;</li><li>de $\Z/12\Z$ dans $\Z/18\Z$ ;</li><li>de $\Z/m\Z$ dans $\Z$ ($m \geq 1$) ;</li><li>de $\Q$ dans $\Z$.</li></ol>`,
      indication: R`<p>4. Pour tout $n \ge 1$, $f(x) = n\,f\!\left(\frac xn\right)$.</p>`,
      correction: R`<p>1. $f(k) = kf(1)$ : ce sont les $k \mapsto ak$, avec $a \in \Z$. (Tous conviennent.)</p>
        <p>2. $f(\overline k) = k\,y$ avec $y = f(\overline 1)$, et il faut $12y = \overline 0$ dans $\Z/18\Z$ : $18 \mid 12y \iff 3 \mid 2y \iff 3 \mid y$. Donc $y \in \{0, 3, 6, 9, 12, 15\}$ : <strong>6 morphismes</strong> ($= 12 \wedge 18$).</p>
        <p>3. $y = f(\overline 1)$ vérifie $my = 0$ dans $\Z$, donc $y = 0$ : seul le morphisme <strong>nul</strong>.</p>
        <p>4. Soit $x \in \Q$. Pour tout $n \ge 1$, $f(x) = nf(\frac xn)$ : l'entier $f(x)$ est divisible par tous les entiers $n \ge 1$, donc $f(x) = 0$. Seul le morphisme nul.</p>` },
    { id: 's3', title: 'Le groupe 𝔖₃', diff: 2,
      enonce: R`<ol><li>Quels sont les ordres possibles des sous-groupes de $${S(3)}$ ? Donne-les tous.</li><li>Soit $H = \{\mathrm{id}, (1\ 2)\}$. Calcule les classes à gauche $aH$ et les classes à droite $Ha$. $H$ est-il distingué ?</li><li>Soit $A = \{\mathrm{id}, (1\ 2\ 3), (1\ 3\ 2)\}$. $A$ est-il distingué ? Décris $${S(3)}/A$.</li><li>$${S(3)}$ est-il isomorphe à $\Z/6\Z$ ?</li></ol>`,
      correction: R`<p>1. Ordre divisant $6$ : $1, 2, 3, 6$. Ordre $2$ : $\{\mathrm{id}, \tau\}$ avec $\tau$ d'ordre $2$, soit <strong>trois</strong> sous-groupes. Ordre $3$ (premier, donc cyclique) : seulement $A$. Avec $\{\mathrm{id}\}$ et $${S(3)}$ : <strong>6</strong> sous-groupes.</p>
        <p>2. Classes à gauche : $H$, $(1\ 3)H = ${lst([t13, mul(t13, t12)])}$, $(2\ 3)H = ${lst([t23, mul(t23, t12)])}$. Classes à droite : $H$, $H(1\ 3) = ${lst([t13, mul(t12, t13)])}$, $H(2\ 3) = ${lst([t23, mul(t12, t23)])}$. $(1\ 3)H \ne H(1\ 3)$ : $H$ n'est <strong>pas</strong> distingué.</p>
        <p>3. $A$ est d'indice $2$ (et c'est le noyau de la signature) : distingué. $${S(3)}/A$ a deux éléments, $A$ et l'ensemble des transpositions ; il est isomorphe à $\Z/2\Z$.</p>
        <p>4. Non : $\Z/6\Z$ est abélien, $${S(3)}$ ne l'est pas. (Ou : $${S(3)}$ n'a pas d'élément d'ordre $6$.)</p>` },
    { id: 'carres-e', title: 'Quand tous les carrés valent e', diff: 2,
      enonce: R`<ol><li>Soit $G$ un groupe tel que $g^2 = e$ pour tout $g \in G$. Montre que $G$ est abélien.</li><li>Soit $G$ un groupe d'ordre $4$. Montre que $G$ est cyclique, ou que $g^2 = e$ pour tout $g \in G$. $G$ est-il toujours abélien ?</li><li>Donne deux groupes d'ordre $4$ non isomorphes.</li></ol>`,
      correction: R`<p>1. $g^2 = e$ signifie $g = g^{-1}$. Pour $x, y \in G$ : $xy = (xy)^{-1} = y^{-1}x^{-1} = yx$.</p>
        <p>2. Par Lagrange, l'ordre de $g$ est $1$, $2$ ou $4$. S'il y a un élément d'ordre $4$, $G$ est cyclique, donc abélien. Sinon $g^2 = e$ pour tout $g$, et $G$ est abélien par la question 1. Un groupe d'ordre $4$ est <strong>toujours abélien</strong>.</p>
        <p>3. $\Z/4\Z$ et $\Z/2\Z \times \Z/2\Z$ (ou $(\Z/8\Z)^\times$) : le second n'a pas d'élément d'ordre $4$.</p>` },
    { id: 'lagrange', title: 'Utiliser le théorème de Lagrange', diff: 2, gen: 'classes',
      enonce: R`<ol><li>Soient $H$ et $K$ deux sous-groupes finis de $G$, avec $|H| \wedge |K| = 1$. Montre que $H \cap K = \{e\}$.</li><li>Soit $f : G \to G'$ un morphisme entre groupes finis avec $|G| \wedge |G'| = 1$. Montre que $f$ est constant.</li><li>Soit $G$ un groupe fini et $k$ un entier premier avec $|G|$. Montre que $x \mapsto x^k$ est une bijection de $G$ dans $G$.</li><li>Un groupe d'ordre $35$ peut-il avoir un sous-groupe d'ordre $10$ ? un élément d'ordre $15$ ?</li></ol>`,
      correction: R`<p>1. $H \cap K$ est un sous-groupe de $H$ et de $K$ : son ordre divise $|H|$ et $|K|$, donc vaut $1$.</p>
        <p>2. Soit $x \in G$. $o(f(x))$ divise $o(x)$, donc $|G|$, et il divise $|G'|$ : il vaut $1$, et $f(x) = e'$.</p>
        <p>3. Soit $n = |G|$ et $ku + nv = 1$. Pour tout $x$ : $x = x^{ku + nv} = (x^k)^u(x^n)^v = (x^k)^u$, car $x^n = e$. Donc $x^k = y^k$ entraîne $x = y$ : l'application est injective, et bijective car $G$ est fini.</p>
        <p>4. Non et non : $10 \nmid 35$ et $15 \nmid 35$.</p>` },
    { id: 'produit', title: 'Produit de groupes', diff: 2, gen: 'produit',
      enonce: R`<p>On munit $G = \Z/m\Z \times \Z/n\Z$ de l'addition coordonnée par coordonnée.</p><ol><li>Montre que l'ordre de $(x, y)$ est le PPCM des ordres de $x$ et de $y$.</li><li>Montre que $G$ est cyclique si et seulement si $m \wedge n = 1$.</li><li>Combien $\Z/4\Z \times \Z/6\Z$ a-t-il d'éléments d'ordre $2$ ? Est-il isomorphe à $\Z/24\Z$ ? à $\Z/2\Z \times \Z/12\Z$ ?</li></ol>`,
      correction: R`<p>1. $k(x, y) = (kx, ky) = (0, 0)$ si et seulement si $o(x) \mid k$ et $o(y) \mid k$, c'est-à-dire $o(x) \vee o(y) \mid k$.</p>
        <p>2. $o(x) \mid m$ et $o(y) \mid n$, donc l'ordre de $(x, y)$ divise $m \vee n$, qui est atteint par $(\overline 1, \overline 1)$. $G$ est cyclique si et seulement si $m \vee n = mn$, soit $m \wedge n = 1$.</p>
        <p>3. $2(x, y) = 0$ : $x \in \{\overline 0, \overline 2\}$ et $y \in \{\overline 0, \overline 3\}$, soit $4$ éléments dont $(0, 0)$ : <strong>3</strong> éléments d'ordre $2$. $\Z/24\Z$ n'en a qu'un ($\overline{12}$) : pas isomorphes. En revanche, $\Z/6\Z \simeq \Z/2\Z \times \Z/3\Z$ et $\Z/4\Z \times \Z/3\Z \simeq \Z/12\Z$ (restes chinois), donc $\Z/4\Z \times \Z/6\Z \simeq \Z/2\Z \times \Z/12\Z$ : <strong>oui</strong>.</p>` },
    { id: 'affine', title: 'Type examen : le groupe affine de ℤ/5ℤ', diff: 3,
      enonce: R`<p>Pour $a \in (\Z/5\Z)^\times$ et $b \in \Z/5\Z$, soit $f_{a,b} : \Z/5\Z \to \Z/5\Z$, $x \mapsto ax + b$. On note $G$ l'ensemble de ces applications.</p><ol><li>Calcule $f_{a,b} \circ f_{c,d}$ et montre que $G$ est un groupe. Quel est son ordre ? Est-il abélien ?</li><li>Montre que $\lambda : G \to (\Z/5\Z)^\times$, $f_{a,b} \mapsto a$ est un morphisme surjectif. Soit $T$ son noyau. Décris $T$ et montre qu'il est distingué. À quel groupe $G/T$ est-il isomorphe ?</li><li>Montre que si $a \neq \overline 1$, $f_{a,b}$ a un unique point fixe, et que l'ordre de $f_{a,b}$ est celui de $a$.</li><li>Combien $G$ a-t-il d'éléments de chaque ordre ?</li></ol>`,
      correction: R`<p>1. $f_{a,b}(cx + d) = acx + ad + b$, donc $f_{a,b} \circ f_{c,d} = f_{ac,\,ad+b} \in G$. $\mathrm{id} = f_{1,0}$, et l'inverse de $f_{a,b}$ est $f_{a^{-1},\,-a^{-1}b}$. $G$ est un sous-groupe du groupe des bijections de $\Z/5\Z$. $|G| = 4 \times 5 = 20$. Non abélien : $f_{2,0} \circ f_{1,1} = f_{2,2}$ et $f_{1,1} \circ f_{2,0} = f_{2,1}$.</p>
        <p>2. $\lambda(f_{a,b} \circ f_{c,d}) = ac$. Surjectif : $\lambda(f_{a,0}) = a$. $T = \{f_{1,b}\}$ : les $5$ translations. C'est un noyau, donc il est distingué, et $G/T \simeq (\Z/5\Z)^\times$, cyclique d'ordre $4$.</p>
        <p>3. $ax + b = x \iff (a - 1)x = -b$ : $a - \overline 1$ est inversible dans le corps $\Z/5\Z$, donc il y a une unique solution $x_0$. Alors $f_{a,b}(x) - x_0 = a(x - x_0)$, donc $f_{a,b}^k(x) - x_0 = a^k(x - x_0)$ : $f_{a,b}^k = \mathrm{id} \iff a^k = \overline 1$.</p>
        <p>4. Ordre $1$ : $1$. Translations non nulles, ordre $5$ : $4$. $a = \overline 4$, ordre $2$ : $5$. $a = \overline 2$ ou $\overline 3$, ordre $4$ : $10$. Total : $20$. ✓</p>` },
    { id: 'divisible', title: 'Morphismes vers un groupe fini', diff: 3,
      enonce: R`<ol><li>Soit $G'$ un groupe fini d'ordre $n$ et $f : (\Q, +) \to G'$ un morphisme. Montre que $f(nx) = e'$ pour tout $x \in \Q$, puis que $f$ est constant.</li><li>Montre que $(\Q, +)$ n'a pas de sous-groupe $H \ne \Q$ tel que $\Q/H$ soit fini.</li><li>Le groupe quotient $\Q/\Z$ est-il fini ? Montre que tous ses éléments sont d'ordre fini.</li></ol>`,
      correction: R`<p>1. $f(nx) = f(x)^n = e'$ par Lagrange dans $G'$. Tout $y \in \Q$ s'écrit $y = n \times \frac yn$ : $f(y) = e'$.</p>
        <p>2. $\Q$ est abélien, donc $H$ est distingué, et $\pi : \Q \to \Q/H$ est un morphisme surjectif. Si $\Q/H$ est fini, $\pi$ est constant d'après la question 1 : $\Q/H$ est réduit au neutre et $H = \Q$.</p>
        <p>3. D'après la question 2, $\Q/\Z$ est <strong>infini</strong>, car $\Z \ne \Q$. La classe de $\frac pq$ vérifie $q \cdot \frac pq = p \in \Z$ : son ordre divise $q$, il est fini.</p>` }
  ];

  const details = {
    'sg': { but: '<p>Appliquer le critère, ou trouver le contre-exemple.</p>', methode: R`<p>D'abord le neutre : s'il manque, c'est fini. Puis $xy^{-1}$ (ou $x - y$ en notation additive).</p>`, etapes: ['Je repère la loi : elle décide du neutre et de l’inverse.', R`Cas 3 : l'« inverse » de $y$ est $-y$, le critère devient $x - y \in H$.`, R`Cas 4 : l'inverse ne pose pas de problème, c'est le <strong>produit</strong> qui sort de $H$. Pour $n = 2$ en revanche, $H = G$.`, 'Cas 5 : je traduis « $\\tau^{-1}(n) = n$ » à partir de $\\tau(n) = n$.'], retenir: '<p>Pour réfuter, <b>un</b> contre-exemple explicite ; pour prouver, des éléments quelconques.</p>' },
    'loi': { but: '<p>Vérifier les axiomes sans calculs pénibles.</p>', methode: R`<p>La formule $1 + x * y = (1 + x)(1 + y)$ ramène tout à la multiplication.</p>`, etapes: ['Loi interne : à ne pas oublier, c’est là que sert l’exclusion de $-1$.', 'Associativité : je compare $1 + (\\dots)$ des deux côtés.', R`Neutre : je résous $x * y = x$ pour tout $x$, ce qui donne $y = 0$.`, R`Question 3 : $1 + (2 * x * 3) = 3(1 + x)4$.`, 'Vérification : $2 * (-\\frac12) = 2 - \\frac12 - 1 = \\frac12$, et $\\frac12 * 3 = \\frac12 + 3 + \\frac32 = 5$ ✓.'], retenir: '<p>Une loi bizarre est souvent une loi connue déguisée par une bijection.</p>' },
    'centre': { but: '<p>Manipuler des éléments qui commutent.</p>', methode: '<p>Critère de sous-groupe, en travaillant avec un $h$ quelconque.</p>', etapes: [R`De $g'h = hg'$, je tire $hg'^{-1} = g'^{-1}h$ en multipliant des deux côtés.`, R`J'enchaîne : je fais traverser $h$ à travers $g'^{-1}$, puis $g$.`, R`Distingué : $z$ commute avec $g$, donc $gzg^{-1} = z$.`, R`$C(a)$ : même preuve avec un seul $h$. $a$ commute avec ses puissances.`], retenir: R`<p>$Z(G) = G \iff G$ est abélien.</p>` },
    'ordre-conj': { but: '<p>Quatre résultats classiques sur les ordres.</p>', methode: R`<p>Montrer que $g^k = e$ et $h^k = e$ ont lieu pour les mêmes $k$.</p>`, etapes: ['1. Écrire le produit en entier : les facteurs voisins s’annulent.', R`2. Écrire $ba$ comme un conjugué de $ab$ : je mets $b$ devant et $b^{-1}$ derrière.`, R`3. Deux temps : $(ab)^{mn} = e$, donc $o(ab) \mid mn$ ; puis $mn$ divise tout $k$ qui convient.`, R`Élever à la puissance $m$ fait disparaître $a$ : c'est l'astuce.`, R`4. Sans commutation, on ne peut rien dire de $o(ab)$.`], retenir: R`<p>Si $m \wedge n \ne 1$, 3 est faux : prendre $b = a^{-1}$.</p>` },
    'cycliques': { but: '<p>Décrire entièrement un groupe cyclique.</p>', methode: '<p>Diviseurs de $n$ → sous-groupes ; nombres premiers avec $n$ → générateurs.</p>', etapes: [R`Ordre de $\overline k$ : $\frac{n}{n \wedge k}$. Exemple : $\overline 8$, $12 \wedge 8 = 4$, ordre $3$ ($8, 16 = 4, 24 = 0$).`, R`Le sous-groupe d'ordre $d$ est formé des multiples de $\frac{12}d$.`, 'Il contient tous les éléments dont l’ordre divise $d$.', 'Inclusions : comparer les ordres suffit, grâce à l’unicité.'], retenir: R`<p>$\langle \overline k \rangle = \langle \overline{n \wedge k} \rangle$ dans $\Z/n\Z$.</p>` },
    'unites': { but: '<p>Traiter un groupe multiplicatif cyclique.</p>', methode: R`<p>Trouver un élément d'ordre $p - 1$, puis tout exprimer avec ses puissances.</p>`, etapes: [R`Pour prouver l'ordre $10$ : vérifier $2^{10/2} \ne 1$ et $2^{10/5} \neq 1$.`, 'Je dresse la table des puissances : elle sert pour toutes les questions.', R`Générateurs : exposants premiers avec $10$, et non éléments premiers avec $10$.`, R`Sous-groupe d'ordre $d$ : engendré par $\overline 2^{10/d}$.`, 'Non cyclique : montrer qu’aucun élément n’a l’ordre du groupe.'], retenir: R`<p>$(\Z/p\Z)^\times$ se comporte comme $\Z/(p-1)\Z$, les <b>exposants</b> jouant le rôle des éléments.</p>` },
    'morphismes': { but: '<p>Reconnaître un morphisme et calculer noyau et image.</p>', methode: '<p>Test rapide : $f(e) = e’$ ? Puis $f(xy) = f(x)f(y)$ en respectant <b>chaque</b> loi.</p>', etapes: [R`$f_2$ échoue au premier test.`, R`$f_3$ : à gauche on additionne, à droite on multiplie : $f(n + m) = f(n)f(m)$.`, R`$f_1$ marche car $\C^*$ est abélien ; $f_4$ échoue car $${S(3)}$ ne l'est pas.`, R`Noyau de $f_3$ : $i^n = 1 \iff 4 \mid n$.`], retenir: R`<p>$x \mapsto x^k$ est un morphisme si $G$ est abélien. Pour $x \mapsto x^2$, c'est même équivalent.</p>` },
    'homs': { but: '<p>Déterminer un ensemble de morphismes.</p>', methode: '<p>Groupe de départ monogène : l’image du générateur décide de tout. Sinon, chercher une contrainte de divisibilité.</p>', etapes: [R`Analyse : $f(\overline k) = kf(\overline 1)$.`, R`Condition : $\overline{12} = \overline 0$ au départ, donc $12f(\overline 1) = 0$ à l'arrivée.`, R`Synthèse : si $12y = 0$, l'application $\overline k \mapsto ky$ est bien définie et c'est un morphisme.`, R`$18 \mid 12y$ : je simplifie par $6$, puis Gauss.`, R`Pour $\Q$ : on peut toujours « diviser » un élément de $\Q$, mais pas un entier.`], retenir: R`<p>Il y a $m \wedge n$ morphismes de $\Z/m\Z$ dans $\Z/n\Z$.</p>` },
    's3': { but: '<p>Connaître à fond le plus petit groupe non abélien.</p>', methode: '<p>Lagrange limite les ordres ; pour les classes, on calcule tout.</p>', etapes: ['Les sous-groupes d’ordre $2$ et $3$ sont cycliques : je cherche les éléments d’ordre $2$ et $3$.', R`Classe à gauche $aH$ : je multiplie $a$ par chaque élément de $H$ <strong>à droite de $a$</strong>.`, 'Je m’arrête quand tous les éléments sont placés : trois classes de deux éléments.', 'Distingué : il suffit d’une classe qui diffère pour conclure non.', R`Pour montrer que deux groupes ne sont pas isomorphes : une propriété que l'un a et pas l'autre.`], retenir: '<p>Indice $2$ : toujours distingué. Indice $3$ : pas forcément.</p>' },
    'carres-e': { but: '<p>Un raisonnement court, souvent demandé.</p>', methode: R`<p>$g^2 = e$ se lit $g = g^{-1}$, et l'inverse d'un produit renverse l'ordre.</p>`, etapes: [R`J'applique l'hypothèse à $x$, à $y$ <strong>et à $xy$</strong>.`, 'Ordre 4 : Lagrange ne laisse que trois ordres possibles.', 'Je sépare selon qu’il existe un élément d’ordre $4$.', 'Non isomorphes : un isomorphisme conserve les ordres des éléments.'], retenir: '<p>Tout groupe d’ordre inférieur ou égal à $5$ est abélien ; le premier non abélien est d’ordre $6$.</p>' },
    'lagrange': { but: '<p>Combiner Lagrange et l’arithmétique.</p>', methode: '<p>Un ordre qui divise deux nombres premiers entre eux vaut $1$.</p>', etapes: [R`1. $H \cap K$ est un sous-groupe des <strong>deux</strong> : j'applique Lagrange deux fois.`, R`2. L'ordre de $f(x)$ divise $o(x)$ (morphisme) et $|G'|$ (Lagrange).`, R`3. Bézout sur les exposants : on reconnaît l'idée de RSA.`, 'Pour un ensemble fini, injectif suffit pour bijectif.', R`4. Lagrange sert surtout à <strong>interdire</strong>.`], retenir: R`<p>$g^{|G|} = e$ : à utiliser dès que $G$ est fini.</p>` },
    'produit': { but: '<p>Comprendre les produits de groupes cycliques.</p>', methode: '<p>L’ordre d’un couple est un PPCM : tout se ramène à l’arithmétique.</p>', etapes: [R`$k(x, y) = 0$ : deux conditions de divisibilité, réunies par le PPCM.`, R`Cyclique $\iff$ un élément d'ordre $mn$.`, R`Pour compter les éléments d'ordre $2$ : résoudre $2z = 0$, puis enlever le neutre.`, R`Pour montrer un isomorphisme : découper en facteurs premiers entre eux et regrouper autrement.`], retenir: R`<p>Deux groupes finis isomorphes ont le <b>même nombre d'éléments de chaque ordre</b>.</p>` },
    'affine': { but: '<p>Un problème complet sur un groupe concret.</p>', methode: '<p>Tout ramener aux paramètres $a$ et $b$.</p>', etapes: [R`Composition : je remplace $x$ par $cx + d$. L'ordre compte : $ad + b$ et non $cb + d$.`, R`Deux couples différents donnent deux applications différentes ($b = f(0)$, $a = f(1) - f(0)$) : $20$ éléments.`, R`Distingué : je cite « noyau d'un morphisme », c'est immédiat.`, R`3. Je prends le point fixe comme origine : l'application devient une multiplication par $a$.`, R`4. Ordres dans $(\Z/5\Z)^\times$ : $o(\overline 2) = o(\overline 3) = 4$, $o(\overline 4) = 2$. Chaque $a$ donne $5$ valeurs de $b$.`], retenir: '<p>Le total des éléments par ordre doit redonner $|G|$ : contrôle immédiat.</p>' },
    'divisible': { but: '<p>Exploiter la divisibilité de ℚ et Lagrange.</p>', methode: R`<p>Dans $\Q$, tout élément est $n$ fois un autre. Dans un groupe d'ordre $n$, $y^n = e$.</p>`, etapes: ['Attention aux notations : additive au départ, multiplicative à l’arrivée.', R`$f(nx) = f(x + \dots + x) = f(x)^n$.`, 'Question 2 : j’applique la question 1 à la projection sur le quotient.', R`Question 3 : ordre fini pour chaque élément n'implique pas groupe fini.`], retenir: '<p>Le même argument marche pour $\\R$, $\\C^*$ ou le groupe des complexes de module $1$.</p>' }
  };

  /* ------------------------------------------------------------------ */
  const generateurs = {
    sgzn: { title: 'Sous-groupes de ℤ/nℤ', diff: 1, make(r) {
      const n = r.pick([8, 9, 10, 14, 15, 16, 18, 20, 21, 22, 24, 25, 27, 28, 30]), k = r.int(2, n - 2), o = n / gcd(n, k);
      return { enonce: R`<ol><li>Quel est l'ordre de $${cl(k)}$ dans $(${Zn(n)}, +)$ ?</li><li>Combien $${Zn(n)}$ a-t-il de générateurs ? Donne-les.</li><li>Donne tous ses sous-groupes.</li></ol>`,
        correction: R`<p>1. $\dfrac{${n}}{${n} \wedge ${k}} = \dfrac{${n}}{${gcd(n, k)}} = ${o}$.</p><p>2. $\varphi(${n}) = ${phi(n)}$ générateurs : $${uns(n).map(cl).join(', ')}$.</p><p>3. Un sous-groupe par diviseur de $${n}$ :</p>${tab(['Ordre', 'Générateur', 'Éléments'], lignesSG(n))}`,
        detail: { but: '<p>Appliquer le théorème sur les groupes cycliques.</p>', methode: R`<p>Lister les diviseurs $d$ de $n$ ; le sous-groupe d'ordre $d$ est formé des multiples de $\frac nd$.</p>`, etapes: [R`Ordre de $${cl(k)}$ : le plus petit $m \geq 1$ tel que $${n} \mid ${k}m$.`, R`Générateurs : les entiers premiers avec $${n}$.`, R`Diviseurs de $${n}$ : $${divisors(n).join(', ')}$, donc $${divisors(n).length}$ sous-groupes.`, R`$${cl(k)}$ engendre le sous-groupe d'ordre $${o}$, c'est-à-dire $${eng(cl(mod(n / o, n)))}$.`], retenir: '<p>« Un seul sous-groupe par diviseur » : à citer, c’est le théorème du cours.</p>' },
        verif: () => { const vus = new Set(); for (let a = 0; a < n; a++) for (let b = a; b < n; b++) vus.add(cloture([a, b], (x, y) => (x + y) % n, 0).join()); const att = divisors(n).map(d => mults(n / d, n).join()); let m = 1; while (m * k % n) m++; return vus.size === att.length && att.every(x => vus.has(x)) && m === o && uns(n).every(g => cloture([g], (x, y) => (x + y) % n, 0).length === n); } };
    } },
    unites: { title: 'Le groupe (ℤ/pℤ)ˣ', diff: 2, make(r) {
      const p = r.pick([7, 13, 17, 19, 23]), g = prim(p), n = p - 1, fs = ML.factor(n).map(x => x[0]), gens = uns(n).map(k => powMod(g, k, p)).sort((a, b) => a - b);
      return { enonce: R`<ol><li>Montre que $${U(p)}$ est cyclique, en étudiant l'ordre de $${cl(g)}$.</li><li>Donne tous ses générateurs.</li><li>Donne tous ses sous-groupes.</li></ol>`,
        correction: R`<p>1. Le groupe est d'ordre $${n}$, et l'ordre de $${cl(g)}$ divise $${n}$. ${fs.map(q => R`$${g}^{${n / q}} \equiv ${powMod(g, n / q, p)}$`).join(' et ')} : ${fs.length > 1 ? 'aucune de ces puissances ne vaut' : 'cette puissance ne vaut pas'} $1$, donc l'ordre n'est pas un diviseur strict de $${n}$. $${cl(g)}$ est d'ordre $${n}$ : c'est un générateur.</p>${tab(['$k$', ...Array.from({ length: n }, (_, i) => i + 1)], [[`$${g}^k$`, ...Array.from({ length: n }, (_, i) => powMod(g, i + 1, p))]])}<p>2. Les $${cl(g)}^k$ avec $k \wedge ${n} = 1$ ($k = ${uns(n).join(', ')}$) : $${gens.map(cl).join(', ')}$.</p><p>3. Un par diviseur de $${n}$ :</p>${tab(['Ordre', 'Générateur', 'Éléments'], divisors(n).map(d => ['$' + d + '$', `$${cl(g)}^{${n / d}} = ${cl(powMod(g, n / d, p))}$`, '$' + engU(powMod(g, n / d, p), p).map(cl).join(', ') + '$']))}`,
        detail: { but: '<p>Exploiter un générateur.</p>', methode: R`<p>Tester seulement les exposants $\frac{n}{q}$, $q$ facteur premier de $n = ${n}$.</p>`, etapes: [R`$${n} = ${ML.factorTex(n)}$ : tout diviseur strict de $${n}$ divise l'un des nombres $${fs.map(q => n / q).join(', ')}$.`, 'Table des puissances : je multiplie par le générateur en réduisant à chaque fois.', R`Générateurs : $\varphi(${n}) = ${phi(n)}$ éléments.`, R`Sous-groupe d'ordre $d$ : les puissances de $${cl(g)}^{${n}/d}$.`], retenir: R`<p>$\overline{-1} = ${cl(p - 1)}$ est toujours l'unique élément d'ordre $2$.</p>` },
        verif: () => { const vus = new Set(); for (let a = 1; a < p; a++) for (let b = a; b < p; b++) vus.add(cloture([a, b], (x, y) => x * y % p, 1).join()); const att = divisors(n).map(d => engU(powMod(g, n / d, p), p).join()); return vus.size === att.length && att.every(x => vus.has(x)) && uns(p).filter(a => ordMod(a, p) === n).join() === gens.join() && fs.every(q => powMod(g, n / q, p) !== 1); } };
    } },
    homs: { title: 'Morphismes de ℤ/mℤ dans ℤ/nℤ', diff: 3, make(r) {
      let m, n, d; do { m = r.int(4, 24); n = r.int(4, 24); d = gcd(m, n); } while (d < 2 || m === n || d === m && d === n); const pas = n / d, ys = Array.from({ length: d }, (_, i) => i * pas), y = r.pick(ys.slice(1)), im = mults(gcd(y, n), n), K = m / im.length;
      return { enonce: R`<ol><li>Détermine tous les morphismes de groupes de $(${Zn(m)}, +)$ dans $(${Zn(n)}, +)$.</li><li>Détermine le noyau et l'image de celui qui envoie $\overline 1$ sur $${cl(y)}$. Est-il injectif ? surjectif ?</li></ol>`,
        correction: R`<p>1. $f(\overline k) = k\,f(\overline 1)$ : $f$ est déterminé par $y = f(\overline 1)$. Il faut et il suffit que $${m}y = \overline 0$ dans $${Zn(n)}$ : $${n} \mid ${m}y \iff ${pas} \mid ${m / d === 1 ? '' : m / d}y${pas === 1 ? '$, toujours vrai' : m / d === 1 ? '$' : R` \iff ${pas} \mid y$ (Gauss)`}. Donc $y \in ${ens(ys.map(cl))}$ : <strong>${d} morphismes</strong>.</p><p>2. L'image est engendrée par $${cl(y)}$ : $\Imm f = ${ens(im.map(cl))}$, d'ordre $${im.length}$. Le noyau est d'ordre $\frac{${m}}{${im.length}} = ${K}$ : c'est $${ens(mults(im.length, m).map(cl))}$.</p><p>$f$ est ${K === 1 ? 'injectif' : 'non injectif'} et ${im.length === n ? 'surjectif' : 'non surjectif'}.</p>`,
        detail: { but: '<p>Décrire tous les morphismes, puis en étudier un.</p>', methode: R`<p>L'image du générateur doit vérifier $my = 0$.</p>`, etapes: [R`$\overline{${m}} = \overline 0$ au départ impose $${m}y = \overline 0$ à l'arrivée.`, R`PGCD : $${m} \wedge ${n} = ${d}$. Je simplifie par $${d}$.`, R`Les solutions sont les multiples de $${pas}$ : il y en a $${d}$.`, R`Ordre de $${cl(y)}$ dans $${Zn(n)}$ : $\frac{${n}}{${n} \wedge ${y}} = ${im.length}$. C'est l'ordre de l'image.`, R`$|\Ker f| \times |\Imm f| = ${K} \times ${im.length} = ${m}$ : je contrôle.`], retenir: R`<p>Nombre de morphismes : $m \wedge n$.</p>` },
        verif: () => { const s = []; for (let c = 0; c < n; c++) { let ok = true; for (let a = 0; a < m; a++) for (let b = 0; b < m; b++) if ((a + b) % m * c % n !== (a * c + b * c) % n) ok = false; if (ok) s.push(c); } const I = [...new Set(Array.from({ length: m }, (_, k) => k * y % n))].sort((a, b) => a - b), ker = Array.from({ length: m }, (_, k) => k).filter(k => k * y % n === 0); return s.join() === ys.join() && I.join() === im.join() && ker.join() === mults(im.length, m).join(); } };
    } },
    classes: { title: 'Classes modulo un sous-groupe', diff: 2, make(r) {
      let n, a, H; do { n = r.pick([13, 15, 16, 17, 19, 20, 21, 24, 28, 9, 11]); a = r.pick(uns(n).slice(1)); H = engU(a, n); } while (H.length < 2 || phi(n) / H.length < 2 || phi(n) / H.length > 6 || H.length > 6);
      const cs = [], vus = new Set(); uns(n).forEach(x => { if (vus.has(x)) return; const c = H.map(h => h * x % n).sort((u, v) => u - v); c.forEach(y => vus.add(y)); cs.push([x, c]); }); let x, o; const v = uns(n).filter(y => !H.includes(y)); x = r.pick(v); o = 1; { let y = x; while (!H.includes(y)) { y = y * x % n; o++; } }
      return { enonce: R`<p>Dans $G = ${U(n)}$, soit $H = \langle ${cl(a)} \rangle$.</p><ol><li>Donne les éléments de $H$ et l'indice de $H$ dans $G$.</li><li>Détermine les classes de $G$ modulo $H$.</li><li>Quel est l'ordre de la classe de $${cl(x)}$ dans le groupe quotient $G/H$ ?</li></ol>`,
        correction: R`<p>1. $H = ${ens(H.map(cl))}$, d'ordre $${H.length}$. $|G| = \varphi(${n}) = ${phi(n)}$ : l'indice est $\frac{${phi(n)}}{${H.length}} = ${cs.length}$.</p><p>2. $G$ est abélien : classes à gauche et à droite coïncident.</p><ul>${cs.map(([y, c]) => R`<li>$${cl(y)}H = ${ens(c.map(cl))}$</li>`).join('')}</ul><p>3. On cherche le plus petit $k \ge 1$ tel que $${cl(x)}^k \in H$ : ${Array.from({ length: o }, (_, i) => R`$${x}^{${i + 1}} \equiv ${powMod(x, i + 1, n)}$`).join(', ')}. L'ordre est <strong>$${o}$</strong>.</p>`,
        detail: { but: '<p>Calculer des classes et un ordre dans un quotient.</p>', methode: '<p>Je multiplie tous les éléments de $H$ par un élément pas encore classé, jusqu’à épuisement.</p>', etapes: [R`$H$ : puissances de $${cl(a)}$ jusqu'à retrouver $\overline 1$.`, R`$G = ${ens(uns(n).map(cl))}$.`, 'Je prends le plus petit élément pas encore placé, et je calcule sa classe.', 'Contrôle : classes disjointes, toutes de même taille.', R`Dans $G/H$, le neutre est $H$ : $(xH)^k = H \iff x^k \in H$.`], retenir: R`<p>L'ordre de $xH$ divise l'indice ($${cs.length}$) et l'ordre de $x$ ($${ordMod(x, n)}$).</p>` },
        verif: () => cs.length * H.length === phi(n) && vus.size === phi(n) && cs.every(([, c]) => c.length === H.length) && cs.length % o === 0 && H.includes(powMod(x, o, n)) && Array.from({ length: o - 1 }, (_, i) => powMod(x, i + 1, n)).every(y => !H.includes(y)) && ordMod(x, n) % o === 0 };
    } },
    produit: { title: 'Ordres dans un produit', diff: 2, make(r) {
      const m = r.int(3, 15), n = r.int(3, 15), a = r.int(1, m - 1), b = r.int(1, n - 1), oa = m / gcd(m, a), ob = n / gcd(n, b), o = lcm(oa, ob), g = gcd(m, n);
      return { enonce: R`<p>Soit $G = ${Zn(m)} \times ${Zn(n)}$.</p><ol><li>Quel est l'ordre de $(${cl(a)}, ${cl(b)})$ ?</li><li>Quel est le plus grand ordre possible pour un élément de $G$ ?</li><li>$G$ est-il cyclique ?</li></ol>`,
        correction: R`<p>1. $o(${cl(a)}) = \frac{${m}}{${m} \wedge ${a}} = ${oa}$ et $o(${cl(b)}) = \frac{${n}}{${n} \wedge ${b}} = ${ob}$. L'ordre du couple est $${oa} \vee ${ob} = ${o}$.</p><p>2. Tous les ordres divisent $${m} \vee ${n} = ${lcm(m, n)}$, atteint par $(\overline 1, \overline 1)$.</p><p>3. $|G| = ${m * n}$ et $${m} \wedge ${n} = ${g}$ : ${g === 1 ? R`$G$ est <strong>cyclique</strong>, isomorphe à $${Zn(m * n)}$` : R`le plus grand ordre, $${lcm(m, n)}$, est strictement plus petit que $${m * n}$, donc $G$ n'est <strong>pas cyclique</strong>`}.</p>`,
        detail: { but: '<p>Utiliser le PPCM des ordres.</p>', methode: R`<p>Ordre d'un couple : PPCM des ordres des composantes.</p>`, etapes: [R`Première composante : $${m} \wedge ${a} = ${gcd(m, a)}$, ordre $${oa}$.`, R`Deuxième composante : $${n} \wedge ${b} = ${gcd(n, b)}$, ordre $${ob}$.`, R`PPCM : $${o}$.`, R`Cyclique $\iff$ il existe un élément d'ordre $|G|$ $\iff ${m} \wedge ${n} = 1$.`], retenir: '<p>Le théorème chinois et « produit cyclique » sont le même énoncé.</p>' },
        verif: () => { const od = (x, y) => { let k = 1, u = x, v = y; while (u || v) { u = (u + x) % m; v = (v + y) % n; k++; } return k; }; let M = 0; for (let x = 0; x < m; x++) for (let y = 0; y < n; y++) M = Math.max(M, od(x, y)); return od(a, b) === o && M === lcm(m, n) && (M === m * n) === (g === 1); } };
    } }
  };

  /* ------------------------------------------------------------------ */
  const methodes = [
    { title: 'Montrer qu’on a un groupe', cas: R`« Montrer que $H$ est un groupe »`, debut: R`<b>Je cherche un groupe connu qui contient $H$</b>, et je montre que $H$ en est un sous-groupe.`, etapes: [R`$e \in H$.`, R`$x, y \in H$ quelconques : $xy^{-1} \in H$.`, 'Sinon seulement : loi interne, associativité, neutre, inverses.', 'Plus rapide encore : reconnaître un noyau ou une image.'],
      exemple: { enonce: R`<p>$H = \{M \in GL_n(\R) \mid \det M = 1\}$.</p>`, solution: R`<p>C'est le noyau du morphisme $\det : GL_n(\R) \to \R^*$ : un sous-groupe (distingué).</p>` }, pieges: ['Oublier que la loi doit être interne.', R`Écrire $x - y$ pour une loi multiplicative.`] },
    { title: 'Décrire un groupe cyclique', gen: 'sgzn', cas: R`Sous-groupes, générateurs de $\Z/n\Z$ ou d'un groupe cyclique`, debut: '<b>Je liste les diviseurs de $n$.</b>', etapes: [R`Sous-groupe d'ordre $d$ : $\langle g^{n/d} \rangle$ (en additif : multiples de $\frac nd$).`, R`Générateurs : $g^k$ avec $k \wedge n = 1$.`, 'Inclusions = divisibilité des ordres.'],
      exemple: { enonce: R`<p>Sous-groupes de $\Z/10\Z$.</p>`, solution: R`<p>Ordres $1, 2, 5, 10$ : $\{\overline 0\}$, $\langle \overline 5 \rangle$, $\langle \overline 2 \rangle$, $\Z/10\Z$.</p>` }, pieges: [R`Confondre l'ordre $d$ et le générateur $\frac nd$.`] },
    { title: 'Montrer qu’un groupe est cyclique (ou non)', gen: 'unites', cas: R`$(\Z/n\Z)^\times$, produit, groupe donné`, debut: R`<b>Je cherche un élément d'ordre $|G|$.</b>`, etapes: [R`Tester $g^{|G|/q} \ne e$ pour chaque facteur premier $q$ de $|G|$.`, R`Pour « non » : montrer que tous les ordres sont plus petits que $|G|$, ou que $G$ n'est pas abélien, ou qu'il a deux sous-groupes de même ordre.`],
      exemple: { enonce: R`<p>$(\Z/9\Z)^\times$.</p>`, solution: R`<p>Ordre $\varphi(9) = 6$ ; $2^2 = 4$ et $2^3 = 8$ sont différents de $1$ : $\overline 2$ est d'ordre $6$, le groupe est cyclique.</p>` }, pieges: ['S’arrêter après un seul élément qui n’est pas générateur.'] },
    { title: 'Étudier un morphisme', gen: 'homs', cas: 'Vérifier, calculer noyau et image, ou trouver tous les morphismes', debut: R`<b>Je vérifie $f(xy) = f(x)f(y)$</b> avec les bonnes lois.`, etapes: [R`Noyau : résoudre $f(x) = e'$. Injectif $\iff$ noyau trivial.`, 'Image : valeurs atteintes ; engendrée par les images des générateurs.', R`Trouver tous les morphismes depuis $\Z/m\Z$ : choisir $y$ avec $y^m = e'$.`, R`Contrôle : $|G| = |\Ker f| \times |\Imm f|$.`],
      exemple: { enonce: R`<p>Morphismes de $\Z/3\Z$ dans $\Z/4\Z$.</p>`, solution: R`<p>$3y = 0$ dans $\Z/4\Z$, et $3$ est inversible : $y = 0$. Un seul, le morphisme nul.</p>` }, pieges: ['Mélanger loi additive et loi multiplicative.'] },
    { title: 'Utiliser Lagrange et les classes', gen: 'classes', cas: 'Un groupe fini, des ordres, des classes', debut: '<b>J’écris que les ordres divisent $|G|$.</b>', etapes: ['Lister les ordres possibles.', 'Ordre premier : cyclique.', 'Classes : multiplier $H$ par des éléments non encore classés.', R`Distingué ? Indice $2$, noyau, abélien ; sinon tester $ghg^{-1}$.`],
      exemple: { enonce: R`<p>Dans un groupe d'ordre $15$, $g^3 \neq e$ et $g^5 \ne e$. Conclure.</p>`, solution: R`<p>$o(g) \in \{1, 3, 5, 15\}$ ; ce n'est ni $1$, ni $3$, ni $5$ : c'est $15$. Le groupe est cyclique, engendré par $g$.</p>` }, pieges: ['Utiliser la réciproque de Lagrange, qui est fausse.'] },
    { title: 'Ordres dans un produit de groupes', gen: 'produit', cas: R`$\Z/m\Z \times \Z/n\Z$`, debut: '<b>Ordre d’un couple = PPCM des ordres.</b>', etapes: ['Calculer l’ordre de chaque composante.', 'Prendre le PPCM.', R`Cyclique $\iff m \wedge n = 1$.`],
      exemple: { enonce: R`<p>Ordre de $(\overline 2, \overline 3)$ dans $\Z/8\Z \times \Z/9\Z$.</p>`, solution: R`<p>$4 \vee 3 = 12$.</p>` }, pieges: ['Multiplier les ordres au lieu de prendre leur PPCM.'] }
  ];
  const plan = { etapes: [
    { titre: 'Identifier la loi', faire: '<b>Additive ou multiplicative ?</b> Écrire le neutre et l’inverse avant de commencer.', questions: ['Le groupe est-il fini ? abélien ? cyclique ?'] },
    { titre: 'Écrire l’ordre', faire: R`$|G|$, puis ses <b>diviseurs</b> : ordres possibles des éléments et des sous-groupes.` },
    { titre: 'Trouver la structure', faire: 'Un <b>générateur</b> ? Un <b>morphisme</b> dont l’objet étudié est le noyau ou l’image ?', questions: ['Est-ce un groupe connu, déguisé ?'] },
    { titre: 'Calculer', faire: R`Ordres ($\frac{n}{n \wedge k}$, PPCM), classes, noyau, image.` },
    { titre: 'Vérifier', faire: R`Le nombre d'éléments : $|G| = |\Ker f||\Imm f|$, classes de même taille, somme par ordre.` }
  ] };
  const reperes = [
    { etape: 1, si: R`$(\Z/n\Z, +)$ ou $(\Z/n\Z)^\times$`, alors: R`Ordre $n$ pour le premier, <b>$\varphi(n)$</b> pour le second. Ne pas les confondre.` },
    { etape: 1, si: '« Montrer que … est un sous-groupe »', alors: 'Critère, ou noyau d’un morphisme, ou intersection de sous-groupes.' },
    { etape: 2, si: 'Un groupe d’ordre premier', alors: 'Il est cyclique ; pas d’autre sous-groupe que $\\{e\\}$ et lui-même.' },
    { etape: 2, si: R`$g^k = e$ dans l'énoncé`, alors: R`$o(g)$ divise $k$ ; et $|G|$ si $G$ est fini.` },
    { etape: 2, si: 'Deux ordres premiers entre eux', alors: 'Intersection triviale, morphisme constant.' },
    { etape: 3, si: R`$g^2 = e$ pour tout $g$`, alors: R`$g = g^{-1}$, donc $xy = yx$.` },
    { etape: 3, si: 'Montrer que deux groupes ne sont <b>pas</b> isomorphes', alors: 'Comparer : abélien, cyclique, nombre d’éléments d’un ordre donné.', ex: R`<p>$\Z/2\Z \times \Z/2\Z$ et $\Z/4\Z$ : le premier n'a pas d'élément d'ordre $4$.</p>` },
    { etape: 3, si: 'Montrer que deux groupes sont isomorphes', alors: R`Un morphisme bijectif explicite, deux groupes cycliques de même ordre, ou $G/\Ker f \simeq \Imm f$.` },
    { etape: 3, si: R`Un sous-groupe $H$ de $G$ avec $|G| = 2|H|$`, alors: 'Il est distingué.' },
    { etape: 4, si: R`$yxy^{-1}$`, alors: R`Même ordre que $x$ ; $(yxy^{-1})^n = yx^ny^{-1}$.` },
    { etape: 4, si: R`Ordre d'une classe $xH$`, alors: R`Le plus petit $k \ge 1$ tel que $x^k \in H$.` },
    { etape: 5, si: R`Un ordre qui ne divise pas $|G|$`, alors: 'Il y a une erreur.' }
  ];

  L2.chapter('arith-groupes', 'groupes', {
    intro: R`<p>$\Z/n\Z$, les inversibles modulo $n$, les permutations : ce sont tous des <b>groupes</b>. Ce chapitre dégage ce qu'ils ont en commun. Deux idées dominent : l'<b>ordre</b> d'un élément et le <b>théorème de Lagrange</b>.</p>`,
    cours, fiche, exercices, details, generateurs, methodes, plan, reperes
  });
})();
