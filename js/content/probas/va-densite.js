/* Probabilités et statistiques 1 — Chapitre 3 : Variables aléatoires réelles à densité
   1. Généralités (densité, fonction de répartition, espérance, variance, transformations)
   2. Lois usuelles (uniforme, exponentielle, normale centrée réduite, normale) */
(function () {
  'use strict';
  const R = String.raw;
  const { F, dec } = ML;
  const { courbe, fig } = PLOT;
  const approx = x => R`\approx ${dec(x, 4)}`;
  const d4 = x => dec(x, 4);

  /* Fonction de répartition de N(0, 1) (Abramowitz-Stegun 26.2.17, erreur < 1e-7) */
  function Phi(x) {
    const t = 1 / (1 + 0.2316419 * Math.abs(x));
    const d = 0.3989422804014327 * Math.exp(-x * x / 2);
    const p = d * t * (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
    return x >= 0 ? 1 - p : p;
  }
  const phi = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
  const QUANT = { 0.9: 1.2816, 0.95: 1.6449, 0.975: 1.96, 0.99: 2.3263 };
  const kTex = k => dec(k, Number.isInteger(k) ? 0 : 1);
  /* Φ(k) écrit à partir de la table (valeurs positives), avec la symétrie si k < 0 */
  const PhiTex = k => (k >= 0 ? R`\Phi(${kTex(k)})` : R`1 - \Phi(${kTex(-k)})`);

  /* Figures de référence */
  const figDensite = (f, a, b, box, aire, label) => courbe([{ x: t => t, y: f, t0: a, t1: b, n: 300 }], { free: true, w: 300, hmax: 170, box, aire, label });

  /* ------------------------------------------------------------------ */
  /* Générateurs                                                         */
  /* ------------------------------------------------------------------ */
  const generateurs = {
    densiteC: {
      title: 'Densité polynomiale : constante, répartition, moments', diff: 1,
      make(r) {
        const k = r.int(1, 3), A = r.int(1, 3), reflet = r.chance(0.4);
        const rr = r.pick([F(1, 2), F(1, 3), F(2, 3)]), t = rr.mul(A);
        const c = F(k + 1, Math.pow(A, k + 1));
        const Ek = F((k + 1) * A, k + 2), E2k = F((k + 1) * A * A, k + 3);
        const V = E2k.sub(Ek.mul(Ek));
        const E = reflet ? F(A).sub(Ek) : Ek;
        const base = reflet ? (A === 1 ? '(1 - x)' : R`(${A} - x)`) : 'x';
        const fT = R`c\,${base}${k > 1 ? '^{' + k + '}' : ''}`;
        const FT = reflet ? R`1 - \left(\frac{${A} - x}{${A}}\right)^{${k + 1}}` : R`\left(\frac{x}{${A}}\right)^{${k + 1}}`;
        const Ft = reflet ? F(1).sub(F(1).sub(rr).pow(k + 1)) : rr.pow(k + 1);
        const fnum = x => (x < 0 || x > A ? 0 : c.val() * Math.pow(reflet ? A - x : x, k));
        const svg = figDensite(fnum, -0.3 * A, 1.3 * A, null, { f: fnum, a: 0, b: t.val() }, 'densité');
        return {
          enonce: R`<p>Soit $f(x) = ${fT}$ pour $x \in [0, ${A}]$ et $f(x) = 0$ sinon.</p>
            <ol><li>Déterminer $c$ pour que $f$ soit une densité de probabilité.</li><li>Soit $X$ de densité $f$. Calculer sa fonction de répartition $F_X$, puis $\Proba(X \le ${t.tex()})$.</li><li>Calculer $\Esp(X)$ et $\Var(X)$.</li></ol>`,
          indication: R`<p>Une densité est positive et d'intégrale 1 ; $F_X(x) = \int_{-\infty}^x f$, et $\Esp(X^2) = \int x^2 f(x)\dd x$ (transfert).</p>`,
          correction: R`<p>1. $f \ge 0$ impose $c \ge 0$, et $\int_0^{${A}}${base}^{${k}}\dd x = \frac{${A}^{${k + 1}}}{${k + 1}}$, donc $c = ${c.tex()}$.</p>
            <p>2. $F_X(x) = 0$ si $x \lt 0$, $F_X(x) = ${FT}$ si $0 \le x \le ${A}$, $F_X(x) = 1$ si $x \gt ${A}$. Donc $\Proba(X \le ${t.tex()}) = ${Ft.tex()}$.</p>${fig([svg, 'en couleur : P(X ≤ ' + dec(t.val(), 2).replace('{,}', ',') + ')'])}
            <p>3. $\Esp(X) = ${E.tex()}$ et $\Var(X) = ${V.tex()}$.</p>`,
          detail: {
            but: R`<p>Normaliser une densité, en déduire la fonction de répartition, une probabilité et les moments.</p>`,
            methode: R`<p>Densité : $f \ge 0$ et $\int_{-\infty}^{+\infty} f = 1$. Fonction de répartition : $F_X(x) = \int_{-\infty}^x f(t)\dd t$. Moments : $\Esp(X) = \int xf(x)\dd x$, $\Esp(X^2) = \int x^2f(x)\dd x$, puis König-Huygens.</p>`,
            etapes: [
              R`<b>Constante.</b> $\int_{-\infty}^{+\infty} f = c\int_0^{${A}}${base}^{${k}}\dd x = c\left[${reflet ? '-' : ''}\frac{${base}^{${k + 1}}}{${k + 1}}\right]_0^{${A}} = c\,\frac{${A}^{${k + 1}}}{${k + 1}}$. Elle vaut 1 pour $c = ${c.tex()}$ (et alors $f \ge 0$).`,
              R`<b>Répartition.</b> Pour $x \lt 0$, aucune masse : $F_X(x) = 0$. Pour $0 \le x \le ${A}$ : $F_X(x) = \int_0^x f(t)\dd t = ${FT}$. Pour $x \gt ${A}$ : toute la masse, $F_X(x) = 1$. Contrôle : $F_X(0) = 0$, $F_X(${A}) = 1$, croissante.`,
              R`<b>Probabilité.</b> $\Proba(X \le ${t.tex()}) = F_X(${t.tex()}) = ${Ft.tex()}$ (aire colorée sous la densité).`,
              R`<b>Espérance.</b> ${reflet ? R`Avec $u = ${A} - x$ : $X$ a la loi de $${A} - Y$ où $Y$ a pour densité $c\,u^{${k}}$ ; $\Esp(Y) = c\int_0^{${A}}u^{${k + 1}}\dd u = ${Ek.tex()}$, donc $\Esp(X) = ${A} - ${Ek.tex()} = ${E.tex()}$.` : R`$\Esp(X) = c\int_0^{${A}}x^{${k + 1}}\dd x = ${c.tex()} \cdot \frac{${A}^{${k + 2}}}{${k + 2}} = ${E.tex()}$.`}`,
              R`<b>Variance.</b> ${reflet ? R`$\Var(X) = \Var(${A} - Y) = \Var(Y)$, et $\Esp(Y^2) = c\int_0^{${A}}u^{${k + 2}}\dd u = ${E2k.tex()}$, d'où $\Var(X) = ${E2k.tex()} - \left(${Ek.tex()}\right)^2 = ${V.tex()}$.` : R`$\Esp(X^2) = c\int_0^{${A}}x^{${k + 2}}\dd x = ${E2k.tex()}$, puis $\Var(X) = \Esp(X^2) - \Esp(X)^2 = ${E2k.tex()} - ${Ek.mul(Ek).tex()} = ${V.tex()}$.`}`
            ],
            retenir: R`<p>Toujours écrire $F_X$ sur <b>tout</b> $\R$ (trois morceaux ici) et vérifier : croissante, de 0 à 1.</p>`
          }
        };
      }
    },

    uniforme: {
      title: 'Loi uniforme : attente', diff: 1,
      make(r) {
        const L = r.pick([10, 12, 15, 20, 30]), c = r.int(1, L - 1);
        let c1, c2; do { c1 = r.int(0, L - 2); c2 = r.int(c1 + 1, L); } while (c2 - c1 === L);
        let d1, d2; do { d1 = r.int(1, L - 2); d2 = r.int(d1 + 1, L - 1); } while (false);
        const ctx = r.pick([
          R`Un bus passe toutes les $${L}$ minutes. Un usager arrive à l'arrêt à un instant « au hasard » : son temps d'attente $X$ (en minutes) suit la loi uniforme sur $[0, ${L}]$.`,
          R`Un métro passe toutes les $${L}$ minutes et l'on arrive au hasard sur le quai : le temps d'attente $X$ (en minutes) suit la loi $\mathcal U([0, ${L}])$.`
        ]);
        const p1 = F(c, L), p2 = F(c2 - c1, L), pc = F(L - d2, L - d1), E = F(L, 2), V = F(L * L, 12);
        return {
          enonce: R`<p>${ctx}</p><ol><li>Calculer $\Proba(X \le ${c})$ et $\Proba(${c1} \le X \le ${c2})$.</li><li>Donner $\Esp(X)$ et l'écart-type de $X$.</li><li>L'usager attend déjà depuis $${d1}$ minutes. Quelle est la probabilité qu'il attende encore plus de $${d2 - d1}$ minutes ?</li></ol>`,
          indication: R`<p>Pour la loi uniforme, une probabilité est une longueur divisée par $${L}$. Question 3 : $\Proba(X \gt ${d2} \mid X \gt ${d1})$.</p>`,
          correction: R`<p>1. $\Proba(X \le ${c}) = \frac{${c}}{${L}} = ${p1.tex()}$ et $\Proba(${c1} \le X \le ${c2}) = \frac{${c2 - c1}}{${L}} = ${p2.tex()}$.</p>
            <p>2. $\Esp(X) = \frac{${L}}{2} = ${E.tex()}$ ; $\Var(X) = \frac{${L}^2}{12} = ${V.tex()}$, écart-type $\frac{${L}}{\sqrt{12}} ${approx(L / Math.sqrt(12))}$.</p>
            <p>3. $\Proba(X \gt ${d2} \mid X \gt ${d1}) = \dfrac{\Proba(X \gt ${d2})}{\Proba(X \gt ${d1})} = \dfrac{${L - d2}/${L}}{${L - d1}/${L}} = ${pc.tex()}$.</p>`,
          detail: {
            but: R`<p>Calculer des probabilités, l'espérance, l'écart-type et une probabilité conditionnelle pour une loi uniforme.</p>`,
            methode: R`<p>$X \sim \mathcal U([a, b])$ a pour densité $\frac{1}{b - a}$ sur $[a, b]$ : la probabilité d'un intervalle inclus dans $[a, b]$ est sa <b>longueur</b> divisée par $b - a$.</p>`,
            etapes: [
              R`<b>Densité.</b> $f(x) = \frac{1}{${L}}$ sur $[0, ${L}]$, 0 ailleurs.`,
              R`<b>$\Proba(X \le ${c})$.</b> $\int_0^{${c}}\frac{\dd x}{${L}} = \frac{${c}}{${L}} = ${p1.tex()}$.`,
              R`<b>$\Proba(${c1} \le X \le ${c2})$.</b> Longueur $${c2} - ${c1} = ${c2 - c1}$, donc $\frac{${c2 - c1}}{${L}} = ${p2.tex()}$ (les bornes incluses ou non ne changent rien : $\Proba(X = a) = 0$).`,
              R`<b>Moments.</b> $\Esp(X) = \frac{a + b}{2} = ${E.tex()}$ (le milieu) ; $\Var(X) = \frac{(b - a)^2}{12} = ${V.tex()}$ ; écart-type $\sigma = \frac{${L}}{\sqrt{12}} ${approx(L / Math.sqrt(12))}$.`,
              R`<b>Conditionnement.</b> $\{X \gt ${d2}\} \subset \{X \gt ${d1}\}$, donc $\Proba(X \gt ${d2} \mid X \gt ${d1}) = \frac{\Proba(X \gt ${d2})}{\Proba(X \gt ${d1})} = \frac{${L - d2}}{${L - d1}} = ${pc.tex()}$.`,
              R`<b>Remarque.</b> Sachant $X \gt ${d1}$, l'attente restante est uniforme sur $[0, ${L - d1}]$ : avoir attendu <b>augmente</b> les chances que le bus arrive bientôt (contrairement à la loi exponentielle, sans mémoire).`
            ],
            retenir: R`<p>Loi uniforme : probabilité = longueur / longueur totale ; $\Esp = \frac{a+b}{2}$, $\Var = \frac{(b-a)^2}{12}$.</p>`
          }
        };
      }
    },

    exponentielle: {
      title: 'Loi exponentielle : durée de vie', diff: 2,
      make(r) {
        const ctx = r.pick([
          { mu: r.pick([2, 4, 5, 10]), u: 'ans', txt: 'La durée de vie $X$ (en années) d’un appareil' },
          { mu: r.pick([100, 500, 1000]), u: 'heures', txt: 'La durée de vie $X$ (en heures) d’une ampoule' },
          { mu: r.pick([2, 5, 10]), u: 'minutes', txt: 'Le temps $X$ (en minutes) entre deux appels à un standard' }
        ]);
        const mu = ctx.mu, lt = F(1, mu).tex();
        const rs = [F(1, 2), F(1), F(3, 2), F(2)], a = r.pick(rs);
        let b, c; do { b = r.pick(rs); c = r.pick(rs); } while (b.cmp(c) >= 0);
        const s = r.pick(rs), t = r.pick(rs);
        const ex = q => Math.exp(-q.val());
        const qa = a.mul(mu), qb = b.mul(mu), qc = c.mul(mu), qs = s.mul(mu), qt = t.mul(mu);
        const eT = q => (q.isOne() ? 'e^{-1}' : R`e^{-${q.tex()}}`);
        const svg = figDensite(x => (x < 0 ? 0 : Math.exp(-x / mu) / mu), -0.2 * mu, 3.5 * mu, null, { f: x => Math.exp(-x / mu) / mu, a: qb.val(), b: qc.val() }, 'densité exponentielle');
        return {
          enonce: R`<p>${ctx.txt} suit la loi exponentielle de moyenne $${mu}$ ${ctx.u}.</p>
            <ol><li>Donner le paramètre $\lambda$, la densité et $\Proba(X \gt x)$.</li><li>Calculer $\Proba(X \gt ${qa.tex()})$ et $\Proba(${qb.tex()} \lt X \le ${qc.tex()})$.</li><li>Calculer $\Proba(X \gt ${qs.add(qt).tex()} \mid X \gt ${qs.tex()})$.</li><li>Déterminer la médiane de $X$.</li></ol>`,
          indication: R`<p>$\Esp(X) = \frac1\lambda$ et $\Proba(X \gt x) = e^{-\lambda x}$ pour $x \ge 0$.</p>`,
          correction: R`<p>1. $\lambda = \frac{1}{${mu}}$ ; $f(x) = ${lt}\,e^{-x/${mu}}$ pour $x \ge 0$ ; $\Proba(X \gt x) = e^{-x/${mu}}$.</p>
            <p>2. $\Proba(X \gt ${qa.tex()}) = ${eT(a)} ${approx(ex(a))}$ ; $\Proba(${qb.tex()} \lt X \le ${qc.tex()}) = ${eT(b)} - ${eT(c)} ${approx(ex(b) - ex(c))}$.</p>${fig([svg, 'en couleur : P(' + dec(qb.val(), 1).replace('{,}', ',') + ' < X ≤ ' + dec(qc.val(), 1).replace('{,}', ',') + ')'])}
            <p>3. Absence de mémoire : $\Proba(X \gt ${qs.add(qt).tex()} \mid X \gt ${qs.tex()}) = \Proba(X \gt ${qt.tex()}) = ${eT(t)} ${approx(ex(t))}$.</p>
            <p>4. $\Proba(X \le m) = \frac12 \iff e^{-m/${mu}} = \frac12 \iff m = ${mu}\ln 2 ${approx(mu * Math.LN2)}$ ${ctx.u}.</p>`,
          detail: {
            but: R`<p>Exploiter la loi exponentielle : probabilités, absence de mémoire, médiane.</p>`,
            methode: R`<p>$X \sim \mathcal E(\lambda)$ : $\Proba(X \gt x) = e^{-\lambda x}$ pour $x \ge 0$ (fonction de survie) ; tout se calcule avec elle. $\Esp(X) = \frac1\lambda$ donne $\lambda$.</p>`,
            etapes: [
              R`<b>Paramètre.</b> La moyenne vaut $\frac1\lambda = ${mu}$, donc $\lambda = ${lt}$ et $f(x) = ${lt}e^{-x/${mu}}$ pour $x \ge 0$.`,
              R`<b>Fonction de survie.</b> $\Proba(X \gt x) = \int_x^{+\infty}\lambda e^{-\lambda t}\dd t = \left[-e^{-\lambda t}\right]_x^{+\infty} = e^{-\lambda x} = e^{-x/${mu}}$.`,
              R`<b>$\Proba(X \gt ${qa.tex()})$.</b> $e^{-${qa.tex()}/${mu}} = ${eT(a)} ${approx(ex(a))}$.`,
              R`<b>Intervalle.</b> $\Proba(${qb.tex()} \lt X \le ${qc.tex()}) = \Proba(X \gt ${qb.tex()}) - \Proba(X \gt ${qc.tex()}) = ${eT(b)} - ${eT(c)} ${approx(ex(b) - ex(c))}$.`,
              R`<b>Absence de mémoire.</b> $\{X \gt ${qs.add(qt).tex()}\} \subset \{X \gt ${qs.tex()}\}$, donc $\Proba(X \gt ${qs.add(qt).tex()} \mid X \gt ${qs.tex()}) = \frac{e^{-\lambda(${qs.tex()} + ${qt.tex()})}}{e^{-\lambda \times ${qs.tex()}}} = e^{-\lambda \times ${qt.tex()}} = ${eT(t)}$ : l'âge déjà atteint ne change pas la loi de la durée restante.`,
              R`<b>Médiane.</b> $F_X(m) = 1 - e^{-m/${mu}} = \frac12 \iff e^{-m/${mu}} = \frac12 \iff m = ${mu}\ln 2 ${approx(mu * Math.LN2)}$. Elle est plus petite que la moyenne $${mu}$ : la loi est très dissymétrique.`
            ],
            retenir: R`<p>Exponentielle : $\Proba(X \gt x) = e^{-\lambda x}$, $\Esp = \frac1\lambda$, $\Var = \frac1{\lambda^2}$, sans mémoire, médiane $\frac{\ln 2}{\lambda}$.</p>`
          }
        };
      }
    },

    normale: {
      title: 'Loi normale : centrer, réduire, lire la table', diff: 2,
      make(r) {
        const ctx = r.pick([
          { m: 100, s: 15, txt: 'Le score $X$ à un test suit la loi normale', u: 'points' },
          { m: 170, s: 8, txt: 'La taille $X$ (en cm) d’un adulte d’une population suit la loi normale', u: 'cm' },
          { m: 12, s: 2, txt: 'La note $X$ à un examen suit (approximativement) la loi normale', u: 'points' },
          { m: 500, s: 4, txt: 'Le volume $X$ (en mL) d’une bouteille remplie par une machine suit la loi normale', u: 'mL' },
          { m: 50, s: 5, txt: 'La masse $X$ (en g) d’un fruit calibré suit la loi normale', u: 'g' }
        ]);
        const m = ctx.m, s = ctx.s;
        const K = [-2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2, 2.5];
        const k0 = r.pick(K.filter(k => k > 0)); let k1, k2; do { k1 = r.pick(K); k2 = r.pick(K); } while (k1 >= k2);
        const k3 = r.pick(K), alpha = r.pick([0.9, 0.95, 0.975, 0.99]), u = QUANT[alpha];
        const val = k => Phi(k);
        const x = k => m + k * s, xt = k => dec(x(k), Number.isInteger(x(k)) ? 0 : 1);
        const p0 = val(k0), p12 = val(k2) - val(k1), p3 = 1 - val(k3), q = m + u * s;
        const PT = k => (k >= 0 ? d4(Phi(k)) : R`1 - ${d4(Phi(-k))}`);
        const svg = figDensite(t => phi((t - m) / s) / s, m - 3.5 * s, m + 3.5 * s, null, { f: t => phi((t - m) / s) / s, a: x(k1), b: x(k2) }, 'densité normale');
        return {
          enonce: R`<p>${ctx.txt} $\mathcal N(${m}, ${s}^2)$.</p>
            <ol><li>Calculer $\Proba(X \le ${xt(k0)})$.</li><li>Calculer $\Proba(${xt(k1)} \le X \le ${xt(k2)})$.</li><li>Calculer $\Proba(X \ge ${xt(k3)})$.</li><li>Déterminer $x$ tel que $\Proba(X \le x) = ${dec(alpha, alpha === 0.975 ? 3 : 2)}$.</li></ol>
            <p><small>On utilisera la fonction de répartition $\Phi$ de $\mathcal N(0, 1)$ (table) et ses quantiles : $\Phi(1{,}2816) = 0{,}9$, $\Phi(1{,}6449) = 0{,}95$, $\Phi(1{,}96) = 0{,}975$, $\Phi(2{,}3263) = 0{,}99$.</small></p>`,
          indication: R`<p>Centrer-réduire : $Z = \frac{X - ${m}}{${s}} \sim \mathcal N(0, 1)$, et $\Phi(-z) = 1 - \Phi(z)$.</p>`,
          correction: R`<p>$Z = \dfrac{X - ${m}}{${s}}$ suit $\mathcal N(0, 1)$.</p>
            <p>1. $\Proba(X \le ${xt(k0)}) = \Proba(Z \le ${kTex(k0)}) = \Phi(${kTex(k0)}) ${approx(p0)}$.</p>
            <p>2. $\Proba(${kTex(k1)} \le Z \le ${kTex(k2)}) = \Phi(${kTex(k2)}) - \Phi(${kTex(k1)}) ${approx(p12)}$.</p>${fig([svg, 'en couleur : P(' + xt(k1).replace('{,}', ',') + ' ≤ X ≤ ' + xt(k2).replace('{,}', ',') + ')'])}
            <p>3. $\Proba(X \ge ${xt(k3)}) = 1 - \Phi(${kTex(k3)}) ${approx(p3)}$.</p>
            <p>4. $\Proba(X \le x) = \Phi\left(\frac{x - ${m}}{${s}}\right) = ${dec(alpha, alpha === 0.975 ? 3 : 2)} \iff \frac{x - ${m}}{${s}} = ${dec(u, u === 1.96 ? 2 : 4)}$, d'où $x = ${m} + ${dec(u, u === 1.96 ? 2 : 4)} \times ${s} ${approx(q)}$ ${ctx.u}.</p>`,
          detail: {
            but: R`<p>Calculer des probabilités et un quantile pour $X \sim \mathcal N(${m}, ${s}^2)$.</p>`,
            methode: R`<p><b>Centrer-réduire</b> : $Z = \frac{X - m}{\sigma} \sim \mathcal N(0, 1)$, donc $\Proba(X \le x) = \Phi\left(\frac{x - m}{\sigma}\right)$. La table donne $\Phi(z)$ pour $z \ge 0$ ; pour $z \lt 0$, $\Phi(z) = 1 - \Phi(-z)$ (symétrie de la courbe en cloche).</p>`,
            etapes: [
              R`<b>Variable centrée réduite.</b> $m = ${m}$, $\sigma = ${s}$ (attention : $\mathcal N(${m}, ${s}^2)$ donne la variance $${s * s}$, l'écart-type est $${s}$). $Z = \frac{X - ${m}}{${s}} \sim \mathcal N(0, 1)$.`,
              R`<b>Question 1.</b> $X \le ${xt(k0)} \iff Z \le \frac{${xt(k0)} - ${m}}{${s}} = ${kTex(k0)}$ : $\Proba = \Phi(${kTex(k0)}) ${approx(p0)}$.`,
              R`<b>Question 2.</b> Bornes réduites : $\frac{${xt(k1)} - ${m}}{${s}} = ${kTex(k1)}$ et $\frac{${xt(k2)} - ${m}}{${s}} = ${kTex(k2)}$. $\Proba = \Phi(${kTex(k2)}) - \Phi(${kTex(k1)})$, avec $\Phi(${kTex(k2)}) = ${PT(k2)}$ et $\Phi(${kTex(k1)}) = ${PT(k1)}$ : résultat $${approx(p12)}$.`,
              R`<b>Question 3.</b> $\Proba(X \ge ${xt(k3)}) = 1 - \Proba(Z \lt ${kTex(k3)}) = 1 - \Phi(${kTex(k3)})$, avec $\Phi(${kTex(k3)}) = ${PT(k3)}$ : $${approx(p3)}$.`,
              R`<b>Question 4 (quantile).</b> $\Proba(X \le x) = \Phi\left(\frac{x - ${m}}{${s}}\right)$. On cherche $z$ tel que $\Phi(z) = ${dec(alpha, alpha === 0.975 ? 3 : 2)}$ : $z = ${dec(u, u === 1.96 ? 2 : 4)}$. Puis on « dé-réduit » : $x = m + z\sigma = ${m} + ${dec(u, u === 1.96 ? 2 : 4)} \times ${s} ${approx(q)}$.`,
              R`<b>Ordre de grandeur.</b> Environ 68 % des valeurs sont à moins d'un écart-type de la moyenne ($${m - s}$ à $${m + s}$), 95 % à moins de deux.`
            ],
            retenir: R`<p>$\Proba(a \le X \le b) = \Phi\left(\frac{b - m}{\sigma}\right) - \Phi\left(\frac{a - m}{\sigma}\right)$ ; quantile : $x = m + z_\alpha\sigma$.</p>`
          }
        };
      }
    },

    transformation: {
      title: 'Loi de g(X) par la fonction de répartition', diff: 2,
      make(r) {
        const T = r.pick([
          () => { const p = r.pick([2, 3]); return { X: R`\mathcal U([0, 1])`, Y: R`X^{${p}}`, dom: '[0, 1]',
            etapes: [R`<b>Valeurs.</b> $X \in [0, 1]$ donc $Y = X^{${p}} \in [0, 1]$ : $F_Y(y) = 0$ si $y \lt 0$ et $F_Y(y) = 1$ si $y \ge 1$.`,
              R`<b>Inversion.</b> Pour $0 \le y \le 1$ : $X^{${p}} \le y \iff X \le y^{1/${p}}$ ($t \mapsto t^{${p}}$ est croissante sur $[0, 1]$).`,
              R`<b>Fonction de répartition.</b> $F_Y(y) = \Proba(X \le y^{1/${p}}) = y^{1/${p}}$ (loi uniforme).`,
              R`<b>Densité.</b> $F_Y$ est continue et $C^1$ sauf en 0 et 1 : $f_Y(y) = \frac1{${p}}y^{\frac1{${p}} - 1}$ sur $]0, 1]$, 0 ailleurs (non bornée près de 0, mais intégrable).`],
            F: R`F_Y(y) = y^{1/${p}}\ (0 \le y \le 1)`, f: R`f_Y(y) = \frac{1}{${p}}y^{\frac1{${p}} - 1}\ (0 \lt y \le 1)` }; },
          () => { const l = r.pick([1, 2, 3]); return { X: R`\mathcal U([0, 1])`, Y: l === 1 ? R`-\ln X` : R`-\tfrac{1}{${l}}\ln X`, dom: '[0, +\\infty[',
            etapes: [R`<b>Valeurs.</b> $X \in ]0, 1]$ (presque sûrement), donc $Y \ge 0$ : $F_Y(y) = 0$ pour $y \lt 0$.`,
              R`<b>Inversion.</b> Pour $y \ge 0$ : $Y \le y \iff -\ln X \le ${l === 1 ? '' : l}y \iff \ln X \ge -${l === 1 ? '' : l}y \iff X \ge e^{-${l === 1 ? '' : l}y}$ (le logarithme est croissant).`,
              R`<b>Fonction de répartition.</b> $F_Y(y) = \Proba(X \ge e^{-${l === 1 ? '' : l}y}) = 1 - e^{-${l === 1 ? '' : l}y}$.`,
              R`<b>Reconnaître.</b> C'est la fonction de répartition de la loi exponentielle $\mathcal E(${l})$ : $f_Y(y) = ${l === 1 ? '' : l}e^{-${l === 1 ? '' : l}y}$ pour $y \ge 0$. Application : simuler une loi exponentielle à partir d'un générateur uniforme.`],
            F: R`F_Y(y) = 1 - e^{-${l === 1 ? '' : l}y}\ (y \ge 0)`, f: R`f_Y(y) = ${l === 1 ? '' : l}e^{-${l === 1 ? '' : l}y}\ (y \ge 0) : \mathcal E(${l})` }; },
          () => ({ X: R`\mathcal E(1)`, Y: R`\sqrt X`, dom: '[0, +\\infty[',
            etapes: [R`<b>Valeurs.</b> $X \ge 0$ donc $Y = \sqrt X \ge 0$ : $F_Y(y) = 0$ si $y \lt 0$.`,
              R`<b>Inversion.</b> Pour $y \ge 0$ : $\sqrt X \le y \iff X \le y^2$.`,
              R`<b>Fonction de répartition.</b> $F_Y(y) = \Proba(X \le y^2) = 1 - e^{-y^2}$.`,
              R`<b>Densité.</b> En dérivant : $f_Y(y) = 2y\,e^{-y^2}$ pour $y \ge 0$ (loi de Rayleigh).`],
            F: R`F_Y(y) = 1 - e^{-y^2}\ (y \ge 0)`, f: R`f_Y(y) = 2y\,e^{-y^2}\ (y \ge 0)` }),
          () => ({ X: R`\mathcal U([-1, 1])`, Y: R`X^2`, dom: '[0, 1]',
            etapes: [R`<b>Valeurs.</b> $Y = X^2 \in [0, 1]$.`,
              R`<b>Inversion.</b> Pour $0 \le y \le 1$ : $X^2 \le y \iff -\sqrt y \le X \le \sqrt y$ (deux antécédents, attention au signe).`,
              R`<b>Fonction de répartition.</b> $F_Y(y) = \Proba(-\sqrt y \le X \le \sqrt y) = \frac{2\sqrt y}{2} = \sqrt y$ (longueur divisée par 2).`,
              R`<b>Densité.</b> $f_Y(y) = \frac{1}{2\sqrt y}$ sur $]0, 1]$, 0 ailleurs.`],
            F: R`F_Y(y) = \sqrt y\ (0 \le y \le 1)`, f: R`f_Y(y) = \frac{1}{2\sqrt y}\ (0 \lt y \le 1)` }),
          () => { const a = r.pick([2, 3, 5]); return { X: R`\mathcal E(1)`, Y: R`${a}X`, dom: '[0, +\\infty[',
            etapes: [R`<b>Valeurs.</b> $Y = ${a}X \ge 0$.`,
              R`<b>Inversion.</b> Pour $y \ge 0$ : $${a}X \le y \iff X \le \frac y{${a}}$.`,
              R`<b>Fonction de répartition.</b> $F_Y(y) = 1 - e^{-y/${a}}$.`,
              R`<b>Reconnaître.</b> Loi exponentielle de paramètre $\frac1{${a}}$ : multiplier une durée par $${a}$ multiplie la moyenne par $${a}$.`],
            F: R`F_Y(y) = 1 - e^{-y/${a}}\ (y \ge 0)`, f: R`f_Y(y) = \tfrac1{${a}}e^{-y/${a}}\ (y \ge 0) : \mathcal E\left(\tfrac1{${a}}\right)` }; },
          () => { const a = r.pick([2, 3, -2]), b = r.int(-3, 5); return { X: R`\mathcal N(0, 1)`, Y: R`${a}X ${b >= 0 ? '+ ' + b : '- ' + (-b)}`, dom: '\\R',
            etapes: [R`<b>Cas $a ${a > 0 ? '\\gt' : '\\lt'} 0$.</b> ${a > 0 ? R`$Y \le y \iff X \le \frac{y - ${b < 0 ? '(' + b + ')' : b}}{${a}}$` : R`$Y \le y \iff X \ge \frac{y - ${b < 0 ? '(' + b + ')' : b}}{${a}}$ (on divise par un négatif)`}.`,
              R`<b>Fonction de répartition.</b> ${a > 0 ? R`$F_Y(y) = \Phi\left(\frac{y - ${b < 0 ? '(' + b + ')' : b}}{${a}}\right)$` : R`$F_Y(y) = 1 - \Phi\left(\frac{y - ${b < 0 ? '(' + b + ')' : b}}{${a}}\right) = \Phi\left(\frac{y - ${b < 0 ? '(' + b + ')' : b}}{${-a}}\right)$ (symétrie de $\Phi$)`}.`,
              R`<b>Densité.</b> En dérivant : $f_Y(y) = \frac{1}{${Math.abs(a)}}\varphi\left(\frac{y - ${b < 0 ? '(' + b + ')' : b}}{${Math.abs(a)}}\right) = \frac{1}{${Math.abs(a)}\sqrt{2\pi}}e^{-\frac{(y - ${b < 0 ? '(' + b + ')' : b})^2}{${2 * a * a}}}$.`,
              R`<b>Reconnaître.</b> C'est la densité de $\mathcal N(${b}, ${a * a})$ : $\Esp(Y) = ${b}$ et $\Var(Y) = ${a * a}$.`],
            F: a > 0 ? R`F_Y(y) = \Phi\left(\frac{y - ${b < 0 ? '(' + b + ')' : b}}{${a}}\right)` : R`F_Y(y) = \Phi\left(\frac{y - ${b < 0 ? '(' + b + ')' : b}}{${-a}}\right)`,
            f: R`Y \sim \mathcal N(${b}, ${a * a})` }; }
        ])();
        return {
          enonce: R`<p>Soit $X$ une variable de loi $${T.X}$ et $Y = ${T.Y}$. Déterminer la fonction de répartition de $Y$, puis une densité de $Y$.</p>`,
          indication: R`<p>Exprimer l'événement $\{Y \le y\}$ à l'aide de $X$, en distinguant selon les valeurs de $y$.</p>`,
          correction: R`<p>$Y$ prend ses valeurs dans $${T.dom}$. On trouve $${T.F}$, d'où $${T.f}$.</p>`,
          detail: {
            but: R`<p>Trouver la loi de $Y = ${T.Y}$ quand $X \sim ${T.X}$.</p>`,
            methode: R`<p><b>Méthode de la fonction de répartition</b> : écrire $F_Y(y) = \Proba(Y \le y)$, transformer l'événement $\{Y \le y\}$ en un événement sur $X$ (en résolvant l'inéquation), utiliser la loi de $X$, puis dériver pour obtenir la densité.</p>`,
            etapes: T.etapes,
            retenir: R`<p>Ne jamais « transformer la densité » directement : passer par $F_Y$, puis dériver.</p>`
          }
        };
      }
    }
  };

  /* ------------------------------------------------------------------ */
  /* Cours                                                               */
  /* ------------------------------------------------------------------ */
  const fUnif = x => (x >= 1 && x <= 3 ? 0.5 : 0);
  const cours = [
    { t: 'nota', title: 'cadre', body: R`<p>$(\Omega, \mathcal A, \Proba)$ est un espace probabilisé et $X$ une variable aléatoire réelle, de fonction de répartition $F_X(x) = \Proba(X \le x)$ (chapitre 2). On rappelle que $F_X$ est croissante, continue à droite, de limites $0$ en $-\infty$ et $1$ en $+\infty$.</p>` },

    /* ================= Partie 1 ================= */
    { t: 'h', title: 'Généralités' },
    { t: 'h2', title: 'Densité de probabilité' },
    { t: 'def', title: 'densité', body: R`<p>Une <strong>densité de probabilité</strong> est une fonction $f : \R \to \R$ telle que :</p>
      <ol><li>$f \ge 0$ sur $\R$ ;</li><li>$f$ est continue sauf éventuellement en un nombre fini de points ;</li><li>$\displaystyle\int_{-\infty}^{+\infty}f(t)\dd t$ converge et vaut $1$.</li></ol>` },
    { t: 'def', title: 'variable à densité', body: R`<p>$X$ est une <strong>variable à densité</strong>, de densité $f$, si pour tout réel $x$ :</p>
      $$F_X(x) = \Proba(X \le x) = \int_{-\infty}^{x}f(t)\dd t.$$` },
    { t: 'prop', body: R`<p>Si $X$ a pour densité $f$ :</p>
      <ol><li>$F_X$ est continue sur $\R$, et dérivable de dérivée $F_X'(x) = f(x)$ en tout point où $f$ est continue ;</li>
      <li>$\Proba(X = a) = 0$ pour tout réel $a$ ;</li>
      <li>pour $a \le b$ : $\Proba(a \le X \le b) = \Proba(a \lt X \lt b) = \Proba(a \lt X \le b) = \displaystyle\int_a^b f(t)\dd t = F_X(b) - F_X(a)$.</li></ol>`,
      proof: R`<p>1. $F_X$ est une intégrale fonction de sa borne supérieure : elle est continue, et dérivable de dérivée $f$ là où $f$ est continue (théorème fondamental de l'analyse).</p>
      <p>2. Les événements $\{a - \frac1n \lt X \le a\}$ décroissent vers $\{X = a\}$ ; par continuité monotone, $\Proba(X = a) = \lim_n\big(F_X(a) - F_X(a - \frac1n)\big) = 0$ car $F_X$ est continue.</p>
      <p>3. $\Proba(a \lt X \le b) = F_X(b) - F_X(a) = \int_a^b f$, et d'après 2, ajouter ou retirer les bornes ne change rien.</p>` },
    { t: 'rem', title: 'interprétation', body: R`<p>La probabilité d'un intervalle est l'<strong>aire sous la densité</strong>. $f(x)$ n'est pas une probabilité (elle peut dépasser 1) : pour $h$ petit, $\Proba(x \le X \le x + h) \approx f(x)\,h$. Une densité n'est définie qu'« à un nombre fini de points près ».</p>` },
    { t: 'thm', title: 'caractérisation (admis)', body: R`<p>Si $F_X$ est <strong>continue</strong> sur $\R$ et de classe $C^1$ sauf en un nombre fini de points, alors $X$ est à densité, et $f = F_X'$ (définie arbitrairement aux points exceptionnels) en est une densité.</p>` },
    { t: 'meth', title: 'trouver la loi d’une variable', body: R`<ol><li>Calculer $F_X(x) = \Proba(X \le x)$ pour <b>tout</b> réel $x$ (souvent par morceaux).</li><li>Vérifier qu'elle est continue et $C^1$ par morceaux.</li><li>Dériver : $f = F_X'$.</li></ol>` },
    { t: 'ex', body: R`<p>$f(x) = 2x$ sur $[0, 1]$, $0$ ailleurs, est une densité : $f \ge 0$ et $\int_0^1 2x\dd x = 1$. Sa fonction de répartition vaut $0$ pour $x \lt 0$, $x^2$ sur $[0, 1]$, $1$ pour $x \gt 1$. Ainsi $\Proba\left(X \le \frac12\right) = \frac14$.</p>` +
      fig([figDensite(x => (x >= 0 && x <= 1 ? 2 * x : 0), -0.3, 1.3, null, { f: x => (x >= 0 && x <= 1 ? 2 * x : 0), a: 0, b: 0.5 }, 'densité 2x'), 'aire colorée : P(X ≤ 1/2) = 1/4']) },

    { t: 'h2', title: 'Espérance, variance' },
    { t: 'def', body: R`<p>$X$ de densité $f$ <strong>admet une espérance</strong> si $\int_{-\infty}^{+\infty}|t|f(t)\dd t$ converge ; on pose alors</p>
      $$\Esp(X) = \int_{-\infty}^{+\infty}t\,f(t)\dd t.$$` },
    { t: 'thm', title: 'théorème de transfert (admis)', body: R`<p>Si $g$ est continue (par morceaux) et si $\int_{-\infty}^{+\infty}|g(t)|f(t)\dd t$ converge, alors $g(X)$ admet une espérance et</p>
      $$\Esp\big(g(X)\big) = \int_{-\infty}^{+\infty}g(t)\,f(t)\dd t.$$` },
    { t: 'prop', body: R`<p>Les propriétés du cas discret restent vraies : linéarité $\Esp(aX + b) = a\Esp(X) + b$, positivité, croissance. Si $\Esp(X^2)$ existe, la <strong>variance</strong> $\Var(X) = \Esp\big((X - \Esp X)^2\big)$ vérifie $\Var(X) = \Esp(X^2) - \Esp(X)^2$ (König-Huygens) et $\Var(aX + b) = a^2\Var(X)$. Les inégalités de Markov et de Bienaymé-Tchebychev sont valables.</p>`,
      proof: R`<p>Par transfert : $\Esp(aX + b) = \int(at + b)f(t)\dd t = a\int tf(t)\dd t + b\int f(t)\dd t = a\Esp(X) + b$. König-Huygens et la formule de $\Var(aX + b)$ s'en déduisent exactement comme dans le cas discret.</p>` },
    { t: 'ex', body: R`<p>Pour $f(x) = 2x$ sur $[0, 1]$ : $\Esp(X) = \int_0^1 2x^2\dd x = \frac23$, $\Esp(X^2) = \int_0^1 2x^3\dd x = \frac12$, donc $\Var(X) = \frac12 - \frac49 = \frac1{18}$.</p>` },
    { t: 'warn', body: R`<p>Une variable à densité peut ne pas avoir d'espérance. La loi de Cauchy, de densité $f(x) = \frac{1}{\pi(1 + x^2)}$, n'en a pas : $|x|f(x) \sim \frac{1}{\pi|x|}$ en $\pm\infty$, qui n'est pas intégrable.</p>` },
    { t: 'def', title: 'médiane', body: R`<p>Une <strong>médiane</strong> de $X$ est un réel $m$ tel que $F_X(m) = \frac12$ : la moitié de la masse est à gauche de $m$. Pour $f(x) = 2x$ sur $[0, 1]$ : $m^2 = \frac12$, $m = \frac{1}{\sqrt2}$.</p>` },

    { t: 'h2', title: 'Transformations' },
    { t: 'prop', title: 'transformation affine', body: R`<p>Si $X$ a pour densité $f_X$ et $a \neq 0$, alors $Y = aX + b$ a pour densité</p>
      $$f_Y(y) = \frac{1}{|a|}f_X\left(\frac{y - b}{a}\right).$$`,
      proof: R`<p>Si $a \gt 0$ : $F_Y(y) = \Proba\left(X \le \frac{y - b}{a}\right) = F_X\left(\frac{y - b}{a}\right)$, et on dérive. Si $a \lt 0$ : $F_Y(y) = \Proba\left(X \ge \frac{y - b}{a}\right) = 1 - F_X\left(\frac{y - b}{a}\right)$, de dérivée $-\frac1af_X\left(\frac{y-b}{a}\right) = \frac{1}{|a|}f_X\left(\frac{y-b}{a}\right)$.</p>` },
    { t: 'meth', title: 'loi de Y = g(X)', body: R`<p>On calcule $F_Y(y) = \Proba(g(X) \le y)$ en <b>résolvant l'inéquation</b> $g(X) \le y$ en $X$ (attention au sens si $g$ décroît, et aux deux antécédents si $g$ n'est pas monotone), puis on dérive.</p>` },
    { t: 'ex', body: R`<p>Si $X \sim \mathcal U([0, 1])$ et $Y = X^2$ : pour $0 \le y \le 1$, $F_Y(y) = \Proba(X \le \sqrt y) = \sqrt y$, donc $f_Y(y) = \frac{1}{2\sqrt y}$ sur $]0, 1]$. La densité n'est pas bornée, mais elle est bien intégrable.</p>` },

    /* ================= Partie 2 ================= */
    { t: 'h', title: 'Lois usuelles' },
    { t: 'h2', title: 'Loi uniforme' },
    { t: 'def', body: R`<p>$X$ suit la <strong>loi uniforme</strong> sur $[a, b]$ ($a \lt b$), noté $X \sim \mathcal U([a, b])$, si elle a pour densité $f(x) = \dfrac{1}{b - a}$ sur $[a, b]$ et $0$ ailleurs. Alors $F_X(x) = \dfrac{x - a}{b - a}$ sur $[a, b]$ ($0$ avant, $1$ après).</p>` +
      fig([figDensite(fUnif, 0, 4, [0, 4, -0.08, 0.75], { f: fUnif, a: 1, b: 3 }, 'densité uniforme'), 'densité de U([1, 3])']) },
    { t: 'prop', body: R`<p>$\displaystyle\Esp(X) = \frac{a + b}{2}$ et $\displaystyle\Var(X) = \frac{(b - a)^2}{12}$. Pour $[c, d] \subset [a, b]$ : $\Proba(c \le X \le d) = \frac{d - c}{b - a}$ (rapport des longueurs).</p>`,
      proof: R`<p>$\Esp(X) = \frac{1}{b-a}\int_a^b t\dd t = \frac{b^2 - a^2}{2(b - a)} = \frac{a + b}{2}$. $\Esp(X^2) = \frac{b^3 - a^3}{3(b - a)} = \frac{a^2 + ab + b^2}{3}$, d'où $\Var(X) = \frac{a^2 + ab + b^2}{3} - \frac{(a + b)^2}{4} = \frac{a^2 - 2ab + b^2}{12}$.</p>` },
    { t: 'rem', body: R`<p>Si $U \sim \mathcal U([0, 1])$, alors $a + (b - a)U \sim \mathcal U([a, b])$ (transformation affine). Les générateurs aléatoires des ordinateurs fournissent des réels « uniformes » sur $[0, 1]$, à partir desquels on simule les autres lois.</p>` },

    { t: 'h2', title: 'Loi exponentielle' },
    { t: 'def', body: R`<p>$X$ suit la <strong>loi exponentielle</strong> de paramètre $\lambda \gt 0$, noté $X \sim \mathcal E(\lambda)$, si elle a pour densité $f(x) = \lambda e^{-\lambda x}$ pour $x \ge 0$ et $0$ pour $x \lt 0$. Alors, pour $x \ge 0$ :</p>
      $$F_X(x) = 1 - e^{-\lambda x}, \qquad \Proba(X \gt x) = e^{-\lambda x}.$$` +
      fig([figDensite(x => (x < 0 ? 0 : Math.exp(-x)), -0.5, 4, null, { f: x => (x < 0 ? 0 : Math.exp(-x)), a: 1, b: 4 }, 'densité exponentielle'), 'densité de E(1) ; en couleur P(X > 1) = 1/e']) },
    { t: 'prop', body: R`<p>Si $X \sim \mathcal E(\lambda)$ : $\displaystyle\Esp(X) = \frac1\lambda$ et $\displaystyle\Var(X) = \frac1{\lambda^2}$.</p>`,
      proof: R`<p>Par intégration par parties : $\int_0^{A}t\lambda e^{-\lambda t}\dd t = \big[-te^{-\lambda t}\big]_0^{A} + \int_0^{A}e^{-\lambda t}\dd t \to 0 + \frac1\lambda$. De même $\Esp(X^2) = \int_0^{+\infty}t^2\lambda e^{-\lambda t}\dd t = \big[-t^2e^{-\lambda t}\big]_0^{+\infty} + 2\int_0^{+\infty}te^{-\lambda t}\dd t = \frac{2}{\lambda}\Esp(X) = \frac{2}{\lambda^2}$, d'où $\Var(X) = \frac{2}{\lambda^2} - \frac{1}{\lambda^2}$.</p>` },
    { t: 'prop', title: 'absence de mémoire', body: R`<p>Si $X \sim \mathcal E(\lambda)$, pour tous $s, t \ge 0$ : $\Proba(X \gt s + t \mid X \gt s) = \Proba(X \gt t)$.</p>`,
      proof: R`<p>$\{X \gt s + t\} \subset \{X \gt s\}$, donc $\Proba(X \gt s + t \mid X \gt s) = \frac{e^{-\lambda(s + t)}}{e^{-\lambda s}} = e^{-\lambda t}$.</p>` },
    { t: 'rem', body: R`<p>La loi exponentielle modélise des <strong>durées de vie sans vieillissement</strong> (composants électroniques, désintégration radioactive) et les temps d'attente entre événements « au hasard » (appels, clients). C'est l'analogue continu de la loi géométrique, et la seule loi à densité sans mémoire (admis). La médiane vaut $\frac{\ln 2}{\lambda}$ (demi-vie).</p>` },
    { t: 'prop', title: 'simulation', body: R`<p>Si $U \sim \mathcal U([0, 1])$, alors $Y = -\frac1\lambda\ln U$ suit la loi $\mathcal E(\lambda)$.</p>`,
      proof: R`<p>$Y \ge 0$ et, pour $y \ge 0$, $Y \le y \iff \ln U \ge -\lambda y \iff U \ge e^{-\lambda y}$, donc $F_Y(y) = 1 - e^{-\lambda y}$.</p>` },

    { t: 'h2', title: 'Loi normale centrée réduite' },
    { t: 'def', body: R`<p>$Z$ suit la <strong>loi normale centrée réduite</strong>, noté $Z \sim \mathcal N(0, 1)$, si elle a pour densité</p>
      $$\varphi(x) = \frac{1}{\sqrt{2\pi}}\,e^{-x^2/2}, \qquad x \in \R.$$
      <p>On admet l'<strong>intégrale de Gauss</strong> $\int_{-\infty}^{+\infty}e^{-x^2/2}\dd x = \sqrt{2\pi}$, qui fait de $\varphi$ une densité. Sa fonction de répartition $\Phi(x) = \int_{-\infty}^x\varphi(t)\dd t$ n'a pas d'expression à l'aide des fonctions usuelles : on utilise une <strong>table</strong> ou un logiciel.</p>` +
      fig([figDensite(phi, -3.5, 3.5, null, { f: phi, a: -1, b: 1 }, 'courbe en cloche'), 'φ ; en couleur P(−1 ≤ Z ≤ 1) ≈ 0,683']) },
    { t: 'prop', body: R`<ol><li>$\varphi$ est paire : $\Phi(-x) = 1 - \Phi(x)$, et $\Phi(0) = \frac12$.</li><li>$\Proba(|Z| \le x) = 2\Phi(x) - 1$ pour $x \ge 0$.</li><li>$\Esp(Z) = 0$ et $\Var(Z) = 1$.</li></ol>`,
      proof: R`<p>1. Par le changement de variable $t \mapsto -t$, $\Phi(-x) = \int_x^{+\infty}\varphi = 1 - \Phi(x)$.</p>
      <p>2. $\Proba(-x \le Z \le x) = \Phi(x) - \Phi(-x) = 2\Phi(x) - 1$.</p>
      <p>3. $t\varphi(t)$ est intégrable (domination par $e^{-|t|}$ à l'infini) et impaire : $\Esp(Z) = 0$. Par parties : $\int_{-A}^{A}t^2\varphi(t)\dd t = \big[-t\varphi(t)\big]_{-A}^{A} + \int_{-A}^{A}\varphi(t)\dd t \to 0 + 1$, car $\varphi'(t) = -t\varphi(t)$. Donc $\Esp(Z^2) = 1 = \Var(Z)$.</p>` },
    { t: 'meth', title: 'valeurs à connaître', body: R`<table class="t"><tr><th>$z$</th><td>$0{,}5$</td><td>$1$</td><td>$1{,}2816$</td><td>$1{,}5$</td><td>$1{,}6449$</td><td>$1{,}96$</td><td>$2$</td><td>$2{,}3263$</td><td>$2{,}5$</td></tr>
      <tr><th>$\Phi(z)$</th><td>$0{,}6915$</td><td>$0{,}8413$</td><td>$0{,}9$</td><td>$0{,}9332$</td><td>$0{,}95$</td><td>$0{,}975$</td><td>$0{,}9772$</td><td>$0{,}99$</td><td>$0{,}9938$</td></tr></table>
      <p>En particulier $\Proba(|Z| \le 1{,}96) \approx 0{,}95$. En Python : <code>from statistics import NormalDist</code> puis <code>NormalDist().cdf(z)</code> pour $\Phi(z)$ et <code>NormalDist().inv_cdf(p)</code> pour le quantile.</p>` },

    { t: 'h2', title: 'Loi normale' },
    { t: 'def', body: R`<p>$X$ suit la <strong>loi normale</strong> $\mathcal N(m, \sigma^2)$ ($m \in \R$, $\sigma \gt 0$) si elle a pour densité</p>
      $$f(x) = \frac{1}{\sigma\sqrt{2\pi}}\exp\left(-\frac{(x - m)^2}{2\sigma^2}\right), \qquad x \in \R.$$` },
    { t: 'thm', title: 'centrer, réduire', body: R`<p>$X \sim \mathcal N(m, \sigma^2) \iff Z = \dfrac{X - m}{\sigma} \sim \mathcal N(0, 1)$. Par conséquent $\Esp(X) = m$, $\Var(X) = \sigma^2$, et</p>
      $$\Proba(a \le X \le b) = \Phi\left(\frac{b - m}{\sigma}\right) - \Phi\left(\frac{a - m}{\sigma}\right).$$`,
      proof: R`<p>Si $Z \sim \mathcal N(0, 1)$, la transformation affine $X = m + \sigma Z$ a pour densité $\frac1\sigma\varphi\left(\frac{x - m}{\sigma}\right) = f(x)$ ; et réciproquement $Z = \frac{X - m}{\sigma}$ a pour densité $\sigma f(m + \sigma z) = \varphi(z)$. Alors $\Esp(X) = m + \sigma\Esp(Z) = m$ et $\Var(X) = \sigma^2\Var(Z) = \sigma^2$. Enfin $a \le X \le b \iff \frac{a - m}{\sigma} \le Z \le \frac{b - m}{\sigma}$.</p>` },
    { t: 'prop', title: 'règle 68 – 95 – 99,7', body: R`<p>Si $X \sim \mathcal N(m, \sigma^2)$ : $\Proba(|X - m| \le \sigma) \approx 0{,}683$, $\Proba(|X - m| \le 2\sigma) \approx 0{,}954$, $\Proba(|X - m| \le 3\sigma) \approx 0{,}997$.</p>`,
      proof: R`<p>$\Proba(|X - m| \le k\sigma) = \Proba(|Z| \le k) = 2\Phi(k) - 1$, avec $\Phi(1) \approx 0{,}8413$, $\Phi(2) \approx 0{,}9772$, $\Phi(3) \approx 0{,}99865$.</p>` },
    { t: 'prop', title: 'stabilité par transformation affine', body: R`<p>Si $X \sim \mathcal N(m, \sigma^2)$ et $a \neq 0$, alors $aX + b \sim \mathcal N(am + b, a^2\sigma^2)$.</p>`,
      proof: R`<p>$aX + b = (am + b) + a\sigma Z$ avec $Z \sim \mathcal N(0, 1)$ ; comme $-Z \sim \mathcal N(0, 1)$ (parité de $\varphi$), on peut écrire $a\sigma Z = |a|\sigma Z'$ avec $Z' \sim \mathcal N(0, 1)$, et l'on conclut par le théorème précédent.</p>` },
    { t: 'rem', body: R`<p>La loi normale modélise les grandeurs résultant de nombreuses petites causes indépendantes (erreurs de mesure, tailles, notes) : c'est le contenu du théorème central limite, vu plus tard. Une variable normale peut prendre toutes les valeurs réelles, mais en pratique presque toute sa masse est dans $[m - 3\sigma, m + 3\sigma]$.</p>` },
    { t: 'meth', title: 'tableau récapitulatif', body: R`<table class="t"><tr><th>loi</th><th>densité</th><th>$F_X$ ou $\Proba(X \gt x)$</th><th>$\Esp$</th><th>$\Var$</th></tr>
      <tr><td>$\mathcal U([a, b])$</td><td>$\frac1{b-a}$ sur $[a, b]$</td><td>$F(x) = \frac{x - a}{b - a}$</td><td>$\frac{a+b}2$</td><td>$\frac{(b-a)^2}{12}$</td></tr>
      <tr><td>$\mathcal E(\lambda)$</td><td>$\lambda e^{-\lambda x}$, $x \ge 0$</td><td>$\Proba(X \gt x) = e^{-\lambda x}$</td><td>$\frac1\lambda$</td><td>$\frac1{\lambda^2}$</td></tr>
      <tr><td>$\mathcal N(0, 1)$</td><td>$\frac{1}{\sqrt{2\pi}}e^{-x^2/2}$</td><td>$\Phi(x)$ (table)</td><td>$0$</td><td>$1$</td></tr>
      <tr><td>$\mathcal N(m, \sigma^2)$</td><td>$\frac{1}{\sigma\sqrt{2\pi}}e^{-\frac{(x-m)^2}{2\sigma^2}}$</td><td>$\Phi\left(\frac{x - m}{\sigma}\right)$</td><td>$m$</td><td>$\sigma^2$</td></tr></table>` }
  ];

  /* ------------------------------------------------------------------ */
  /* Fiche                                                               */
  /* ------------------------------------------------------------------ */
  const fiche = [
    { part: '1. Généralités' },
    { k: 'def', t: 'Densité', prio: true,
      concl: [R`$f \ge 0$, continue sauf en un nombre fini de points`, R`<u>$\int_{-\infty}^{+\infty}f = 1$</u>`] },
    { k: 'prop', t: 'Variable à densité', prio: true,
      concl: [R`$F_X(x) = \int_{-\infty}^x f$ ; $F_X' = f$ là où $f$ est continue`, R`<u>$\Proba(X = a) = 0$</u> : bornes incluses ou non, même probabilité`, R`$\Proba(a \le X \le b) = \int_a^b f = F_X(b) - F_X(a)$`] },
    { k: 'thm', t: 'Reconnaître une densité',
      hyp: R`$F_X$ <u>continue</u>, $C^1$ sauf en un nombre fini de points`,
      concl: [R`$X$ à densité, $f = F_X'$`] },
    { k: 'def', t: 'Moments',
      concl: [R`$\Esp(X) = \int t f(t)\dd t$ (si <u>absolument convergente</u>)`, R`Transfert : $\Esp(g(X)) = \int g(t)f(t)\dd t$`, R`$\Var(X) = \Esp(X^2) - \Esp(X)^2$`] },
    { k: 'meth', t: 'Loi de $Y = g(X)$',
      concl: [R`Calculer <u>$F_Y(y) = \Proba(g(X) \le y)$</u> en résolvant l'inéquation`, R`Puis dériver`, R`Affine : $f_Y(y) = \frac1{|a|}f_X\left(\frac{y - b}{a}\right)$`] },
    { part: '2. Lois usuelles' },
    { k: 'form', t: 'Uniforme $\\mathcal U([a, b])$',
      concl: [R`$f = \frac1{b - a}$ sur $[a, b]$ ; probabilité = <u>rapport de longueurs</u>`, R`$\Esp = \frac{a + b}{2}$, $\Var = \frac{(b - a)^2}{12}$`] },
    { k: 'form', t: 'Exponentielle $\\mathcal E(\\lambda)$', prio: true,
      concl: [R`$f(x) = \lambda e^{-\lambda x}$ ($x \ge 0$) ; <u>$\Proba(X \gt x) = e^{-\lambda x}$</u>`, R`$\Esp = \frac1\lambda$, $\Var = \frac1{\lambda^2}$, médiane $\frac{\ln 2}{\lambda}$`, R`Sans mémoire : $\Proba(X \gt s + t \mid X \gt s) = \Proba(X \gt t)$`] },
    { k: 'form', t: 'Normale centrée réduite', prio: true,
      concl: [R`$\varphi(x) = \frac1{\sqrt{2\pi}}e^{-x^2/2}$, $\Esp = 0$, $\Var = 1$`, R`<u>$\Phi(-x) = 1 - \Phi(x)$</u> ; $\Proba(|Z| \le x) = 2\Phi(x) - 1$`, R`$\Phi(1{,}96) \approx 0{,}975$, $\Phi(1{,}6449) \approx 0{,}95$`] },
    { k: 'thm', t: 'Normale $\\mathcal N(m, \\sigma^2)$', prio: true,
      concl: [R`<u>$Z = \frac{X - m}{\sigma} \sim \mathcal N(0, 1)$</u> ; $\Esp = m$, $\Var = \sigma^2$`, R`$\Proba(a \le X \le b) = \Phi\left(\frac{b - m}{\sigma}\right) - \Phi\left(\frac{a - m}{\sigma}\right)$`, R`68 % à $\pm\sigma$, 95 % à $\pm2\sigma$, 99,7 % à $\pm3\sigma$`] },
    { k: 'warn', t: 'Pièges',
      concl: [R`$f(x)$ n'est pas une probabilité (peut dépasser 1)`, R`$\mathcal N(m, \sigma^2)$ : le second paramètre est la <u>variance</u>`, R`$F_X$ doit être écrite sur <u>tout</u> $\R$`] }
  ];

  /* ------------------------------------------------------------------ */
  /* Exercices                                                           */
  /* ------------------------------------------------------------------ */
  const exercices = [
    {
      id: 'constante', title: 'Trouver la constante d’une densité', diff: 1, gen: 'densiteC',
      enonce: R`<p>Soit $f(x) = c\,x(1 - x)$ sur $[0, 1]$, $0$ ailleurs.</p><ol><li>Déterminer $c$ pour que $f$ soit une densité.</li><li>Soit $X$ de densité $f$ : calculer $F_X$ et $\Proba\left(X \le \frac12\right)$.</li><li>Calculer $\Esp(X)$ et $\Var(X)$.</li></ol>`,
      correction: R`<p>1. $\int_0^1 x(1 - x)\dd x = \frac12 - \frac13 = \frac16$, donc $c = 6$ (et alors $f \ge 0$).</p>
        <p>2. Sur $[0, 1]$ : $F_X(x) = 6\left(\frac{x^2}2 - \frac{x^3}3\right) = 3x^2 - 2x^3$ ($0$ avant, $1$ après). $\Proba(X \le \frac12) = \frac34 - \frac14 = \frac12$ (symétrie de $f$ autour de $\frac12$).</p>
        <p>3. $\Esp(X) = \frac12$ par symétrie ; $\Esp(X^2) = 6\int_0^1(x^3 - x^4)\dd x = 6\left(\frac14 - \frac15\right) = \frac3{10}$, donc $\Var(X) = \frac3{10} - \frac14 = \frac1{20}$.</p>`,
      detail: {
        but: R`<p>Normaliser une densité, puis calculer $F_X$, une probabilité et les moments.</p>`,
        methode: R`<p>$\int f = 1$ fixe la constante ; $F_X(x) = \int_{-\infty}^x f$ ; moments par transfert et König-Huygens.</p>`,
        etapes: [
          R`<b>Constante.</b> $\int_0^1(x - x^2)\dd x = \left[\frac{x^2}2 - \frac{x^3}3\right]_0^1 = \frac16$ ; $c \cdot \frac16 = 1$ donne $c = 6$, et $f = 6x(1 - x) \ge 0$ sur $[0, 1]$.`,
          R`<b>Fonction de répartition.</b> Pour $x \lt 0$ : $0$. Pour $0 \le x \le 1$ : $\int_0^x 6(t - t^2)\dd t = 3x^2 - 2x^3$. Pour $x \gt 1$ : $1$. Contrôle : $F_X(1) = 3 - 2 = 1$.`,
          R`<b>Probabilité.</b> $F_X\left(\frac12\right) = \frac34 - \frac28 = \frac12$ : cohérent avec la symétrie $f(1 - x) = f(x)$.`,
          R`<b>Espérance.</b> $\Esp(X) = 6\int_0^1(x^2 - x^3)\dd x = 6\left(\frac13 - \frac14\right) = \frac12$.`,
          R`<b>Variance.</b> $\Esp(X^2) = 6\int_0^1(x^3 - x^4)\dd x = \frac{3}{10}$ ; $\Var(X) = \frac3{10} - \frac14 = \frac{1}{20}$.`
        ],
        retenir: R`<p>Une densité symétrique autour de $c$ donne $\Esp(X) = c$ et une médiane égale à $c$.</p>`
      }
    },
    {
      id: 'pareto', title: 'Depuis la fonction de répartition', diff: 2, gen: 'densiteC',
      enonce: R`<p>Soit $F(x) = 0$ pour $x \lt 1$ et $F(x) = 1 - \frac{1}{x^2}$ pour $x \ge 1$.</p><ol><li>Montrer que $F$ est la fonction de répartition d'une variable à densité $X$ ; donner une densité.</li><li>$X$ admet-elle une espérance ? une variance ?</li></ol>`,
      correction: R`<p>1. $F$ est continue (en 1 : $1 - 1 = 0$), croissante, de limites $0$ et $1$, et $C^1$ sauf en 1 : $X$ a pour densité $f(x) = \frac{2}{x^3}$ pour $x \ge 1$, $0$ sinon.</p>
        <p>2. $\int_1^{+\infty}x\frac{2}{x^3}\dd x = \int_1^{+\infty}\frac{2}{x^2}\dd x = 2$ : $\Esp(X) = 2$. Mais $\int_1^{+\infty}x^2\frac{2}{x^3}\dd x = \int_1^{+\infty}\frac2x\dd x$ diverge : pas de variance.</p>`,
      detail: {
        but: R`<p>Passer de la fonction de répartition à la densité, puis étudier les moments.</p>`,
        methode: R`<p>Si $F$ est continue et $C^1$ par morceaux, $f = F'$ est une densité. Les moments existent si les intégrales <b>convergent</b> (critère de Riemann en $+\infty$).</p>`,
        etapes: [
          R`<b>Propriétés de $F$.</b> Croissante (car $\frac1{x^2}$ décroît sur $[1, +\infty[$), limite 0 en $-\infty$, limite 1 en $+\infty$, continue en 1 ($F(1) = 0$ des deux côtés).`,
          R`<b>Densité.</b> $F$ est $C^1$ sauf en 1 : $f(x) = F'(x) = \frac{2}{x^3}$ pour $x \gt 1$, $0$ pour $x \lt 1$.`,
          R`<b>Espérance.</b> $xf(x) = \frac{2}{x^2}$, intégrable en $+\infty$ (Riemann, $2 \gt 1$) : $\Esp(X) = \left[-\frac2x\right]_1^{+\infty} = 2$.`,
          R`<b>Variance.</b> $x^2f(x) = \frac2x$ n'est pas intégrable en $+\infty$ (Riemann, exposant 1) : $\Esp(X^2) = +\infty$, pas de variance.`
        ],
        retenir: R`<p>Les moments d'une loi « à queue lourde » ($f(x) \approx \frac{C}{x^\alpha}$) n'existent que jusqu'à un certain ordre.</p>`
      }
    },
    {
      id: 'cauchy', title: 'La loi de Cauchy', diff: 2,
      enonce: R`<p>Soit $f(x) = \dfrac{c}{1 + x^2}$, $x \in \R$.</p><ol><li>Déterminer $c$ pour que $f$ soit une densité et donner la fonction de répartition.</li><li>Calculer $\Proba(-1 \le X \le 1)$.</li><li>Montrer que $X$ n'a pas d'espérance.</li></ol>`,
      correction: R`<p>1. $\int_{-\infty}^{+\infty}\frac{\dd x}{1 + x^2} = [\arctan x]_{-\infty}^{+\infty} = \pi$, donc $c = \frac1\pi$ ; $F(x) = \frac12 + \frac{\arctan x}{\pi}$.</p>
        <p>2. $F(1) - F(-1) = \frac{1}{\pi}\left(\frac\pi4 + \frac\pi4\right) = \frac12$.</p>
        <p>3. $|x|f(x) \sim \frac{1}{\pi|x|}$ en $\pm\infty$ : non intégrable. Pas d'espérance.</p>`,
      detail: {
        but: R`<p>Étudier une densité célèbre qui n'a pas d'espérance.</p>`,
        methode: R`<p>Intégrale de $\frac1{1+x^2}$ par $\arctan$ ; existence de l'espérance par comparaison à $\frac1x$.</p>`,
        etapes: [
          R`<b>Constante.</b> $\arctan \to \pm\frac\pi2$ en $\pm\infty$ : $\int_{-\infty}^{+\infty}\frac{\dd x}{1+x^2} = \pi$, donc $c = \frac1\pi$.`,
          R`<b>Répartition.</b> $F(x) = \frac1\pi\left(\arctan x + \frac\pi2\right) = \frac12 + \frac{\arctan x}{\pi}$.`,
          R`<b>Probabilité.</b> $F(1) - F(-1) = \frac{\arctan 1 - \arctan(-1)}{\pi} = \frac{\pi/2}{\pi} = \frac12$.`,
          R`<b>Espérance.</b> Il faudrait que $\int|x|f(x)\dd x$ converge. Or $\frac{|x|}{\pi(1 + x^2)} \sim \frac{1}{\pi|x|}$ en $\pm\infty$, et $\int^{+\infty}\frac{\dd x}{x}$ diverge : pas d'espérance (bien que $f$ soit paire).`
        ],
        retenir: R`<p>Une densité paire ne garantit pas $\Esp(X) = 0$ : il faut d'abord que l'espérance <b>existe</b>.</p>`
      }
    },
    {
      id: 'transfo-uniforme', title: 'Transformer une loi uniforme', diff: 2, gen: 'transformation',
      enonce: R`<p>Soit $U \sim \mathcal U([0, 1])$.</p><ol><li>Déterminer la loi de $Y = -\ln U$.</li><li>Déterminer la loi de $Z = U^2$ et calculer $\Esp(Z)$ de deux façons.</li></ol>`,
      correction: R`<p>1. Pour $y \ge 0$ : $\Proba(Y \le y) = \Proba(U \ge e^{-y}) = 1 - e^{-y}$ : $Y \sim \mathcal E(1)$.</p>
        <p>2. Pour $0 \le z \le 1$ : $\Proba(Z \le z) = \Proba(U \le \sqrt z) = \sqrt z$, densité $\frac{1}{2\sqrt z}$ sur $]0, 1]$. $\Esp(Z) = \int_0^1\frac{z}{2\sqrt z}\dd z = \int_0^1\frac{\sqrt z}{2}\dd z = \frac13$, et par transfert $\Esp(U^2) = \int_0^1u^2\dd u = \frac13$.</p>`,
      detail: {
        but: R`<p>Obtenir la loi d'une fonction d'une variable uniforme.</p>`,
        methode: R`<p>Fonction de répartition : $F_Y(y) = \Proba(g(U) \le y)$, inéquation à résoudre en $U$, puis dérivation.</p>`,
        etapes: [
          R`<b>$Y = -\ln U$ : valeurs.</b> $U \in ]0, 1]$ presque sûrement, donc $Y \ge 0$ et $F_Y(y) = 0$ pour $y \lt 0$.`,
          R`<b>Inéquation.</b> Pour $y \ge 0$ : $-\ln U \le y \iff \ln U \ge -y \iff U \ge e^{-y}$, donc $F_Y(y) = 1 - e^{-y}$ : loi $\mathcal E(1)$.`,
          R`<b>$Z = U^2$.</b> Pour $0 \le z \le 1$ : $U^2 \le z \iff U \le \sqrt z$ ($U \ge 0$), donc $F_Z(z) = \sqrt z$ et $f_Z(z) = \frac{1}{2\sqrt z}$.`,
          R`<b>Espérance avec la densité de $Z$.</b> $\int_0^1 z \cdot \frac{1}{2\sqrt z}\dd z = \frac12\int_0^1\sqrt z\dd z = \frac12 \cdot \frac23 = \frac13$.`,
          R`<b>Espérance par transfert.</b> $\Esp(U^2) = \int_0^1u^2 \cdot 1\dd u = \frac13$ : même résultat, sans avoir besoin de la loi de $Z$.`
        ],
        retenir: R`<p>$-\ln U \sim \mathcal E(1)$ : c'est ainsi qu'on simule une loi exponentielle.</p>`
      }
    },
    {
      id: 'mediane', title: 'Médiane et moyenne', diff: 1, gen: 'exponentielle',
      enonce: R`<p>Déterminer la médiane et l'espérance de $X$ dans chacun des cas : a) $X \sim \mathcal E(\lambda)$ ; b) $X$ de densité $2x$ sur $[0, 1]$. Comparer.</p>`,
      correction: R`<p>a) $1 - e^{-\lambda m} = \frac12$ donne $m = \frac{\ln 2}{\lambda} \approx \frac{0{,}693}{\lambda}$, alors que $\Esp(X) = \frac1\lambda$ : médiane &lt; moyenne. b) $m^2 = \frac12$ donne $m = \frac{1}{\sqrt2} \approx 0{,}707$, et $\Esp(X) = \frac23 \approx 0{,}667$ : médiane &gt; moyenne.</p>`,
      detail: {
        but: R`<p>Calculer une médiane et la comparer à l'espérance.</p>`,
        methode: R`<p>La médiane $m$ résout $F_X(m) = \frac12$ ; l'espérance est $\int xf(x)\dd x$.</p>`,
        etapes: [
          R`<b>a) Médiane.</b> $F_X(m) = 1 - e^{-\lambda m} = \frac12 \iff e^{-\lambda m} = \frac12 \iff m = \frac{\ln 2}{\lambda}$.`,
          R`<b>a) Comparaison.</b> $\Esp(X) = \frac1\lambda \gt \frac{\ln 2}{\lambda}$ : quelques très grandes valeurs tirent la moyenne vers le haut (loi étalée vers la droite).`,
          R`<b>b) Médiane.</b> $F_X(x) = x^2$ sur $[0, 1]$, donc $m^2 = \frac12$, $m = \frac{\sqrt2}{2} \approx 0{,}707$.`,
          R`<b>b) Comparaison.</b> $\Esp(X) = \int_0^1 2x^2\dd x = \frac23 \lt m$ : la loi est étalée vers la gauche.`
        ],
        retenir: R`<p>Médiane et moyenne coïncident pour une loi symétrique, et diffèrent sinon : la moyenne est tirée du côté de la « queue ».</p>`
      }
    },
    {
      id: 'bus', title: 'Attendre le bus', diff: 1, gen: 'uniforme',
      enonce: R`<p>Un bus passe toutes les 15 minutes ; on arrive au hasard, le temps d'attente $X$ suit $\mathcal U([0, 15])$.</p><ol><li>Probabilité d'attendre moins de 5 minutes ? plus de 10 minutes ?</li><li>Temps d'attente moyen et écart-type ?</li><li>On attend depuis 10 minutes : probabilité d'attendre encore au moins 3 minutes ?</li></ol>`,
      correction: R`<p>1. $\frac{5}{15} = \frac13$ et $\frac{5}{15} = \frac13$.</p><p>2. $\Esp(X) = 7{,}5$ min, $\Var(X) = \frac{225}{12} = 18{,}75$, écart-type $\approx 4{,}33$ min.</p>
        <p>3. $\Proba(X \ge 13 \mid X \gt 10) = \frac{2/15}{5/15} = \frac25$.</p>`,
      detail: {
        but: R`<p>Calculs élémentaires avec une loi uniforme, y compris conditionnels.</p>`,
        methode: R`<p>Pour $\mathcal U([0, 15])$, la probabilité d'un intervalle de $[0, 15]$ est sa longueur divisée par 15.</p>`,
        etapes: [
          R`<b>Moins de 5 minutes.</b> $\Proba(X \le 5) = \frac{5 - 0}{15} = \frac13$.`,
          R`<b>Plus de 10 minutes.</b> $\Proba(X \gt 10) = \frac{15 - 10}{15} = \frac13$.`,
          R`<b>Moments.</b> $\Esp(X) = \frac{0 + 15}{2} = 7{,}5$ ; $\Var(X) = \frac{15^2}{12} = 18{,}75$ ; écart-type $\sqrt{18{,}75} \approx 4{,}33$.`,
          R`<b>Conditionnement.</b> $\{X \ge 13\} \subset \{X \gt 10\}$ : $\Proba(X \ge 13 \mid X \gt 10) = \frac{\Proba(X \ge 13)}{\Proba(X \gt 10)} = \frac{2/15}{5/15} = \frac25$.`,
          R`<b>Interprétation.</b> Sachant $X \gt 10$, $X$ est uniforme sur $]10, 15]$ ; attendre encore au moins 3 minutes correspond à $[13, 15]$, soit 2 minutes sur 5.`
        ],
        retenir: R`<p>Loi uniforme conditionnée à un sous-intervalle : elle reste uniforme sur ce sous-intervalle.</p>`
      }
    },
    {
      id: 'duree-vie', title: 'Durée de vie d’un composant', diff: 2, gen: 'exponentielle',
      enonce: R`<p>La durée de vie $X$ (en heures) d'un composant suit la loi exponentielle de moyenne $1000$ h.</p><ol><li>Probabilité qu'il fonctionne plus de $1500$ h ? qu'il tombe en panne entre $500$ et $1000$ h ?</li><li>Il a déjà fonctionné $1000$ h : probabilité qu'il dure encore $500$ h ?</li><li>Au bout de combien de temps la moitié des composants sont-ils en panne ?</li></ol>`,
      correction: R`<p>$\lambda = \frac1{1000}$. 1. $\Proba(X \gt 1500) = e^{-1{,}5} \approx 0{,}223$ ; $\Proba(500 \lt X \le 1000) = e^{-0{,}5} - e^{-1} \approx 0{,}239$.</p>
        <p>2. Sans mémoire : $\Proba(X \gt 1500 \mid X \gt 1000) = \Proba(X \gt 500) = e^{-0{,}5} \approx 0{,}607$.</p><p>3. Médiane $1000\ln 2 \approx 693$ h.</p>`,
      detail: {
        but: R`<p>Utiliser la loi exponentielle pour une durée de vie.</p>`,
        methode: R`<p>$\Esp(X) = \frac1\lambda = 1000$ donne $\lambda$ ; ensuite tout se calcule avec $\Proba(X \gt x) = e^{-\lambda x}$.</p>`,
        etapes: [
          R`<b>Paramètre.</b> $\lambda = \frac{1}{1000}$ et $\Proba(X \gt x) = e^{-x/1000}$.`,
          R`<b>Plus de 1500 h.</b> $e^{-1500/1000} = e^{-1{,}5} \approx 0{,}2231$.`,
          R`<b>Entre 500 et 1000 h.</b> $\Proba(X \gt 500) - \Proba(X \gt 1000) = e^{-0{,}5} - e^{-1} \approx 0{,}6065 - 0{,}3679 = 0{,}2387$.`,
          R`<b>Absence de mémoire.</b> $\Proba(X \gt 1500 \mid X \gt 1000) = \frac{e^{-1{,}5}}{e^{-1}} = e^{-0{,}5} \approx 0{,}6065$ : un composant qui a déjà fonctionné 1000 h est « comme neuf ».`,
          R`<b>Médiane.</b> $e^{-m/1000} = \frac12 \iff m = 1000\ln 2 \approx 693$ h : la moitié des composants tombent en panne avant 693 h, bien avant la moyenne de 1000 h.`
        ],
        retenir: R`<p>Loi exponentielle : aucun vieillissement. Pour des objets qui s'usent, ce modèle est inadapté.</p>`
      }
    },
    {
      id: 'arrondi', title: 'Partie entière d’une loi exponentielle', diff: 3, gen: 'exponentielle',
      enonce: R`<p>Soit $X \sim \mathcal E(\lambda)$ et $N = \lceil X \rceil$ (le plus petit entier $\ge X$). Montrer que $N$ suit une loi géométrique dont on précisera le paramètre.</p>`,
      correction: R`<p>$N$ prend ses valeurs dans $\N^*$ (presque sûrement $X \gt 0$). Pour $k \ge 1$ : $\Proba(N = k) = \Proba(k - 1 \lt X \le k) = e^{-\lambda(k-1)} - e^{-\lambda k} = \left(e^{-\lambda}\right)^{k-1}\left(1 - e^{-\lambda}\right)$. C'est la loi $\mathcal G(p)$ avec $p = 1 - e^{-\lambda}$.</p>`,
      detail: {
        but: R`<p>Relier la loi exponentielle à la loi géométrique.</p>`,
        methode: R`<p>Calculer $\Proba(N = k)$ en traduisant $\{N = k\}$ en un intervalle pour $X$.</p>`,
        etapes: [
          R`<b>Valeurs.</b> $\Proba(X \le 0) = 0$, donc $N = \lceil X \rceil \ge 1$ presque sûrement.`,
          R`<b>Événement.</b> $\lceil X \rceil = k \iff k - 1 \lt X \le k$.`,
          R`<b>Probabilité.</b> $\Proba(k - 1 \lt X \le k) = \Proba(X \gt k - 1) - \Proba(X \gt k) = e^{-\lambda(k - 1)} - e^{-\lambda k}$.`,
          R`<b>Factorisation.</b> $= e^{-\lambda(k-1)}\big(1 - e^{-\lambda}\big) = q^{k-1}p$ avec $q = e^{-\lambda}$, $p = 1 - e^{-\lambda}$.`,
          R`<b>Conclusion.</b> $N \sim \mathcal G(1 - e^{-\lambda})$. Interprétation : chaque unité de temps est une « épreuve », réussie (panne) avec probabilité $p$, indépendamment du passé (absence de mémoire).`
        ],
        retenir: R`<p>La loi exponentielle est l'analogue continu de la loi géométrique : toutes deux sont sans mémoire.</p>`
      }
    },
    {
      id: 'qi', title: 'Lecture de la table normale', diff: 1, gen: 'normale',
      enonce: R`<p>Le score $X$ à un test suit $\mathcal N(100, 15^2)$.</p><ol><li>Calculer $\Proba(X \ge 130)$ et $\Proba(85 \le X \le 115)$.</li><li>Quel score n'est dépassé que par 5 % des personnes ?</li></ol>`,
      correction: R`<p>$Z = \frac{X - 100}{15} \sim \mathcal N(0, 1)$. 1. $\Proba(X \ge 130) = 1 - \Phi(2) \approx 0{,}0228$ ; $\Proba(85 \le X \le 115) = \Phi(1) - \Phi(-1) = 2\Phi(1) - 1 \approx 0{,}6827$.</p>
        <p>2. $\Proba(X \gt q) = 0{,}05 \iff \Phi\left(\frac{q - 100}{15}\right) = 0{,}95 \iff \frac{q - 100}{15} = 1{,}6449$, soit $q \approx 124{,}7$.</p>`,
      detail: {
        but: R`<p>Calculer des probabilités et un quantile pour une loi normale.</p>`,
        methode: R`<p>Centrer-réduire, utiliser la table de $\Phi$ et la symétrie $\Phi(-z) = 1 - \Phi(z)$.</p>`,
        etapes: [
          R`<b>Réduction.</b> $m = 100$, $\sigma = 15$ : $Z = \frac{X - 100}{15} \sim \mathcal N(0, 1)$.`,
          R`<b>$X \ge 130$.</b> $\frac{130 - 100}{15} = 2$ : $\Proba(Z \ge 2) = 1 - \Phi(2) \approx 1 - 0{,}9772 = 0{,}0228$.`,
          R`<b>$85 \le X \le 115$.</b> Bornes réduites $-1$ et $1$ : $\Phi(1) - \Phi(-1) = \Phi(1) - (1 - \Phi(1)) = 2\Phi(1) - 1 \approx 0{,}6827$ (règle des 68 %).`,
          R`<b>Quantile.</b> On cherche $q$ tel que $\Proba(X \le q) = 0{,}95$ : $\frac{q - 100}{15} = 1{,}6449$, donc $q = 100 + 15 \times 1{,}6449 \approx 124{,}7$.`
        ],
        retenir: R`<p>Toujours passer par $Z = \frac{X - m}{\sigma}$ : une seule table suffit pour toutes les lois normales.</p>`
      }
    },
    {
      id: 'remplissage', title: 'Régler une machine', diff: 2, gen: 'normale',
      enonce: R`<p>Une machine remplit des bouteilles ; le volume $X$ (en mL) suit $\mathcal N(m, 2^2)$, où $m$ est réglable. Une bouteille est non conforme si $X \lt 500$.</p><ol><li>Pour $m = 502$, quelle proportion de bouteilles est non conforme ?</li><li>Quelle valeur minimale de $m$ garantit au plus 1 % de bouteilles non conformes ?</li></ol>`,
      correction: R`<p>1. $\Proba(X \lt 500) = \Phi\left(\frac{500 - 502}{2}\right) = \Phi(-1) = 1 - \Phi(1) \approx 0{,}159$ : près de 16 %.</p>
        <p>2. $\Proba(X \lt 500) = \Phi\left(\frac{500 - m}{2}\right) \le 0{,}01 \iff \frac{500 - m}{2} \le -2{,}3263 \iff m \ge 504{,}65$ mL.</p>`,
      detail: {
        but: R`<p>Utiliser la loi normale pour régler un paramètre.</p>`,
        methode: R`<p>Écrire la contrainte avec $\Phi$, puis utiliser un quantile de la table et la symétrie.</p>`,
        etapes: [
          R`<b>Question 1.</b> $\frac{500 - 502}{2} = -1$ : $\Proba(X \lt 500) = \Phi(-1) = 1 - \Phi(1) \approx 1 - 0{,}8413 = 0{,}1587$.`,
          R`<b>Question 2 : traduction.</b> $\Proba(X \lt 500) = \Phi\left(\frac{500 - m}{2}\right)$ doit être $\le 0{,}01$.`,
          R`<b>Quantile.</b> $\Phi(z) \le 0{,}01 \iff z \le -2{,}3263$ (car $\Phi(2{,}3263) = 0{,}99$ et $\Phi(-z) = 1 - \Phi(z)$ ; $\Phi$ est croissante).`,
          R`<b>Résolution.</b> $\frac{500 - m}{2} \le -2{,}3263 \iff 500 - m \le -4{,}6526 \iff m \ge 504{,}65$.`,
          R`<b>Interprétation.</b> Il faut viser environ $2{,}3$ écarts-types au-dessus du seuil.`
        ],
        retenir: R`<p>« Au plus $\alpha$ sous le seuil » : le seuil doit être à au moins $z_{1-\alpha}$ écarts-types sous la moyenne.</p>`
      }
    },
    {
      id: 'gauss', title: 'Intégrale de Gauss et densité normale', diff: 2, gen: 'transformation',
      enonce: R`<p>1. Montrer que $\int_{-\infty}^{+\infty}e^{-x^2/2}\dd x$ converge (on pourra comparer à $e^{\frac12 - |x|}$).</p><p>2. En admettant qu'elle vaut $\sqrt{2\pi}$, montrer que $f(x) = \frac{1}{\sigma\sqrt{2\pi}}e^{-\frac{(x-m)^2}{2\sigma^2}}$ est une densité.</p>`,
      correction: R`<p>1. $(|x| - 1)^2 \ge 0$ donne $\frac{x^2}{2} \ge |x| - \frac12$, donc $0 \lt e^{-x^2/2} \le e^{\frac12 - |x|}$, intégrable sur $\R$.</p>
        <p>2. $f \gt 0$, continue, et avec $u = \frac{x - m}{\sigma}$ : $\int_{-\infty}^{+\infty}f(x)\dd x = \frac{1}{\sqrt{2\pi}}\int_{-\infty}^{+\infty}e^{-u^2/2}\dd u = 1$.</p>`,
      detail: {
        but: R`<p>Justifier la convergence de l'intégrale de Gauss et normaliser la densité normale.</p>`,
        methode: R`<p>Convergence par comparaison à une fonction intégrable ; normalisation par changement de variable affine.</p>`,
        etapes: [
          R`<b>Inégalité.</b> $(|x| - 1)^2 = x^2 - 2|x| + 1 \ge 0$, donc $\frac{x^2}{2} \ge |x| - \frac12$ et $e^{-x^2/2} \le e^{\frac12}e^{-|x|}$.`,
          R`<b>Convergence.</b> $\int_{-\infty}^{+\infty}e^{-|x|}\dd x = 2$ converge ; par comparaison de fonctions positives, l'intégrale de Gauss converge.`,
          R`<b>Positivité, continuité.</b> $f$ est continue et strictement positive sur $\R$.`,
          R`<b>Changement de variable.</b> $u = \frac{x - m}{\sigma}$, $\dd x = \sigma\dd u$ : $\int f(x)\dd x = \frac{1}{\sigma\sqrt{2\pi}}\int e^{-u^2/2}\sigma\dd u = \frac{\sqrt{2\pi}}{\sqrt{2\pi}} = 1$.`
        ],
        retenir: R`<p>Pour montrer qu'une intégrale sur $\R$ converge : dominer par une fonction intégrable connue ($e^{-|x|}$, $\frac{1}{1+x^2}$…).</p>`
      }
    },
    {
      id: 'moments-normale', title: 'Moments de la loi normale', diff: 3, gen: 'normale',
      enonce: R`<p>Soit $Z \sim \mathcal N(0, 1)$. Montrer par une intégration par parties que $\Esp(Z^{k+2}) = (k + 1)\Esp(Z^k)$ pour $k \in \N$, puis calculer $\Esp(Z^2)$, $\Esp(Z^4)$ et $\Esp(Z^3)$.</p>`,
      correction: R`<p>Avec $\varphi'(t) = -t\varphi(t)$ : $\int t^{k+2}\varphi(t)\dd t = \int t^{k+1}\cdot t\varphi(t)\dd t = \big[-t^{k+1}\varphi(t)\big] + (k + 1)\int t^k\varphi(t)\dd t$, et le crochet est nul aux bornes. D'où $\Esp(Z^2) = 1 \cdot \Esp(Z^0) = 1$, $\Esp(Z^4) = 3\Esp(Z^2) = 3$, et $\Esp(Z^3) = 2\Esp(Z) = 0$.</p>`,
      detail: {
        but: R`<p>Calculer les moments de la loi normale centrée réduite par récurrence.</p>`,
        methode: R`<p>Intégration par parties en écrivant $t^{k+2}\varphi(t) = t^{k+1} \cdot t\varphi(t)$, où $t\varphi(t) = -\varphi'(t)$.</p>`,
        etapes: [
          R`<b>Existence.</b> $t^n\varphi(t)$ est intégrable sur $\R$ pour tout $n$ (domination par $e^{-|t|}$ à l'infini, croissances comparées).`,
          R`<b>Parties.</b> Sur $[-A, A]$ : $\int_{-A}^{A}t^{k+1}\cdot t\varphi(t)\dd t = \big[-t^{k+1}\varphi(t)\big]_{-A}^{A} + (k + 1)\int_{-A}^{A}t^k\varphi(t)\dd t$.`,
          R`<b>Bornes.</b> $A^{k+1}\varphi(A) \to 0$ (l'exponentielle l'emporte) : quand $A \to +\infty$, $\Esp(Z^{k+2}) = (k + 1)\Esp(Z^k)$.`,
          R`<b>Valeurs paires.</b> $\Esp(Z^0) = 1$, donc $\Esp(Z^2) = 1$, $\Esp(Z^4) = 3$ (et $\Esp(Z^6) = 15$…).`,
          R`<b>Valeurs impaires.</b> $\Esp(Z) = 0$ (fonction impaire), donc $\Esp(Z^3) = 2 \times 0 = 0$, et tous les moments impairs sont nuls.`
        ],
        retenir: R`<p>$\varphi' = -t\varphi$ : c'est la clé de presque tous les calculs sur la loi normale.</p>`
      }
    },
    {
      id: 'stabilite', title: 'Transformation affine d’une loi normale', diff: 2, gen: 'transformation',
      enonce: R`<p>Soit $X \sim \mathcal N(m, \sigma^2)$, $a \neq 0$ et $b$ réels. Déterminer la loi de $Y = aX + b$. Application : si la température en °C suit $\mathcal N(15, 5^2)$, quelle est la loi de la température en °F ($F = 1{,}8\,C + 32$) ?</p>`,
      correction: R`<p>Par la formule de transformation affine, $f_Y(y) = \frac{1}{|a|}f_X\left(\frac{y - b}{a}\right) = \frac{1}{|a|\sigma\sqrt{2\pi}}\exp\left(-\frac{(y - (am + b))^2}{2a^2\sigma^2}\right)$ : $Y \sim \mathcal N(am + b, a^2\sigma^2)$. Application : $\mathcal N(59, 9^2)$.</p>`,
      detail: {
        but: R`<p>Montrer qu'une transformation affine d'une loi normale reste normale.</p>`,
        methode: R`<p>Appliquer $f_Y(y) = \frac{1}{|a|}f_X\left(\frac{y - b}{a}\right)$ et reconnaître la densité d'une loi normale.</p>`,
        etapes: [
          R`<b>Formule.</b> $f_Y(y) = \frac{1}{|a|}\cdot\frac{1}{\sigma\sqrt{2\pi}}\exp\left(-\frac{\left(\frac{y - b}{a} - m\right)^2}{2\sigma^2}\right)$.`,
          R`<b>Simplification.</b> $\frac{y - b}{a} - m = \frac{y - (am + b)}{a}$, donc l'exposant vaut $-\frac{(y - (am + b))^2}{2a^2\sigma^2}$.`,
          R`<b>Reconnaître.</b> C'est la densité de $\mathcal N(am + b, (|a|\sigma)^2)$ : moyenne $am + b$, variance $a^2\sigma^2$.`,
          R`<b>Application.</b> $a = 1{,}8$, $b = 32$ : moyenne $1{,}8 \times 15 + 32 = 59$ °F, écart-type $1{,}8 \times 5 = 9$ °F, soit $\mathcal N(59, 81)$.`
        ],
        retenir: R`<p>Changer d'unité (affine) conserve le caractère normal : moyenne transformée, écart-type multiplié par $|a|$.</p>`
      }
    }
  ];

  /* ------------------------------------------------------------------ */
  /* Fiches méthodes                                                     */
  /* ------------------------------------------------------------------ */
  const methodes = [
    {
      title: 'Montrer qu’une fonction est une densité', gen: 'densiteC',
      cas: R`« Déterminer $c$ pour que $f$ soit une densité »`, debut: R`Vérifier <b>$f \ge 0$</b>, puis écrire <b>$\int_{-\infty}^{+\infty}f = 1$</b> (intégrale convergente).`,
      etapes: [
        R`Vérifier la continuité (sauf en un nombre fini de points) et le signe : souvent $c \ge 0$.`,
        R`Calculer $\int_{-\infty}^{+\infty}f$ (en justifiant la convergence si l'intervalle est infini).`,
        R`Résoudre « intégrale $= 1$ » en $c$, et vérifier que $f \ge 0$ avec cette valeur.`
      ],
      exemple: {
        enonce: R`<p>$f(x) = ce^{-2|x|}$ sur $\R$.</p>`,
        solution: R`<p>$\int_{-\infty}^{+\infty}e^{-2|x|}\dd x = 2\int_0^{+\infty}e^{-2x}\dd x = 1$, donc $c = 1$.</p>`
      },
      pieges: [R`Oublier de vérifier la positivité.`]
    },
    {
      title: 'Passer de la densité à la fonction de répartition (et inversement)', gen: 'densiteC',
      cas: R`On donne $f$ (ou $F$) et l'on demande des probabilités`, debut: R`$F_X(x) = \int_{-\infty}^x f$ <b>par morceaux</b> ; dans l'autre sens, $f = F_X'$ si $F_X$ est continue et $C^1$ par morceaux.`,
      etapes: [
        R`Découper $\R$ selon les morceaux de $f$ (avant le support, sur le support, après).`,
        R`Sur chaque morceau, intégrer depuis $-\infty$ (en ajoutant la masse des morceaux précédents).`,
        R`Contrôler : $F_X$ continue, croissante, de 0 à 1.`,
        R`$\Proba(a \le X \le b) = F_X(b) - F_X(a)$, bornes incluses ou non.`
      ],
      exemple: {
        enonce: R`<p>$f(x) = \frac12$ sur $[0, 1]$, $\frac14$ sur $]1, 3]$, 0 ailleurs.</p>`,
        solution: R`<p>$F(x) = \frac x2$ sur $[0, 1]$, puis $F(x) = \frac12 + \frac{x - 1}4$ sur $[1, 3]$ (qui vaut bien 1 en 3).</p>`
      }
    },
    {
      title: 'Calculer espérance et variance', gen: 'densiteC',
      cas: R`« Calculer $\Esp(X)$, $\Var(X)$, $\Esp(g(X))$ »`, debut: R`<b>Transfert</b> : $\Esp(g(X)) = \int g(t)f(t)\dd t$ ; vérifier la <b>convergence absolue</b>, puis König-Huygens.`,
      etapes: [
        R`Loi usuelle : utiliser les formules du cours.`,
        R`Sinon, $\Esp(X) = \int tf(t)\dd t$ (souvent une intégration par parties pour $te^{-\lambda t}$).`,
        R`$\Esp(X^2) = \int t^2f(t)\dd t$ (transfert), puis $\Var(X) = \Esp(X^2) - \Esp(X)^2$.`,
        R`Utiliser la symétrie de $f$ si possible ($f$ paire ⇒ $\Esp(X) = 0$, si l'espérance existe).`
      ],
      exemple: {
        enonce: R`<p>$f(x) = \frac12e^{-|x|}$ (loi de Laplace).</p>`,
        solution: R`<p>$f$ paire et $|x|f(x)$ intégrable : $\Esp(X) = 0$. $\Esp(X^2) = \int_0^{+\infty}x^2e^{-x}\dd x = 2$, donc $\Var(X) = 2$.</p>`
      },
      pieges: [R`Conclure $\Esp(X) = 0$ par symétrie sans vérifier l'existence (Cauchy).`]
    },
    {
      title: 'Loi de Y = g(X)', gen: 'transformation',
      cas: R`On connaît la loi de $X$, on demande celle de $Y = g(X)$`, debut: R`Écrire <b>$F_Y(y) = \Proba(g(X) \le y)$</b>, résoudre l'inéquation en $X$, utiliser $F_X$, puis dériver.`,
      etapes: [
        R`Déterminer l'ensemble des valeurs de $Y$ (et donc les $y$ où $F_Y$ vaut 0 ou 1).`,
        R`Pour les autres $y$, transformer $\{g(X) \le y\}$ : sens de l'inégalité si $g$ décroît, deux morceaux si $g$ n'est pas monotone ($X^2 \le y \iff -\sqrt y \le X \le \sqrt y$).`,
        R`Exprimer $F_Y(y)$ avec $F_X$.`,
        R`Dériver pour obtenir $f_Y$ ; reconnaître éventuellement une loi usuelle.`
      ],
      exemple: {
        enonce: R`<p>$X \sim \mathcal E(\lambda)$, loi de $Y = e^X$ ?</p>`,
        solution: R`<p>$Y \ge 1$ ; pour $y \ge 1$, $F_Y(y) = \Proba(X \le \ln y) = 1 - y^{-\lambda}$, d'où $f_Y(y) = \lambda y^{-\lambda - 1}$ sur $[1, +\infty[$.</p>`
      }
    },
    {
      title: 'Calculs avec la loi exponentielle', gen: 'exponentielle',
      cas: R`Durée de vie, temps d'attente « sans usure », moyenne donnée`, debut: R`$\lambda = \frac{1}{\text{moyenne}}$, puis tout avec <b>$\Proba(X \gt x) = e^{-\lambda x}$</b>.`,
      etapes: [
        R`Trouver $\lambda$ (à partir de la moyenne $\frac1\lambda$, ou d'une probabilité donnée).`,
        R`$\Proba(X \gt x) = e^{-\lambda x}$, $\Proba(X \le x) = 1 - e^{-\lambda x}$, $\Proba(a \lt X \le b) = e^{-\lambda a} - e^{-\lambda b}$.`,
        R`« Sachant qu'il a déjà duré $s$ » : <b>absence de mémoire</b>.`,
        R`Médiane ou quantile : résoudre $e^{-\lambda x} = \dots$ avec le logarithme.`
      ],
      exemple: {
        enonce: R`<p>10 % des ampoules durent plus de 2000 h (loi exponentielle). Durée moyenne ?</p>`,
        solution: R`<p>$e^{-2000\lambda} = 0{,}1 \iff \lambda = \frac{\ln 10}{2000}$ ; moyenne $\frac{2000}{\ln 10} \approx 869$ h.</p>`
      }
    },
    {
      title: 'Calculs avec la loi normale', gen: 'normale',
      cas: R`$X \sim \mathcal N(m, \sigma^2)$ : probabilité ou valeur seuil`, debut: R`<b>Centrer-réduire</b> $Z = \frac{X - m}{\sigma}$, puis table de $\Phi$ et <b>$\Phi(-z) = 1 - \Phi(z)$</b>.`,
      etapes: [
        R`Repérer $m$ et $\sigma$ (attention : $\mathcal N(m, \sigma^2)$, le second paramètre est la variance).`,
        R`Transformer chaque borne $x$ en $z = \frac{x - m}{\sigma}$.`,
        R`Lire $\Phi(z)$ ; pour $z \lt 0$, utiliser $1 - \Phi(-z)$ ; pour $\Proba(X \ge x)$, prendre $1 - \Phi(z)$.`,
        R`Quantile : lire $z$ dans la table ($\Phi(z) = \alpha$), puis $x = m + z\sigma$.`
      ],
      exemple: {
        enonce: R`<p>$X \sim \mathcal N(20, 4)$ : $\Proba(18 \le X \le 23)$ ?</p>`,
        solution: R`<p>$\sigma = 2$ : bornes réduites $-1$ et $1{,}5$. $\Phi(1{,}5) - \Phi(-1) = 0{,}9332 - (1 - 0{,}8413) = 0{,}7745$.</p>`
      },
      pieges: [R`Diviser par la variance au lieu de l'écart-type.`]
    }
  ];

  /* ------------------------------------------------------------------ */
  /* Fiche méthode : plan de travail et cas à reconnaître                */
  /* ------------------------------------------------------------------ */
  const plan = {
    etapes: [
      { titre: 'Identifier la loi', faire: R`Donnée par une <b>densité</b>, par une <b>fonction de répartition</b>, ou par une <b>situation</b> (attente uniforme, durée sans usure, grandeur « en cloche ») à reconnaître.`,
        questions: [R`Quel est le support (valeurs possibles) ?`, R`Une loi usuelle avec ses paramètres ?`] },
      { titre: 'Établir la densité ou la répartition', faire: R`Constante de normalisation ($\int f = 1$), $F_X$ par morceaux, ou loi de $g(X)$ par $F_Y(y) = \Proba(g(X) \le y)$.` },
      { titre: 'Calculer les probabilités', faire: R`$\Proba(a \le X \le b) = \int_a^b f = F_X(b) - F_X(a)$ ; loi normale : <b>centrer-réduire</b> et table de $\Phi$.` },
      { titre: 'Calculer les moments', faire: R`$\Esp(X) = \int tf(t)\dd t$, <b>transfert</b> pour $\Esp(g(X))$, <b>König-Huygens</b> ; vérifier la convergence des intégrales.` },
      { titre: 'Vérifier', faire: R`$F_X$ croissante de 0 à 1, probabilités dans $[0, 1]$, $\Var \ge 0$, ordre de grandeur (règle 68 – 95 – 99,7, médiane).` }
    ]
  };
  const reperes = [
    { etape: 1, si: R`« Au hasard » dans un intervalle, attente d'un passage régulier`, alors: R`Loi <b>uniforme</b> : probabilité = rapport de longueurs.` },
    { etape: 1, si: R`Durée de vie « sans usure », temps entre événements aléatoires, moyenne donnée`, alors: R`Loi <b>exponentielle</b> de paramètre $\lambda = \frac1{\text{moyenne}}$.` },
    { etape: 1, si: R`Grandeur symétrique autour d'une moyenne (taille, mesure, note), « en cloche »`, alors: R`Loi <b>normale</b> $\mathcal N(m, \sigma^2)$.` },
    { etape: 2, si: R`Une constante inconnue dans $f$`, alors: R`Écrire $\int_{-\infty}^{+\infty}f = 1$ (et $f \ge 0$).` },
    { etape: 2, si: R`On donne $F_X$`, alors: R`Vérifier qu'elle est <b>continue</b> et $C^1$ par morceaux, puis $f = F_X'$.` },
    { etape: 2, si: R`$Y = g(X)$ avec $g$ non monotone ($X^2$, $|X|$)`, alors: R`$\{X^2 \le y\} = \{-\sqrt y \le X \le \sqrt y\}$ : <b>deux bornes</b>.` },
    { etape: 2, si: R`$Y = -\ln U$ ou $-\frac1\lambda\ln U$ avec $U$ uniforme`, alors: R`Loi <b>exponentielle</b> (simulation).` },
    { etape: 3, si: R`$\Proba(X \gt x)$, « plus de… » pour une exponentielle`, alors: R`$e^{-\lambda x}$ directement, sans intégrer.` },
    { etape: 3, si: R`« Sachant qu'il a déjà fonctionné $s$ »`, alors: R`Exponentielle : <b>absence de mémoire</b>, $\Proba(X \gt s + t \mid X \gt s) = e^{-\lambda t}$.` },
    { etape: 3, si: R`Une borne $z \lt 0$ pour la loi normale`, alors: R`<b>Symétrie</b> : $\Phi(z) = 1 - \Phi(-z)$.` },
    { etape: 3, si: R`$\Proba(|X - m| \le k\sigma)$`, alors: R`$2\Phi(k) - 1$ : 68 % ($k = 1$), 95 % ($k = 1{,}96$), 99,7 % ($k = 3$).` },
    { etape: 3, si: R`« Valeur dépassée par 5 % », « seuil à 1 % »`, alors: R`<b>Quantile</b> : $\Phi(z) = 0{,}95$ ou $0{,}99$, puis $x = m + z\sigma$.` },
    { etape: 4, si: R`$\int te^{-\lambda t}$, $\int t^2e^{-t^2/2}$`, alors: R`<b>Intégration par parties</b> ($\varphi' = -t\varphi$ pour la loi normale).` },
    { etape: 4, si: R`$f$ paire`, alors: R`$\Esp(X) = 0$ <b>si</b> l'espérance existe (vérifier : Cauchy n'en a pas).` },
    { etape: 5, si: R`$f(x) \gt 1$ quelque part`, alors: R`Pas d'erreur : une densité n'est pas une probabilité ; seule l'aire compte.` }
  ];

  L2.chapter('probas', 'va-densite', {
    intro: R`<p>Une variable aléatoire peut prendre un continuum de valeurs (une durée, une taille, une mesure) : chaque valeur isolée a alors une probabilité nulle, et la loi est décrite par une <strong>densité</strong> $f$, la probabilité d'un intervalle étant l'<strong>aire</strong> sous la courbe de $f$. On définit la fonction de répartition, l'espérance et la variance, on apprend à trouver la loi de $g(X)$, puis on étudie les lois usuelles : <strong>uniforme</strong>, <strong>exponentielle</strong>, <strong>normale</strong>.</p>`,
    cours, fiche, exercices, methodes, generateurs, plan, reperes
  });
})();
