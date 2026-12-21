/* Analyse 3 — Chapitre 3 : Intégrales généralisées */
(function () {
  'use strict';
  const R = String.raw;
  const { F, poly } = ML;

  /* ------------------------------------------------------------------ */
  /* Outils de génération                                                */
  /* ------------------------------------------------------------------ */
  /* x^a (a fraction) : x, \sqrt{x}, x^{3/2}… */
  function xpow(a) {
    a = F(a);
    if (a.isOne()) return 'x';
    if (a.eq(F(1, 2))) return R`\sqrt{x}`;
    if (a.isZero()) return '1';
    return 'x^{' + a.texSlash() + '}';
  }
  /* c·x^e, écrit c/x^{-e} si e < 0 */
  function monoTex(c, e) {
    c = F(c); e = F(e);
    if (e.isZero()) return c.tex();
    if (e.val() > 0) return (c.isOne() ? '' : c.tex()) + xpow(e);
    return c.d === 1 ? R`\dfrac{${c.n}}{${xpow(e.neg())}}` : R`\dfrac{${c.n}}{${c.d}${xpow(e.neg())}}`;
  }
  function posPoly(r, deg) { // coefficients ≥ 0, constant et dominant > 0
    const c = [];
    for (let i = 0; i <= deg; i++) c.push(i === deg ? r.int(1, 4) : r.int(0, 5));
    if (c[0] === 0) c[0] = r.int(1, 3);
    return c;
  }
  const xp = p => ML.xMinus(-p, 'x'); // x + p
  const fact = n => (n <= 1 ? 1 : n * fact(n - 1));

  /* ------------------------------------------------------------------ */
  /* Générateurs                                                         */
  /* ------------------------------------------------------------------ */
  const generateurs = {
    reference: {
      title: 'Intégrales de référence : nature et valeur', diff: 1,
      make(r) {
        const form = r.pick(['inf', 'inf', 'zero', 'zero', 'exp']);
        let enonce, cor, steps, conv;
        if (form === 'exp') {
          const a = r.pick([F(1), F(2), F(3), F(1, 2), F(-1), F(-2)]);
          const ex = a.isOne() ? '-x' : a.eq(F(-1)) ? 'x' : (a.val() > 0 ? '-' : '') + a.abs().tex() + 'x';
          enonce = R`$\displaystyle\int_0^{+\infty} e^{${ex}}\dd x$`;
          conv = a.val() > 0;
          if (conv) {
            const inv = F(1).div(a);
            cor = R`<p>$f$ est continue sur $[0, +\infty[$ ; seule la borne $+\infty$ pose problème. Pour $X \gt 0$ : $\displaystyle\int_0^X e^{${ex}}\dd x = \left[-${inv.isOne() ? '' : inv.tex()}e^{${ex}}\right]_0^X = ${inv.tex()}\big(1 - e^{-${a.isOne() ? '' : a.tex()}X}\big) \xrightarrow[X\to+\infty]{} ${inv.tex()}$.</p>
              <p>L'intégrale <strong>converge</strong> et vaut $${inv.tex()}$ (intégrale de référence : $\int_0^{+\infty}e^{-ax}\dd x = \frac1a$ pour $a \gt 0$).</p>`;
            steps = [R`<b>Problème.</b> Borne $+\infty$ seulement.`, R`<b>Primitive.</b> $-${inv.isOne() ? '' : inv.tex()}e^{${ex}}$.`, R`<b>Limite.</b> $e^{-${a.isOne() ? '' : a.tex()}X} \to 0$, donc l'intégrale partielle tend vers $${inv.tex()}$.`];
          } else {
            cor = R`<p>$e^{${ex}} \to +\infty$ quand $x \to +\infty$ : la fonction ne tend pas vers $0$, l'intégrale <strong>diverge grossièrement</strong>. (Directement : $\int_0^X = ${F(1).div(a.neg()).tex()}\big(e^{${a.abs().isOne() ? '' : a.abs().tex()}X} - 1\big) \to +\infty$.)</p>`;
            steps = [R`<b>Limite de $f$.</b> $e^{${ex}} \to +\infty$ en $+\infty$.`, R`<b>Divergence grossière.</b> Si $f$ a une limite $\ell \neq 0$ (ou infinie) en $+\infty$, l'intégrale diverge.`];
          }
        } else {
          const pool = form === 'inf' ? [F(1, 2), F(1), F(3, 2), F(2), F(3), F(2, 3), F(4, 3), F(5, 2)] : [F(1, 3), F(1, 2), F(2, 3), F(1), F(3, 2), F(2)];
          const a = r.pick(pool), e = F(1).sub(a);
          enonce = form === 'inf' ? R`$\displaystyle\int_1^{+\infty} \frac{\dd x}{${xpow(a)}}$` : R`$\displaystyle\int_0^{1} \frac{\dd x}{${xpow(a)}}$`;
          const where = form === 'inf' ? R`$[1, +\infty[$, seule la borne $+\infty$ pose problème` : R`$]0, 1]$, seule la borne $0$ pose problème`;
          conv = form === 'inf' ? a.val() > 1 : a.val() < 1;
          const prim = a.isOne() ? R`\ln x` : F(1).div(e).tex() + R`\,x^{` + e.texSlash() + '}';
          const val = a.isOne() ? null : form === 'inf' ? F(1).div(a.sub(1)) : F(1).div(e);
          const rule = form === 'inf' ? R`$\int_1^{+\infty}\frac{\dd x}{x^\alpha}$ converge si et seulement si $\alpha \gt 1$` : R`$\int_0^1\frac{\dd x}{x^\alpha}$ converge si et seulement si $\alpha \lt 1$`;
          let lim;
          if (a.isOne()) lim = form === 'inf' ? R`$\ln X \to +\infty$` : R`$-\ln \varepsilon \to +\infty$`;
          else if (form === 'inf') lim = conv ? R`$X^{${e.texSlash()}} \to 0$ (exposant négatif), donc l'intégrale partielle tend vers $${val.tex()}$` : R`$X^{${e.texSlash()}} \to +\infty$ (exposant positif)`;
          else lim = conv ? R`$\varepsilon^{${e.texSlash()}} \to 0$ (exposant positif), donc l'intégrale partielle tend vers $${val.tex()}$` : R`$\varepsilon^{${e.texSlash()}} \to +\infty$ (exposant négatif)`;
          const partial = form === 'inf' ? R`\int_1^X \frac{\dd x}{${xpow(a)}} = \Big[${prim}\Big]_1^X` : R`\int_\varepsilon^1 \frac{\dd x}{${xpow(a)}} = \Big[${prim}\Big]_\varepsilon^1`;
          cor = R`<p>La fonction est continue et positive sur ${where}. C'est une intégrale de Riemann avec $\alpha = ${a.tex()}$ : ${rule}.</p>
            <p>Directement : $\displaystyle ${partial}$, et ${lim}.</p>
            <p>L'intégrale <strong>${conv ? 'converge et vaut $' + val.tex() + '$' : 'diverge'}</strong>.</p>`;
          steps = [
            R`<b>Borne à problème.</b> ${where[0].toUpperCase() === '$' ? 'Sur ' + where : where}.`,
            R`<b>Reconnaître une référence.</b> $\frac{1}{${xpow(a)}} = \frac{1}{x^\alpha}$ avec $\alpha = ${a.tex()}$ ; ${rule}.`,
            R`<b>Intégrale partielle.</b> $${partial}$ (primitive de $x^{-\alpha}$ : $\frac{x^{1-\alpha}}{1-\alpha}$ si $\alpha \neq 1$, $\ln x$ si $\alpha = 1$).`,
            R`<b>Limite.</b> ${lim}.`
          ];
        }
        return {
          enonce: R`<p>Déterminer la nature de ${enonce} et, en cas de convergence, sa valeur.</p>`,
          indication: R`<p>Repérez la borne qui pose problème, calculez l'intégrale sur un segment, puis passez à la limite.</p>`,
          correction: cor,
          detail: {
            but: R`<p>Nature et valeur de ${enonce}.</p>`,
            methode: R`<p>Intégrale « partielle » sur un segment (primitive), puis limite. Comparer avec la règle des intégrales de référence.</p>`,
            etapes: steps.concat([R`<b>Conclusion.</b> ${conv ? 'Limite finie : l’intégrale converge.' : 'Pas de limite finie : l’intégrale diverge.'}`]),
            retenir: R`<p>$\int_1^{+\infty}\frac{\dd x}{x^\alpha}$ : convergence ssi $\alpha \gt 1$ ; $\int_0^1\frac{\dd x}{x^\alpha}$ : convergence ssi $\alpha \lt 1$ ; $\int_0^{+\infty}e^{-ax}\dd x = \frac1a$ ($a \gt 0$).</p>`
          }
        };
      }
    },

    equivInf: {
      title: 'Nature en +∞ par équivalent', diff: 1,
      make(r) {
        const form = r.pick(['rat', 'rat', 'sqrt']);
        let f, eqTex, al, lim0, extra = '';
        if (form === 'rat') {
          const p = r.int(0, 2), q = p + r.int(0, 3);
          const P = posPoly(r, p), Q = posPoly(r, q);
          const a = P[p], b = Q[q];
          al = F(q - p);
          f = R`\frac{${poly(P, 'x')}}{${poly(Q, 'x')}}`;
          eqTex = monoTex(F(a, b), F(p - q));
          extra = R`(quotient des termes de plus haut degré : $\frac{${poly([...Array(p).fill(0), a], 'x')}}{${poly([...Array(q).fill(0), b], 'x')}}$)`;
          lim0 = F(a, b);
        } else {
          const k = r.int(1, 3), c = r.int(1, 5), aa = r.int(1, 3), d = r.int(1, 6);
          al = F(2 * k - 1, 2);
          f = R`\frac{\sqrt{x} + ${c}}{${aa === 1 ? '' : aa}${k === 1 ? 'x' : 'x^{' + k + '}'} + ${d}}`;
          eqTex = monoTex(F(1, aa), al.neg());
          extra = R`($\sqrt x + ${c} \sim \sqrt x = x^{1/2}$ et le dénominateur est équivalent à $${aa === 1 ? '' : aa}${k === 1 ? 'x' : 'x^{' + k + '}'}$)`;
          lim0 = null;
        }
        const conv = al.val() > 1;
        let concl;
        if (al.isZero()) concl = R`$f(x) \to ${lim0.tex()} \neq 0$ : l'intégrale <strong>diverge grossièrement</strong>.`;
        else concl = R`$\int_1^{+\infty}\frac{\dd x}{${xpow(al)}}$ ${conv ? 'converge' : 'diverge'} ($\alpha = ${al.tex()} ${conv ? R`\gt` : R`\le`} 1$). Les fonctions étant positives, par le critère des équivalents, l'intégrale <strong>${conv ? 'converge' : 'diverge'}</strong>.`;
        return {
          enonce: R`<p>Déterminer la nature de $\displaystyle\int_1^{+\infty} ${f}\,\dd x$.</p>`,
          indication: R`<p>La fonction est continue et positive sur $[1, +\infty[$ : cherchez un équivalent simple en $+\infty$.</p>`,
          correction: R`<p>$f$ est continue et positive sur $[1, +\infty[$ : seule la borne $+\infty$ pose problème. ${extra} :</p>
            $$f(x) \underset{x\to+\infty}{\sim} ${eqTex}.$$<p>${concl}</p>`,
          detail: {
            but: R`<p>Nature de $\int_1^{+\infty} f$ avec $f(x) = ${f}$.</p>`,
            methode: R`<p>Fonction <strong>positive</strong> → <strong>équivalent</strong> en $+\infty$ → comparaison à $\int_1^{+\infty}\frac{\dd x}{x^\alpha}$.</p>`,
            etapes: [
              R`<b>Continuité, signe.</b> Les coefficients sont positifs : numérateur et dénominateur sont $\gt 0$ sur $[1, +\infty[$. Seule $+\infty$ pose problème.`,
              R`<b>Équivalent.</b> ${extra} : $f(x) \sim ${eqTex}$.`,
              al.isZero() ? R`<b>Divergence grossière.</b> $f$ tend vers une limite non nulle : inutile d'aller plus loin.`
                : R`<b>Référence.</b> $\frac{1}{${xpow(al)}}$ avec $\alpha = ${al.tex()}$ : ${conv ? R`$\alpha \gt 1$, convergence` : R`$\alpha \le 1$, divergence`}.`,
              R`<b>Conclusion.</b> ${concl}`
            ],
            retenir: R`<p>En $+\infty$, une fraction rationnelle positive est intégrable si et seulement si deg(dénominateur) − deg(numérateur) $\ge 2$.</p>`
          }
        };
      }
    },

    equiv0: {
      title: 'Nature en 0 par équivalent', diff: 2,
      make(r) {
        const G = r.pick([
          { t: R`\sin x`, k: 1, c: F(1), e: 'x' },
          { t: R`1 - \cos x`, k: 2, c: F(1, 2), e: R`\frac{x^2}{2}` },
          { t: R`e^x - 1`, k: 1, c: F(1), e: 'x' },
          { t: R`\ln(1 + x)`, k: 1, c: F(1), e: 'x' },
          { t: R`\sin^2 x`, k: 2, c: F(1), e: 'x^2' },
          { t: R`\arctan x`, k: 1, c: F(1), e: 'x' }
        ]);
        const be = r.pick([F(1, 2), F(1), F(3, 2), F(2), F(5, 2), F(3)]);
        const ex = F(G.k).sub(be);              // f ~ c x^ex
        const conv = ex.val() > -1;
        const f = R`\frac{${G.t}}{${xpow(be)}}`;
        const eq = monoTex(G.c, ex);
        let concl;
        if (ex.val() >= 0) concl = R`$f$ a une limite finie en $0$ (${ex.isZero() ? R`$f(x) \to ${G.c.tex()}$` : R`$f(x) \to 0$`}) : elle se prolonge par continuité en $0$, l'intégrale est <strong>faussement impropre</strong> et <strong>converge</strong> (convergence triviale).`;
        else concl = R`$\int_0^1\frac{\dd x}{${xpow(ex.neg())}}$ ${conv ? 'converge' : 'diverge'} ($\alpha = ${ex.neg().tex()} ${conv ? R`\lt` : R`\ge`} 1$). La fonction étant positive, par équivalence l'intégrale <strong>${conv ? 'converge' : 'diverge'}</strong>.`;
        return {
          enonce: R`<p>Déterminer la nature de $\displaystyle\int_0^1 ${f}\,\dd x$.</p>`,
          indication: R`<p>Équivalent usuel du numérateur en $0$, puis comparaison avec $\int_0^1 \frac{\dd x}{x^\alpha}$.</p>`,
          correction: R`<p>$f$ est continue et positive sur $]0, 1]$ : seule la borne $0$ pose problème. En $0$, $${G.t} \sim ${G.e}$, donc</p>
            $$f(x) \underset{x\to0}{\sim} \frac{${G.e}}{${xpow(be)}} = ${eq}.$$<p>${concl}</p>`,
          detail: {
            but: R`<p>Nature de $\int_0^1 ${f}\,\dd x$.</p>`,
            methode: R`<p>Fonction positive → équivalent en $0$ (développements limités usuels) → $\int_0^1\frac{\dd x}{x^\alpha}$, qui converge ssi $\alpha \lt 1$.</p>`,
            etapes: [
              R`<b>Borne à problème.</b> $f$ est continue sur $]0, 1]$ ; le dénominateur s'annule en $0$.`,
              R`<b>Signe.</b> $${G.t} \gt 0$ pour $x \in ]0, 1]$ : $f \ge 0$, on peut utiliser les équivalents.`,
              R`<b>Équivalent usuel.</b> $${G.t} \underset{0}{\sim} ${G.e}$.`,
              R`<b>Équivalent de $f$.</b> $f(x) \sim ${eq}$ (on soustrait les exposants : $${G.k} - ${be.tex()} = ${ex.tex()}$).`,
              R`<b>Conclusion.</b> ${concl}`
            ],
            retenir: R`<p>En $0$ : $f(x) \sim \frac{C}{x^\alpha}$ ($C \gt 0$) ⇒ convergence ssi $\alpha \lt 1$ ; si $f$ a une limite finie, la convergence est triviale.</p>`
          }
        };
      }
    },

    ippExp: {
      title: 'Intégration par parties : ∫ xⁿ e^(−ax)', diff: 2,
      make(r) {
        const n = r.int(1, 3), a = r.int(1, 3);
        const ea = a === 1 ? '-x' : '-' + a + 'x';
        const I = k => F(fact(k), a ** (k + 1));
        const xn = k => (k === 1 ? 'x' : 'x^{' + k + '}');
        const chain = [];
        for (let k = n; k >= 1; k--) chain.push(R`I_${k} = \frac{${k}}{${a}}I_${k - 1}`);
        const vals = [];
        for (let k = 0; k <= n; k++) vals.push(R`I_${k} = ${I(k).tex()}`);
        return {
          enonce: R`<p>Pour $k \in \N$, on pose $I_k = \displaystyle\int_0^{+\infty} x^k e^{${ea}}\dd x$.</p>
            <ol><li>Montrer que $I_k$ converge.</li><li>Calculer $I_0$, puis établir une relation entre $I_k$ et $I_{k-1}$ ($k \ge 1$).</li><li>En déduire $I_${n}$.</li></ol>`,
          indication: R`<p>Convergence : $x^2 \cdot x^ke^{${ea}} \to 0$. Relation : intégration par parties sur $[0, X]$ en dérivant $x^k$.</p>`,
          correction: R`<p>1. $f_k(x) = x^ke^{${ea}}$ est continue et positive sur $[0, +\infty[$, et $x^2f_k(x) \to 0$ en $+\infty$ (croissances comparées) : $f_k(x) \le \frac{1}{x^2}$ pour $x$ assez grand, donc $I_k$ converge.</p>
            <p>2. $I_0 = \frac{1}{${a}}$ (référence). Pour $X \gt 0$, par parties avec $u = x^k$, $v' = e^{${ea}}$, $v = -\frac1{${a}}e^{${ea}}$ :</p>
            $$\int_0^X x^ke^{${ea}}\dd x = \Big[-\tfrac{1}{${a}}x^ke^{${ea}}\Big]_0^X + \frac{k}{${a}}\int_0^X x^{k-1}e^{${ea}}\dd x.$$
            <p>Le crochet vaut $-\frac1{${a}}X^ke^{-${a === 1 ? '' : a}X} \to 0$ ; les intégrales convergeant, $I_k = \frac{k}{${a}}I_{k-1}$.</p>
            <p>3. $${chain.join(',\\ ')}$ : $${vals.join(',\\ ')}$. Plus généralement $I_k = \dfrac{k!}{${a}^{k+1}}$, d'où <strong>$I_${n} = ${I(n).tex()}$</strong>.</p>`,
          detail: {
            but: R`<p>Calculer $\int_0^{+\infty}${xn(n)}e^{${ea}}\dd x$ par intégrations par parties successives.</p>`,
            methode: R`<p>Convergence par $x^2f(x) \to 0$ ; IPP <strong>sur un segment</strong> $[0, X]$ puis $X \to +\infty$ ; relation de récurrence.</p>`,
            etapes: [
              R`<b>Convergence.</b> $x^{k+2}e^{${ea}} \to 0$ en $+\infty$, donc $0 \le f_k(x) \le \frac1{x^2}$ pour $x \ge A$ ; et $\int^{+\infty}\frac{\dd x}{x^2}$ converge.`,
              R`<b>Valeur de $I_0$.</b> $\int_0^X e^{${ea}}\dd x = \frac1{${a}}(1 - e^{-${a === 1 ? '' : a}X}) \to \frac1{${a}}$.`,
              R`<b>IPP sur $[0, X]$.</b> $u = x^k$, $u' = kx^{k-1}$, $v' = e^{${ea}}$, $v = -\frac1{${a}}e^{${ea}}$.`,
              R`<b>Crochet.</b> $\big[-\frac1{${a}}x^ke^{${ea}}\big]_0^X = -\frac1{${a}}X^ke^{-${a === 1 ? '' : a}X} \to 0$ (pour $k \ge 1$, le terme en $0$ est nul).`,
              R`<b>Relation.</b> $I_k = \frac{k}{${a}}I_{k-1}$.`,
              R`<b>Valeurs.</b> $${vals.join(',\\ ')}$.`
            ],
            retenir: R`<p>$\int_0^{+\infty}x^ke^{-ax}\dd x = \frac{k!}{a^{k+1}}$ ; on fait l'IPP sur $[0, X]$ et on vérifie que le crochet a une limite.</p>`
          }
        };
      }
    },

    fracSimple: {
      title: 'Décomposition en éléments simples', diff: 2,
      make(r) {
        let p, q;
        do { p = r.int(0, 3); q = r.int(1, 4); } while (q <= p);
        const a = r.int(1, 2);
        const d = q - p;
        const ratio = F(a + q, a + p);
        const lnTex = ratio.d === 1 ? R`\ln ${ratio.n}` : R`\ln\frac{${ratio.n}}{${ratio.d}}`;
        const coef = d === 1 ? '' : R`\frac{1}{${d}}`;
        const den = R`(${xp(p)})(${xp(q)})`.replace('(x)', 'x');
        return {
          enonce: R`<p>Justifier la convergence et calculer $\displaystyle\int_${a}^{+\infty} \frac{\dd x}{${den}}$.</p>`,
          indication: R`<p>$\frac{1}{${den}} = \frac{\alpha}{${xp(p)}} + \frac{\beta}{${xp(q)}}$. Attention : $\int^{+\infty}\frac{\dd x}{${xp(p)}}$ diverge, il ne faut pas séparer les deux intégrales.</p>`,
          correction: R`<p><b>Convergence.</b> La fonction est continue et positive sur $[${a}, +\infty[$ et équivalente à $\frac{1}{x^2}$ en $+\infty$ : l'intégrale converge.</p>
            <p><b>Décomposition.</b> $\dfrac{1}{${den}} = ${coef}\left(\dfrac{1}{${xp(p)}} - \dfrac{1}{${xp(q)}}\right)$.</p>
            <p><b>Calcul sur un segment.</b> Pour $X \gt ${a}$ :</p>
            $$\int_${a}^X \frac{\dd x}{${den}} = ${coef}\Big[\ln\frac{${xp(p)}}{${xp(q)}}\Big]_${a}^X = ${coef}\left(\ln\frac{X ${p ? '+ ' + p : ''}}{X + ${q}} - \ln\frac{${a + p}}{${a + q}}\right).$$
            <p>Quand $X \to +\infty$, $\frac{X ${p ? '+ ' + p : ''}}{X + ${q}} \to 1$ donc son logarithme tend vers $0$ :</p>
            $$\int_${a}^{+\infty} \frac{\dd x}{${den}} = ${coef}${lnTex}.$$
            <p><em>Piège :</em> écrire $\int_${a}^{+\infty}\frac{\dd x}{${xp(p)}} - \int_${a}^{+\infty}\frac{\dd x}{${xp(q)}}$ n'a pas de sens (deux intégrales divergentes) : on regroupe dans un même logarithme <em>avant</em> de passer à la limite.</p>`,
          detail: {
            but: R`<p>Calculer une intégrale généralisée de fraction rationnelle.</p>`,
            methode: R`<p>Convergence par équivalent ; décomposition en éléments simples ; primitive <strong>regroupée</strong> en un seul logarithme ; limite.</p>`,
            etapes: [
              R`<b>Convergence.</b> $\frac{1}{${den}} \sim \frac1{x^2}$ en $+\infty$, fonction positive : convergence.`,
              R`<b>Coefficients.</b> En multipliant par $${xp(p)}$ et en faisant $x = ${-p}$ : $\alpha = \frac{1}{${-p} + ${q}} = ${F(1, d).tex()}$ ; de même $\beta = ${F(-1, d).tex()}$.`,
              R`<b>Primitive.</b> $${coef}\big(\ln(${xp(p)}) - \ln(${xp(q)})\big) = ${coef}\ln\frac{${xp(p)}}{${xp(q)}}$ (les quantités sont positives).`,
              R`<b>Limite en $+\infty$.</b> $\frac{${xp(p)}}{${xp(q)}} \to 1$, $\ln 1 = 0$.`,
              R`<b>Valeur.</b> $0 - ${coef}\ln\frac{${a + p}}{${a + q}} = ${coef}${lnTex}$.`
            ],
            retenir: R`<p>Linéarité : on ne sépare une intégrale généralisée en deux que si les deux morceaux <strong>convergent</strong>.</p>`
          }
        };
      }
    },

    absolue: {
      title: 'Convergence absolue (fonction oscillante)', diff: 1,
      make(r) {
        const k = r.int(1, 3);
        const kx = k === 1 ? 'x' : k + 'x';
        const trig = r.pick(['sin', 'cos']);
        const TF = '\\' + trig;
        const T = (TF + '(' + kx + ')').replace('(x)', ' x');
        let f, bound, ref, borne, a;
        if (r.chance(0.65)) {
          a = r.pick([F(3, 2), F(2), F(3), F(5, 2)]);
          const c = r.int(0, 3);
          const den = xpow(a) + (c ? ' + ' + c : '');
          f = R`\frac{${T}}{${den}}`; borne = 1;
          bound = R`|f(x)| \le \frac{1}{${den}} ${c ? R`\le \frac{1}{${xpow(a)}}` : ''}`;
          ref = R`$\int_1^{+\infty}\frac{\dd x}{${xpow(a)}}$ converge ($\alpha = ${a.tex()} \gt 1$)`;
        } else {
          const m = r.int(1, 3);
          const em = m === 1 ? '-x' : '-' + m + 'x';
          f = R`e^{${em}}${T}`; borne = 0;
          bound = R`|f(x)| \le e^{${em}}`;
          ref = R`$\int_0^{+\infty}e^{${em}}\dd x$ converge (référence, $a = ${m} \gt 0$)`;
        }
        return {
          enonce: R`<p>Montrer que $\displaystyle\int_${borne}^{+\infty} ${f}\,\dd x$ converge.</p>`,
          indication: R`<p>La fonction change de signe : étudiez la convergence absolue, avec $|${TF}| \le 1$.</p>`,
          correction: R`<p>$f$ est continue sur $[${borne}, +\infty[$ mais <strong>n'est pas de signe constant</strong> : on ne peut pas utiliser directement les théorèmes de comparaison. On étudie $|f|$ : comme $|${TF}(${kx})| \le 1$,</p>
            $$${bound}.$$<p>Or ${ref}. Par comparaison de fonctions positives, $\int_${borne}^{+\infty}|f|$ converge : l'intégrale est <strong>absolument convergente</strong>, donc <strong>convergente</strong>.</p>`,
          detail: {
            but: R`<p>Montrer la convergence d'une intégrale dont la fonction oscille.</p>`,
            methode: R`<p>Signe non constant → <strong>convergence absolue</strong> : majorer $|f|$ par une fonction de référence intégrable.</p>`,
            etapes: [
              R`<b>Signe.</b> $${TF}(${kx})$ change de signe une infinité de fois : pas de comparaison directe.`,
              R`<b>Majoration.</b> $|${TF}(${kx})| \le 1$ donne $${bound}$.`,
              R`<b>Référence.</b> ${ref}.`,
              R`<b>Comparaison.</b> $0 \le |f| \le g$ avec $\int g$ convergente : $\int|f|$ converge.`,
              R`<b>Conclusion.</b> Absolue convergence ⇒ convergence.`
            ],
            retenir: R`<p>Fonction de signe quelconque : on commence toujours par tester la convergence absolue.</p>`
          }
        };
      }
    }
  };

  /* ------------------------------------------------------------------ */
  /* Cours                                                               */
  /* ------------------------------------------------------------------ */
  const cours = [
    { t: 'p', body: R`<p>Dans tout le chapitre, les fonctions sont à valeurs réelles et <strong>continues par morceaux</strong> sur un intervalle $I$ ; on note $a \lt b$ ses extrémités, avec $a \in \R$ ou $a = -\infty$, et $b \in \R$ ou $b = +\infty$.</p>` },

    { t: 'h', title: 'Convergence triviale, divergence grossière' },
    { t: 'h2', title: 'Définitions' },
    { t: 'def', title: 'intégrale généralisée sur [a, b[', body: R`
      <p>Soit $f$ continue par morceaux sur $[a, b[$ ($b \in \R$ ou $b = +\infty$). On dit que l'intégrale $\displaystyle\int_a^b f(x)\dd x$ <strong>converge</strong> si la fonction $F(X) = \displaystyle\int_a^X f(x)\dd x$ admet une <strong>limite finie</strong> quand $X \to b$. On pose alors</p>
      $$\int_a^b f(x)\dd x = \lim_{X\to b}\int_a^X f(x)\dd x.$$
      <p>Sinon, on dit que l'intégrale <strong>diverge</strong>. Définition analogue sur $]a, b]$ avec $\lim_{X\to a}\int_X^b f$.</p>` },
    { t: 'def', title: 'deux bornes impropres', body: R`<p>Si $f$ est continue par morceaux sur $]a, b[$, on dit que $\int_a^b f$ converge s'il existe $c \in ]a, b[$ tel que $\int_a^c f$ et $\int_c^b f$ convergent <strong>toutes les deux</strong> ; on pose alors $\int_a^b f = \int_a^c f + \int_c^b f$. Ceci ne dépend pas de $c$ (relation de Chasles).</p>` },
    { t: 'warn', body: R`<p>Il faut étudier <strong>séparément</strong> chaque borne : $\lim_{X\to+\infty}\int_{-X}^X x\dd x = 0$, et pourtant $\int_{-\infty}^{+\infty}x\dd x$ <strong>diverge</strong> (car $\int_0^{+\infty}x\dd x$ diverge).</p>` },
    { t: 'ex', body: R`
      <ul>
        <li>$\int_0^X e^{-x}\dd x = 1 - e^{-X} \to 1$ : $\int_0^{+\infty}e^{-x}\dd x$ converge et vaut $1$.</li>
        <li>$\int_0^X \frac{\dd x}{1 + x^2} = \arctan X \to \frac\pi2$ : $\int_0^{+\infty}\frac{\dd x}{1+x^2} = \frac\pi2$, et par parité $\int_{-\infty}^{+\infty}\frac{\dd x}{1+x^2} = \pi$.</li>
        <li>$\int_0^X\cos x\dd x = \sin X$ n'a pas de limite : $\int_0^{+\infty}\cos x\dd x$ diverge.</li>
      </ul>` },
    { t: 'meth', body: R`<p>Pour étudier une intégrale généralisée : (1) repérer <strong>toutes</strong> les bornes « à problème » (bornes infinies, points où $f$ n'est pas définie ou pas bornée) ; (2) <strong>découper</strong> l'intervalle pour n'avoir qu'un problème par morceau ; (3) étudier chaque morceau.</p>` },

    { t: 'h2', title: 'Convergence triviale (intégrale faussement impropre)' },
    { t: 'prop', body: R`<p>Soit $b \in \R$ (borne <strong>finie</strong>) et $f$ continue sur $[a, b[$. Si $f$ admet une <strong>limite finie</strong> $\ell$ en $b$, alors $\int_a^b f$ converge : $f$ se prolonge par continuité en $b$ et $\int_a^b f$ est l'intégrale (ordinaire) du prolongement. On dit que l'intégrale est <strong>faussement impropre</strong>.</p>`,
      proof: R`<p>Le prolongement $\tilde f$ (avec $\tilde f(b) = \ell$) est continu sur $[a, b]$, donc $G(X) = \int_a^X\tilde f$ est continue sur $[a, b]$. Pour $X \lt b$, $\int_a^X f = G(X) \to G(b)$ quand $X \to b$.</p>` },
    { t: 'ex', body: R`<p>$\int_0^1\frac{\sin x}{x}\dd x$ converge trivialement : $\frac{\sin x}{x} \to 1$ en $0$. De même $\int_0^1 x\ln x\dd x$ ($x\ln x \to 0$) et $\int_0^1\frac{e^x - 1}{x}\dd x$.</p>` },
    { t: 'rem', body: R`<p>Plus généralement (voir la partie Convergence absolue), si $b$ est fini et $f$ est <strong>bornée</strong> au voisinage de $b$, $\int_a^b f$ converge. Ce n'est vrai que pour une borne <strong>finie</strong> : $\int_0^{+\infty}1\dd x$ diverge.</p>` },

    { t: 'h2', title: 'Divergence grossière' },
    { t: 'prop', body: R`<p>Si $f$ admet en $+\infty$ une limite $\ell \neq 0$ (finie ou infinie), alors $\int_a^{+\infty}f$ <strong>diverge</strong> (divergence grossière).</p>`,
      proof: R`<p>Supposons $\ell \gt 0$ (ou $+\infty$) ; on peut trouver $m \gt 0$ et $A \ge a$ tels que $f(x) \ge m$ pour $x \ge A$. Alors $\int_A^X f \ge m(X - A) \to +\infty$, donc $\int_a^X f = \int_a^A f + \int_A^X f \to +\infty$. Cas $\ell \lt 0$ : appliquer ceci à $-f$.</p>` },
    { t: 'warn', title: 'pas de réciproque', body: R`
      <ul>
        <li>$f \to 0$ <strong>ne suffit pas</strong> : $\frac1x \to 0$ mais $\int_1^{+\infty}\frac{\dd x}x$ diverge.</li>
        <li>$f \to 0$ <strong>n'est même pas nécessaire</strong> : une fonction positive formée de « pics » triangulaires de hauteur $1$ et de base $\frac{1}{n^2}$ autour de chaque entier $n$ a une intégrale convergente (aire $\sum\frac{1}{2n^2}$) sans tendre vers $0$. C'est une grande différence avec les séries.</li>
      </ul>` },

    { t: 'h', title: 'Intégrales de référence' },
    { t: 'thm', title: 'intégrales de Riemann', body: R`
      <p>Pour $\alpha \in \R$ :</p>
      <ul>
        <li>$\displaystyle\int_1^{+\infty}\frac{\dd x}{x^\alpha}$ converge <strong>si et seulement si $\alpha \gt 1$</strong>, et vaut alors $\dfrac{1}{\alpha - 1}$ ;</li>
        <li>$\displaystyle\int_0^1\frac{\dd x}{x^\alpha}$ converge <strong>si et seulement si $\alpha \lt 1$</strong>, et vaut alors $\dfrac{1}{1 - \alpha}$.</li>
      </ul>
      <p>En particulier $\int_0^{+\infty}\frac{\dd x}{x^\alpha}$ <strong>diverge toujours</strong>.</p>`,
      proof: R`<p>Pour $\alpha \neq 1$, une primitive de $x^{-\alpha}$ est $\frac{x^{1-\alpha}}{1-\alpha}$. $\int_1^X\frac{\dd x}{x^\alpha} = \frac{X^{1-\alpha} - 1}{1 - \alpha}$ a une limite finie ssi $1 - \alpha \lt 0$, et alors elle vaut $\frac{1}{\alpha - 1}$. $\int_\varepsilon^1\frac{\dd x}{x^\alpha} = \frac{1 - \varepsilon^{1-\alpha}}{1 - \alpha}$ a une limite finie quand $\varepsilon \to 0$ ssi $1 - \alpha \gt 0$. Pour $\alpha = 1$ : $\ln X \to +\infty$ et $-\ln\varepsilon \to +\infty$.</p>` },
    { t: 'prop', title: 'translatées', body: R`<p>Pour $a \lt b$ réels : $\displaystyle\int_a^b\frac{\dd x}{(x - a)^\alpha}$ et $\displaystyle\int_a^b\frac{\dd x}{(b - x)^\alpha}$ convergent si et seulement si $\alpha \lt 1$.</p>`,
      proof: R`<p>Changement de variable affine $t = x - a$ (resp. $t = b - x$), qui ramène à $\int_0^{b-a}\frac{\dd t}{t^\alpha}$.</p>` },
    { t: 'thm', title: 'exponentielle et logarithme', body: R`
      <ul>
        <li>$\displaystyle\int_0^{+\infty}e^{-ax}\dd x$ converge <strong>si et seulement si $a \gt 0$</strong>, et vaut $\dfrac1a$.</li>
        <li>$\displaystyle\int_0^1\ln x\dd x$ converge et vaut $-1$.</li>
      </ul>`,
      proof: R`<p>Pour $a \neq 0$, $\int_0^Xe^{-ax}\dd x = \frac{1 - e^{-aX}}{a}$, qui tend vers $\frac1a$ si $a \gt 0$ et vers $+\infty$ si $a \lt 0$ ; pour $a = 0$, $\int_0^X 1 = X$. Une primitive de $\ln$ est $x\ln x - x$ : $\int_\varepsilon^1\ln x\dd x = -1 - \varepsilon\ln\varepsilon + \varepsilon \to -1$ car $\varepsilon\ln\varepsilon \to 0$.</p>` },
    { t: 'rem', title: 'intégrales de Bertrand', body: R`<p>$\displaystyle\int_2^{+\infty}\frac{\dd x}{x(\ln x)^\beta}$ converge si et seulement si $\beta \gt 1$ (changement de variable $t = \ln x$, qui ramène à $\int_{\ln 2}^{+\infty}\frac{\dd t}{t^\beta}$). Par exemple $\int_2^{+\infty}\frac{\dd x}{x\ln x}$ diverge : une primitive est $\ln(\ln x)$.</p>` },

    { t: 'h', title: 'Comparaison des intégrales de fonctions positives' },
    { t: 'h2', title: 'Principe' },
    { t: 'thm', body: R`<p>Soit $f$ <strong>positive</strong> et continue par morceaux sur $[a, b[$. Alors $F(X) = \int_a^Xf$ est <strong>croissante</strong>, et $\int_a^bf$ converge si et seulement si $F$ est <strong>majorée</strong> sur $[a, b[$.</p>`,
      proof: R`<p>Pour $X \le Y$, $F(Y) - F(X) = \int_X^Yf \ge 0$. Une fonction croissante a une limite en $b$, finie si et seulement si elle est majorée (théorème de la limite monotone).</p>` },
    { t: 'rem', body: R`<p>Pour une fonction positive, il n'y a donc que deux possibilités : convergence, ou divergence vers $+\infty$. On écrit parfois $\int_a^bf = +\infty$ dans le second cas.</p>` },

    { t: 'h2', title: 'Théorèmes de comparaison' },
    { t: 'thm', title: 'comparaison', body: R`<p>Soient $f, g$ continues par morceaux sur $[a, b[$ avec <strong>$0 \le f \le g$</strong> au voisinage de $b$. Alors :</p>
      <ul><li>si $\int_a^bg$ converge, $\int_a^bf$ converge ;</li><li>si $\int_a^bf$ diverge, $\int_a^bg$ diverge.</li></ul>`,
      proof: R`<p>Supposons $0 \le f \le g$ sur $[A, b[$. Pour $X \ge A$, $\int_A^Xf \le \int_A^Xg \le \int_A^bg$ (car $g \ge 0$) : la fonction croissante $X \mapsto \int_A^Xf$ est majorée, donc converge. Sur $[a, A]$, il s'agit d'une intégrale ordinaire. Le second point est la contraposée.</p>` },
    { t: 'thm', title: 'domination, négligeabilité', body: R`<p>Soient $f, g$ <strong>positives</strong> sur $[a, b[$. Si $f = O(g)$ ou $f = o(g)$ au voisinage de $b$, et si $\int_a^bg$ converge, alors $\int_a^bf$ converge.</p>`,
      proof: R`<p>Dans les deux cas, il existe $C \gt 0$ et $A$ tels que $0 \le f \le Cg$ sur $[A, b[$ ; on applique le théorème de comparaison à $f$ et $Cg$.</p>` },
    { t: 'thm', title: 'équivalents', body: R`<p>Soient $f, g$ <strong>positives</strong> sur $[a, b[$ avec <strong>$f \underset{b}{\sim} g$</strong>. Alors $\int_a^bf$ et $\int_a^bg$ sont <strong>de même nature</strong>.</p>`,
      proof: R`<p>$\frac{f}{g} \to 1$, donc au voisinage de $b$ : $\frac12g \le f \le \frac32g$. On applique deux fois le théorème de comparaison.</p>` },
    { t: 'warn', body: R`<p>Ces théorèmes exigent que les fonctions soient de <strong>signe constant</strong> (au voisinage de la borne). Pour une fonction de signe quelconque, voir la convergence absolue.</p>` },
    { t: 'meth', title: 'règle x^α f(x)', body: R`<p>En $+\infty$, pour $f \ge 0$ : si $x^\alpha f(x) \to 0$ avec $\alpha \gt 1$, alors $f = o\big(\frac{1}{x^\alpha}\big)$ et $\int^{+\infty}f$ converge. Typiquement : $x^2e^{-x} \to 0$, donc $\int_0^{+\infty}x^ne^{-x}\dd x$ converge. En $0$ : si $x^\alpha f(x) \to 0$ avec $\alpha \lt 1$, $\int_0 f$ converge.</p>` },
    { t: 'ex', body: R`
      <ul>
        <li>$\int_1^{+\infty}\frac{x + 1}{x^3 + 2}\dd x$ : fonction positive, $\sim\frac{1}{x^2}$, converge.</li>
        <li>$\int_0^1\frac{\dd x}{\sqrt x + x^2}$ : $\sim\frac{1}{\sqrt x}$ en $0$, converge.</li>
        <li>$\int_0^{+\infty}e^{-x^2}\dd x$ : pour $x \ge 1$, $0 \le e^{-x^2} \le e^{-x}$, converge.</li>
        <li>$\int_0^1\frac{\dd x}{\sin x}$ : $\sim\frac1x$ en $0$, diverge.</li>
      </ul>` },

    { t: 'h2', title: 'Comparaison série-intégrale' },
    { t: 'thm', body: R`<p>Soit $f$ continue, <strong>positive et décroissante</strong> sur $[1, +\infty[$. Alors la série $\sum f(n)$ et l'intégrale $\int_1^{+\infty}f$ sont <strong>de même nature</strong>. Plus précisément, pour $n \ge 2$ : $\displaystyle\int_n^{n+1}f \le f(n) \le \int_{n-1}^nf$.</p>`,
      proof: R`<p>Pour $x \in [n, n+1]$, $f(n+1) \le f(x) \le f(n)$ ; en intégrant, $f(n+1) \le \int_n^{n+1}f \le f(n)$. En sommant : $\sum_{k=2}^{N}f(k) \le \int_1^Nf \le \sum_{k=1}^{N-1}f(k)$. Les sommes partielles et $X \mapsto \int_1^Xf$ sont croissantes : l'une est majorée si et seulement si l'autre l'est.</p>` },
    { t: 'ex', body: R`<p>$f(x) = \frac{1}{x\ln x}$ est positive et décroissante sur $[2, +\infty[$ et $\int_2^X f = \ln(\ln X) - \ln(\ln 2) \to +\infty$ : la série $\sum_{n\ge2}\frac{1}{n\ln n}$ <strong>diverge</strong>. On retrouve aussi la nature des séries de Riemann $\sum\frac{1}{n^\alpha}$.</p>` },

    { t: 'h', title: 'Extension des règles de calcul' },
    { t: 'h2', title: 'Linéarité, Chasles, positivité' },
    { t: 'prop', body: R`<p>Si $\int_a^bf$ et $\int_a^bg$ <strong>convergent</strong>, alors pour tous $\lambda, \mu$ : $\int_a^b(\lambda f + \mu g)$ converge et vaut $\lambda\int_a^bf + \mu\int_a^bg$.</p>`,
      proof: R`<p>Linéarité de l'intégrale sur $[a, X]$, puis linéarité de la limite.</p>` },
    { t: 'warn', body: R`<p>Si $\int f$ et $\int g$ <strong>divergent</strong>, on ne peut rien dire de $\int(f + g)$ : $\int_1^{+\infty}\Big(\frac1x - \frac{1}{x+1}\Big)\dd x$ converge (elle vaut $\ln 2$), alors que les deux morceaux divergent. On ne <strong>sépare</strong> une intégrale en somme que si chaque morceau converge. (Si $\int f$ converge et $\int g$ diverge, alors $\int(f + g)$ diverge.)</p>` },
    { t: 'prop', body: R`
      <ol>
        <li><strong>Chasles</strong> : pour $c \in ]a, b[$, $\int_a^bf$ converge si et seulement si $\int_c^bf$ converge, et $\int_a^bf = \int_a^cf + \int_c^bf$.</li>
        <li><strong>Positivité, croissance</strong> : si les intégrales convergent et $f \le g$, alors $\int_a^bf \le \int_a^bg$ ; en particulier $f \ge 0 \Rightarrow \int_a^bf \ge 0$.</li>
        <li>Si $f$ est <strong>continue, positive</strong> et $\int_a^bf = 0$, alors $f = 0$.</li>
      </ol>`,
      proof: R`<p>1. $\int_a^Xf = \int_a^cf + \int_c^Xf$ ; le premier terme est constant. 2. Passage à la limite dans une inégalité large. 3. Si $f(x_0) \gt 0$, par continuité $f \ge \frac{f(x_0)}{2}$ sur un segment $[x_0 - \delta, x_0 + \delta]$ (ou un demi-segment), d'où $\int_a^bf \ge \delta\frac{f(x_0)}{2} \gt 0$ (car $f \ge 0$ ailleurs).</p>` },

    { t: 'h2', title: 'Intégration par parties' },
    { t: 'thm', body: R`<p>Soient $u, v$ de classe $C^1$ sur $[a, b[$. Si $u(x)v(x)$ admet une <strong>limite finie</strong> quand $x \to b$, alors $\int_a^bu'v$ et $\int_a^buv'$ sont de même nature et, en cas de convergence,</p>
      $$\int_a^bu(x)v'(x)\dd x = \Big[u(x)v(x)\Big]_a^b - \int_a^bu'(x)v(x)\dd x, \qquad \Big[uv\Big]_a^b = \lim_{x\to b}u(x)v(x) - u(a)v(a).$$`,
      proof: R`<p>Sur $[a, X]$ : $\int_a^Xuv' = u(X)v(X) - u(a)v(a) - \int_a^Xu'v$. Le terme $u(X)v(X)$ a une limite finie, donc les deux intégrales partielles ont une limite finie en même temps.</p>` },
    { t: 'meth', body: R`<p>En pratique, on fait l'intégration par parties <strong>sur un segment</strong> $[a, X]$, puis on fait tendre $X$ vers $b$ en vérifiant que chaque terme a une limite.</p>` },
    { t: 'ex', title: 'fonction Gamma aux entiers', body: R`<p>$I_n = \int_0^{+\infty}x^ne^{-x}\dd x$ converge ($x^2\cdot x^ne^{-x} \to 0$). Par parties sur $[0, X]$ : $\int_0^Xx^ne^{-x}\dd x = \big[-x^ne^{-x}\big]_0^X + n\int_0^Xx^{n-1}e^{-x}\dd x$, et $X^ne^{-X} \to 0$. Donc $I_n = nI_{n-1}$, $I_0 = 1$, d'où <strong>$I_n = n!$</strong>.</p>` },

    { t: 'h2', title: 'Changement de variable' },
    { t: 'thm', body: R`<p>Soit $\varphi : ]\alpha, \beta[ \to ]a, b[$ une bijection de classe $C^1$, <strong>strictement monotone</strong>, et $f$ continue sur $]a, b[$. Alors $\int_a^bf(x)\dd x$ et $\int_\alpha^\beta f(\varphi(t))\,|\varphi'(t)|\dd t$ sont <strong>de même nature</strong> et égales en cas de convergence (si $\varphi$ est croissante : $\int_a^bf(x)\dd x = \int_\alpha^\beta f(\varphi(t))\varphi'(t)\dd t$).</p>`,
      proof: R`<p>Cas $\varphi$ croissante, avec $\varphi(t) \to a$ en $\alpha$ et $\to b$ en $\beta$. Sur un segment $[t_0, T]$, la formule usuelle donne $\int_{t_0}^Tf(\varphi(t))\varphi'(t)\dd t = \int_{\varphi(t_0)}^{\varphi(T)}f(x)\dd x$. Comme $\varphi$ est une bijection continue croissante, $T \to \beta \iff \varphi(T) \to b$ (et de même en $\alpha$) : les limites existent en même temps et sont égales.</p>` },
    { t: 'ex', body: R`
      <ul>
        <li>$\int_0^{+\infty}\frac{\dd x}{\sqrt x(1 + x)}$ : avec $x = t^2$ ($t \gt 0$), $\dd x = 2t\dd t$, on obtient $\int_0^{+\infty}\frac{2\dd t}{1 + t^2} = \pi$.</li>
        <li>$\int_2^{+\infty}\frac{\dd x}{x(\ln x)^2}$ : avec $t = \ln x$, on obtient $\int_{\ln2}^{+\infty}\frac{\dd t}{t^2} = \frac{1}{\ln 2}$.</li>
      </ul>` },

    { t: 'h', title: 'Convergence absolue' },
    { t: 'h2', title: 'Définition et théorème' },
    { t: 'def', body: R`<p>On dit que $\int_a^bf$ est <strong>absolument convergente</strong> si $\int_a^b|f|$ converge. On dit aussi que $f$ est <strong>intégrable</strong> sur $]a, b[$.</p>` },
    { t: 'thm', body: R`<p>Une intégrale absolument convergente est <strong>convergente</strong>, et $\displaystyle\left|\int_a^bf\right| \le \int_a^b|f|$.</p>`,
      proof: R`<p>On a $0 \le f + |f| \le 2|f|$. Par comparaison de fonctions positives, $\int_a^b(f + |f|)$ converge. Alors $f = (f + |f|) - |f|$ est la différence de deux fonctions d'intégrales convergentes : $\int_a^bf$ converge par linéarité. L'inégalité s'obtient en passant à la limite dans $\left|\int_a^Xf\right| \le \int_a^X|f|$.</p>` },
    { t: 'meth', body: R`<p>Pour une fonction de <strong>signe quelconque</strong> (souvent avec $\sin$ ou $\cos$), on cherche d'abord la convergence absolue en majorant $|f|$ : par exemple $\left|\frac{\cos x}{x^2}\right| \le \frac{1}{x^2}$, donc $\int_1^{+\infty}\frac{\cos x}{x^2}\dd x$ converge absolument.</p>` },
    { t: 'cor', body: R`<p>Si $b$ est <strong>fini</strong> et $f$ est <strong>bornée</strong> sur $[a, b[$, alors $\int_a^bf$ converge (absolument).</p>`,
      proof: R`<p>$|f| \le M$ et $\int_a^bM\dd x = M(b - a)$ converge.</p>` },

    { t: 'h2', title: 'Semi-convergence' },
    { t: 'def', body: R`<p>Une intégrale <strong>convergente mais non absolument convergente</strong> est dite <strong>semi-convergente</strong>.</p>` },
    { t: 'thm', title: 'l’intégrale de Dirichlet', body: R`<p>$\displaystyle\int_1^{+\infty}\frac{\sin x}{x}\dd x$ est semi-convergente.</p>`,
      proof: R`<p><em>Convergence.</em> Par parties sur $[1, X]$ avec $u = \frac1x$ et $v = -\cos x$ : $\int_1^X\frac{\sin x}{x}\dd x = \Big[-\frac{\cos x}{x}\Big]_1^X - \int_1^X\frac{\cos x}{x^2}\dd x$. Le crochet tend vers $\cos 1$ (car $\left|\frac{\cos X}{X}\right| \le \frac1X$), et $\int_1^{+\infty}\frac{\cos x}{x^2}$ converge absolument. Donc l'intégrale converge.</p>
      <p><em>Pas de convergence absolue.</em> $|\sin x| \ge \sin^2x = \frac{1 - \cos 2x}{2}$, donc $\frac{|\sin x|}{x} \ge \frac{1}{2x} - \frac{\cos 2x}{2x}$. L'intégrale de $\frac{\cos 2x}{2x}$ converge (même méthode), celle de $\frac{1}{2x}$ diverge : la différence diverge (vers $+\infty$), et par comparaison $\int_1^{+\infty}\frac{|\sin x|}{x}\dd x$ diverge.</p>` },
    { t: 'rem', body: R`<p>Pour une intégrale semi-convergente, les théorèmes de comparaison et d'équivalents <strong>ne s'appliquent pas</strong>. L'outil principal est l'<strong>intégration par parties</strong>, qui fait apparaître une intégrale absolument convergente.</p>` }
  ];

  /* ------------------------------------------------------------------ */
  /* Fiche                                                               */
  /* ------------------------------------------------------------------ */
  const fiche = [
    { part: '1. Définitions' },
    { k: 'def', t: 'Intégrale généralisée', prio: true,
      hyp: R`$f$ continue par morceaux sur $[a, b[$`,
      concl: [R`$\int_a^bf$ converge <u>ssi $\int_a^Xf$ a une limite finie quand $X \to b$</u>`, R`Deux bornes impropres : couper en $c$, <b>chaque morceau</b> doit converger`] },
    { k: 'prop', t: 'Convergence triviale',
      hyp: R`$b$ <u>fini</u>, $f$ a une <u>limite finie</u> en $b$ (ou est bornée)`,
      concl: [R`$\int_a^bf$ converge (faussement impropre)`] },
    { k: 'prop', t: 'Divergence grossière', prio: true,
      hyp: R`$f \to \ell \neq 0$ (ou $\pm\infty$) en $+\infty$`,
      concl: [R`$\int_a^{+\infty}f$ <b>diverge</b>`, R`$f \to 0$ ne suffit pas, et n'est pas nécessaire`] },

    { part: '2. Intégrales de référence' },
    { k: 'thm', t: 'Riemann', prio: true,
      concl: [R`<u>$\int_1^{+\infty}\frac{\dd x}{x^\alpha}$ converge ssi $\alpha \gt 1$</u> ; valeur $\frac{1}{\alpha - 1}$`, R`<u>$\int_0^1\frac{\dd x}{x^\alpha}$ converge ssi $\alpha \lt 1$</u> ; valeur $\frac{1}{1 - \alpha}$`, R`$\int_a^b\frac{\dd x}{(x - a)^\alpha}$ : ssi $\alpha \lt 1$`] },
    { k: 'form', t: 'Autres références',
      concl: [R`$\int_0^{+\infty}e^{-ax}\dd x = \frac1a$ ($a \gt 0$)`, R`$\int_0^1\ln x\dd x = -1$`, R`$\int_0^{+\infty}x^ne^{-x}\dd x = n!$`, R`Bertrand : $\int_2^{+\infty}\frac{\dd x}{x(\ln x)^\beta}$ ssi $\beta \gt 1$`] },

    { part: '3. Fonctions positives' },
    { k: 'thm', t: 'Comparaison', prio: true,
      hyp: R`<u>$0 \le f \le g$</u> au voisinage de $b$`,
      concl: [R`$\int g$ converge ⇒ $\int f$ converge`, R`$\int f$ diverge ⇒ $\int g$ diverge`, R`Idem avec $f = O(g)$, $f = o(g)$`] },
    { k: 'thm', t: 'Équivalents', prio: true,
      hyp: R`$f, g$ <u>positives</u>, $f \underset{b}{\sim} g$`,
      concl: [R`$\int_a^bf$ et $\int_a^bg$ de <b>même nature</b>`] },
    { k: 'meth', t: 'Règle $x^\\alpha f(x)$',
      concl: [R`$+\infty$ : $x^\alpha f(x) \to 0$ avec $\alpha \gt 1$ ⇒ convergence`, R`$0$ : $x^\alpha f(x) \to 0$ avec $\alpha \lt 1$ ⇒ convergence`] },
    { k: 'thm', t: 'Série-intégrale',
      hyp: R`$f$ positive, <u>décroissante</u>`,
      concl: [R`$\sum f(n)$ et $\int_1^{+\infty}f$ de même nature`, R`$\int_n^{n+1}f \le f(n) \le \int_{n-1}^nf$`] },

    { part: '4. Règles de calcul' },
    { k: 'prop', t: 'Linéarité', prio: true,
      concl: [R`Valable si <u>les deux intégrales convergent</u>`, R`Ne jamais séparer en deux intégrales divergentes`] },
    { k: 'thm', t: 'Intégration par parties',
      concl: [R`Sur <u>$[a, X]$</u>, puis $X \to b$`, R`Si $uv$ a une limite finie en $b$ : $\int uv'$ et $\int u'v$ de même nature`] },
    { k: 'thm', t: 'Changement de variable',
      hyp: R`$\varphi$ $C^1$, <u>bijective strictement monotone</u>`,
      concl: [R`$\int_a^bf(x)\dd x$ et $\int_\alpha^\beta f(\varphi(t))|\varphi'(t)|\dd t$ de même nature, égales`] },

    { part: '5. Convergence absolue' },
    { k: 'thm', t: 'Absolue ⇒ simple', prio: true,
      concl: [R`$\int|f|$ converge ⇒ $\int f$ converge`, R`$\left|\int_a^bf\right| \le \int_a^b|f|$`] },
    { k: 'def', t: 'Semi-convergence',
      concl: [R`Converge mais pas absolument : $\int_1^{+\infty}\frac{\sin x}{x}\dd x$`, R`Outil : <b>intégration par parties</b>`] },
    { k: 'warn', t: 'Pièges',
      concl: [R`Comparaison et équivalents : <b>fonctions positives seulement</b>`, R`Étudier <b>chaque borne</b> séparément`, R`$\int_0^{+\infty}\frac{\dd x}{x^\alpha}$ diverge pour tout $\alpha$`] }
  ];

  /* ------------------------------------------------------------------ */
  /* Exercices                                                           */
  /* ------------------------------------------------------------------ */
  const exercices = [
    {
      id: 'reference', title: 'Intégrales de référence', diff: 1, gen: 'reference',
      enonce: R`<p>Déterminer la nature et, le cas échéant, la valeur de :</p>
        $$I_1 = \int_0^{+\infty}e^{-2x}\dd x, \quad I_2 = \int_1^{+\infty}\frac{\dd x}{x^3}, \quad I_3 = \int_0^1\frac{\dd x}{\sqrt x}, \quad I_4 = \int_1^{+\infty}\frac{\dd x}{\sqrt x}.$$`,
      correction: R`<ul>
          <li>$\int_0^Xe^{-2x}\dd x = \frac{1 - e^{-2X}}{2} \to \frac12$ : $I_1 = \frac12$.</li>
          <li>$\int_1^X\frac{\dd x}{x^3} = \frac12 - \frac{1}{2X^2} \to \frac12$ : $I_2 = \frac12$ (Riemann, $\alpha = 3 \gt 1$).</li>
          <li>$\int_\varepsilon^1\frac{\dd x}{\sqrt x} = 2 - 2\sqrt\varepsilon \to 2$ : $I_3 = 2$ (Riemann en $0$, $\alpha = \frac12 \lt 1$).</li>
          <li>$\int_1^X\frac{\dd x}{\sqrt x} = 2\sqrt X - 2 \to +\infty$ : $I_4$ diverge ($\alpha = \frac12 \le 1$).</li>
        </ul>`
    },
    {
      id: 'triviale', title: 'Convergence triviale', diff: 1,
      enonce: R`<p>Montrer que les intégrales suivantes convergent : $\displaystyle\int_0^1\frac{\sin x}{x}\dd x$, $\displaystyle\int_0^1x\ln x\dd x$ ; calculer la seconde.</p>`,
      correction: R`<p>$\frac{\sin x}{x} \to 1$ en $0$ : la fonction se prolonge par continuité sur $[0, 1]$, l'intégrale est faussement impropre, elle converge.</p>
        <p>$x\ln x \to 0$ en $0$ (croissances comparées) : même conclusion. Par parties sur $[\varepsilon, 1]$ : $\int_\varepsilon^1x\ln x\dd x = \Big[\frac{x^2}{2}\ln x\Big]_\varepsilon^1 - \int_\varepsilon^1\frac x2\dd x = -\frac{\varepsilon^2\ln\varepsilon}{2} - \frac14 + \frac{\varepsilon^2}{4} \to -\frac14$.</p>`,
      similaires: [
        {
          title: 'Faussement impropre ou non ?',
          enonce: R`<p>Parmi $\displaystyle\int_0^1\frac{1 - \cos x}{x^2}\dd x$ et $\displaystyle\int_0^1\frac{1 - \cos x}{x^3}\dd x$, laquelle est faussement impropre ? Quelle est la nature de l'autre ?</p>`,
          correction: R`<p>$1 - \cos x \sim \frac{x^2}{2}$ en $0$. Donc $\frac{1 - \cos x}{x^2} \to \frac12$ : la première est faussement impropre, elle converge. Et $\frac{1 - \cos x}{x^3} \sim \frac{1}{2x}$ : fonction positive, équivalente à $\frac{1}{2x}$ dont l'intégrale diverge en $0$ ($\alpha = 1$) : la seconde diverge.</p>`
        }
      ]
    },
    {
      id: 'grossiere', title: 'Divergences', diff: 1,
      enonce: R`<p>Montrer que les intégrales suivantes divergent : $\displaystyle\int_0^{+\infty}\frac{x^2 + 1}{x^2 + 3}\dd x$ et $\displaystyle\int_0^{+\infty}\cos x\dd x$. Pour la seconde, la fonction a-t-elle une limite ?</p>`,
      correction: R`<p>$\frac{x^2 + 1}{x^2 + 3} \to 1 \neq 0$ en $+\infty$ : divergence grossière.</p>
        <p>$\cos$ n'a pas de limite en $+\infty$, le critère de divergence grossière ne s'applique pas. Mais $\int_0^X\cos x\dd x = \sin X$ n'a pas de limite quand $X \to +\infty$ : l'intégrale diverge (par définition).</p>`
    },
    {
      id: 'ln', title: 'Intégrale du logarithme', diff: 1,
      enonce: R`<p>Montrer que $\int_0^1\ln x\dd x$ converge et la calculer. En déduire la nature de $\int_0^1\ln(\sin x)\dd x$ (on admettra que $\ln(\sin x) - \ln x \to 0$ en $0$).</p>`,
      correction: R`<p>Primitive $x\ln x - x$ : $\int_\varepsilon^1\ln x\dd x = -1 - \varepsilon\ln\varepsilon + \varepsilon \to -1$.</p>
        <p>$\ln(\sin x) = \ln x + \big(\ln(\sin x) - \ln x\big)$ : le second terme tend vers $0$, sa fonction se prolonge par continuité, son intégrale converge (trivialement). La somme de deux intégrales convergentes converge : $\int_0^1\ln(\sin x)\dd x$ converge.</p>`
    },
    {
      id: 'equiv-inf', title: 'Équivalents en +∞', diff: 1, gen: 'equivInf',
      enonce: R`<p>Déterminer la nature de $\displaystyle\int_1^{+\infty}\frac{x + 1}{x^3 + 2x}\dd x$ et de $\displaystyle\int_1^{+\infty}\frac{x^2 + 1}{x^3 + 5}\dd x$.</p>`,
      correction: R`<p>Les deux fonctions sont continues et positives sur $[1, +\infty[$.</p>
        <p>$\frac{x + 1}{x^3 + 2x} \sim \frac{x}{x^3} = \frac{1}{x^2}$ : Riemann avec $\alpha = 2 \gt 1$, <strong>convergence</strong>.</p>
        <p>$\frac{x^2 + 1}{x^3 + 5} \sim \frac1x$ : $\alpha = 1$, <strong>divergence</strong>.</p>`
    },
    {
      id: 'equiv-0', title: 'Équivalents en 0', diff: 2, gen: 'equiv0',
      enonce: R`<p>Déterminer la nature de $\displaystyle\int_0^1\frac{\sin x}{x^{3/2}}\dd x$ et de $\displaystyle\int_0^1\frac{\dd x}{e^x - 1}$.</p>`,
      correction: R`<p>$\frac{\sin x}{x^{3/2}}$ est positive sur $]0, 1]$ et $\sim\frac{x}{x^{3/2}} = \frac{1}{\sqrt x}$ en $0$ : $\alpha = \frac12 \lt 1$, <strong>convergence</strong>.</p>
        <p>$\frac{1}{e^x - 1}$ est positive et $\sim\frac1x$ en $0$ : $\alpha = 1$, <strong>divergence</strong>.</p>`
    },
    {
      id: 'deux-bornes', title: 'Deux bornes impropres', diff: 2,
      enonce: R`<p>Montrer que $\displaystyle\int_0^{+\infty}\frac{\dd x}{\sqrt x\,(1 + x)}$ converge, puis la calculer avec le changement de variable $x = t^2$.</p>`,
      indication: R`<p>Deux problèmes, en $0$ et en $+\infty$ : couper en $1$.</p>`,
      correction: R`<p>La fonction $f$ est continue et positive sur $]0, +\infty[$. En $0$ : $f(x) \sim\frac{1}{\sqrt x}$, $\int_0^1$ converge ($\alpha = \frac12 \lt 1$). En $+\infty$ : $f(x) \sim\frac{1}{x^{3/2}}$, $\int_1^{+\infty}$ converge ($\alpha = \frac32 \gt 1$). Donc $\int_0^{+\infty}f$ converge.</p>
        <p>$\varphi : t \mapsto t^2$ est une bijection $C^1$ strictement croissante de $]0, +\infty[$ sur lui-même, $\varphi'(t) = 2t$ :</p>
        $$\int_0^{+\infty}\frac{\dd x}{\sqrt x(1 + x)} = \int_0^{+\infty}\frac{2t\dd t}{t(1 + t^2)} = 2\Big[\arctan t\Big]_0^{+\infty} = \pi.$$`
    },
    {
      id: 'gaussienne', title: 'Comparaisons classiques', diff: 2,
      enonce: R`<p>Montrer que $\displaystyle\int_0^{+\infty}e^{-x^2}\dd x$ converge.</p>`,
      correction: R`<p>$f(x) = e^{-x^2}$ est continue et positive. Pour $x \ge 1$, $x^2 \ge x$ donc $0 \le e^{-x^2} \le e^{-x}$, et $\int_1^{+\infty}e^{-x}\dd x$ converge. Par comparaison, $\int_1^{+\infty}e^{-x^2}\dd x$ converge, et $\int_0^1$ est une intégrale ordinaire. (Autre méthode : $x^2e^{-x^2} \to 0$.)</p>`,
      similaires: [
        {
          title: 'Polynôme fois exponentielle',
          enonce: R`<p>Soit $n \in \N$. Montrer que $\displaystyle\int_0^{+\infty}x^ne^{-x}\dd x$ converge.</p>`,
          correction: R`<p>$f(x) = x^ne^{-x} \ge 0$ est continue sur $[0, +\infty[$. Par croissances comparées, $x^2f(x) = x^{n+2}e^{-x} \to 0$ : il existe $A$ tel que $0 \le f(x) \le \frac{1}{x^2}$ pour $x \ge A$. Comme $\int_A^{+\infty}\frac{\dd x}{x^2}$ converge, $\int_0^{+\infty}f$ converge.</p>`
        }
      ]
    },
    {
      id: 'bertrand', title: 'Intégrales de Bertrand', diff: 2,
      enonce: R`<ol><li>Montrer que $\displaystyle\int_2^{+\infty}\frac{\dd x}{x\ln x}$ diverge et que $\displaystyle\int_2^{+\infty}\frac{\dd x}{x(\ln x)^2}$ converge.</li><li>En déduire la nature de la série $\sum_{n\ge2}\frac{1}{n\ln n}$.</li></ol>`,
      correction: R`<p>1. Une primitive de $\frac{1}{x\ln x} = \frac{(\ln x)'}{\ln x}$ est $\ln(\ln x)$, qui tend vers $+\infty$ : divergence. Une primitive de $\frac{1}{x(\ln x)^2}$ est $-\frac{1}{\ln x}$, qui tend vers $0$ : convergence, et l'intégrale vaut $\frac{1}{\ln 2}$.</p>
        <p>2. $f(x) = \frac{1}{x\ln x}$ est positive et décroissante sur $[2, +\infty[$ (produit de fonctions positives croissantes au dénominateur). Par comparaison série-intégrale, $\sum\frac{1}{n\ln n}$ a la nature de $\int_2^{+\infty}f$ : elle <strong>diverge</strong>, bien que $\frac{1}{n\ln n} = o\big(\frac1n\big)$.</p>`
    },
    {
      id: 'frac-simples', title: 'Éléments simples et piège de linéarité', diff: 2, gen: 'fracSimple',
      enonce: R`<p>Justifier la convergence et calculer $\displaystyle\int_1^{+\infty}\frac{\dd x}{x(x + 1)}$.</p>`,
      correction: R`<p>Fonction positive, $\sim\frac{1}{x^2}$ : convergence. $\frac{1}{x(x + 1)} = \frac1x - \frac{1}{x+1}$, donc pour $X \gt 1$ :</p>
        $$\int_1^X\frac{\dd x}{x(x+1)} = \Big[\ln\frac{x}{x + 1}\Big]_1^X = \ln\frac{X}{X + 1} - \ln\frac12 \to \ln 2.$$
        <p>On ne peut pas écrire $\int_1^{+\infty}\frac{\dd x}{x} - \int_1^{+\infty}\frac{\dd x}{x + 1}$ : ces deux intégrales divergent.</p>`
    },
    {
      id: 'gamma', title: 'Intégrations par parties successives', diff: 2, gen: 'ippExp',
      enonce: R`<p>Pour $n \in \N$, on pose $I_n = \displaystyle\int_0^{+\infty}x^ne^{-x}\dd x$ (convergente). Établir une relation entre $I_n$ et $I_{n-1}$ et en déduire $I_n$.</p>`,
      correction: R`<p>Par parties sur $[0, X]$ avec $u = x^n$, $v = -e^{-x}$ : $\int_0^Xx^ne^{-x}\dd x = \big[-x^ne^{-x}\big]_0^X + n\int_0^Xx^{n-1}e^{-x}\dd x$. Pour $n \ge 1$, le crochet vaut $-X^ne^{-X} \to 0$. Donc $I_n = nI_{n-1}$. Avec $I_0 = 1$ : $I_n = n!$.</p>`
    },
    {
      id: 'chgt-var', title: 'Changement de variable exponentiel', diff: 2,
      enonce: R`<p>Calculer $\displaystyle\int_0^{+\infty}\frac{\dd x}{e^x + e^{-x}}$ à l'aide du changement de variable $t = e^x$.</p>`,
      correction: R`<p>Convergence : la fonction est positive et majorée par $e^{-x}$. Avec $x = \ln t$, $t \in ]1, +\infty[$ (bijection $C^1$ croissante), $\dd x = \frac{\dd t}{t}$ :</p>
        $$\int_0^{+\infty}\frac{\dd x}{e^x + e^{-x}} = \int_1^{+\infty}\frac{1}{t + \frac1t}\cdot\frac{\dd t}{t} = \int_1^{+\infty}\frac{\dd t}{t^2 + 1} = \frac\pi2 - \frac\pi4 = \frac\pi4.$$`
    },
    {
      id: 'absolue', title: 'Convergence absolue', diff: 1, gen: 'absolue',
      enonce: R`<ol><li>Montrer que $\displaystyle\int_1^{+\infty}\frac{\cos x}{x^2}\dd x$ converge.</li><li>Montrer que $\displaystyle\int_0^{+\infty}e^{-x}\sin x\dd x$ converge et la calculer.</li></ol>`,
      correction: R`<p>1. $\left|\frac{\cos x}{x^2}\right| \le \frac{1}{x^2}$ et $\int_1^{+\infty}\frac{\dd x}{x^2}$ converge : convergence absolue, donc convergence.</p>
        <p>2. $|e^{-x}\sin x| \le e^{-x}$ : convergence absolue. Pour le calcul, deux intégrations par parties sur $[0, X]$ (ou : $e^{-x}\sin x$ est la partie imaginaire de $e^{(-1 + i)x}$, de primitive $\frac{e^{(-1+i)x}}{-1 + i}$) donnent $\int_0^{+\infty}e^{-x}\sin x\dd x = \frac12$.</p>`
    },
    {
      id: 'dirichlet', title: 'Une intégrale semi-convergente', diff: 3,
      enonce: R`<ol><li>Par une intégration par parties, montrer que $\displaystyle\int_1^{+\infty}\frac{\sin x}{x}\dd x$ converge.</li><li>En utilisant $|\sin x| \ge \sin^2x$, montrer qu'elle n'est pas absolument convergente.</li></ol>`,
      indication: R`<p>2. $\sin^2x = \frac{1 - \cos 2x}{2}$ ; la partie $\frac{\cos 2x}{2x}$ s'intègre comme en 1.</p>`,
      correction: R`<p>1. Sur $[1, X]$, avec $u = \frac1x$, $v = -\cos x$ : $\int_1^X\frac{\sin x}{x}\dd x = \cos 1 - \frac{\cos X}{X} - \int_1^X\frac{\cos x}{x^2}\dd x$. On a $\frac{\cos X}{X} \to 0$ et $\int_1^{+\infty}\frac{\cos x}{x^2}$ converge absolument : l'intégrale converge.</p>
        <p>2. $\frac{|\sin x|}{x} \ge \frac{\sin^2x}{x} = \frac{1}{2x} - \frac{\cos 2x}{2x}$. Comme en 1., $\int_1^{+\infty}\frac{\cos 2x}{2x}\dd x$ converge ; $\int_1^{+\infty}\frac{\dd x}{2x}$ diverge ; donc $\int_1^{+\infty}\frac{\sin^2 x}{x}\dd x$ diverge (une intégrale convergente plus une divergente diverge). Par comparaison de fonctions positives, $\int_1^{+\infty}\frac{|\sin x|}{x}\dd x$ diverge : l'intégrale est <strong>semi-convergente</strong>.</p>`
    }
  ];

  /* ------------------------------------------------------------------ */
  /* Fiches méthodes                                                     */
  /* ------------------------------------------------------------------ */
  const methodes = [
    {
      title: 'Repérer les problèmes et découper',
      cas: R`Une intégrale $\int_a^bf$ quelconque à étudier`,
      debut: R`<b>Lister les bornes à problème</b> (bornes infinies, points où $f$ n'est pas bornée) et <b>couper</b> pour n'en avoir qu'un par morceau.`,
      etapes: [
        R`Vérifier la continuité de $f$ sur l'intervalle ouvert.`,
        R`Pour chaque extrémité : infinie ? $f$ a-t-elle une limite finie (convergence triviale) ?`,
        R`Couper en un point intermédiaire (souvent $1$) et étudier chaque morceau séparément.`,
        R`L'intégrale converge si et seulement si <strong>tous</strong> les morceaux convergent.`
      ],
      exemple: {
        enonce: R`<p>$\int_0^{+\infty}\frac{\dd x}{x^\alpha}$.</p>`,
        solution: R`<p>Problèmes en $0$ (convergence ssi $\alpha \lt 1$) et en $+\infty$ (ssi $\alpha \gt 1$) : jamais les deux à la fois, l'intégrale diverge toujours.</p>`
      },
      pieges: [R`Calculer $\lim\int_{-X}^X$ au lieu d'étudier chaque borne.`]
    },
    {
      title: 'Calculer une intégrale de référence', gen: 'reference',
      cas: R`$\int\frac{\dd x}{x^\alpha}$ en $0$ ou en $+\infty$, $\int e^{-ax}$`,
      debut: R`<b>Primitive sur un segment</b> $[a, X]$ (ou $[\varepsilon, b]$), puis <b>limite</b>.`,
      etapes: [
        R`Écrire $\int_a^Xf$ avec une primitive.`,
        R`Faire tendre $X$ vers la borne ; conclure selon que la limite est finie ou non.`,
        R`Contrôler avec la règle : $+\infty$ ↔ $\alpha \gt 1$ ; $0$ ↔ $\alpha \lt 1$.`
      ],
      exemple: {
        enonce: R`<p>$\int_1^{+\infty}\frac{\dd x}{x^{3/2}}$.</p>`,
        solution: R`<p>$\int_1^X x^{-3/2}\dd x = \big[-2x^{-1/2}\big]_1^X = 2 - \frac{2}{\sqrt X} \to 2$.</p>`
      },
      pieges: [R`Inverser les conditions en $0$ et en $+\infty$.`]
    },
    {
      title: 'Fonction positive : comparer à une référence', gen: 'equivInf',
      cas: R`$f \ge 0$ au voisinage de la borne, sans primitive simple`,
      debut: R`Trouver un <b>équivalent</b> $\frac{C}{x^\alpha}$ (ou majorer/minorer) et <b>comparer à Riemann</b> ; à défaut, regarder $x^\alpha f(x)$.`,
      etapes: [
        R`Vérifier le <strong>signe</strong> de $f$ au voisinage de la borne.`,
        R`Chercher un équivalent simple (termes dominants, équivalents usuels en $0$).`,
        R`Conclure avec la référence correspondante.`,
        R`Si pas d'équivalent simple (exponentielles, logarithmes) : montrer $x^\alpha f(x) \to 0$ ou majorer directement.`
      ],
      exemple: {
        enonce: R`<p>$\int_0^1\frac{\dd x}{\sqrt x + x^2}$.</p>`,
        solution: R`<p>En $0$, $\sqrt x + x^2 \sim \sqrt x$, donc $f \sim\frac{1}{\sqrt x}$ : convergence ($\alpha = \frac12 \lt 1$).</p>`
      },
      pieges: [R`Utiliser un équivalent pour une fonction qui change de signe.`]
    },
    {
      title: 'Nature en 0 avec un développement limité', gen: 'equiv0',
      cas: R`Problème en $0$ avec $\sin$, $\cos$, $e^x$, $\ln(1+x)$…`,
      debut: R`Remplacer par l'<b>équivalent usuel</b> ($\sin x \sim x$, $1 - \cos x \sim \frac{x^2}{2}$…), simplifier la puissance de $x$.`,
      etapes: [
        R`Équivalents usuels en $0$ : $\sin x \sim x$, $\tan x \sim x$, $e^x - 1 \sim x$, $\ln(1 + x) \sim x$, $1 - \cos x \sim \frac{x^2}{2}$.`,
        R`Obtenir $f(x) \sim Cx^{e}$.`,
        R`$e \ge 0$ : faussement impropre ; $-1 \lt e \lt 0$ : convergence ; $e \le -1$ : divergence.`
      ],
      exemple: {
        enonce: R`<p>$\int_0^1\frac{\ln(1 + x)}{x^2}\dd x$.</p>`,
        solution: R`<p>$\frac{\ln(1 + x)}{x^2} \sim\frac1x$ : divergence.</p>`
      }
    },
    {
      title: 'Calculer : IPP, changement de variable, éléments simples', gen: 'fracSimple',
      cas: R`On demande la <b>valeur</b> d'une intégrale convergente`,
      debut: R`<b>Toujours travailler sur un segment</b> $[a, X]$, puis passer à la limite ; regrouper les termes <b>avant</b> la limite.`,
      etapes: [
        R`Justifier d'abord la convergence (ou l'obtenir au passage).`,
        R`IPP sur $[a, X]$ : vérifier que le crochet a une limite finie.`,
        R`Changement de variable : $\varphi$ bijective, $C^1$, strictement monotone ; changer les bornes.`,
        R`Fractions rationnelles : éléments simples, puis <strong>un seul logarithme</strong> avant de faire tendre $X$ vers la borne.`
      ],
      exemple: {
        enonce: R`<p>$\int_0^{+\infty}xe^{-x}\dd x$.</p>`,
        solution: R`<p>$\int_0^Xxe^{-x}\dd x = \big[-xe^{-x}\big]_0^X + \int_0^Xe^{-x}\dd x = -Xe^{-X} + 1 - e^{-X} \to 1$.</p>`
      },
      pieges: [R`Séparer en deux intégrales divergentes.`, R`Faire l'IPP directement sur l'intervalle sans vérifier le crochet.`]
    },
    {
      title: 'Fonction de signe quelconque', gen: 'absolue',
      cas: R`$f$ change de signe (souvent $\sin$, $\cos$)`,
      debut: R`Tester la <b>convergence absolue</b> : majorer $|f|$ ($|\sin| \le 1$) par une fonction intégrable. Sinon, <b>IPP</b>.`,
      etapes: [
        R`Majorer $|f|$ : $|\sin(\cdot)| \le 1$, $|\cos(\cdot)| \le 1$.`,
        R`Si $|f| \le g$ avec $\int g$ convergente : convergence absolue, donc convergence.`,
        R`Sinon (ex. $\frac{\sin x}{x}$) : intégration par parties pour faire apparaître $\frac{\cos x}{x^2}$, absolument intégrable.`,
        R`Pour montrer la non-convergence absolue : $|\sin x| \ge \sin^2x = \frac{1 - \cos 2x}{2}$.`
      ],
      exemple: {
        enonce: R`<p>$\int_1^{+\infty}\frac{\sin(3x)}{x^2 + 1}\dd x$.</p>`,
        solution: R`<p>$|f(x)| \le \frac{1}{x^2 + 1} \le \frac{1}{x^2}$ : convergence absolue.</p>`
      },
      pieges: [R`Appliquer le théorème des équivalents à $\frac{\sin x}{x}$.`]
    }
  ];

  /* ------------------------------------------------------------------ */
  /* Plan de travail et cas à reconnaître                               */
  /* ------------------------------------------------------------------ */
  const plan = {
    etapes: [
      { titre: 'Repérer et découper', faire: R`Lister les <b>bornes à problème</b> ; couper l'intervalle pour n'avoir <b>qu'un problème par morceau</b>.`,
        questions: [R`$f$ est-elle continue sur l'intervalle ouvert ?`, R`Quelles bornes sont infinies, où $f$ explose-t-elle ?`] },
      { titre: 'Éliminer les cas simples', faire: R`<b>Convergence triviale</b> (limite finie en une borne finie), <b>divergence grossière</b> ($f \to \ell \neq 0$ en $\pm\infty$), <b>référence</b> reconnue.` },
      { titre: 'Fonction positive : comparer', faire: R`<b>Équivalent</b>, majoration, $O$, $o$, règle $x^\alpha f(x)$ → Riemann, exponentielle, Bertrand.`,
        questions: [R`$f$ est-elle bien de signe constant au voisinage de la borne ?`] },
      { titre: 'Signe quelconque', faire: R`<b>Convergence absolue</b> d'abord ; sinon <b>intégration par parties</b>.` },
      { titre: 'Calculer la valeur', faire: R`Sur un <b>segment</b> : primitive, IPP, changement de variable, éléments simples ; puis <b>limite</b>.` },
      { titre: 'Vérifier', faire: R`Signe de la valeur cohérent avec celui de $f$ ; chaque morceau convergent ; pas de séparation en intégrales divergentes.` }
    ]
  };
  const reperes = [
    { etape: 1, si: R`Une fonction définie sur $]0, +\infty[$ qui explose en $0$`, alors: R`<b>Couper en $1$</b> : étudier $\int_0^1$ et $\int_1^{+\infty}$ séparément.` },
    { etape: 1, si: R`Une borne $-\infty$ et une borne $+\infty$`, alors: R`Couper en $0$ ; utiliser la <b>parité</b> si possible.` },
    { etape: 2, si: R`$\frac{\sin x}{x}$, $x\ln x$, $\frac{e^x - 1}{x}$ en $0$`, alors: R`<b>Limite finie</b> : faussement impropre, convergence triviale.` },
    { etape: 2, si: R`Une fraction rationnelle de même degré en haut et en bas, en $+\infty$`, alors: R`Limite non nulle : <b>divergence grossière</b>.` },
    { etape: 2, si: R`$\int_0^1\ln x\dd x$, $\int_0^{+\infty}e^{-ax}\dd x$`, alors: R`Références : <b>$-1$</b> et <b>$\frac1a$</b>.` },
    { etape: 3, si: R`Une fraction rationnelle positive en $+\infty$`, alors: R`Équivalent $\frac{C}{x^{q-p}}$ : convergence <b>ssi $q - p \ge 2$</b>.` },
    { etape: 3, si: R`$\sin x$, $1 - \cos x$, $e^x - 1$, $\ln(1 + x)$ en $0$`, alors: R`<b>Équivalents usuels</b> puis Riemann en $0$.` },
    { etape: 3, si: R`Un polynôme fois $e^{-x}$ (ou $e^{-x^2}$)`, alors: R`<b>$x^2f(x) \to 0$</b> : convergence en $+\infty$.` },
    { etape: 3, si: R`$\ln x$ en facteur, en $+\infty$`, alors: R`Bertrand, ou absorber le logarithme : $\frac{\ln x}{x^2} = o\big(\frac{1}{x^{3/2}}\big)$.` },
    { etape: 3, si: R`Une série $\sum f(n)$ avec $f$ positive décroissante`, alors: R`<b>Comparaison série-intégrale</b>.`, ex: R`$\sum\frac{1}{n\ln n}$ diverge.` },
    { etape: 4, si: R`$\frac{\sin x}{x^\alpha}$ ou $\frac{\cos x}{x^\alpha}$ avec $\alpha \gt 1$`, alors: R`<b>Convergence absolue</b> : $|f| \le \frac{1}{x^\alpha}$.` },
    { etape: 4, si: R`$\frac{\sin x}{x^\alpha}$ avec $0 \lt \alpha \le 1$`, alors: R`<b>IPP</b> ($u = x^{-\alpha}$, $v = -\cos x$) : semi-convergence.` },
    { etape: 5, si: R`$\int x^ne^{-ax}$`, alors: R`IPP répétées : <b>$\frac{n!}{a^{n+1}}$</b>.` },
    { etape: 5, si: R`$\frac{1}{(x+p)(x+q)}$`, alors: R`Éléments simples, puis <b>un seul logarithme</b> $\ln\frac{x+p}{x+q}$ avant la limite.` },
    { etape: 5, si: R`$\sqrt x$ dans l'intégrande`, alors: R`Changement de variable <b>$x = t^2$</b>.` },
    { etape: 6, si: R`Une intégrale de fonction positive de valeur négative`, alors: R`Il y a une <b>erreur</b> (souvent de signe dans une primitive).` }
  ];

  /* ------------------------------------------------------------------ */
  /* Corrections détaillées                                              */
  /* ------------------------------------------------------------------ */
  const details = {
    reference: {
      but: R`<p>Nature et valeur de quatre intégrales de référence.</p>`,
      methode: R`<p>Intégrale sur un segment par une primitive, puis limite.</p>`,
      etapes: [
        R`<b>$I_1$.</b> Primitive de $e^{-2x}$ : $-\frac12e^{-2x}$ ; $\int_0^X = \frac12 - \frac12e^{-2X} \to \frac12$.`,
        R`<b>$I_2$.</b> Primitive de $x^{-3}$ : $-\frac{1}{2x^2}$ ; $\int_1^X = \frac12 - \frac{1}{2X^2} \to \frac12$.`,
        R`<b>$I_3$.</b> Problème en $0$. Primitive de $x^{-1/2}$ : $2\sqrt x$ ; $\int_\varepsilon^1 = 2 - 2\sqrt\varepsilon \to 2$.`,
        R`<b>$I_4$.</b> $\int_1^X = 2\sqrt X - 2 \to +\infty$ : divergence.`,
        R`<b>Règle.</b> $\frac{1}{\sqrt x}$ : intégrable en $0$ mais pas en $+\infty$ ; $\frac1{x^3}$ : intégrable en $+\infty$.`
      ],
      retenir: R`<p>En $+\infty$, il faut $\alpha \gt 1$ ; en $0$, il faut $\alpha \lt 1$.</p>`
    },
    triviale: {
      but: R`<p>Reconnaître des intégrales faussement impropres et en calculer une.</p>`,
      methode: R`<p>Limite finie en la borne finie ⇒ convergence triviale ; IPP sur $[\varepsilon, 1]$ pour le calcul.</p>`,
      etapes: [
        R`<b>$\frac{\sin x}{x}$.</b> $\sin x \sim x$ en $0$, donc $\frac{\sin x}{x} \to 1$ : prolongeable par continuité.`,
        R`<b>$x\ln x$.</b> Croissances comparées : $x\ln x \to 0$.`,
        R`<b>IPP.</b> $u = \ln x$, $v' = x$, $v = \frac{x^2}{2}$ : $\int_\varepsilon^1x\ln x = \big[\frac{x^2}2\ln x\big]_\varepsilon^1 - \int_\varepsilon^1\frac x2\dd x$.`,
        R`<b>Limite.</b> $\varepsilon^2\ln\varepsilon \to 0$ ; on obtient $0 - \frac14 = -\frac14$.`
      ],
      retenir: R`<p>Une fonction qui a une limite finie en une borne finie ne pose aucun problème de convergence.</p>`
    },
    'triviale#1': {
      but: R`<p>Comparer deux intégrales en $0$ à l'aide de $1 - \cos x \sim \frac{x^2}{2}$.</p>`,
      methode: R`<p>Équivalent de la fonction en $0$.</p>`,
      etapes: [
        R`<b>Équivalent.</b> $1 - \cos x \sim \frac{x^2}{2}$.`,
        R`<b>Première.</b> $\frac{1 - \cos x}{x^2} \to \frac12$ : faussement impropre.`,
        R`<b>Seconde.</b> $\frac{1 - \cos x}{x^3} \sim \frac{1}{2x}$, positive : même nature que $\int_0^1\frac{\dd x}{x}$, qui diverge.`
      ],
      retenir: R`<p>Exposant final $\ge 0$ : trivial ; exposant $\le -1$ : divergence en $0$.</p>`
    },
    grossiere: {
      but: R`<p>Montrer la divergence de deux intégrales.</p>`,
      methode: R`<p>Divergence grossière si $f$ a une limite non nulle ; sinon, revenir à la définition.</p>`,
      etapes: [
        R`<b>Fraction.</b> $\frac{x^2 + 1}{x^2 + 3} \to 1$ : divergence grossière.`,
        R`<b>Cosinus.</b> Pas de limite en $+\infty$ : le critère ne s'applique pas.`,
        R`<b>Définition.</b> $\int_0^X\cos x\dd x = \sin X$, sans limite : divergence.`
      ],
      retenir: R`<p>Le critère de divergence grossière ne couvre pas tout : en dernier recours, la définition.</p>`
    },
    ln: {
      but: R`<p>Calculer $\int_0^1\ln x\dd x$ et en déduire une autre nature.</p>`,
      methode: R`<p>Primitive $x\ln x - x$ ; puis décomposition en somme d'intégrales convergentes.</p>`,
      etapes: [
        R`<b>Primitive.</b> $(x\ln x - x)' = \ln x + 1 - 1 = \ln x$.`,
        R`<b>Segment.</b> $\int_\varepsilon^1\ln x\dd x = (0 - 1) - (\varepsilon\ln\varepsilon - \varepsilon)$.`,
        R`<b>Limite.</b> $\varepsilon\ln\varepsilon \to 0$ : la valeur est $-1$.`,
        R`<b>$\ln(\sin x)$.</b> Somme de $\ln x$ (intégrale convergente) et d'une fonction prolongeable par continuité (intégrale convergente) : convergence.`
      ],
      retenir: R`<p>$\int_0^1\ln x\dd x = -1$ ; la somme de deux intégrales convergentes converge.</p>`
    },
    'equiv-inf': {
      but: R`<p>Nature de deux intégrales de fractions rationnelles positives.</p>`,
      methode: R`<p>Équivalent par les termes de plus haut degré, puis Riemann.</p>`,
      etapes: [
        R`<b>Signe.</b> Coefficients positifs : fonctions positives sur $[1, +\infty[$.`,
        R`<b>Première.</b> $\sim\frac{x}{x^3} = \frac{1}{x^2}$ : $\alpha = 2 \gt 1$, convergence.`,
        R`<b>Seconde.</b> $\sim\frac{x^2}{x^3} = \frac1x$ : $\alpha = 1$, divergence.`
      ],
      retenir: R`<p>Écart de degrés $\ge 2$ ⇔ convergence en $+\infty$.</p>`
    },
    'equiv-0': {
      but: R`<p>Nature de deux intégrales en $0$.</p>`,
      methode: R`<p>Équivalents usuels en $0$, puis Riemann en $0$.</p>`,
      etapes: [
        R`<b>Première.</b> $\sin x \sim x$, donc $\frac{\sin x}{x^{3/2}} \sim x^{-1/2}$ : $\alpha = \frac12 \lt 1$, convergence.`,
        R`<b>Seconde.</b> $e^x - 1 \sim x$, donc $\frac{1}{e^x - 1} \sim\frac1x$ : divergence.`,
        R`<b>Signe.</b> Les deux fonctions sont positives sur $]0, 1]$, ce qui autorise les équivalents.`
      ],
      retenir: R`<p>En $0$ : convergence ssi l'exposant de l'équivalent est $\gt -1$.</p>`
    },
    'deux-bornes': {
      but: R`<p>Étudier une intégrale impropre aux deux bornes et la calculer.</p>`,
      methode: R`<p>Couper en $1$ ; équivalent à chaque borne ; changement de variable $x = t^2$.</p>`,
      etapes: [
        R`<b>En $0$.</b> $1 + x \to 1$, donc $f \sim x^{-1/2}$ : convergence.`,
        R`<b>En $+\infty$.</b> $\sqrt x(1 + x) \sim x^{3/2}$ : convergence.`,
        R`<b>Changement de variable.</b> $x = t^2$, $\dd x = 2t\dd t$, bornes inchangées ($0$ et $+\infty$).`,
        R`<b>Simplification.</b> $\frac{2t}{t(1 + t^2)} = \frac{2}{1 + t^2}$.`,
        R`<b>Valeur.</b> $2\big(\frac\pi2 - 0\big) = \pi$.`
      ],
      retenir: R`<p>Deux bornes impropres : deux études séparées.</p>`
    },
    gaussienne: {
      but: R`<p>Convergence de $\int_0^{+\infty}e^{-x^2}\dd x$.</p>`,
      methode: R`<p>Majoration par une exponentielle de référence.</p>`,
      etapes: [
        R`<b>Majoration.</b> Pour $x \ge 1$, $-x^2 \le -x$, donc $e^{-x^2} \le e^{-x}$.`,
        R`<b>Référence.</b> $\int_1^{+\infty}e^{-x}\dd x$ converge.`,
        R`<b>Conclusion.</b> Comparaison de fonctions positives sur $[1, +\infty[$ ; $[0, 1]$ est un segment.`
      ],
      retenir: R`<p>On ne connaît pas de primitive de $e^{-x^2}$ : la comparaison suffit pour la convergence.</p>`
    },
    'gaussienne#1': {
      but: R`<p>Convergence de $\int_0^{+\infty}x^ne^{-x}\dd x$.</p>`,
      methode: R`<p>Règle $x^2f(x) \to 0$.</p>`,
      etapes: [
        R`<b>Croissances comparées.</b> $x^{n+2}e^{-x} \to 0$.`,
        R`<b>Majoration.</b> Il existe $A$ avec $x^ne^{-x} \le \frac{1}{x^2}$ pour $x \ge A$.`,
        R`<b>Conclusion.</b> Comparaison avec $\int_A^{+\infty}\frac{\dd x}{x^2}$.`
      ],
      retenir: R`<p>L'exponentielle l'emporte sur toute puissance.</p>`
    },
    bertrand: {
      but: R`<p>Intégrales de Bertrand et application à une série.</p>`,
      methode: R`<p>Primitives de la forme $\frac{u'}{u^\beta}$ ; comparaison série-intégrale.</p>`,
      etapes: [
        R`<b>Première.</b> $\frac{1}{x\ln x} = \frac{u'}{u}$ avec $u = \ln x$ : primitive $\ln(\ln x) \to +\infty$.`,
        R`<b>Seconde.</b> $\frac{u'}{u^2}$ : primitive $-\frac1u = -\frac{1}{\ln x} \to 0$ ; valeur $\frac1{\ln2}$.`,
        R`<b>Décroissance.</b> $x\ln x$ est positive et croissante sur $[2, +\infty[$, donc $f$ est décroissante.`,
        R`<b>Série.</b> Même nature que l'intégrale : divergence.`
      ],
      retenir: R`<p>Reconnaître $\frac{u'}{u}$ et $\frac{u'}{u^2}$ évite tout calcul.</p>`
    },
    'frac-simples': {
      but: R`<p>Calculer $\int_1^{+\infty}\frac{\dd x}{x(x+1)}$.</p>`,
      methode: R`<p>Éléments simples, logarithme regroupé, limite.</p>`,
      etapes: [
        R`<b>Convergence.</b> $\sim\frac1{x^2}$, positive.`,
        R`<b>Décomposition.</b> $\frac{1}{x(x+1)} = \frac1x - \frac{1}{x+1}$ (réduire au même dénominateur pour vérifier).`,
        R`<b>Primitive regroupée.</b> $\ln x - \ln(x + 1) = \ln\frac{x}{x+1}$.`,
        R`<b>Limite.</b> $\ln\frac{X}{X+1} \to 0$ et $-\ln\frac12 = \ln 2$.`
      ],
      retenir: R`<p>Regrouper les logarithmes avant de passer à la limite.</p>`
    },
    gamma: {
      but: R`<p>Montrer $\int_0^{+\infty}x^ne^{-x}\dd x = n!$.</p>`,
      methode: R`<p>IPP sur $[0, X]$, relation de récurrence.</p>`,
      etapes: [
        R`<b>IPP.</b> $u = x^n$, $u' = nx^{n-1}$, $v' = e^{-x}$, $v = -e^{-x}$.`,
        R`<b>Crochet.</b> $-X^ne^{-X} + 0 \to 0$.`,
        R`<b>Relation.</b> $I_n = nI_{n-1}$.`,
        R`<b>Récurrence.</b> $I_0 = 1$, donc $I_n = n(n-1)\cdots1 = n!$.`
      ],
      retenir: R`<p>$\int_0^{+\infty}x^ne^{-x}\dd x = n!$.</p>`
    },
    'chgt-var': {
      but: R`<p>Calculer $\int_0^{+\infty}\frac{\dd x}{e^x + e^{-x}}$.</p>`,
      methode: R`<p>Changement de variable $t = e^x$, bijection croissante de $]0, +\infty[$ sur $]1, +\infty[$.</p>`,
      etapes: [
        R`<b>Convergence.</b> $0 \le f(x) \le e^{-x}$.`,
        R`<b>Substitution.</b> $x = \ln t$, $\dd x = \frac{\dd t}{t}$ ; $x = 0 \leftrightarrow t = 1$, $x \to +\infty \leftrightarrow t \to +\infty$.`,
        R`<b>Simplification.</b> $\frac{1}{t + 1/t}\cdot\frac1t = \frac{1}{t^2 + 1}$.`,
        R`<b>Valeur.</b> $\big[\arctan t\big]_1^{+\infty} = \frac\pi2 - \frac\pi4 = \frac\pi4$.`
      ],
      retenir: R`<p>Des exponentielles partout : poser $t = e^x$.</p>`
    },
    absolue: {
      but: R`<p>Convergence absolue de deux intégrales oscillantes, et un calcul.</p>`,
      methode: R`<p>Majorer $|f|$ par une référence ; IPP (ou exponentielle complexe) pour la valeur.</p>`,
      etapes: [
        R`<b>1.</b> $|\cos x| \le 1$ donne $\left|\frac{\cos x}{x^2}\right| \le \frac1{x^2}$, intégrable sur $[1, +\infty[$.`,
        R`<b>2. Convergence.</b> $|e^{-x}\sin x| \le e^{-x}$, intégrable.`,
        R`<b>2. Calcul.</b> $\int_0^Xe^{(-1+i)x}\dd x = \frac{e^{(-1+i)X} - 1}{-1 + i} \to \frac{1}{1 - i} = \frac{1 + i}{2}$ (car $|e^{(-1+i)X}| = e^{-X} \to 0$).`,
        R`<b>Partie imaginaire.</b> $\int_0^{+\infty}e^{-x}\sin x\dd x = \frac12$.`
      ],
      retenir: R`<p>$|\sin| \le 1$ et $|\cos| \le 1$ : le réflexe pour la convergence absolue.</p>`
    },
    dirichlet: {
      but: R`<p>Montrer que $\int_1^{+\infty}\frac{\sin x}{x}\dd x$ est semi-convergente.</p>`,
      methode: R`<p>IPP pour la convergence ; minoration $|\sin x| \ge \sin^2x$ pour la non-convergence absolue.</p>`,
      etapes: [
        R`<b>IPP.</b> $u = \frac1x$, $u' = -\frac{1}{x^2}$, $v = -\cos x$ : $\int_1^X\frac{\sin x}{x} = \big[-\frac{\cos x}{x}\big]_1^X - \int_1^X\frac{\cos x}{x^2}$.`,
        R`<b>Limites.</b> $\left|\frac{\cos X}{X}\right| \le \frac1X \to 0$ ; $\int_1^{+\infty}\frac{\cos x}{x^2}$ converge absolument.`,
        R`<b>Minoration.</b> $0 \le |\sin x| \le 1$ donc $|\sin x| \ge \sin^2x = \frac{1 - \cos 2x}{2}$.`,
        R`<b>Découpage.</b> $\frac{\sin^2x}{x} = \frac{1}{2x} - \frac{\cos 2x}{2x}$ : divergente + convergente = divergente.`,
        R`<b>Conclusion.</b> $\int_1^{+\infty}\frac{|\sin x|}{x}$ diverge par comparaison : semi-convergence.`
      ],
      retenir: R`<p>Convergente ne veut pas dire absolument convergente.</p>`
    }
  };

  L2.chapter('analyse3', 'integrales-gen', {
    intro: R`<p>On étend l'intégrale à des intervalles <strong>non bornés</strong> ou à des fonctions <strong>non bornées</strong> au voisinage d'une borne, en passant à la limite. Le chapitre suit le même schéma que les séries numériques : cas triviaux, <strong>intégrales de référence</strong> (Riemann, exponentielle), <strong>comparaison</strong> pour les fonctions positives, règles de calcul (linéarité, intégration par parties, changement de variable) et <strong>convergence absolue</strong>.</p>`,
    cours, fiche, exercices, methodes, generateurs, plan, reperes, details
  });
})();
