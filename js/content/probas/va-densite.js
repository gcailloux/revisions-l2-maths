/* Probabilités et statistiques 1 — Chapitre 3 : Variables aléatoires réelles à densité
   1. Généralités (fonctions continues par morceaux généralisées, densité, variable à densité,
      lois usuelles, fonction de répartition, espérance)
   2. Théorèmes limites et applications (loi forte, loi faible des grands nombres avec Markov et
      Bienaymé-Tchebychev, théorème central limite, approximation normale de la binomiale,
      correction de continuité)
   3. Intervalle de confiance */
(function () {
  'use strict';
  const R = String.raw;
  const { F, dec } = ML;
  const { courbe, histo, fig } = PLOT;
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

  /* Niveau de confiance 1 − α → quantile z tel que Φ(z) = 1 − α/2 */
  const zTex = z => dec(z, z === 1.96 ? 2 : 4);
  const pct = x => dec(100 * x, 0) + R`\,\%`;
  /* nombre décimal sans zéros inutiles (au plus d décimales) */
  const nb = (x, d = 4) => dec(x, d).replace(/(\{,\}\d*?)0+$/, '$1').replace(/\{,\}$/, '');

  /* Loi binomiale (valeurs numériques exactes) */
  function binPmf(n, p) {   // en logarithmes : pas de sous-dépassement de q^n pour n grand
    const lp = Math.log(p), lq = Math.log(1 - p), a = [];
    let lc = 0;   // ln C(n, k)
    for (let k = 0; k <= n; k++) {
      a.push(Math.exp(lc + k * lp + (n - k) * lq));
      lc += Math.log(n - k) - Math.log(k + 1);
    }
    return a;
  }
  const somme = (a, i, j) => { let s = 0; for (let k = Math.max(0, i); k <= Math.min(a.length - 1, j); k++) s += a[k]; return s; };
  const binFig = (n, p, hl, aire, label) => {
    const a = binPmf(n, p), m = n * p, s = Math.sqrt(n * p * (1 - p));
    const k0 = Math.max(0, Math.floor(m - 4 * s)), k1 = Math.min(n, Math.ceil(m + 4 * s));
    const bars = []; for (let k = k0; k <= k1; k++) bars.push([k, a[k]]);
    const g = x => phi((x - m) / s) / s;
    return histo(bars, [{ x: t => t, y: g, t0: k0 - 1, t1: k1 + 1, n: 300 }], { hl, aire: aire ? { f: g, a: aire[0], b: aire[1] } : null, label });
  };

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
    },

    grandsNombres: {
      title: 'Loi faible des grands nombres : combien de répétitions ?', diff: 2,
      make(r) {
        const ctx = r.pick([
          { p: F(1, 2), txt: 'On lance une pièce équilibrée.', ev: '« pile »' },
          { p: F(1, 6), txt: 'On lance un dé équilibré.', ev: '« 6 »' },
          { p: F(1, 4), txt: 'On tire une carte au hasard dans un jeu de 32 cartes, puis on la remet.', ev: '« cœur »' },
          { p: F(3, 10), txt: 'On contrôle une pièce produite par une machine, défectueuse avec probabilité $0{,}3$.', ev: 'pièces défectueuses' }
        ]);
        const eps = r.pick([F(1, 100), F(2, 100), F(5, 100)]);
        const N = r.pick([{ al: F(1, 20), z: 1.96 }, { al: F(1, 10), z: 1.6449 }, { al: F(1, 100), z: 2.5758 }]);
        const p = ctx.p, pq = p.mul(F(1).sub(p)), al = N.al, z = N.z;
        const e2 = eps.mul(eps), et = dec(eps.val(), 2), at = dec(al.val(), 2), nivT = pct(1 - al.val());
        const xBT = pq.div(al.mul(e2)), x4 = F(1).div(F(4).mul(al).mul(e2)), xT = z * z * pq.val() / e2.val();
        const nBT = Math.ceil(xBT.val() - 1e-9), n4 = Math.ceil(x4.val() - 1e-9), nT = Math.ceil(xT - 1e-9);
        const ent = n => ML.big(BigInt(n));
        return {
          enonce: R`<p>${ctx.txt} On répète cette expérience $n$ fois, de façon indépendante, et l'on note $F_n$ la fréquence de ${ctx.ev} obtenue.</p>
            <ol><li>Donner $\Esp(F_n)$ et $\Var(F_n)$.</li><li>À l'aide de l'inégalité de Bienaymé-Tchebychev, déterminer $n$ pour que $\Proba(|F_n - ${p.tex()}| \ge ${et}) \le ${at}$.</li><li>Même question si l'on ne connaît pas la probabilité $p$ de l'événement (on majorera $p(1 - p)$).</li><li>À l'aide du théorème central limite, quelle valeur de $n$ suffirait approximativement ? Comparer.</li></ol>`,
          indication: R`<p>$F_n = \overline{X}_n$ où les $X_k$ sont i.i.d. de loi $\mathcal B(p)$ ; $\Proba(|F_n - p| \ge \eps) \le \frac{p(1-p)}{n\eps^2}$.</p>`,
          correction: R`<p>1. $\Esp(F_n) = ${p.tex()}$ et $\Var(F_n) = \frac{${pq.tex()}}{n}$.</p>
            <p>2. $\frac{${pq.tex()}}{n \times ${et}^2} \le ${at} \iff n \ge ${nb(xBT.val(), 1)}$ : $n = ${ent(nBT)}$ convient.</p>
            <p>3. $p(1 - p) \le \frac14$ : $n \ge \frac{1}{4 \times ${at} \times ${et}^2} = ${ent(n4)}$.</p>
            <p>4. $n \ge \left(\frac{${zTex(z)}}{${et}}\right)^2 \times ${pq.tex()} \approx ${nb(xT, 1)}$, soit $n \ge ${ent(nT)}$ environ : ${dec(nBT / nT, 1)} fois moins.</p>`,
          detail: {
            but: R`<p>Dimensionner un nombre de répétitions pour qu'une fréquence soit proche de la probabilité.</p>`,
            methode: R`<p><b>Loi faible des grands nombres</b> : $\Proba(|\overline{X}_n - m| \ge \eps) \le \frac{\sigma^2}{n\eps^2}$ ; on impose que ce majorant soit $\le \alpha$ et l'on résout en $n$.</p>`,
            etapes: [
              R`<b>Modèle.</b> $X_k = 1$ si l'on obtient ${ctx.ev} à la $k$-ième répétition, $0$ sinon : les $X_k$ sont i.i.d. de loi $\mathcal B(${p.tex()})$ et $F_n = \overline{X}_n$.`,
              R`<b>Moments.</b> $\Esp(F_n) = p = ${p.tex()}$ et $\Var(F_n) = \frac{p(1-p)}{n} = \frac{${pq.tex()}}{n}$.`,
              R`<b>Bienaymé-Tchebychev.</b> $\Proba(|F_n - ${p.tex()}| \ge ${et}) \le \frac{${pq.tex()}}{n \times ${et}^2}$. Ce majorant est $\le ${at}$ dès que $n \ge \frac{${pq.tex()}}{${at} \times ${et}^2} ${approx(xBT.val())}$ : $n = ${ent(nBT)}$ répétitions suffisent.`,
              R`<b>$p$ inconnu.</b> $p(1 - p) = \frac14 - \left(p - \frac12\right)^2 \le \frac14$, donc $\Proba(|F_n - p| \ge ${et}) \le \frac{1}{4n \times ${et}^2} \le ${at}$ dès que $n \ge ${ent(n4)}$ : c'est plus prudent${p.eq(F(1, 2)) ? ' (ici égal, car $p = \\frac12$)' : ''}.`,
              R`<b>Théorème central limite.</b> $\frac{F_n - p}{\sqrt{p(1-p)/n}} \approx \mathcal N(0, 1)$, donc $\Proba(|F_n - p| \lt \eps) \approx 2\Phi\left(\frac{\eps\sqrt n}{\sqrt{p(1-p)}}\right) - 1$. C'est $\ge ${dec(1 - al.val(), 2)}$ si $\frac{\eps\sqrt n}{\sqrt{p(1 - p)}} \ge ${zTex(z)}$ (niveau ${nivT}), soit $n \ge ${ent(nT)}$.`,
              R`<b>Comparaison.</b> Bienaymé-Tchebychev donne une garantie <b>certaine</b> mais pessimiste ; le TCL donne une valeur ${dec(nBT / nT, 1)} fois plus petite, mais seulement <b>approchée</b>.`
            ],
            retenir: R`<p>$n \ge \frac{p(1-p)}{\alpha\eps^2}$ (Bienaymé-Tchebychev) ; $n \ge \frac{z^2p(1-p)}{\eps^2}$ (TCL). Le nombre d'observations croît comme $\frac{1}{\eps^2}$.</p>`
          }
        };
      }
    },

    tcl: {
      title: 'Théorème central limite : somme de variables i.i.d.', diff: 2,
      make(r) {
        const n = r.pick([25, 36, 49, 64, 100]), rn = Math.sqrt(n), k = r.pick([1, 1.5, 2]);
        const C = r.pick([
          () => { const mu = r.pick([2, 3, 5]); return { m: mu, s: mu, u: 'min', loi: R`$X_k \sim \mathcal E\left(\tfrac1{${mu}}\right)$`,
            txt: R`Un guichet sert $${n}$ clients à la suite. Les durées de service (en minutes) sont indépendantes, de loi exponentielle de moyenne $${mu}$ min.`,
            S: 'la durée totale $S$ de service', sT: String(mu), mom: R`pour $\mathcal E(\lambda)$, $\Esp = \frac1\lambda = ${mu}$ et $\sigma = \frac1\lambda = ${mu}$` }; },
          () => { const m = r.pick([20, 25, 30]), s = r.pick([4, 5, 6]); return { m, s, u: 'kg', loi: 'loi non précisée',
            txt: R`Un camion transporte $${n}$ colis dont les masses (en kg) sont indépendantes, de même loi, de moyenne $${m}$ kg et d'écart-type $${s}$ kg.`,
            S: 'la masse totale $S$ du chargement', sT: String(s), mom: R`$m = ${m}$ et $\sigma = ${s}$ sont donnés : la loi exacte des $X_k$ est inutile` }; },
          () => { const a = r.pick([10, 20, 30]); return { m: a / 2, s: a / Math.sqrt(12), u: 's', loi: R`$X_k \sim \mathcal U([0, ${a}])$`,
            txt: R`Un programme exécute $${n}$ tâches à la suite ; la durée (en secondes) de chacune suit la loi uniforme sur $[0, ${a}]$, indépendamment des autres.`,
            S: 'la durée totale $S$ d’exécution', sT: R`\frac{${a}}{\sqrt{12}}`, mom: R`pour $\mathcal U([0, ${a}])$, $\Esp = ${a / 2}$ et $\Var = \frac{${a}^2}{12} = ${F(a * a, 12).tex()}$` }; }
        ])();
        const ES = n * C.m, sS = C.s * rn, T = ES + k * sS, p1 = 1 - Phi(k), q = ES + 1.6449 * sS;
        const fx = x => nb(x, 2);
        return {
          enonce: R`<p>${C.txt} On note ${C.S}.</p><ol><li>Calculer $\Esp(S)$ et l'écart-type de $S$.</li><li>À l'aide du théorème central limite, estimer $\Proba(S \gt ${fx(T)})$.</li><li>Quelle valeur $s$ la variable $S$ ne dépasse-t-elle qu'avec une probabilité d'environ $5\,\%$ ?</li></ol>`,
          indication: R`<p>$S = X_1 + \dots + X_{${n}}$ avec des $X_k$ i.i.d. : $\Esp(S) = nm$, $\sigma(S) = \sigma\sqrt n$, et $\frac{S - nm}{\sigma\sqrt n} \approx \mathcal N(0, 1)$.</p>`,
          correction: R`<p>1. $\Esp(S) = ${n} \times ${fx(C.m)} = ${fx(ES)}$ ${C.u} et $\sigma(S) = ${C.sT}\sqrt{${n}} ${Number.isInteger(sS) ? '= ' + sS : '\\approx ' + nb(sS, 2)}$ ${C.u}.</p>
            <p>2. $\Proba(S \gt ${fx(T)}) \approx 1 - \Phi\left(\frac{${fx(T)} - ${fx(ES)}}{${fx(sS)}}\right) = 1 - \Phi(${kTex(k)}) ${approx(p1)}$.</p>
            <p>3. $\Phi\left(\frac{s - ${fx(ES)}}{${fx(sS)}}\right) = 0{,}95$ donne $s = ${fx(ES)} + 1{,}6449 \times ${fx(sS)} \approx ${nb(q, 1)}$ ${C.u}.</p>`,
          detail: {
            but: R`<p>Approcher la loi d'une somme de $${n}$ variables i.i.d. par une loi normale.</p>`,
            methode: R`<p><b>Théorème central limite</b> : $S_n = X_1 + \dots + X_n$ avec les $X_k$ i.i.d. d'espérance $m$ et de variance $\sigma^2$ ; $\frac{S_n - nm}{\sigma\sqrt n}$ suit approximativement $\mathcal N(0, 1)$.</p>`,
            etapes: [
              R`<b>Modèle.</b> $S = X_1 + \dots + X_{${n}}$, les $X_k$ étant i.i.d. (${C.loi}) ; ${C.mom}.`,
              R`<b>Moments de $S$.</b> Linéarité : $\Esp(S) = ${n} \times ${fx(C.m)} = ${fx(ES)}$. Indépendance : $\Var(S) = ${n}\sigma^2$, donc $\sigma(S) = \sigma\sqrt{${n}} = ${C.sT} \times ${rn} ${Number.isInteger(sS) ? '= ' + sS : '\\approx ' + nb(sS, 2)}$.`,
              R`<b>Approximation.</b> $n = ${n}$ est assez grand : $Z = \frac{S - ${fx(ES)}}{${fx(sS)}} \approx \mathcal N(0, 1)$.`,
              R`<b>Probabilité.</b> $S \gt ${fx(T)} \iff Z \gt \frac{${fx(T)} - ${fx(ES)}}{${fx(sS)}} = ${kTex(k)}$, donc $\Proba(S \gt ${fx(T)}) \approx 1 - \Phi(${kTex(k)}) ${approx(p1)}$.`,
              R`<b>Quantile.</b> On veut $\Proba(S \gt s) = 0{,}05$, soit $\Phi\left(\frac{s - ${fx(ES)}}{${fx(sS)}}\right) = 0{,}95$ : $\frac{s - ${fx(ES)}}{${fx(sS)}} = 1{,}6449$ et $s ${approx(q)}$ ${C.u}.`
            ],
            retenir: R`<p>Somme de $n$ variables i.i.d. : $S_n \approx \mathcal N(nm, n\sigma^2)$, <b>quelle que soit</b> la loi des $X_k$. L'écart-type croît comme $\sqrt n$, pas comme $n$.</p>`
          }
        };
      }
    },

    moivre: {
      title: 'Approximation normale de la loi binomiale', diff: 2,
      make(r) {
        const C = r.pick([
          () => ({ n: r.pick([100, 200, 400]), p: 0.5, pt: R`\tfrac12`, txt: n => R`On lance $${n}$ fois une pièce équilibrée ; $S$ est le nombre de « pile ».` }),
          () => ({ n: r.pick([180, 360, 600]), p: 1 / 6, pt: R`\tfrac16`, txt: n => R`On lance $${n}$ fois un dé équilibré ; $S$ est le nombre de « 6 ».` }),
          () => { const p = r.pick([0.1, 0.2]); return { n: r.pick([200, 300, 500]), p, pt: dec(p, 1), txt: n => R`Une machine produit des pièces défectueuses avec probabilité $${dec(p, 1)}$, indépendamment ; on prélève $${n}$ pièces et $S$ est le nombre de pièces défectueuses.` }; },
          () => ({ n: r.pick([150, 250]), p: 0.4, pt: R`0{,}4`, txt: n => R`Dans une population, $40\,\%$ des personnes ont un certain avis ; on interroge $${n}$ personnes au hasard (tirage assimilé à des tirages avec remise) et $S$ est le nombre de personnes ayant cet avis.` })
        ])();
        const n = C.n, p = C.p, mu = n * p, sg = Math.sqrt(n * p * (1 - p));
        const a = r.pick([0.5, 1, 1.5]), b = r.pick([0.5, 1, 1.5, 2]);
        const k1 = Math.round(mu - a * sg), k2 = Math.round(mu + b * sg), k0 = Math.round(mu);
        const P = binPmf(n, p), exact = somme(P, k1, k2), ex0 = P[k0];
        const zs = x => (x - mu) / sg, z4 = x => dec(zs(x), 4);
        const sans = Phi(zs(k2)) - Phi(zs(k1)), avec = Phi(zs(k2 + 0.5)) - Phi(zs(k1 - 0.5));
        const pt0 = Phi(zs(k0 + 0.5)) - Phi(zs(k0 - 0.5));
        const muT = nb(mu, 2), vT = nb(n * p * (1 - p), 2);
        return {
          enonce: R`<p>${C.txt(n)}</p><ol><li>Donner la loi de $S$, son espérance et sa variance. Justifier qu'on peut l'approcher par une loi normale.</li><li>Estimer $\Proba(${k1} \le S \le ${k2})$ sans correction de continuité, puis avec.</li><li>Estimer $\Proba(S = ${k0})$.</li><li>Un logiciel donne la valeur exacte $\Proba(${k1} \le S \le ${k2}) ${approx(exact)}$. Commenter.</li></ol>`,
          indication: R`<p>$\mathcal B(n, p) \approx \mathcal N(np, npq)$ ; avec la correction de continuité, l'intervalle d'entiers $[k, l]$ devient $[k - \frac12, l + \frac12]$.</p>`,
          correction: R`<p>1. $S \sim \mathcal B(${n}, ${C.pt})$, $\Esp(S) = ${muT}$, $\Var(S) = ${vT}$, $\sigma ${approx(sg)}$. On a $n \ge 30$, $np \ge 5$, $nq \ge 5$ : $S \approx \mathcal N(${muT}, ${vT})$.</p>
            <p>2. Sans correction : $\Phi(${z4(k2)}) - \Phi(${z4(k1)}) ${approx(sans)}$. Avec : $\Phi(${z4(k2 + 0.5)}) - \Phi(${z4(k1 - 0.5)}) ${approx(avec)}$.</p>
            <p>3. $\Proba(S = ${k0}) \approx \Phi(${z4(k0 + 0.5)}) - \Phi(${z4(k0 - 0.5)}) ${approx(pt0)}$ (valeur exacte $${dec(ex0, 4)}$).</p>
            <p>4. L'écart à la valeur exacte passe de $${dec(Math.abs(sans - exact), 4)}$ à $${dec(Math.abs(avec - exact), 4)}$ : la correction améliore l'approximation.</p>`,
          detail: {
            but: R`<p>Approcher une loi binomiale par une loi normale, avec et sans correction de continuité.</p>`,
            methode: R`<p><b>Moivre-Laplace</b> : si $n \ge 30$, $np \ge 5$ et $nq \ge 5$, $\mathcal B(n, p) \approx \mathcal N(np, npq)$. <b>Correction de continuité</b> : $\Proba(k \le S \le l) \approx \Phi\left(\frac{l + \frac12 - np}{\sigma}\right) - \Phi\left(\frac{k - \frac12 - np}{\sigma}\right)$.</p>`,
            etapes: [
              R`<b>Loi.</b> Répétitions indépendantes d'une épreuve de Bernoulli, $S$ compte les succès : $S \sim \mathcal B(${n}, ${C.pt})$, $\Esp(S) = np = ${muT}$, $\Var(S) = npq = ${vT}$, $\sigma = \sqrt{${vT}} ${approx(sg)}$.`,
              R`<b>Conditions.</b> $n = ${n} \ge 30$, $np = ${muT} \ge 5$, $nq = ${nb(n * (1 - p), 2)} \ge 5$ : on approche par $\mathcal N(${muT}, ${vT})$.`,
              R`<b>Sans correction.</b> On centre-réduit les bornes $${k1}$ et $${k2}$ : $\frac{${k1} - ${muT}}{${dec(sg, 4)}} ${approx(zs(k1))}$ et $\frac{${k2} - ${muT}}{${dec(sg, 4)}} ${approx(zs(k2))}$, d'où $\Phi(${z4(k2)}) - \Phi(${z4(k1)}) ${approx(sans)}$.`,
              R`<b>Avec correction.</b> Les entiers de $${k1}$ à $${k2}$ correspondent aux barres qui couvrent $[${dec(k1 - 0.5, 1)} ; ${dec(k2 + 0.5, 1)}]$ : $\Phi(${z4(k2 + 0.5)}) - \Phi(${z4(k1 - 0.5)}) ${approx(avec)}$.`,
              R`<b>Valeur ponctuelle.</b> Sans correction, $\Proba(S = ${k0})$ serait approchée par $0$ ; avec : aire entre $${dec(k0 - 0.5, 1)}$ et $${dec(k0 + 0.5, 1)}$, soit $${dec(pt0, 4)}$ (exact : $${dec(ex0, 4)}$).`,
              R`<b>Bilan.</b> Valeur exacte $${dec(exact, 4)}$ : erreur $${dec(Math.abs(sans - exact), 4)}$ sans correction, $${dec(Math.abs(avec - exact), 4)}$ avec.`
            ],
            retenir: R`<p>Une loi discrète à valeurs entières : élargir de $\frac12$ de chaque côté avant de centrer-réduire.</p>`
          }
        };
      }
    },

    icProportion: {
      title: 'Intervalle de confiance pour une proportion', diff: 2,
      make(r) {
        const C = r.pick([
          () => { const n = r.pick([500, 800, 1000, 1200, 1500]); return { n, k: Math.round(n * r.int(40, 60) / 100) + r.int(-3, 3), txt: (n, k) => R`Dans un sondage auprès de $${n}$ personnes choisies au hasard, $${k}$ déclarent vouloir voter pour le candidat A.`, p: 'la proportion $p$ d’électeurs favorables à A' }; },
          () => { const n = r.pick([200, 400, 500]); return { n, k: Math.round(n * r.int(10, 20) / 100) + r.int(-2, 2), txt: (n, k) => R`Sur un échantillon de $${n}$ pièces prélevées dans une production, $${k}$ sont défectueuses.`, p: 'la proportion $p$ de pièces défectueuses' }; },
          () => { const n = r.pick([300, 400, 600]); return { n, k: Math.round(n * r.int(25, 45) / 100) + r.int(-2, 2), txt: (n, k) => R`Dans une étude sur $${n}$ patients, $${k}$ ont guéri sans traitement.`, p: 'la proportion $p$ de guérisons sans traitement' }; }
        ])();
        const n = C.n, k = C.k, f = k / n, N = r.pick([{ al: 0.05, z: 1.96 }, { al: 0.1, z: 1.6449 }, { al: 0.01, z: 2.5758 }]);
        const z = N.z, niv = pct(1 - N.al), e = r.pick([0.01, 0.02]);
        const hJ = z * Math.sqrt(f * (1 - f) / n), hI = z / (2 * Math.sqrt(n)), hB = 1 / (2 * Math.sqrt(n * N.al));
        const nE = Math.ceil(Math.pow(z / (2 * e), 2) - 1e-9);
        const ft = nb(f, 4), d3 = x => dec(x, 3), iv = h => R`[${d3(Math.max(0, f - h))} ; ${d3(Math.min(1, f + h))}]` + (f - h < 0 || f + h > 1 ? ' (bornes ramenées dans $[0 ; 1]$)' : '');
        return {
          enonce: R`<p>${C.txt(n, k)} On cherche à estimer ${C.p}.</p><ol><li>Donner la fréquence observée $f$.</li><li>Donner un intervalle de confiance asymptotique de $p$ au niveau ${niv}, de la forme $\left[f \pm z\sqrt{\frac{f(1-f)}{n}}\right]$.</li><li>Même question avec l'intervalle $\left[f \pm \frac{z}{2\sqrt n}\right]$.</li><li>Donner un intervalle de confiance au niveau ${niv} valable sans approximation, par l'inégalité de Bienaymé-Tchebychev.</li><li>Quelle taille d'échantillon faudrait-il pour un intervalle (question 3) de demi-largeur $${dec(e, 2)}$ ?</li></ol>`,
          indication: R`<p>Niveau ${niv} : $z = ${zTex(z)}$ (car $\Phi(z) = ${dec(1 - N.al / 2, 3)}$). Bienaymé-Tchebychev : demi-largeur $\frac{1}{2\sqrt{n\alpha}}$.</p>`,
          correction: R`<p>1. $f = \frac{${k}}{${n}} = ${ft}$.</p>
            <p>2. $${zTex(z)}\sqrt{\frac{${ft}(1 - ${ft})}{${n}}} ${approx(hJ)}$ : $p \in ${iv(hJ)}$.</p>
            <p>3. $\frac{${zTex(z)}}{2\sqrt{${n}}} ${approx(hI)}$ : $p \in ${iv(hI)}$.</p>
            <p>4. $\frac{1}{2\sqrt{${n} \times ${dec(N.al, 2)}}} ${approx(hB)}$ : $p \in ${iv(hB)}$ (plus large, mais garanti).</p>
            <p>5. $n \ge \left(\frac{${zTex(z)}}{2 \times ${dec(e, 2)}}\right)^2$, soit $n \ge ${ML.big(BigInt(nE))}$.</p>`,
          detail: {
            but: R`<p>Construire et comparer des intervalles de confiance pour une proportion, puis dimensionner un échantillon.</p>`,
            methode: R`<p>$F_n$ est approximativement $\mathcal N\left(p, \frac{p(1-p)}{n}\right)$ (Moivre-Laplace) : $\Proba\left(|F_n - p| \le z\sqrt{\frac{p(1-p)}{n}}\right) \approx 1 - \alpha$ avec $\Phi(z) = 1 - \frac\alpha2$. On remplace $p(1-p)$ par $f(1-f)$, ou on le majore par $\frac14$.</p>`,
            etapes: [
              R`<b>Fréquence.</b> $f = \frac{${k}}{${n}} = ${ft}$ : c'est l'estimation ponctuelle de $p$. Conditions : $n \ge 30$, $nf = ${k} \ge 5$, $n(1 - f) = ${n - k} \ge 5$.`,
              R`<b>Quantile.</b> Niveau $1 - \alpha = ${dec(1 - N.al, 2)}$ : $\Phi(z) = 1 - \frac{\alpha}{2} = ${dec(1 - N.al / 2, 3)}$, d'où $z = ${zTex(z)}$.`,
              R`<b>Intervalle avec $f(1 - f)$.</b> Demi-largeur $${zTex(z)}\sqrt{\frac{${ft} \times ${nb(1 - f, 4)}}{${n}}} ${approx(hJ)}$ : $${iv(hJ)}$.`,
              R`<b>Intervalle avec $\frac14$.</b> Comme $p(1-p) \le \frac14$, la demi-largeur $\frac{z}{2\sqrt n} ${approx(hI)}$ est un peu plus grande : $${iv(hI)}$.`,
              R`<b>Bienaymé-Tchebychev.</b> $\Proba(|F_n - p| \ge \eps) \le \frac{1}{4n\eps^2} = \alpha$ pour $\eps = \frac{1}{2\sqrt{n\alpha}} ${approx(hB)}$ : $${iv(hB)}$, valable pour tout $n$ mais plus large.`,
              R`<b>Taille d'échantillon.</b> $\frac{z}{2\sqrt n} \le ${dec(e, 2)} \iff \sqrt n \ge \frac{${zTex(z)}}{${dec(2 * e, 2)}} \iff n \ge ${dec(Math.pow(z / (2 * e), 2), 1)}$ : il faut $${ML.big(BigInt(nE))}$ personnes (ou pièces) au moins.`
            ],
            retenir: R`<p>Intervalle asymptotique : $f \pm z\sqrt{\frac{f(1-f)}{n}}$ ; la largeur est en $\frac{1}{\sqrt n}$ : diviser la précision par 2 demande 4 fois plus d'observations.</p>`
          }
        };
      }
    },

    icMoyenne: {
      title: 'Intervalle de confiance pour une moyenne (σ connu)', diff: 2,
      make(r) {
        const n = r.pick([25, 36, 49, 64, 100, 144]), rn = Math.sqrt(n);
        const C = r.pick([
          () => ({ m0: 20, s: r.pick([0.4, 0.5, 0.8]), u: 'mm', txt: 'la longueur (en mm) des pièces produites par une machine réglée sur 20 mm', nom: 'la valeur de réglage 20 mm' }),
          () => ({ m0: 250, s: r.pick([2, 3, 4]), u: 'g', txt: 'la masse (en g) des paquets remplis par une machine, de masse annoncée 250 g', nom: 'la masse annoncée 250 g' }),
          () => ({ m0: 1000, s: r.pick([20, 30, 40]), u: 'h', txt: 'la durée de vie (en heures) d’ampoules annoncées pour 1000 h', nom: 'la durée annoncée 1000 h' })
        ])();
        const N = r.pick([{ al: 0.05, z: 1.96 }, { al: 0.1, z: 1.6449 }, { al: 0.01, z: 2.5758 }]), z = N.z;
        const dx = r.pick([-1.2, -0.6, 0.4, 0.9, 1.5, 2.5, -2.4]) * C.s / rn;
        const xb = Math.round((C.m0 + dx) * 1000) / 1000;
        const h = z * C.s / rn, hB = C.s / Math.sqrt(n * N.al), e = C.s / r.pick([5, 10]);
        const nE = Math.ceil(Math.pow(z * C.s / e, 2) - 1e-9), dd = x => dec(x, 3), contient = Math.abs(xb - C.m0) <= h;
        const sT = dec(C.s, Number.isInteger(C.s) ? 0 : 1), xT = nb(xb, 3);
        return {
          enonce: R`<p>On étudie ${C.txt}, d'espérance $m$ inconnue et d'écart-type connu $\sigma = ${sT}$ ${C.u}. Sur un échantillon de $${n}$ unités (mesures indépendantes), la moyenne observée est $\overline{x} = ${xT}$ ${C.u}.</p>
            <ol><li>Donner un intervalle de confiance asymptotique de $m$ au niveau ${pct(1 - N.al)}.</li><li>Cet intervalle contient-il ${C.nom} ?</li><li>Donner un intervalle de confiance au même niveau par l'inégalité de Bienaymé-Tchebychev.</li><li>Combien de mesures faudrait-il pour une demi-largeur (question 1) de $${dec(e, Number.isInteger(e) ? 0 : 2)}$ ${C.u} ?</li></ol>`,
          indication: R`<p>$\overline{X}_n \approx \mathcal N\left(m, \frac{\sigma^2}{n}\right)$ : demi-largeur $z\frac{\sigma}{\sqrt n}$ avec $z = ${zTex(z)}$.</p>`,
          correction: R`<p>1. $${zTex(z)} \times \frac{${sT}}{${rn}} ${approx(h)}$ : $m \in [${dd(xb - h)} ; ${dd(xb + h)}]$.</p>
            <p>2. ${contient ? 'Oui' : 'Non'} : $${C.m0}$ ${contient ? 'est' : 'n’est pas'} dans l'intervalle${contient ? ' ; les mesures ne contredisent pas la valeur annoncée.' : ' ; au niveau choisi, les mesures mettent en doute la valeur annoncée.'}</p>
            <p>3. $\frac{\sigma}{\sqrt{n\alpha}} = \frac{${sT}}{\sqrt{${n} \times ${dec(N.al, 2)}}} ${approx(hB)}$ : $m \in [${dd(xb - hB)} ; ${dd(xb + hB)}]$.</p>
            <p>4. $n \ge \left(\frac{${zTex(z)} \times ${sT}}{${dec(e, Number.isInteger(e) ? 0 : 2)}}\right)^2$, soit $n \ge ${ML.big(BigInt(nE))}$.</p>`,
          detail: {
            but: R`<p>Estimer une moyenne par intervalle de confiance quand l'écart-type est connu.</p>`,
            methode: R`<p>Théorème central limite : $\frac{\overline{X}_n - m}{\sigma/\sqrt n} \approx \mathcal N(0, 1)$, donc $\Proba\left(|\overline{X}_n - m| \le z\frac{\sigma}{\sqrt n}\right) \approx 1 - \alpha$ si $\Phi(z) = 1 - \frac\alpha2$.</p>`,
            etapes: [
              R`<b>Quantile.</b> Niveau ${pct(1 - N.al)} : $\Phi(z) = ${dec(1 - N.al / 2, 3)}$, $z = ${zTex(z)}$.`,
              R`<b>Demi-largeur.</b> $z\frac{\sigma}{\sqrt n} = ${zTex(z)} \times \frac{${sT}}{\sqrt{${n}}} = ${zTex(z)} \times \frac{${sT}}{${rn}} ${approx(h)}$.`,
              R`<b>Intervalle.</b> $[\overline{x} - ${dd(h)} ; \overline{x} + ${dd(h)}] = [${dd(xb - h)} ; ${dd(xb + h)}]$.`,
              R`<b>Valeur annoncée.</b> $|\overline{x} - ${C.m0}| = ${dd(Math.abs(xb - C.m0))} ${contient ? '\\le' : '\\gt'} ${dd(h)}$ : ${contient ? 'elle est dans l’intervalle' : 'elle est hors de l’intervalle'}.`,
              R`<b>Bienaymé-Tchebychev.</b> $\Proba(|\overline{X}_n - m| \ge \eps) \le \frac{\sigma^2}{n\eps^2} = \alpha$ pour $\eps = \frac{\sigma}{\sqrt{n\alpha}} ${approx(hB)}$ : intervalle $[${dd(xb - hB)} ; ${dd(xb + hB)}]$, plus large mais sans approximation.`,
              R`<b>Taille.</b> $z\frac{\sigma}{\sqrt n} \le e \iff n \ge \left(\frac{z\sigma}{e}\right)^2 ${approx(Math.pow(z * C.s / e, 2))}$ : $n = ${ML.big(BigInt(nE))}$.`
            ],
            retenir: R`<p>$\left[\overline{x} \pm z\frac{\sigma}{\sqrt n}\right]$ ; taille nécessaire $n \ge \left(\frac{z\sigma}{e}\right)^2$.</p>`
          }
        };
      }
    }
  };

  /* ------------------------------------------------------------------ */
  /* Cours                                                               */
  /* ------------------------------------------------------------------ */
  const fUnif = x => (x >= 1 && x <= 3 ? 0.5 : 0);
  /* Valeurs numériques des exemples du cours (calculées, pas recopiées) */
  const B100 = binPmf(100, 0.5), ex55 = somme(B100, 0, 55), ex50 = B100[50];
  const sArr = Math.sqrt(100 / 12), pArr = 2 * Phi(5 / sArr) - 1;
  const cours = [
    { t: 'nota', title: 'cadre', body: R`<p>$(\Omega, \mathcal A, \Proba)$ est un espace probabilisé et $X$ une variable aléatoire réelle, de fonction de répartition $F_X(x) = \Proba(X \le x)$ (chapitre 2). On rappelle que $F_X$ est croissante, continue à droite, de limites $0$ en $-\infty$ et $1$ en $+\infty$. Les intégrales sur un intervalle non borné, ou d'une fonction non bornée, sont des <strong>intégrales généralisées</strong> : limites d'intégrales sur des segments.</p>` },

    /* ================= Partie 1 ================= */
    { t: 'h', title: 'Généralités' },
    { t: 'h2', title: 'Fonctions continues par morceaux généralisées' },
    { t: 'def', body: R`<p>Soit $I$ un intervalle de $\R$ de bornes $a \lt b$ (éventuellement infinies). Une fonction $f$ est <strong>continue par morceaux généralisée</strong> sur $I$ s'il existe des points $a = a_0 \lt a_1 \lt \dots \lt a_n = b$ tels que $f$ soit <strong>continue sur chaque intervalle ouvert</strong> $]a_{i-1}, a_i[$.</p>
      <p>Contrairement aux fonctions continues par morceaux sur un segment, on n'exige <strong>pas</strong> de limites finies aux points $a_i$ : $f$ peut « exploser » au voisinage d'un point de découpage, et sa valeur en ces points n'a pas d'importance.</p>` },
    { t: 'def', title: 'intégrale', body: R`<p>Avec ces notations, on dit que $\int_I f$ <strong>converge</strong> si chacune des intégrales généralisées $\int_{a_{i-1}}^{a_i}f(t)\dd t$ converge (aux deux bornes), et l'on pose</p>
      $$\int_a^b f(t)\dd t = \sum_{i=1}^n\int_{a_{i-1}}^{a_i}f(t)\dd t.$$
      <p>(On admet que cela ne dépend pas du découpage choisi.)</p>` },
    { t: 'prop', title: 'règles de calcul', body: R`<p>Les règles des intégrales généralisées s'appliquent morceau par morceau : linéarité, relation de Chasles, positivité ; <strong>comparaison</strong> : si $0 \le f \le g$ et si $\int_I g$ converge, alors $\int_I f$ converge ; intégration par parties et changement de variable sur un segment, puis passage à la limite.</p>` },
    { t: 'rem', title: 'intégrales de référence', body: R`<p>$\int_1^{+\infty}\frac{\dd t}{t^\alpha}$ converge si et seulement si $\alpha \gt 1$ ; $\int_0^1\frac{\dd t}{t^\alpha}$ converge si et seulement si $\alpha \lt 1$ ; pour $\lambda \gt 0$, $\int_0^{+\infty}e^{-\lambda t}\dd t = \frac1\lambda$.</p>` },
    { t: 'ex', body: R`<p>$f(x) = \frac{1}{2\sqrt x}$ pour $0 \lt x \le 1$, $f(x) = 0$ sinon, est continue par morceaux généralisée sur $\R$ (découpage $-\infty \lt 0 \lt 1 \lt +\infty$), non bornée au voisinage de $0$. Pourtant $\int_{-\infty}^{+\infty}f = \int_0^1\frac{\dd x}{2\sqrt x} = \big[\sqrt x\big]_0^1 = 1$ converge.</p>` },

    { t: 'h2', title: 'Densité de probabilité' },
    { t: 'def', title: 'densité', body: R`<p>Une <strong>densité de probabilité</strong> est une fonction $f : \R \to \R$ telle que :</p>
      <ol><li>$f$ est continue par morceaux généralisée sur $\R$ ;</li><li>$f \ge 0$ (sauf éventuellement en un nombre fini de points) ;</li><li>$\displaystyle\int_{-\infty}^{+\infty}f(t)\dd t$ converge et vaut $1$.</li></ol>` },
    { t: 'rem', title: 'interprétation', body: R`<p>La probabilité d'un intervalle sera l'<strong>aire sous la densité</strong>. $f(x)$ n'est pas une probabilité : elle peut dépasser 1, et même ne pas être bornée (exemple précédent). Pour $h$ petit, $\Proba(x \le X \le x + h) \approx f(x)\,h$.</p>` },
    { t: 'ex', body: R`<p>$f(x) = 2x$ sur $[0, 1]$, $0$ ailleurs, est une densité : continue par morceaux, positive, et $\int_0^1 2x\dd x = 1$.</p>` +
      fig([figDensite(x => (x >= 0 && x <= 1 ? 2 * x : 0), -0.3, 1.3, null, { f: x => (x >= 0 && x <= 1 ? 2 * x : 0), a: 0, b: 0.5 }, 'densité 2x'), 'aire colorée : ∫ de 0 à 1/2 de 2x dx = 1/4']) },
    { t: 'ex', body: R`<p>$f(x) = \frac{c}{1 + x^2}$ : $\int_{-\infty}^{+\infty}\frac{\dd x}{1 + x^2} = \big[\arctan x\big]_{-\infty}^{+\infty} = \pi$, donc $f$ est une densité pour $c = \frac1\pi$ (loi de <strong>Cauchy</strong>).</p>` },
    { t: 'meth', title: 'montrer qu’une fonction est une densité', body: R`<ol><li>Repérer les morceaux où $f$ est continue.</li><li>Vérifier $f \ge 0$ (cela impose souvent le signe d'une constante).</li><li>Calculer $\int_{-\infty}^{+\infty}f$ en justifiant la convergence, et écrire qu'elle vaut 1.</li></ol>` },

    { t: 'h2', title: 'Variable aléatoire à densité' },
    { t: 'def', body: R`<p>$X$ est une <strong>variable à densité</strong> s'il existe une densité $f$ telle que, pour tous réels $a \le b$ :</p>
      $$\Proba(a \le X \le b) = \int_a^b f(t)\dd t.$$
      <p>On dit que $f$ est <strong>une densité de $X$</strong>.</p>` },
    { t: 'prop', body: R`<p>Si $X$ a pour densité $f$ :</p>
      <ol><li>$\Proba(X = a) = 0$ pour tout réel $a$ ;</li>
      <li>$\Proba(a \le X \le b) = \Proba(a \lt X \lt b) = \Proba(a \lt X \le b) = \Proba(a \le X \lt b) = \displaystyle\int_a^b f$ : <strong>bornes incluses ou non, même probabilité</strong> ;</li>
      <li>$\Proba(X \le b) = \displaystyle\int_{-\infty}^b f$ et $\Proba(X \ge a) = \displaystyle\int_a^{+\infty} f$.</li></ol>`,
      proof: R`<p>1. Avec $a = b$ : $\Proba(X = a) = \int_a^a f = 0$.</p>
      <p>2. Par exemple $\Proba(a \lt X \le b) = \Proba(a \le X \le b) - \Proba(X = a)$ (réunion disjointe), et $\Proba(X = a) = 0$.</p>
      <p>3. Les événements $\{-n \le X \le b\}$ croissent, de réunion $\{X \le b\}$. Par continuité croissante, $\Proba(X \le b) = \lim_n\int_{-n}^b f = \int_{-\infty}^b f$ (l'intégrale converge). De même à droite.</p>` },
    { t: 'rem', body: R`<p>Une densité de $X$ n'est pas unique : la modifier en un nombre fini de points ne change aucune intégrale. On admet que, réciproquement, <strong>pour toute densité $f$ il existe une variable aléatoire</strong> de densité $f$. Une variable discrète n'est jamais à densité, puisque $\Proba(X = x_i) \gt 0$ pour au moins une valeur $x_i$.</p>` },

    { t: 'h2', title: 'Lois usuelles' },
    { t: 'def', title: 'loi uniforme', body: R`<p>$X$ suit la <strong>loi uniforme</strong> sur $[a, b]$ ($a \lt b$), noté $X \sim \mathcal U([a, b])$, si elle a pour densité $f(x) = \dfrac{1}{b - a}$ sur $[a, b]$ et $0$ ailleurs.</p>` +
      fig([figDensite(fUnif, 0, 4, [0, 4, -0.08, 0.75], { f: fUnif, a: 1, b: 3 }, 'densité uniforme'), 'densité de U([1, 3])']) },
    { t: 'prop', body: R`<p>Si $X \sim \mathcal U([a, b])$ et $[c, d] \subset [a, b]$ : $\Proba(c \le X \le d) = \dfrac{d - c}{b - a}$ (<strong>rapport des longueurs</strong>).</p>`,
      proof: R`<p>$\int_c^d\frac{\dd t}{b - a} = \frac{d - c}{b - a}$.</p>` },
    { t: 'def', title: 'loi exponentielle', body: R`<p>$X$ suit la <strong>loi exponentielle</strong> de paramètre $\lambda \gt 0$, noté $X \sim \mathcal E(\lambda)$, si elle a pour densité $f(x) = \lambda e^{-\lambda x}$ pour $x \ge 0$ et $0$ pour $x \lt 0$.</p>` +
      fig([figDensite(x => (x < 0 ? 0 : Math.exp(-x)), -0.5, 4, null, { f: x => (x < 0 ? 0 : Math.exp(-x)), a: 1, b: 4 }, 'densité exponentielle'), 'densité de E(1) ; en couleur P(X > 1) = 1/e']) },
    { t: 'prop', body: R`<p>Si $X \sim \mathcal E(\lambda)$, pour $x \ge 0$ : $\Proba(X \gt x) = e^{-\lambda x}$, et pour $0 \le a \le b$ : $\Proba(a \lt X \le b) = e^{-\lambda a} - e^{-\lambda b}$.</p>`,
      proof: R`<p>$\int_x^{A}\lambda e^{-\lambda t}\dd t = e^{-\lambda x} - e^{-\lambda A} \to e^{-\lambda x}$ quand $A \to +\infty$. Puis $\Proba(a \lt X \le b) = \Proba(X \gt a) - \Proba(X \gt b)$.</p>` },
    { t: 'prop', title: 'absence de mémoire', body: R`<p>Si $X \sim \mathcal E(\lambda)$, pour tous $s, t \ge 0$ : $\Proba(X \gt s + t \mid X \gt s) = \Proba(X \gt t)$.</p>`,
      proof: R`<p>$\{X \gt s + t\} \subset \{X \gt s\}$, donc $\Proba(X \gt s + t \mid X \gt s) = \frac{e^{-\lambda(s + t)}}{e^{-\lambda s}} = e^{-\lambda t}$.</p>` },
    { t: 'rem', body: R`<p>La loi exponentielle modélise des <strong>durées de vie sans vieillissement</strong> (composants électroniques, désintégration radioactive) et les temps d'attente entre événements « au hasard » (appels, clients). C'est l'analogue continu de la loi géométrique, et la seule loi à densité sans mémoire (admis).</p>` },
    { t: 'def', title: 'loi normale centrée réduite', body: R`<p>$Z$ suit la <strong>loi normale centrée réduite</strong>, noté $Z \sim \mathcal N(0, 1)$, si elle a pour densité</p>
      $$\varphi(x) = \frac{1}{\sqrt{2\pi}}\,e^{-x^2/2}, \qquad x \in \R.$$
      <p>On admet l'<strong>intégrale de Gauss</strong> $\int_{-\infty}^{+\infty}e^{-x^2/2}\dd x = \sqrt{2\pi}$, qui fait de $\varphi$ une densité. On note $\Phi(x) = \Proba(Z \le x) = \int_{-\infty}^x\varphi(t)\dd t$ : cette fonction n'a pas d'expression à l'aide des fonctions usuelles, on utilise une <strong>table</strong> ou un logiciel.</p>` +
      fig([figDensite(phi, -3.5, 3.5, null, { f: phi, a: -1, b: 1 }, 'courbe en cloche'), 'φ ; en couleur P(−1 ≤ Z ≤ 1) ≈ 0,683']) },
    { t: 'prop', body: R`<ol><li>$\varphi$ est paire : $\Phi(-x) = 1 - \Phi(x)$, et $\Phi(0) = \frac12$.</li><li>$\Proba(|Z| \le x) = 2\Phi(x) - 1$ pour $x \ge 0$.</li></ol>`,
      proof: R`<p>1. Par le changement de variable $t \mapsto -t$, $\Phi(-x) = \int_x^{+\infty}\varphi = 1 - \Phi(x)$.</p>
      <p>2. $\Proba(-x \le Z \le x) = \Phi(x) - \Phi(-x) = 2\Phi(x) - 1$.</p>` },
    { t: 'meth', title: 'valeurs à connaître', body: R`<table class="t"><tr><th>$z$</th><td>$0{,}5$</td><td>$1$</td><td>$1{,}2816$</td><td>$1{,}5$</td><td>$1{,}6449$</td><td>$1{,}96$</td><td>$2$</td><td>$2{,}3263$</td><td>$2{,}5758$</td></tr>
      <tr><th>$\Phi(z)$</th><td>$0{,}6915$</td><td>$0{,}8413$</td><td>$0{,}9$</td><td>$0{,}9332$</td><td>$0{,}95$</td><td>$0{,}975$</td><td>$0{,}9772$</td><td>$0{,}99$</td><td>$0{,}995$</td></tr></table>
      <p>En particulier $\Proba(|Z| \le 1{,}96) \approx 0{,}95$ et $\Proba(|Z| \le 2{,}5758) \approx 0{,}99$. En Python : <code>from statistics import NormalDist</code> puis <code>NormalDist().cdf(z)</code> pour $\Phi(z)$ et <code>NormalDist().inv_cdf(p)</code> pour le quantile.</p>` },
    { t: 'def', title: 'loi normale', body: R`<p>$X$ suit la <strong>loi normale</strong> $\mathcal N(m, \sigma^2)$ ($m \in \R$, $\sigma \gt 0$) si elle a pour densité</p>
      $$f(x) = \frac{1}{\sigma\sqrt{2\pi}}\exp\left(-\frac{(x - m)^2}{2\sigma^2}\right), \qquad x \in \R.$$` },
    { t: 'thm', title: 'centrer, réduire', body: R`<p>$X \sim \mathcal N(m, \sigma^2) \iff Z = \dfrac{X - m}{\sigma} \sim \mathcal N(0, 1)$. Par conséquent</p>
      $$\Proba(a \le X \le b) = \Phi\left(\frac{b - m}{\sigma}\right) - \Phi\left(\frac{a - m}{\sigma}\right).$$`,
      proof: R`<p>Le changement de variable $u = \frac{t - m}{\sigma}$ donne $\int_a^b f(t)\dd t = \int_{(a - m)/\sigma}^{(b - m)/\sigma}\varphi(u)\dd u$. Ainsi, si $X \sim \mathcal N(m, \sigma^2)$ : $\Proba(\alpha \le Z \le \beta) = \Proba(m + \sigma\alpha \le X \le m + \sigma\beta) = \int_\alpha^\beta\varphi$, donc $Z \sim \mathcal N(0, 1)$. Réciproquement, si $Z \sim \mathcal N(0, 1)$ : $\Proba(a \le X \le b) = \Proba\left(\frac{a - m}{\sigma} \le Z \le \frac{b - m}{\sigma}\right) = \int_a^b f$.</p>` },
    { t: 'prop', title: 'règle 68 – 95 – 99,7', body: R`<p>Si $X \sim \mathcal N(m, \sigma^2)$ : $\Proba(|X - m| \le \sigma) \approx 0{,}683$, $\Proba(|X - m| \le 2\sigma) \approx 0{,}954$, $\Proba(|X - m| \le 3\sigma) \approx 0{,}997$.</p>`,
      proof: R`<p>$\Proba(|X - m| \le k\sigma) = \Proba(|Z| \le k) = 2\Phi(k) - 1$, avec $\Phi(1) \approx 0{,}8413$, $\Phi(2) \approx 0{,}9772$, $\Phi(3) \approx 0{,}99865$.</p>` },
    { t: 'rem', body: R`<p>La loi normale modélise les grandeurs résultant de nombreuses petites causes indépendantes (erreurs de mesure, tailles, notes) : c'est le contenu du <strong>théorème central limite</strong> (partie 2). Une variable normale peut prendre toutes les valeurs réelles, mais presque toute sa masse est dans $[m - 3\sigma, m + 3\sigma]$.</p>` },

    { t: 'h2', title: 'Fonction de répartition' },
    { t: 'prop', body: R`<p>Si $X$ a pour densité $f$, sa fonction de répartition est</p>
      $$F_X(x) = \Proba(X \le x) = \int_{-\infty}^{x}f(t)\dd t.$$
      <p>$F_X$ est <strong>continue</strong> sur $\R$, et dérivable de dérivée $F_X'(x) = f(x)$ en tout point où $f$ est continue. Pour $a \le b$ : $\Proba(a \lt X \le b) = F_X(b) - F_X(a)$.</p>`,
      proof: R`<p>La formule vient de la partie précédente. $F_X$ est une intégrale fonction de sa borne supérieure : sur chaque morceau où $f$ est continue, elle est dérivable de dérivée $f$ (théorème fondamental de l'analyse). Elle est continue en tout point car $F_X(x) - F_X(x^-) = \Proba(X = x) = 0$ (et $F_X$ est déjà continue à droite).</p>` },
    { t: 'thm', title: 'caractérisation (admis)', body: R`<p>Si $F_X$ est <strong>continue</strong> sur $\R$ et de classe $C^1$ sauf en un nombre fini de points, alors $X$ est à densité, et $f = F_X'$ (définie arbitrairement aux points exceptionnels) en est une densité.</p>` },
    { t: 'meth', title: 'trouver la loi d’une variable', body: R`<ol><li>Calculer $F_X(x) = \Proba(X \le x)$ pour <b>tout</b> réel $x$ (souvent par morceaux).</li><li>Vérifier qu'elle est continue et $C^1$ par morceaux.</li><li>Dériver : $f = F_X'$.</li></ol>` },
    { t: 'ex', body: R`<p>Pour $f(x) = 2x$ sur $[0, 1]$ : $F_X(x) = 0$ pour $x \lt 0$, $x^2$ sur $[0, 1]$, $1$ pour $x \gt 1$. Ainsi $\Proba\left(X \le \frac12\right) = \frac14$.</p>` },
    { t: 'prop', title: 'lois usuelles', body: R`<ul><li>$\mathcal U([a, b])$ : $F_X(x) = \dfrac{x - a}{b - a}$ sur $[a, b]$, $0$ avant, $1$ après.</li>
      <li>$\mathcal E(\lambda)$ : $F_X(x) = 1 - e^{-\lambda x}$ pour $x \ge 0$, $0$ pour $x \lt 0$.</li>
      <li>$\mathcal N(0, 1)$ : $F_X = \Phi$ ; $\mathcal N(m, \sigma^2)$ : $F_X(x) = \Phi\left(\dfrac{x - m}{\sigma}\right)$.</li></ul>`,
      proof: R`<p>On intègre la densité depuis $-\infty$ ; pour la loi normale, c'est le théorème « centrer, réduire ».</p>` },
    { t: 'def', title: 'médiane', body: R`<p>Une <strong>médiane</strong> de $X$ est un réel $m$ tel que $F_X(m) = \frac12$. Pour $f(x) = 2x$ sur $[0, 1]$ : $m = \frac{1}{\sqrt2}$ ; pour $\mathcal E(\lambda)$ : $m = \frac{\ln 2}{\lambda}$ (demi-vie).</p>` },
    { t: 'prop', title: 'transformation affine', body: R`<p>Si $X$ a pour densité $f_X$ et $a \neq 0$, alors $Y = aX + b$ a pour densité</p>
      $$f_Y(y) = \frac{1}{|a|}f_X\left(\frac{y - b}{a}\right).$$`,
      proof: R`<p>Si $a \gt 0$ : $F_Y(y) = \Proba\left(X \le \frac{y - b}{a}\right) = F_X\left(\frac{y - b}{a}\right)$, et on dérive. Si $a \lt 0$ : $F_Y(y) = \Proba\left(X \ge \frac{y - b}{a}\right) = 1 - F_X\left(\frac{y - b}{a}\right)$, de dérivée $-\frac1af_X\left(\frac{y-b}{a}\right) = \frac{1}{|a|}f_X\left(\frac{y-b}{a}\right)$.</p>` },
    { t: 'meth', title: 'loi de Y = g(X)', body: R`<p>On calcule $F_Y(y) = \Proba(g(X) \le y)$ en <b>résolvant l'inéquation</b> $g(X) \le y$ en $X$ (attention au sens si $g$ décroît, et aux deux antécédents si $g$ n'est pas monotone), puis on dérive.</p>` },
    { t: 'ex', body: R`<p>Si $X \sim \mathcal U([0, 1])$ et $Y = X^2$ : pour $0 \le y \le 1$, $F_Y(y) = \Proba(X \le \sqrt y) = \sqrt y$, donc $f_Y(y) = \frac{1}{2\sqrt y}$ sur $]0, 1]$ : c'est la densité non bornée du premier exemple.</p>` },
    { t: 'prop', title: 'simulation', body: R`<p>Soit $U \sim \mathcal U([0, 1])$ (fournie par les générateurs aléatoires des ordinateurs). Alors $a + (b - a)U \sim \mathcal U([a, b])$, et $-\frac1\lambda\ln U \sim \mathcal E(\lambda)$.</p>`,
      proof: R`<p>La première est une transformation affine : densité $\frac{1}{b - a}$ sur $[a, b]$. Pour la seconde, $Y = -\frac1\lambda\ln U \ge 0$ et, pour $y \ge 0$, $Y \le y \iff U \ge e^{-\lambda y}$, donc $F_Y(y) = 1 - e^{-\lambda y}$.</p>` },
    { t: 'prop', title: 'stabilité de la loi normale', body: R`<p>Si $X \sim \mathcal N(m, \sigma^2)$ et $a \neq 0$, alors $aX + b \sim \mathcal N(am + b, a^2\sigma^2)$.</p>`,
      proof: R`<p>Par la transformation affine, $f_Y(y) = \frac{1}{|a|\sigma\sqrt{2\pi}}\exp\left(-\frac{\left(\frac{y - b}{a} - m\right)^2}{2\sigma^2}\right) = \frac{1}{|a|\sigma\sqrt{2\pi}}\exp\left(-\frac{(y - (am + b))^2}{2a^2\sigma^2}\right)$.</p>` },

    { t: 'h2', title: 'Espérance' },
    { t: 'def', body: R`<p>$X$ de densité $f$ <strong>admet une espérance</strong> si $\int_{-\infty}^{+\infty}|t|f(t)\dd t$ converge ; on pose alors</p>
      $$\Esp(X) = \int_{-\infty}^{+\infty}t\,f(t)\dd t.$$` },
    { t: 'thm', title: 'théorème de transfert (admis)', body: R`<p>Si $g$ est continue par morceaux et si $\int_{-\infty}^{+\infty}|g(t)|f(t)\dd t$ converge, alors $g(X)$ admet une espérance et</p>
      $$\Esp\big(g(X)\big) = \int_{-\infty}^{+\infty}g(t)\,f(t)\dd t.$$` },
    { t: 'prop', body: R`<p>Les propriétés du cas discret restent vraies : linéarité $\Esp(aX + b) = a\Esp(X) + b$, positivité, croissance. Si $\Esp(X^2)$ existe, la <strong>variance</strong> $\Var(X) = \Esp\big((X - \Esp X)^2\big)$ vérifie $\Var(X) = \Esp(X^2) - \Esp(X)^2$ (König-Huygens) et $\Var(aX + b) = a^2\Var(X)$. L'<strong>écart-type</strong> est $\sigma(X) = \sqrt{\Var(X)}$.</p>`,
      proof: R`<p>Par transfert : $\Esp(aX + b) = \int(at + b)f(t)\dd t = a\int tf(t)\dd t + b\int f(t)\dd t = a\Esp(X) + b$. König-Huygens et la formule de $\Var(aX + b)$ s'en déduisent exactement comme dans le cas discret.</p>` },
    { t: 'ex', body: R`<p>Pour $f(x) = 2x$ sur $[0, 1]$ : $\Esp(X) = \int_0^1 2x^2\dd x = \frac23$, $\Esp(X^2) = \int_0^1 2x^3\dd x = \frac12$, donc $\Var(X) = \frac12 - \frac49 = \frac1{18}$.</p>` },
    { t: 'warn', body: R`<p>Une variable à densité peut ne pas avoir d'espérance. La loi de Cauchy, de densité $f(x) = \frac{1}{\pi(1 + x^2)}$, n'en a pas : $|x|f(x) \sim \frac{1}{\pi|x|}$ en $\pm\infty$, qui n'est pas intégrable. Bien que $f$ soit paire, on ne peut pas écrire $\Esp(X) = 0$.</p>` },
    { t: 'prop', title: 'moments des lois usuelles', body: R`<ol><li>$X \sim \mathcal U([a, b])$ : $\Esp(X) = \dfrac{a + b}{2}$, $\Var(X) = \dfrac{(b - a)^2}{12}$.</li>
      <li>$X \sim \mathcal E(\lambda)$ : $\Esp(X) = \dfrac1\lambda$, $\Var(X) = \dfrac1{\lambda^2}$.</li>
      <li>$Z \sim \mathcal N(0, 1)$ : $\Esp(Z) = 0$, $\Var(Z) = 1$.</li>
      <li>$X \sim \mathcal N(m, \sigma^2)$ : $\Esp(X) = m$, $\Var(X) = \sigma^2$ (les paramètres sont la moyenne et la <strong>variance</strong>).</li></ol>`,
      proof: R`<p>1. $\Esp(X) = \frac{1}{b-a}\int_a^b t\dd t = \frac{b^2 - a^2}{2(b - a)} = \frac{a + b}{2}$ ; $\Esp(X^2) = \frac{b^3 - a^3}{3(b - a)} = \frac{a^2 + ab + b^2}{3}$, d'où $\Var(X) = \frac{a^2 + ab + b^2}{3} - \frac{(a + b)^2}{4} = \frac{(b - a)^2}{12}$.</p>
      <p>2. Par parties : $\int_0^{A}t\lambda e^{-\lambda t}\dd t = \big[-te^{-\lambda t}\big]_0^{A} + \int_0^{A}e^{-\lambda t}\dd t \to \frac1\lambda$. De même $\Esp(X^2) = \big[-t^2e^{-\lambda t}\big]_0^{+\infty} + 2\int_0^{+\infty}te^{-\lambda t}\dd t = \frac{2}{\lambda}\Esp(X) = \frac{2}{\lambda^2}$, d'où $\Var(X) = \frac{2}{\lambda^2} - \frac{1}{\lambda^2}$.</p>
      <p>3. $t\varphi(t)$ est intégrable (dominée par $e^{-|t|}$ à l'infini) et impaire : $\Esp(Z) = 0$. Comme $\varphi'(t) = -t\varphi(t)$, par parties : $\int_{-A}^{A}t^2\varphi(t)\dd t = \big[-t\varphi(t)\big]_{-A}^{A} + \int_{-A}^{A}\varphi(t)\dd t \to 1$. Donc $\Var(Z) = \Esp(Z^2) = 1$.</p>
      <p>4. $X = m + \sigma Z$ avec $Z \sim \mathcal N(0, 1)$ : $\Esp(X) = m$, $\Var(X) = \sigma^2\Var(Z) = \sigma^2$.</p>` },
    { t: 'meth', title: 'tableau récapitulatif', body: R`<table class="t"><tr><th>loi</th><th>densité</th><th>$F_X$ ou $\Proba(X \gt x)$</th><th>$\Esp$</th><th>$\Var$</th></tr>
      <tr><td>$\mathcal U([a, b])$</td><td>$\frac1{b-a}$ sur $[a, b]$</td><td>$F(x) = \frac{x - a}{b - a}$</td><td>$\frac{a+b}2$</td><td>$\frac{(b-a)^2}{12}$</td></tr>
      <tr><td>$\mathcal E(\lambda)$</td><td>$\lambda e^{-\lambda x}$, $x \ge 0$</td><td>$\Proba(X \gt x) = e^{-\lambda x}$</td><td>$\frac1\lambda$</td><td>$\frac1{\lambda^2}$</td></tr>
      <tr><td>$\mathcal N(0, 1)$</td><td>$\frac{1}{\sqrt{2\pi}}e^{-x^2/2}$</td><td>$\Phi(x)$ (table)</td><td>$0$</td><td>$1$</td></tr>
      <tr><td>$\mathcal N(m, \sigma^2)$</td><td>$\frac{1}{\sigma\sqrt{2\pi}}e^{-\frac{(x-m)^2}{2\sigma^2}}$</td><td>$\Phi\left(\frac{x - m}{\sigma}\right)$</td><td>$m$</td><td>$\sigma^2$</td></tr></table>` },

    /* ================= Partie 2 ================= */
    { t: 'h', title: 'Théorèmes limites et applications' },
    { t: 'nota', title: 'cadre', body: R`<p>$(X_n)_{n \ge 1}$ est une suite de variables aléatoires (discrètes ou à densité) définies sur le même espace. Elles sont <strong>indépendantes</strong> si pour tout $n$ et tous intervalles $I_1, \dots, I_n$ :</p>
      $$\Proba(X_1 \in I_1, \dots, X_n \in I_n) = \Proba(X_1 \in I_1) \cdots \Proba(X_n \in I_n).$$
      <p>On admet que les résultats du chapitre 2 restent valables : linéarité de l'espérance, et $\Var(X_1 + \dots + X_n) = \Var(X_1) + \dots + \Var(X_n)$ pour des variables indépendantes. On note</p>
      $$S_n = X_1 + \dots + X_n, \qquad \overline{X}_n = \frac{S_n}{n} \quad\text{(moyenne empirique)}.$$
      <p>« <strong>i.i.d.</strong> » signifie : indépendantes et de même loi.</p>` },
    { t: 'prop', body: R`<p>Si les $X_k$ sont i.i.d., d'espérance $m$ et de variance $\sigma^2$ :</p>
      $$\Esp(S_n) = nm, \quad \Var(S_n) = n\sigma^2, \qquad \Esp(\overline{X}_n) = m, \quad \Var(\overline{X}_n) = \frac{\sigma^2}{n}.$$`,
      proof: R`<p>Linéarité de l'espérance ; additivité de la variance pour des variables indépendantes ; enfin $\Var\left(\frac{S_n}{n}\right) = \frac{1}{n^2}\Var(S_n)$.</p>` },
    { t: 'rem', body: R`<p>La moyenne empirique a la même espérance que les $X_k$, mais une variance divisée par $n$ : elle se <strong>concentre</strong> autour de $m$, avec des écarts de l'ordre de $\frac{\sigma}{\sqrt n}$. Les théorèmes qui suivent précisent cette idée.</p>` },

    { t: 'h2', title: 'Loi forte des grands nombres' },
    { t: 'thm', title: 'loi forte des grands nombres (admis)', body: R`<p>Soit $(X_n)$ une suite de variables i.i.d. admettant une espérance $m$. Alors, avec probabilité 1, la moyenne empirique converge vers $m$ :</p>
      $$\Proba\left(\overline{X}_n \xrightarrow[n \to +\infty]{} m\right) = 1.$$` },
    { t: 'rem', title: 'interprétation fréquentiste', body: R`<p>Soit $A$ un événement de probabilité $p$, observé ou non lors de répétitions indépendantes d'une expérience, et $X_k = 1$ si $A$ est réalisé à la $k$-ième répétition, $0$ sinon : $X_k \sim \mathcal B(p)$. Alors $\overline{X}_n$ est la <strong>fréquence</strong> de $A$ sur les $n$ premières répétitions, et elle converge vers $p$ presque sûrement. C'est ce qui justifie l'intuition « la probabilité est la fréquence limite ».</p>` },
    { t: 'ex', title: 'méthode de Monte-Carlo', body: R`<p>Si $U_1, U_2, \dots$ sont i.i.d. de loi $\mathcal U([0, 1])$ et $g$ continue sur $[0, 1]$, alors par transfert $\Esp(g(U_k)) = \int_0^1 g(t)\dd t$, donc</p>
      $$\frac{g(U_1) + \dots + g(U_n)}{n} \xrightarrow[n \to +\infty]{} \int_0^1 g(t)\dd t \quad\text{presque sûrement.}$$
      <p>On calcule ainsi des intégrales par simulation. Avec $g(t) = \frac{4}{1 + t^2}$, on obtient une approximation de $\pi$.</p>` },
    { t: 'warn', body: R`<p>La loi forte ne dit rien de la <strong>vitesse</strong> de convergence : elle ne permet pas de savoir quel $n$ choisir pour une précision donnée. C'est le rôle de la loi faible (avec une majoration explicite) et du théorème central limite (avec une approximation).</p>` },

    { t: 'h2', title: 'Loi faible des grands nombres' },
    { t: 'thm', title: 'inégalité de Markov', body: R`<p>Si $X \ge 0$ admet une espérance, alors pour tout $a \gt 0$ :</p>
      $$\Proba(X \ge a) \le \frac{\Esp(X)}{a}.$$`,
      proof: R`<p>Cas à densité ($f$ nulle sur $]-\infty, 0[$) : $\Esp(X) = \int_0^{+\infty}tf(t)\dd t \ge \int_a^{+\infty}tf(t)\dd t \ge a\int_a^{+\infty}f(t)\dd t = a\Proba(X \ge a)$. Le cas discret a été vu au chapitre 2 ; en général, $a\,\mathbf 1_{\{X \ge a\}} \le X$ et l'on prend l'espérance.</p>` },
    { t: 'thm', title: 'inégalité de Bienaymé-Tchebychev', body: R`<p>Si $X$ admet une variance, alors pour tout $\eps \gt 0$ :</p>
      $$\Proba\big(|X - \Esp(X)| \ge \eps\big) \le \frac{\Var(X)}{\eps^2}.$$`,
      proof: R`<p>$|X - \Esp X| \ge \eps \iff (X - \Esp X)^2 \ge \eps^2$. On applique Markov à la variable positive $(X - \Esp X)^2$, d'espérance $\Var(X)$, avec $a = \eps^2$.</p>` },
    { t: 'ex', body: R`<p>Si $X \sim \mathcal E(1)$ ($\Esp = \Var = 1$) : Bienaymé-Tchebychev donne $\Proba(|X - 1| \ge 2) \le \frac14$, alors que la valeur exacte est $\Proba(X \ge 3) = e^{-3} \approx 0{,}0498$. Ces inégalités sont <strong>universelles</strong> mais souvent <strong>larges</strong>. En prenant $\eps = k\sigma$ : $\Proba(|X - \Esp X| \ge k\sigma) \le \frac{1}{k^2}$ pour <em>toute</em> loi.</p>` },
    { t: 'thm', title: 'loi faible des grands nombres', body: R`<p>Soit $(X_n)$ une suite de variables i.i.d. d'espérance $m$ et de variance $\sigma^2$. Pour tout $\eps \gt 0$ :</p>
      $$\Proba\left(\left|\overline{X}_n - m\right| \ge \eps\right) \le \frac{\sigma^2}{n\eps^2} \xrightarrow[n \to +\infty]{} 0.$$`,
      proof: R`<p>$\Esp(\overline{X}_n) = m$ et $\Var(\overline{X}_n) = \frac{\sigma^2}{n}$ ; on applique Bienaymé-Tchebychev à $\overline{X}_n$.</p>` },
    { t: 'cor', title: 'fréquences', body: R`<p>Si $F_n$ est la fréquence d'un événement de probabilité $p$ sur $n$ répétitions indépendantes ($F_n = \overline{X}_n$ avec $X_k \sim \mathcal B(p)$, $\sigma^2 = p(1 - p)$) :</p>
      $$\Proba\big(|F_n - p| \ge \eps\big) \le \frac{p(1 - p)}{n\eps^2} \le \frac{1}{4n\eps^2}.$$`,
      proof: R`<p>La fonction $p \mapsto p(1 - p)$ atteint son maximum $\frac14$ en $p = \frac12$ (car $\frac14 - p(1 - p) = \left(p - \frac12\right)^2 \ge 0$).</p>` },
    { t: 'meth', title: 'taille d’échantillon par la loi faible', body: R`<p>Pour garantir $\Proba(|F_n - p| \ge \eps) \le \alpha$, il suffit que $\frac{1}{4n\eps^2} \le \alpha$, soit $n \ge \frac{1}{4\alpha\eps^2}$. Exemple : $\eps = 0{,}05$ et $\alpha = 0{,}05$ donnent $n \ge 2000$ lancers pour que la fréquence de « pile » soit à moins de $0{,}05$ de $\frac12$ avec probabilité au moins $0{,}95$.</p>` },
    { t: 'rem', body: R`<p>La loi faible dit que $\overline{X}_n$ converge vers $m$ <strong>en probabilité</strong> ; la loi forte, plus difficile, entraîne la loi faible (admis). L'intérêt de la loi faible est sa majoration <strong>explicite</strong>, valable pour tout $n$.</p>` },

    { t: 'h2', title: 'Théorème central limite' },
    { t: 'thm', title: 'théorème central limite (admis)', body: R`<p>Soit $(X_n)$ une suite de variables i.i.d. d'espérance $m$ et de variance $\sigma^2 \gt 0$. On pose</p>
      $$Z_n = \frac{S_n - nm}{\sigma\sqrt n} = \frac{\overline{X}_n - m}{\sigma/\sqrt n} \qquad (\text{variable centrée réduite}).$$
      <p>Alors pour tous $-\infty \le a \le b \le +\infty$ :</p>
      $$\Proba(a \le Z_n \le b) \xrightarrow[n \to +\infty]{} \Phi(b) - \Phi(a) = \int_a^b\varphi(t)\dd t.$$` },
    { t: 'rem', title: 'en pratique', body: R`<p>Quelle que soit la loi des $X_k$ (discrète ou à densité), pour $n$ « grand » (souvent $n \ge 30$) :</p>
      $$S_n \approx \mathcal N(nm, n\sigma^2), \qquad \overline{X}_n \approx \mathcal N\left(m, \frac{\sigma^2}{n}\right).$$
      <p>Cela explique l'omniprésence de la loi normale : une grandeur qui est la somme de nombreux petits effets indépendants est approximativement normale.</p>` },
    { t: 'meth', title: 'utiliser le théorème central limite', body: R`<ol><li>Écrire la grandeur comme une somme $S_n$ (ou une moyenne) de $n$ variables <b>i.i.d.</b>.</li><li>Calculer $m = \Esp(X_1)$ et $\sigma^2 = \Var(X_1)$, puis $\Esp(S_n) = nm$ et $\sigma(S_n) = \sigma\sqrt n$.</li><li><b>Centrer-réduire</b> les bornes et remplacer la loi de $Z_n$ par $\mathcal N(0, 1)$ : $\Proba(S_n \le x) \approx \Phi\left(\frac{x - nm}{\sigma\sqrt n}\right)$.</li></ol>` },
    { t: 'ex', title: 'erreurs d’arrondi', body: R`<p>On additionne $100$ nombres, chacun arrondi à l'unité ; les erreurs d'arrondi $X_k$ sont supposées i.i.d. de loi $\mathcal U\left(\left[-\frac12, \frac12\right]\right)$ : $m = 0$, $\sigma^2 = \frac1{12}$. L'erreur totale $S_{100}$ a pour écart-type $\sqrt{\frac{100}{12}} ${approx(sArr)}$, et</p>
      $$\Proba(|S_{100}| \le 5) \approx 2\Phi\left(\frac{5}{${dec(sArr, 4)}}\right) - 1 ${approx(pArr)}.$$
      <p>L'erreur totale dépasse donc rarement 5, bien qu'elle puisse en théorie atteindre 50. (Bienaymé-Tchebychev ne garantirait que $\Proba(|S_{100}| \lt 5) \ge 1 - \frac{100/12}{25} = \frac23$.)</p>` },
    { t: 'warn', body: R`<p>Le théorème central limite est un résultat <strong>asymptotique</strong> : il donne une approximation, sans majoration de l'erreur commise. Il exige une variance finie : il ne s'applique pas à la loi de Cauchy.</p>` },

    { t: 'h2', title: 'Approximation normale de la loi binomiale' },
    { t: 'thm', title: 'théorème de Moivre-Laplace', body: R`<p>Soit $S_n \sim \mathcal B(n, p)$ avec $0 \lt p \lt 1$, et $q = 1 - p$. Pour tous $a \le b$ :</p>
      $$\Proba\left(a \le \frac{S_n - np}{\sqrt{npq}} \le b\right) \xrightarrow[n \to +\infty]{} \Phi(b) - \Phi(a).$$`,
      proof: R`<p>$S_n$ a la loi de $X_1 + \dots + X_n$ avec $X_k$ i.i.d. de loi $\mathcal B(p)$ (schéma de Bernoulli), d'espérance $p$ et de variance $pq \gt 0$. On applique le théorème central limite.</p>` },
    { t: 'meth', title: 'conditions d’usage', body: R`<p>En pratique, si $n \ge 30$, $np \ge 5$ et $nq \ge 5$, on approche $\mathcal B(n, p)$ par $\mathcal N(np, npq)$ :</p>
      $$\Proba(S_n \le x) \approx \Phi\left(\frac{x - np}{\sqrt{npq}}\right).$$
      <p>Si $p$ est petit et $np$ modéré, on préfère l'approximation par la loi de Poisson $\mathcal P(np)$ (chapitre 2).</p>` +
      fig([binFig(40, 0.3, null, null, 'B(40 ; 0,3) et densité normale'), 'loi B(40 ; 0,3) (barres) et densité de N(12 ; 8,4)']) },
    { t: 'ex', body: R`<p>$S \sim \mathcal B(100, \frac12)$ : $np = 50$, $\sqrt{npq} = 5$. L'approximation directe donne $\Proba(S \le 55) \approx \Phi\left(\frac{55 - 50}{5}\right) = \Phi(1) ${approx(Phi(1))}$, alors que la valeur exacte est $${dec(ex55, 4)}$ : l'écart est de l'ordre de $0{,}02$. D'où vient-il ?</p>` },

    { t: 'h2', title: 'Amélioration de l’approximation' },
    { t: 'rem', title: 'le problème', body: R`<p>$S_n$ est à valeurs <strong>entières</strong> : $\Proba(S_n \le 55) = \Proba(S_n \lt 56)$, alors que l'approximation normale donne des valeurs différentes en $55$ et en $56$. Sur l'histogramme, la probabilité $\Proba(S_n = k)$ est l'aire d'une barre de largeur 1 <strong>centrée en $k$</strong>, qui s'étend de $k - \frac12$ à $k + \frac12$ : c'est cette aire qu'il faut comparer à l'aire sous la courbe normale.</p>` +
      fig([binFig(16, 0.5, [6, 9], [5.5, 9.5], 'correction de continuité'), 'B(16 ; 1/2) : barres 6 à 9 ≈ aire sous la courbe de 5,5 à 9,5']) },
    { t: 'prop', title: 'correction de continuité', body: R`<p>Pour $S_n \sim \mathcal B(n, p)$, $\sigma = \sqrt{npq}$ et des <strong>entiers</strong> $k \le l$ :</p>
      $$\Proba(S_n \le k) \approx \Phi\left(\frac{k + \frac12 - np}{\sigma}\right), \qquad \Proba(S_n \ge k) \approx 1 - \Phi\left(\frac{k - \frac12 - np}{\sigma}\right),$$
      $$\Proba(k \le S_n \le l) \approx \Phi\left(\frac{l + \frac12 - np}{\sigma}\right) - \Phi\left(\frac{k - \frac12 - np}{\sigma}\right).$$
      <p>En particulier $\Proba(S_n = k) \approx \Phi\left(\frac{k + \frac12 - np}{\sigma}\right) - \Phi\left(\frac{k - \frac12 - np}{\sigma}\right)$, alors que sans correction on trouverait $0$.</p>` },
    { t: 'ex', body: R`<p>Pour $S \sim \mathcal B(100, \frac12)$ :</p>
      <table class="t"><tr><th></th><th>sans correction</th><th>avec correction</th><th>valeur exacte</th></tr>
      <tr><td>$\Proba(S \le 55)$</td><td>$\Phi(1) ${approx(Phi(1))}$</td><td>$\Phi(1{,}1) ${approx(Phi(1.1))}$</td><td>$${dec(ex55, 4)}$</td></tr>
      <tr><td>$\Proba(S = 50)$</td><td>$0$</td><td>$2\Phi(0{,}1) - 1 ${approx(2 * Phi(0.1) - 1)}$</td><td>$${dec(ex50, 4)}$</td></tr></table>
      <p>La correction de continuité améliore nettement l'approximation.</p>` },
    { t: 'warn', body: R`<p>Avant d'appliquer la correction, se ramener à des inégalités <strong>larges entre entiers</strong> : $\Proba(S_n \lt k) = \Proba(S_n \le k - 1)$ et $\Proba(S_n \gt k) = \Proba(S_n \ge k + 1)$.</p>` },

    /* ================= Partie 3 ================= */
    { t: 'h', title: 'Intervalle de confiance' },
    { t: 'h2', title: 'Estimer une proportion' },
    { t: 'rem', title: 'situation', body: R`<p>On veut connaître une proportion inconnue $p$ (d'électeurs, de pièces défectueuses…), ou la probabilité inconnue d'un événement. On observe un <strong>échantillon</strong> de taille $n$ : $X_1, \dots, X_n$ i.i.d. de loi $\mathcal B(p)$ ($X_k = 1$ si le $k$-ième individu a la propriété). La <strong>fréquence</strong> $F_n = \overline{X}_n$ est l'<strong>estimateur</strong> naturel de $p$ : $\Esp(F_n) = p$, $\Var(F_n) = \frac{p(1 - p)}{n} \to 0$, et $F_n \to p$ (grands nombres). Sa valeur observée sur l'échantillon est notée $f$.</p>` },
    { t: 'def', title: 'intervalle de confiance', body: R`<p>Soit $\alpha \in\ ]0, 1[$. Un <strong>intervalle de confiance</strong> pour $p$ au <strong>niveau de confiance $1 - \alpha$</strong> (ou au risque $\alpha$) est un intervalle $I_n = [A_n, B_n]$ dont les bornes sont des variables aléatoires calculées à partir de l'échantillon, tel que</p>
      $$\Proba(p \in I_n) \ge 1 - \alpha.$$
      <p>Il est dit <strong>asymptotique</strong> si cette inégalité n'est vraie qu'à la limite : $\lim_n\Proba(p \in I_n) \ge 1 - \alpha$.</p>` },
    { t: 'warn', title: 'interprétation', body: R`<p>Ce qui est aléatoire, c'est l'<strong>intervalle</strong>, pas $p$. Une fois l'échantillon observé, on obtient un intervalle numérique $[a, b]$ qui contient $p$… ou non. « Au niveau 95 % » signifie que la méthode fournit un intervalle contenant $p$ pour environ 95 % des échantillons possibles.</p>` },
    { t: 'meth', title: 'niveaux usuels', body: R`<p>On note $z_\alpha$ le réel tel que $\Phi(z_\alpha) = 1 - \frac\alpha2$, de sorte que $\Proba(|Z| \le z_\alpha) = 1 - \alpha$ pour $Z \sim \mathcal N(0, 1)$.</p>
      <table class="t"><tr><th>niveau $1 - \alpha$</th><td>$90\,\%$</td><td>$95\,\%$</td><td>$99\,\%$</td></tr><tr><th>$z_\alpha$</th><td>$1{,}6449$</td><td>$1{,}96$</td><td>$2{,}5758$</td></tr></table>` },

    { t: 'h2', title: 'Intervalle par l’inégalité de Bienaymé-Tchebychev' },
    { t: 'thm', body: R`<p>Pour tout $n$, l'intervalle</p>
      $$I_n = \left[F_n - \frac{1}{2\sqrt{n\alpha}},\ F_n + \frac{1}{2\sqrt{n\alpha}}\right]$$
      <p>est un intervalle de confiance pour $p$ au niveau $1 - \alpha$ (non asymptotique).</p>`,
      proof: R`<p>Avec $\eps = \frac{1}{2\sqrt{n\alpha}}$, la loi faible (fréquences) donne $\Proba(|F_n - p| \ge \eps) \le \frac{1}{4n\eps^2} = \alpha$. Or $p \in I_n \iff |F_n - p| \le \eps$, donc $\Proba(p \in I_n) \ge \Proba(|F_n - p| \lt \eps) \ge 1 - \alpha$.</p>` },
    { t: 'ex', body: R`<p>$n = 1000$, $\alpha = 0{,}05$ : $\frac{1}{2\sqrt{50}} \approx 0{,}0707$. Si l'on observe $f = 0{,}52$, l'intervalle est $[0{,}449 ; 0{,}591]$. Il est garanti, mais large.</p>` },

    { t: 'h2', title: 'Intervalle asymptotique par le théorème central limite' },
    { t: 'thm', body: R`<ol><li>L'intervalle $I_n = \left[F_n - \dfrac{z_\alpha}{2\sqrt n},\ F_n + \dfrac{z_\alpha}{2\sqrt n}\right]$ est un intervalle de confiance asymptotique au niveau $1 - \alpha$.</li>
      <li>(Admis.) L'intervalle $J_n = \left[F_n - z_\alpha\sqrt{\dfrac{F_n(1 - F_n)}{n}},\ F_n + z_\alpha\sqrt{\dfrac{F_n(1 - F_n)}{n}}\right]$ l'est aussi, avec $\Proba(p \in J_n) \to 1 - \alpha$.</li></ol>`,
      proof: R`<p>1. Comme $\sqrt{p(1 - p)} \le \frac12$ : $\frac{z_\alpha}{2\sqrt n} \ge z_\alpha\frac{\sqrt{p(1 - p)}}{\sqrt n}$, donc
      $\Proba(p \in I_n) \ge \Proba\left(|F_n - p| \le z_\alpha\frac{\sqrt{p(1 - p)}}{\sqrt n}\right) = \Proba(|Z_n| \le z_\alpha)$, où $Z_n = \frac{F_n - p}{\sqrt{p(1-p)/n}}$. Par le théorème de Moivre-Laplace, $\Proba(|Z_n| \le z_\alpha) \to 2\Phi(z_\alpha) - 1 = 1 - \alpha$.</p>` },
    { t: 'rem', body: R`<p>Au niveau 95 %, $\frac{z_\alpha}{2} = 0{,}98 \approx 1$ : on retrouve l'intervalle $\left[f - \frac{1}{\sqrt n}, f + \frac{1}{\sqrt n}\right]$ du lycée. Conditions d'usage habituelles : $n \ge 30$, $nf \ge 5$ et $n(1 - f) \ge 5$.</p>` },
    { t: 'ex', title: 'sondage', body: R`<p>Sur $n = 1000$ personnes, $520$ votent pour A : $f = 0{,}52$. Au niveau 95 % : $1{,}96\sqrt{\frac{0{,}52 \times 0{,}48}{1000}} \approx 0{,}031$, d'où l'intervalle $[0{,}489 ; 0{,}551]$ (l'intervalle 1 donne presque le même). Il contient des valeurs inférieures à $0{,}5$ : le sondage ne permet pas d'affirmer que A est majoritaire.</p>` },
    { t: 'meth', title: 'taille d’échantillon', body: R`<p>L'intervalle 1 a pour demi-largeur $e = \frac{z_\alpha}{2\sqrt n}$. Pour obtenir une précision $e$ donnée : $n \ge \left(\frac{z_\alpha}{2e}\right)^2$. Exemple : $e = 0{,}01$ à 95 % demande $n \ge 98^2 = 9604$. <strong>Diviser la largeur par 2 demande 4 fois plus d'observations.</strong></p>` },

    { t: 'h2', title: 'Estimer une moyenne' },
    { t: 'thm', body: R`<p>Soit $X_1, \dots, X_n$ i.i.d. d'espérance $m$ inconnue et de variance $\sigma^2$ <strong>connue</strong>. Alors</p>
      $$\left[\overline{X}_n - z_\alpha\frac{\sigma}{\sqrt n},\ \overline{X}_n + z_\alpha\frac{\sigma}{\sqrt n}\right]$$
      <p>est un intervalle de confiance asymptotique pour $m$ au niveau $1 - \alpha$ ; l'intervalle $\left[\overline{X}_n - \frac{\sigma}{\sqrt{n\alpha}}, \overline{X}_n + \frac{\sigma}{\sqrt{n\alpha}}\right]$ en est un pour tout $n$.</p>`,
      proof: R`<p>$m$ est dans le premier intervalle si et seulement si $\left|\frac{\overline{X}_n - m}{\sigma/\sqrt n}\right| \le z_\alpha$, de probabilité tendant vers $2\Phi(z_\alpha) - 1 = 1 - \alpha$ (théorème central limite). Pour le second, Bienaymé-Tchebychev avec $\eps = \frac{\sigma}{\sqrt{n\alpha}}$ : $\Proba(|\overline{X}_n - m| \ge \eps) \le \frac{\sigma^2}{n\eps^2} = \alpha$.</p>` },
    { t: 'rem', body: R`<p>Si les $X_k$ sont de loi normale, $\overline{X}_n$ est exactement de loi $\mathcal N\left(m, \frac{\sigma^2}{n}\right)$ (admis) et le premier intervalle est exact. Si $\sigma$ est inconnu et $n$ grand, on le remplace par l'écart-type observé sur l'échantillon (admis).</p>` },
    { t: 'ex', body: R`<p>Une machine produit des pièces de longueur d'écart-type connu $\sigma = 0{,}5$ mm. Sur $64$ pièces, la longueur moyenne est $20{,}12$ mm. Au niveau 95 % : $1{,}96 \times \frac{0{,}5}{8} = 0{,}1225$, d'où l'intervalle $[19{,}9975 ; 20{,}2425]$ : il contient la valeur nominale $20$ mm, les mesures ne contredisent donc pas le réglage.</p>` }
  ];

  /* ------------------------------------------------------------------ */
  /* Fiche                                                               */
  /* ------------------------------------------------------------------ */
  const fiche = [
    { part: '1. Généralités' },
    { k: 'def', t: 'Continue par morceaux généralisée',
      concl: [R`Continue sur chaque $]a_{i-1}, a_i[$ (nombre <u>fini</u> de morceaux)`, R`Limites aux $a_i$ <u>non exigées</u> ; $\int_I f$ converge si chaque $\int_{a_{i-1}}^{a_i}f$ converge`] },
    { k: 'def', t: 'Densité', prio: true,
      concl: [R`$f$ continue par morceaux généralisée, $f \ge 0$`, R`<u>$\int_{-\infty}^{+\infty}f = 1$</u>`] },
    { k: 'def', t: 'Variable à densité', prio: true,
      concl: [R`$\Proba(a \le X \le b) = \int_a^b f$`, R`<u>$\Proba(X = a) = 0$</u> : bornes incluses ou non, même probabilité`] },
    { k: 'form', t: 'Uniforme $\\mathcal U([a, b])$',
      concl: [R`$f = \frac1{b - a}$ sur $[a, b]$ ; probabilité = <u>rapport de longueurs</u>`, R`$\Esp = \frac{a + b}{2}$, $\Var = \frac{(b - a)^2}{12}$`] },
    { k: 'form', t: 'Exponentielle $\\mathcal E(\\lambda)$', prio: true,
      concl: [R`$f(x) = \lambda e^{-\lambda x}$ ($x \ge 0$) ; <u>$\Proba(X \gt x) = e^{-\lambda x}$</u>`, R`$\Esp = \frac1\lambda$, $\Var = \frac1{\lambda^2}$, médiane $\frac{\ln 2}{\lambda}$`, R`Sans mémoire : $\Proba(X \gt s + t \mid X \gt s) = \Proba(X \gt t)$`] },
    { k: 'form', t: 'Normale centrée réduite', prio: true,
      concl: [R`$\varphi(x) = \frac1{\sqrt{2\pi}}e^{-x^2/2}$, $\Esp = 0$, $\Var = 1$`, R`<u>$\Phi(-x) = 1 - \Phi(x)$</u> ; $\Proba(|Z| \le x) = 2\Phi(x) - 1$`, R`$\Phi(1{,}96) \approx 0{,}975$, $\Phi(1{,}6449) \approx 0{,}95$`] },
    { k: 'thm', t: 'Normale $\\mathcal N(m, \\sigma^2)$', prio: true,
      concl: [R`<u>$Z = \frac{X - m}{\sigma} \sim \mathcal N(0, 1)$</u> ; $\Esp = m$, $\Var = \sigma^2$`, R`$\Proba(a \le X \le b) = \Phi\left(\frac{b - m}{\sigma}\right) - \Phi\left(\frac{a - m}{\sigma}\right)$`, R`68 % à $\pm\sigma$, 95 % à $\pm2\sigma$, 99,7 % à $\pm3\sigma$`] },
    { k: 'prop', t: 'Fonction de répartition',
      concl: [R`$F_X(x) = \int_{-\infty}^x f$, <u>continue</u> ; $F_X' = f$ là où $f$ est continue`, R`$\Proba(a \lt X \le b) = F_X(b) - F_X(a)$`] },
    { k: 'thm', t: 'Reconnaître une densité',
      hyp: R`$F_X$ <u>continue</u>, $C^1$ sauf en un nombre fini de points`,
      concl: [R`$X$ à densité, $f = F_X'$`] },
    { k: 'meth', t: 'Loi de $Y = g(X)$',
      concl: [R`Calculer <u>$F_Y(y) = \Proba(g(X) \le y)$</u> en résolvant l'inéquation`, R`Puis dériver`, R`Affine : $f_Y(y) = \frac1{|a|}f_X\left(\frac{y - b}{a}\right)$`] },
    { k: 'def', t: 'Espérance, variance',
      concl: [R`$\Esp(X) = \int t f(t)\dd t$ (si <u>absolument convergente</u>)`, R`Transfert : $\Esp(g(X)) = \int g(t)f(t)\dd t$`, R`$\Var(X) = \Esp(X^2) - \Esp(X)^2$`] },
    { k: 'warn', t: 'Pièges',
      concl: [R`$f(x)$ n'est pas une probabilité (peut dépasser 1)`, R`$\mathcal N(m, \sigma^2)$ : le second paramètre est la <u>variance</u>`, R`$F_X$ doit être écrite sur <u>tout</u> $\R$`] },
    { part: '2. Théorèmes limites et applications' },
    { k: 'prop', t: 'Somme et moyenne i.i.d.',
      hyp: R`$X_1, \dots, X_n$ <u>i.i.d.</u>, espérance $m$, variance $\sigma^2$`,
      concl: [R`$\Esp(S_n) = nm$, $\Var(S_n) = n\sigma^2$`, R`$\Esp(\overline{X}_n) = m$, <u>$\Var(\overline{X}_n) = \frac{\sigma^2}{n}$</u>`] },
    { k: 'thm', t: 'Loi forte des grands nombres',
      hyp: R`$(X_n)$ i.i.d., d'espérance $m$`,
      concl: [R`<u>$\overline{X}_n \to m$ avec probabilité 1</u>`, R`Fréquence d'un événement $\to$ sa probabilité ; Monte-Carlo`] },
    { k: 'thm', t: 'Markov, Bienaymé-Tchebychev', prio: true,
      concl: [R`$X \ge 0$ : $\Proba(X \ge a) \le \frac{\Esp(X)}{a}$`, R`<u>$\Proba(|X - \Esp X| \ge \eps) \le \frac{\Var(X)}{\eps^2}$</u>`] },
    { k: 'thm', t: 'Loi faible des grands nombres', prio: true,
      hyp: R`$(X_n)$ i.i.d., espérance $m$, variance $\sigma^2$`,
      concl: [R`<u>$\Proba(|\overline{X}_n - m| \ge \eps) \le \frac{\sigma^2}{n\eps^2}$</u>`, R`Fréquences : $\Proba(|F_n - p| \ge \eps) \le \frac{1}{4n\eps^2}$`] },
    { k: 'thm', t: 'Théorème central limite', prio: true,
      hyp: R`$(X_n)$ i.i.d., espérance $m$, variance $\sigma^2 \gt 0$`,
      concl: [R`<u>$\Proba\left(a \le \frac{S_n - nm}{\sigma\sqrt n} \le b\right) \to \Phi(b) - \Phi(a)$</u>`, R`$S_n \approx \mathcal N(nm, n\sigma^2)$, $\overline{X}_n \approx \mathcal N\left(m, \frac{\sigma^2}{n}\right)$`] },
    { k: 'thm', t: 'Moivre-Laplace',
      hyp: R`$S_n \sim \mathcal B(n, p)$ ; en pratique <u>$n \ge 30$, $np \ge 5$, $nq \ge 5$</u>`,
      concl: [R`$\mathcal B(n, p) \approx \mathcal N(np, npq)$`] },
    { k: 'form', t: 'Correction de continuité', prio: true,
      concl: [R`<u>$\Proba(S_n \le k) \approx \Phi\left(\frac{k + \frac12 - np}{\sqrt{npq}}\right)$</u>`, R`$\Proba(k \le S_n \le l) \approx \Phi\left(\frac{l + \frac12 - np}{\sqrt{npq}}\right) - \Phi\left(\frac{k - \frac12 - np}{\sqrt{npq}}\right)$`, R`D'abord : $\Proba(S_n \lt k) = \Proba(S_n \le k - 1)$`] },
    { part: '3. Intervalle de confiance' },
    { k: 'def', t: 'Intervalle de confiance',
      concl: [R`Bornes aléatoires, <u>$\Proba(p \in I_n) \ge 1 - \alpha$</u> (asymptotique : à la limite)`, R`$\Phi(z_\alpha) = 1 - \frac\alpha2$ : $z = 1{,}6449$ (90 %), <u>$1{,}96$ (95 %)</u>, $2{,}5758$ (99 %)`] },
    { k: 'form', t: 'Proportion', prio: true,
      concl: [R`TCL : <u>$\left[f \pm z_\alpha\sqrt{\frac{f(1 - f)}{n}}\right]$</u> ou $\left[f \pm \frac{z_\alpha}{2\sqrt n}\right]$`, R`Bienaymé-Tchebychev : $\left[f \pm \frac{1}{2\sqrt{n\alpha}}\right]$ (tout $n$)`, R`Précision $e$ : $n \ge \left(\frac{z_\alpha}{2e}\right)^2$`] },
    { k: 'form', t: 'Moyenne ($\\sigma$ connu)',
      concl: [R`$\left[\overline{x} \pm z_\alpha\frac{\sigma}{\sqrt n}\right]$`] },
    { k: 'warn', t: 'Interprétation',
      concl: [R`C'est l'<u>intervalle</u> qui est aléatoire, pas $p$`, R`Largeur en $\frac{1}{\sqrt n}$ : précision $\div 2$ ⇒ $n \times 4$`] }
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
    },
    /* ---------------- Partie 2 : théorèmes limites ---------------- */
    {
      id: 'inegalites-expo', title: 'Markov, Bienaymé-Tchebychev et valeur exacte', diff: 1, gen: 'grandsNombres',
      enonce: R`<p>Soit $X \sim \mathcal E(1)$.</p><ol><li>Majorer $\Proba(X \ge 3)$ par l'inégalité de Markov, puis comparer à la valeur exacte.</li><li>Majorer $\Proba(|X - 1| \ge 2)$ par l'inégalité de Bienaymé-Tchebychev, puis comparer.</li><li>Pour $t \ge 1$, calculer $\Proba(|X - 1| \ge t)$ et comparer à la majoration $\frac{1}{t^2}$.</li></ol>`,
      correction: R`<p>1. $\Proba(X \ge 3) \le \frac{\Esp(X)}{3} = \frac13$ ; exact : $e^{-3} ${approx(Math.exp(-3))}$.</p>
        <p>2. $\Var(X) = 1$ : $\Proba(|X - 1| \ge 2) \le \frac14$ ; exact : $|X - 1| \ge 2 \iff X \ge 3$ (car $X \le -1$ est impossible), soit $e^{-3}$.</p>
        <p>3. Pour $t \ge 1$, $X \le 1 - t \le 0$ est de probabilité nulle, donc $\Proba(|X - 1| \ge t) = \Proba(X \ge 1 + t) = e^{-(1 + t)}$, qui décroît bien plus vite que $\frac1{t^2}$.</p>`,
      detail: {
        but: R`<p>Mesurer la qualité des majorations de Markov et Bienaymé-Tchebychev sur un exemple.</p>`,
        methode: R`<p>Markov : $\Proba(X \ge a) \le \frac{\Esp(X)}{a}$ ($X \ge 0$). Bienaymé-Tchebychev : $\Proba(|X - \Esp X| \ge \eps) \le \frac{\Var X}{\eps^2}$. Valeur exacte : $\Proba(X \ge x) = e^{-x}$.</p>`,
        etapes: [
          R`<b>Moments.</b> $X \sim \mathcal E(1)$ : $\Esp(X) = 1$, $\Var(X) = 1$, et $X \ge 0$.`,
          R`<b>Markov.</b> $\Proba(X \ge 3) \le \frac13 \approx 0{,}333$, alors que $\Proba(X \ge 3) = e^{-3} \approx 0{,}0498$ : majoration environ 7 fois trop grande.`,
          R`<b>Bienaymé-Tchebychev.</b> $\Proba(|X - 1| \ge 2) \le \frac{1}{2^2} = \frac14$.`,
          R`<b>Valeur exacte.</b> $|X - 1| \ge 2 \iff X \ge 3$ ou $X \le -1$ ; le second cas est impossible, donc $\Proba(|X - 1| \ge 2) = e^{-3} \approx 0{,}0498$.`,
          R`<b>Cas général.</b> Pour $t \ge 1$ : $\Proba(|X - 1| \ge t) = e^{-(1+t)}$. Par exemple pour $t = 5$ : $e^{-6} \approx 0{,}0025$ contre $\frac1{25} = 0{,}04$.`
        ],
        retenir: R`<p>Ces inégalités sont valables pour <b>toutes</b> les lois, d'où leur intérêt… et leur faiblesse : sur une loi précise, elles sont souvent très larges.</p>`
      }
    },
    {
      id: 'piece-lfgn', title: 'Combien de lancers ?', diff: 1, gen: 'grandsNombres',
      enonce: R`<p>On lance $n$ fois une pièce équilibrée et l'on note $F_n$ la fréquence de « pile ».</p><ol><li>Déterminer $n$ pour que, d'après l'inégalité de Bienaymé-Tchebychev, $\Proba\left(\left|F_n - \frac12\right| \ge 0{,}05\right) \le 0{,}05$.</li><li>Même question à l'aide du théorème central limite (approximation).</li><li>Que dit la loi forte des grands nombres ?</li></ol>`,
      correction: R`<p>1. $\Var(F_n) = \frac{1}{4n}$, donc $\Proba(|F_n - \frac12| \ge 0{,}05) \le \frac{1}{4n \times 0{,}0025} = \frac{100}{n} \le 0{,}05$ dès que $n \ge 2000$.</p>
        <p>2. $\Proba(|F_n - \frac12| \lt 0{,}05) \approx 2\Phi(0{,}05 \times 2\sqrt n) - 1 \ge 0{,}95 \iff 0{,}1\sqrt n \ge 1{,}96 \iff n \ge 384{,}16$ : $n = 385$ suffit (approximativement).</p>
        <p>3. Presque sûrement, $F_n \to \frac12$ ; mais elle ne donne aucune valeur de $n$.</p>`,
      detail: {
        but: R`<p>Comparer les tailles d'échantillon données par la loi faible et par le TCL.</p>`,
        methode: R`<p>Loi faible : $\Proba(|F_n - p| \ge \eps) \le \frac{p(1-p)}{n\eps^2}$. TCL : $\frac{F_n - p}{\sqrt{p(1-p)/n}} \approx \mathcal N(0, 1)$.</p>`,
        etapes: [
          R`<b>Modèle.</b> $F_n = \overline{X}_n$ avec $X_k$ i.i.d. de loi $\mathcal B(\frac12)$ : $\Esp(F_n) = \frac12$, $\Var(F_n) = \frac{1/4}{n}$.`,
          R`<b>Bienaymé-Tchebychev.</b> $\Proba(|F_n - \frac12| \ge 0{,}05) \le \frac{1}{4n(0{,}05)^2} = \frac{100}{n}$ ; il suffit que $\frac{100}{n} \le 0{,}05$, soit $n \ge 2000$.`,
          R`<b>TCL.</b> $\sigma(F_n) = \frac{1}{2\sqrt n}$, donc $\Proba(|F_n - \frac12| \lt 0{,}05) \approx 2\Phi\left(\frac{0{,}05}{1/(2\sqrt n)}\right) - 1 = 2\Phi(0{,}1\sqrt n) - 1$.`,
          R`<b>Résolution.</b> $2\Phi(0{,}1\sqrt n) - 1 \ge 0{,}95 \iff \Phi(0{,}1\sqrt n) \ge 0{,}975 \iff 0{,}1\sqrt n \ge 1{,}96 \iff n \ge 384{,}16$.`,
          R`<b>Loi forte.</b> Elle assure la convergence presque sûre de $F_n$ vers $\frac12$, sans vitesse : elle ne permet pas de choisir $n$.`
        ],
        retenir: R`<p>Bienaymé-Tchebychev : garantie certaine mais pessimiste ($2000$) ; TCL : approximation plus réaliste ($385$).</p>`
      }
    },
    {
      id: 'monte-carlo', title: 'Calculer π par Monte-Carlo', diff: 3, gen: 'grandsNombres',
      enonce: R`<p>Soit $(U_k)$ une suite de variables i.i.d. de loi $\mathcal U([0, 1])$ et $Y_k = \dfrac{4}{1 + U_k^2}$.</p><ol><li>Calculer $\Esp(Y_k)$. Que dit la loi forte des grands nombres sur $\overline{Y}_n$ ?</li><li>Calculer $\Var(Y_k)$, sachant que $\displaystyle\int_0^1\frac{\dd x}{(1 + x^2)^2} = \frac14 + \frac\pi8$.</li><li>Quel $n$ garantit, par Bienaymé-Tchebychev, $\Proba(|\overline{Y}_n - \pi| \ge 0{,}01) \le 0{,}05$ ? Et approximativement, par le TCL ?</li></ol>`,
      correction: R`<p>1. Par transfert, $\Esp(Y_k) = \int_0^1\frac{4}{1 + x^2}\dd x = 4\arctan 1 = \pi$ ; donc $\overline{Y}_n \to \pi$ presque sûrement.</p>
        <p>2. $\Esp(Y_k^2) = 16\left(\frac14 + \frac\pi8\right) = 4 + 2\pi$, d'où $\Var(Y_k) = 4 + 2\pi - \pi^2 ${approx(4 + 2 * Math.PI - Math.PI * Math.PI)}$.</p>
        <p>3. Bienaymé-Tchebychev : $\frac{\Var(Y_1)}{n \times 0{,}01^2} \le 0{,}05 \iff n \ge ${ML.big(BigInt(Math.ceil((4 + 2 * Math.PI - Math.PI * Math.PI) / 5e-6)))}$. TCL : $0{,}01\sqrt n \ge 1{,}96\,\sigma$ donne $n \ge ${ML.big(BigInt(Math.ceil(1.96 * 1.96 * (4 + 2 * Math.PI - Math.PI * Math.PI) / 1e-4)))}$.</p>`,
      detail: {
        but: R`<p>Approcher une intégrale par simulation et dimensionner la simulation.</p>`,
        methode: R`<p>Transfert : $\Esp(g(U)) = \int_0^1 g$. Loi forte pour la convergence ; Bienaymé-Tchebychev ou TCL pour la précision.</p>`,
        etapes: [
          R`<b>Espérance.</b> $\Esp(Y_k) = \int_0^1\frac{4}{1 + x^2}\cdot 1\dd x = 4[\arctan x]_0^1 = 4 \times \frac\pi4 = \pi$.`,
          R`<b>Loi forte.</b> Les $Y_k$ sont i.i.d. (fonctions des $U_k$) et bornées : $\overline{Y}_n = \frac1n\sum_{k=1}^n\frac{4}{1 + U_k^2} \to \pi$ presque sûrement. En simulant des nombres au hasard, on calcule $\pi$ !`,
          R`<b>Intégrale donnée.</b> (Vérification : $\left(\frac{x}{1+x^2}\right)' = \frac{2}{(1+x^2)^2} - \frac{1}{1+x^2}$, donc $\int_0^1\frac{\dd x}{(1+x^2)^2} = \frac12\left(\frac12 + \frac\pi4\right)$.)`,
          R`<b>Variance.</b> $\Esp(Y_k^2) = \int_0^1\frac{16}{(1 + x^2)^2}\dd x = 4 + 2\pi$, donc $\sigma^2 = 4 + 2\pi - \pi^2 ${approx(4 + 2 * Math.PI - Math.PI * Math.PI)}$.`,
          R`<b>Bienaymé-Tchebychev.</b> $\Proba(|\overline{Y}_n - \pi| \ge 0{,}01) \le \frac{\sigma^2}{n \times 10^{-4}} \le 0{,}05 \iff n \ge \frac{\sigma^2}{5 \times 10^{-6}}$, soit environ $83\,000$ tirages.`,
          R`<b>TCL.</b> $\Proba(|\overline{Y}_n - \pi| \lt 0{,}01) \approx 2\Phi\left(\frac{0{,}01\sqrt n}{\sigma}\right) - 1 \ge 0{,}95 \iff n \ge \left(\frac{1{,}96\,\sigma}{0{,}01}\right)^2$, soit environ $16\,000$ tirages.`
        ],
        retenir: R`<p>Monte-Carlo : précision en $\frac{\sigma}{\sqrt n}$. Gagner une décimale coûte 100 fois plus de tirages.</p>`
      }
    },
    {
      id: 'arrondis', title: 'Cumul d’erreurs d’arrondi', diff: 2, gen: 'tcl',
      enonce: R`<p>On additionne $n$ nombres réels après les avoir arrondis à l'entier le plus proche. On suppose les erreurs d'arrondi $X_1, \dots, X_n$ i.i.d. de loi $\mathcal U\left(\left[-\frac12, \frac12\right]\right)$, et l'on note $S_n$ l'erreur totale.</p><ol><li>Calculer $\Esp(S_n)$ et $\Var(S_n)$.</li><li>Pour $n = 100$, estimer $\Proba(|S_{100}| \le 5)$ par le TCL, puis minorer cette probabilité par Bienaymé-Tchebychev.</li><li>Combien de nombres peut-on additionner pour que l'erreur totale reste inférieure à 5 en valeur absolue avec une probabilité d'environ $0{,}95$ ?</li></ol>`,
      correction: R`<p>1. $\Esp(X_k) = 0$, $\Var(X_k) = \frac1{12}$, donc $\Esp(S_n) = 0$ et $\Var(S_n) = \frac{n}{12}$.</p>
        <p>2. $\sigma(S_{100}) = \sqrt{\frac{100}{12}} ${approx(Math.sqrt(100 / 12))}$ ; $\Proba(|S_{100}| \le 5) \approx 2\Phi(${dec(5 / Math.sqrt(100 / 12), 4)}) - 1 ${approx(2 * Phi(5 / Math.sqrt(100 / 12)) - 1)}$. Bienaymé-Tchebychev : $\Proba(|S_{100}| \ge 5) \le \frac{100/12}{25} = \frac13$, donc $\Proba(|S_{100}| \lt 5) \ge \frac23$.</p>
        <p>3. $\frac{5}{\sqrt{n/12}} \ge 1{,}96 \iff n \le 12\left(\frac{5}{1{,}96}\right)^2 ${approx(12 * Math.pow(5 / 1.96, 2))}$ : au plus $${Math.floor(12 * Math.pow(5 / 1.96, 2))}$ nombres.</p>`,
      detail: {
        but: R`<p>Appliquer le théorème central limite à une somme d'erreurs uniformes.</p>`,
        methode: R`<p>$S_n \approx \mathcal N\left(0, \frac{n}{12}\right)$ ; $\Proba(|S_n| \le c) \approx 2\Phi\left(\frac{c}{\sigma(S_n)}\right) - 1$.</p>`,
        etapes: [
          R`<b>Moments.</b> Pour $\mathcal U([a, b])$ : $\Esp = \frac{a+b}{2} = 0$, $\Var = \frac{(b-a)^2}{12} = \frac1{12}$. Par linéarité et indépendance : $\Esp(S_n) = 0$, $\Var(S_n) = \frac{n}{12}$.`,
          R`<b>TCL pour $n = 100$.</b> $\frac{S_{100}}{\sqrt{100/12}} \approx \mathcal N(0, 1)$ et $\frac{5}{\sqrt{100/12}} ${approx(5 / Math.sqrt(100 / 12))}$, d'où $\Proba(|S_{100}| \le 5) \approx 2\Phi(${dec(5 / Math.sqrt(100 / 12), 2)}) - 1 ${approx(2 * Phi(5 / Math.sqrt(100 / 12)) - 1)}$.`,
          R`<b>Bienaymé-Tchebychev.</b> $\Proba(|S_{100}| \ge 5) \le \frac{\Var(S_{100})}{5^2} = \frac{1}{3}$ : on ne garantit que $\frac23$.`,
          R`<b>Valeur maximale de $n$.</b> On veut $2\Phi\left(\frac{5}{\sqrt{n/12}}\right) - 1 \ge 0{,}95$, soit $\frac{5}{\sqrt{n/12}} \ge 1{,}96$, donc $n \le 12 \times \left(\frac{5}{1{,}96}\right)^2 ${approx(12 * Math.pow(5 / 1.96, 2))}$.`,
          R`<b>Conclusion.</b> On peut additionner au plus $${Math.floor(12 * Math.pow(5 / 1.96, 2))}$ nombres. L'erreur totale croît comme $\sqrt n$, pas comme $n$ : les erreurs se compensent en partie.`
        ],
        retenir: R`<p>L'écart-type d'une somme de $n$ erreurs indépendantes est proportionnel à $\sqrt n$.</p>`
      }
    },
    {
      id: 'guichet', title: 'File d’attente à un guichet', diff: 2, gen: 'tcl',
      enonce: R`<p>Les durées de service $X_1, X_2, \dots$ (en minutes) des clients d'un guichet sont i.i.d. de loi exponentielle de moyenne $2$ minutes.</p><ol><li>On sert $50$ clients ; estimer la probabilité que le service total dure plus de $2$ heures.</li><li>Le guichet est ouvert $2$ heures. Combien de rendez-vous peut-on fixer au maximum pour que tous soient servis avec une probabilité d'au moins $0{,}95$ (environ) ?</li></ol>`,
      correction: R`<p>1. $\Esp(S_{50}) = 100$, $\sigma(S_{50}) = 2\sqrt{50} ${approx(2 * Math.sqrt(50))}$ ; $\Proba(S_{50} \gt 120) \approx 1 - \Phi\left(\frac{20}{${dec(2 * Math.sqrt(50), 4)}}\right) ${approx(1 - Phi(20 / (2 * Math.sqrt(50))))}$.</p>
        <p>2. On veut $\Phi\left(\frac{120 - 2n}{2\sqrt n}\right) \ge 0{,}95$, soit $n + 1{,}6449\sqrt n \le 60$ : $\sqrt n \le ${dec((-1.6449 + Math.sqrt(1.6449 * 1.6449 + 240)) / 2, 4)}$, donc au plus $${Math.floor(Math.pow((-1.6449 + Math.sqrt(1.6449 * 1.6449 + 240)) / 2, 2))}$ rendez-vous.</p>`,
      detail: {
        but: R`<p>Utiliser le TCL pour une somme de durées exponentielles, puis l'inverser pour dimensionner.</p>`,
        methode: R`<p>$S_n \approx \mathcal N(nm, n\sigma^2)$ ; pour $\mathcal E(\lambda)$, $m = \sigma = \frac1\lambda$.</p>`,
        etapes: [
          R`<b>Moments.</b> Moyenne $2$ : $\lambda = \frac12$, $m = 2$, $\sigma = 2$. Donc $\Esp(S_n) = 2n$, $\sigma(S_n) = 2\sqrt n$.`,
          R`<b>Question 1.</b> $n = 50$ : $\Esp(S_{50}) = 100$ min, $\sigma(S_{50}) = 2\sqrt{50} ${approx(2 * Math.sqrt(50))}$. $\Proba(S_{50} \gt 120) \approx 1 - \Phi\left(\frac{120 - 100}{${dec(2 * Math.sqrt(50), 4)}}\right) = 1 - \Phi(${dec(20 / (2 * Math.sqrt(50)), 4)}) ${approx(1 - Phi(20 / (2 * Math.sqrt(50))))}$.`,
          R`<b>Question 2 : traduction.</b> $\Proba(S_n \le 120) \approx \Phi\left(\frac{120 - 2n}{2\sqrt n}\right) \ge 0{,}95 \iff \frac{120 - 2n}{2\sqrt n} \ge 1{,}6449 \iff n + 1{,}6449\sqrt n - 60 \le 0$.`,
          R`<b>Résolution.</b> Avec $x = \sqrt n$ : $x^2 + 1{,}6449x - 60 \le 0 \iff x \le \frac{-1{,}6449 + \sqrt{1{,}6449^2 + 240}}{2} ${approx((-1.6449 + Math.sqrt(1.6449 * 1.6449 + 240)) / 2)}$, soit $n \le ${dec(Math.pow((-1.6449 + Math.sqrt(1.6449 * 1.6449 + 240)) / 2, 2), 2)}$.`,
          R`<b>Conclusion.</b> Au plus $${Math.floor(Math.pow((-1.6449 + Math.sqrt(1.6449 * 1.6449 + 240)) / 2, 2))}$ rendez-vous, alors que $60$ « tiendraient en moyenne » : il faut une marge pour absorber les fluctuations.`
        ],
        retenir: R`<p>Dimensionner avec le TCL : la marge de sécurité est de l'ordre de $z\,\sigma\sqrt n$.</p>`
      }
    },
    (() => {
      const P = binPmf(600, 1 / 6), ex = somme(P, 90, 110), s = Math.sqrt(250 / 3);
      return {
        id: 'des-600', title: '600 lancers de dé', diff: 2, gen: 'moivre',
        enonce: R`<p>On lance $600$ fois un dé équilibré ; $S$ est le nombre de « 6 ».</p><ol><li>Minorer $\Proba(90 \le S \le 110)$ par l'inégalité de Bienaymé-Tchebychev.</li><li>Estimer cette probabilité par l'approximation normale, sans puis avec correction de continuité.</li><li>La valeur exacte est $${dec(ex, 4)}$. Conclure.</li></ol>`,
        correction: R`<p>$S \sim \mathcal B(600, \frac16)$, $\Esp(S) = 100$, $\Var(S) = \frac{250}{3}$, $\sigma ${approx(s)}$.</p>
          <p>1. $\{90 \le S \le 110\} = \{|S - 100| \lt 11\}$ ; $\Proba(|S - 100| \ge 11) \le \frac{250/3}{121} ${approx(250 / 3 / 121)}$, donc $\Proba(90 \le S \le 110) \ge ${dec(1 - 250 / 3 / 121, 4)}$.</p>
          <p>2. Sans correction : $2\Phi\left(\frac{10}{\sigma}\right) - 1 ${approx(2 * Phi(10 / s) - 1)}$ ; avec : $2\Phi\left(\frac{10{,}5}{\sigma}\right) - 1 ${approx(2 * Phi(10.5 / s) - 1)}$.</p>
          <p>3. L'approximation corrigée est excellente ; Bienaymé-Tchebychev est très pessimiste.</p>`,
        detail: {
          but: R`<p>Comparer trois façons d'évaluer une probabilité binomiale.</p>`,
          methode: R`<p>Bienaymé-Tchebychev (minoration garantie), Moivre-Laplace (approximation), correction de continuité (approximation améliorée).</p>`,
          etapes: [
            R`<b>Loi.</b> $S \sim \mathcal B(600, \frac16)$ : $np = 100$, $npq = 600 \times \frac16 \times \frac56 = \frac{250}{3} \approx 83{,}33$, $\sigma ${approx(s)}$. Conditions : $n \ge 30$, $np = 100 \ge 5$, $nq = 500 \ge 5$.`,
            R`<b>Bienaymé-Tchebychev.</b> $S$ entier : $90 \le S \le 110 \iff |S - 100| \le 10 \iff |S - 100| \lt 11$. Or $\Proba(|S - 100| \ge 11) \le \frac{83{,}33}{121} ${approx(250 / 3 / 121)}$, d'où $\Proba(90 \le S \le 110) \ge ${dec(1 - 250 / 3 / 121, 4)}$.`,
            R`<b>Sans correction.</b> $\Phi\left(\frac{110 - 100}{\sigma}\right) - \Phi\left(\frac{90 - 100}{\sigma}\right) = 2\Phi(${dec(10 / s, 4)}) - 1 ${approx(2 * Phi(10 / s) - 1)}$.`,
            R`<b>Avec correction.</b> Intervalle $[89{,}5 ; 110{,}5]$ : $2\Phi(${dec(10.5 / s, 4)}) - 1 ${approx(2 * Phi(10.5 / s) - 1)}$.`,
            R`<b>Bilan.</b> Valeur exacte $${dec(ex, 4)}$ : erreur $${dec(Math.abs(2 * Phi(10 / s) - 1 - ex), 4)}$ sans correction, $${dec(Math.abs(2 * Phi(10.5 / s) - 1 - ex), 4)}$ avec.`
          ],
          retenir: R`<p>Pour une binomiale, la correction de continuité ($\pm\frac12$) est un réflexe peu coûteux et très efficace.</p>`
        }
      };
    })(),
    (() => {
      let nA = 0, nE = 0;
      for (let n = 300; n <= 340; n++) {
        if (Phi((300.5 - 0.9 * n) / Math.sqrt(0.09 * n)) >= 0.95) nA = n;
        if (somme(binPmf(n, 0.9), 0, 300) >= 0.95) nE = n;
      }
      const zA = (300.5 - 0.9 * nA) / Math.sqrt(0.09 * nA), zB = (300.5 - 0.9 * (nA + 1)) / Math.sqrt(0.09 * (nA + 1));
      return {
        id: 'surreservation', title: 'Surréservation', diff: 3, gen: 'moivre',
        enonce: R`<p>Une compagnie aérienne dispose de $300$ places. Chaque passager ayant réservé se présente avec probabilité $0{,}9$, indépendamment des autres. Elle vend $n$ billets. Quelle valeur maximale de $n$ assure que tous les passagers présents pourront embarquer avec une probabilité d'au moins $0{,}95$ ? (Approximation normale avec correction de continuité.)</p>`,
        correction: R`<p>Le nombre $S_n$ de passagers présents suit $\mathcal B(n ; 0{,}9)$. On veut $\Proba(S_n \le 300) \approx \Phi\left(\frac{300{,}5 - 0{,}9n}{0{,}3\sqrt n}\right) \ge 0{,}95$, soit $\frac{300{,}5 - 0{,}9n}{0{,}3\sqrt n} \ge 1{,}6449$. Cette quantité décroît avec $n$ ; elle vaut $${dec(zA, 4)}$ pour $n = ${nA}$ et $${dec(zB, 4)}$ pour $n = ${nA + 1}$. Donc $n = ${nA}$ billets au maximum${nE === nA ? ' (le calcul exact avec la loi binomiale donne la même valeur)' : R` (le calcul exact avec la loi binomiale donne $${nE}$)`}.</p>`,
        detail: {
          but: R`<p>Dimensionner une surréservation avec l'approximation normale d'une binomiale.</p>`,
          methode: R`<p>Traduire la contrainte en $\Proba(S_n \le 300) \ge 0{,}95$, approcher avec correction de continuité, puis résoudre en $n$ (tâtonnement ou équation du second degré en $\sqrt n$).</p>`,
          etapes: [
            R`<b>Modèle.</b> $S_n$ = nombre de passagers présents parmi $n$ : $\mathcal B(n ; 0{,}9)$, $\Esp = 0{,}9n$, $\sigma = \sqrt{0{,}09n} = 0{,}3\sqrt n$.`,
            R`<b>Contrainte.</b> Tous embarquent si $S_n \le 300$. Avec la correction de continuité : $\Proba(S_n \le 300) \approx \Phi\left(\frac{300{,}5 - 0{,}9n}{0{,}3\sqrt n}\right)$.`,
            R`<b>Quantile.</b> $\Phi(z) \ge 0{,}95 \iff z \ge 1{,}6449$.`,
            R`<b>Résolution.</b> $g(n) = \frac{300{,}5 - 0{,}9n}{0{,}3\sqrt n}$ décroît. $g(${nA}) ${approx(zA)} \ge 1{,}6449$ mais $g(${nA + 1}) ${approx(zB)} \lt 1{,}6449$.`,
            R`<b>Conclusion.</b> On peut vendre jusqu'à $${nA}$ billets, soit $${nA - 300}$ de plus que de places${nE === nA ? ' ; la loi exacte confirme ce résultat' : R` ; la loi exacte donnerait $${nE}$`}.`
          ],
          retenir: R`<p>« Avec probabilité au moins $1 - \alpha$ » : écrire l'inégalité avec $\Phi$, passer au quantile, puis résoudre en $n$.</p>`
        }
      };
    })(),
    /* ---------------- Partie 3 : intervalles de confiance ---------------- */
    {
      id: 'sondage', title: 'Un sondage serré', diff: 1, gen: 'icProportion',
      enonce: R`<p>Sur $1000$ personnes interrogées au hasard, $520$ déclarent voter pour A.</p><ol><li>Donner un intervalle de confiance asymptotique à 95 % de la proportion $p$ d'électeurs de A.</li><li>Donner un intervalle de confiance à 95 % par Bienaymé-Tchebychev.</li><li>Peut-on affirmer, au niveau 95 %, que A est majoritaire ?</li><li>Combien de personnes faudrait-il interroger pour une précision de $\pm 1$ point ?</li></ol>`,
      correction: R`<p>1. $f = 0{,}52$ ; $1{,}96\sqrt{\frac{0{,}52 \times 0{,}48}{1000}} ${approx(1.96 * Math.sqrt(0.52 * 0.48 / 1000))}$ : $p \in [0{,}489 ; 0{,}551]$.</p>
        <p>2. $\frac{1}{2\sqrt{1000 \times 0{,}05}} ${approx(1 / (2 * Math.sqrt(50)))}$ : $p \in [0{,}449 ; 0{,}591]$.</p>
        <p>3. Non : l'intervalle contient des valeurs inférieures à $0{,}5$.</p>
        <p>4. $\frac{1{,}96}{2\sqrt n} \le 0{,}01 \iff n \ge 98^2 = 9604$.</p>`,
      detail: {
        but: R`<p>Construire un intervalle de confiance pour une proportion et l'interpréter.</p>`,
        methode: R`<p>Intervalle asymptotique $\left[f \pm z\sqrt{\frac{f(1-f)}{n}}\right]$ avec $z = 1{,}96$ à 95 % ; Bienaymé-Tchebychev : $\left[f \pm \frac{1}{2\sqrt{n\alpha}}\right]$.</p>`,
        etapes: [
          R`<b>Fréquence.</b> $f = \frac{520}{1000} = 0{,}52$ ; conditions $n \ge 30$, $nf = 520 \ge 5$, $n(1 - f) = 480 \ge 5$.`,
          R`<b>Intervalle asymptotique.</b> Demi-largeur $1{,}96\sqrt{\frac{0{,}2496}{1000}} \approx 0{,}031$ : $[0{,}489 ; 0{,}551]$. (Avec $\frac{1{,}96}{2\sqrt{1000}} \approx 0{,}031$, on trouve pratiquement le même.)`,
          R`<b>Bienaymé-Tchebychev.</b> $\alpha = 0{,}05$ : demi-largeur $\frac{1}{2\sqrt{50}} \approx 0{,}071$ : $[0{,}449 ; 0{,}591]$, plus large mais sans approximation.`,
          R`<b>Interprétation.</b> $0{,}5$ est dans l'intervalle : les données sont compatibles avec $p \lt 0{,}5$. On ne peut pas conclure.`,
          R`<b>Précision.</b> Demi-largeur $\frac{1{,}96}{2\sqrt n} \le 0{,}01 \iff \sqrt n \ge 98 \iff n \ge 9604$.`
        ],
        retenir: R`<p>Un sondage de $1000$ personnes a une précision d'environ $\pm 3$ points à 95 % ($\approx \frac{1}{\sqrt n}$).</p>`
      }
    },
    {
      id: 'precision', title: 'Taille d’un échantillon', diff: 2, gen: 'icProportion',
      enonce: R`<p>On veut estimer une proportion $p$ à $\pm 2$ points (demi-largeur $0{,}02$ de l'intervalle de confiance).</p><ol><li>Quelle taille d'échantillon faut-il au niveau 95 % ? au niveau 99 % ? (intervalle $\left[f \pm \frac{z}{2\sqrt n}\right]$)</li><li>Même question au niveau 95 % avec Bienaymé-Tchebychev.</li><li>On sait de plus que $p \le 0{,}2$ (proportion de pièces défectueuses). Quelle taille suffit au niveau 95 % (intervalle asymptotique fondé sur $\sqrt{p(1-p)}$) ?</li></ol>`,
      correction: R`<p>1. $n \ge \left(\frac{z}{0{,}04}\right)^2$ : $n \ge ${Math.ceil(Math.pow(1.96 / 0.04, 2) - 1e-9)}$ à 95 % ($z = 1{,}96$), $n \ge ${Math.ceil(Math.pow(2.5758 / 0.04, 2))}$ à 99 % ($z = 2{,}5758$).</p>
        <p>2. $\frac{1}{2\sqrt{0{,}05n}} \le 0{,}02 \iff n \ge \frac{1}{4 \times 0{,}05 \times 0{,}0004} = 12\,500$.</p>
        <p>3. Pour $p \le 0{,}2$, $p(1 - p) \le 0{,}16$ : $1{,}96\sqrt{\frac{0{,}16}{n}} \le 0{,}02 \iff n \ge ${Math.ceil(1.96 * 1.96 * 0.16 / 0.0004)}$.</p>`,
      detail: {
        but: R`<p>Dimensionner un échantillon pour atteindre une précision donnée.</p>`,
        methode: R`<p>Écrire « demi-largeur $\le e$ » et résoudre en $n$ ; la demi-largeur est proportionnelle à $\frac{1}{\sqrt n}$.</p>`,
        etapes: [
          R`<b>95 %.</b> $\frac{1{,}96}{2\sqrt n} \le 0{,}02 \iff \sqrt n \ge 49 \iff n \ge 2401$.`,
          R`<b>99 %.</b> $\frac{2{,}5758}{2\sqrt n} \le 0{,}02 \iff \sqrt n \ge 64{,}395 \iff n \ge ${Math.ceil(Math.pow(2.5758 / 0.04, 2))}$ : plus de confiance coûte plus d'observations.`,
          R`<b>Bienaymé-Tchebychev.</b> $\frac{1}{2\sqrt{n\alpha}} \le e \iff n \ge \frac{1}{4\alpha e^2} = \frac{1}{4 \times 0{,}05 \times 0{,}0004} = 12\,500$ : environ 5 fois plus, prix de la garantie sans approximation.`,
          R`<b>Avec $p \le 0{,}2$.</b> $p \mapsto p(1-p)$ croît sur $[0, \frac12]$, donc $p(1 - p) \le 0{,}2 \times 0{,}8 = 0{,}16$ (au lieu de $\frac14$).`,
          R`<b>Résolution.</b> $1{,}96\sqrt{\frac{0{,}16}{n}} \le 0{,}02 \iff n \ge \frac{1{,}96^2 \times 0{,}16}{0{,}0004} ${approx(1.96 * 1.96 * 0.16 / 0.0004)}$ : $n = ${Math.ceil(1.96 * 1.96 * 0.16 / 0.0004)}$ suffit.`
        ],
        retenir: R`<p>$n \ge \left(\frac{z}{2e}\right)^2$ quand on ne sait rien de $p$ ; une information sur $p$ (loin de $\frac12$) réduit la taille nécessaire.</p>`
      }
    },
    {
      id: 'paquets', title: 'Contrôle du remplissage', diff: 1, gen: 'icMoyenne',
      enonce: R`<p>Une machine remplit des paquets de masse annoncée $250$ g ; l'écart-type de la masse est connu : $\sigma = 3$ g. Sur $36$ paquets, la masse moyenne observée est $\overline{x} = 248{,}9$ g.</p><ol><li>Donner un intervalle de confiance de la masse moyenne $m$ au niveau 95 %, puis 99 %.</li><li>La machine est-elle bien réglée ?</li></ol>`,
      correction: R`<p>1. $\frac{\sigma}{\sqrt n} = \frac{3}{6} = 0{,}5$. À 95 % : $1{,}96 \times 0{,}5 = 0{,}98$, $m \in [247{,}92 ; 249{,}88]$. À 99 % : $2{,}5758 \times 0{,}5 ${approx(1.2879)}$, $m \in [247{,}61 ; 250{,}19]$.</p>
        <p>2. Au niveau 95 %, $250$ est hors de l'intervalle : le réglage est mis en doute. Au niveau 99 %, $250$ est dans l'intervalle : on ne peut pas conclure à ce niveau.</p>`,
      detail: {
        but: R`<p>Estimer une moyenne par intervalle de confiance et voir l'effet du niveau.</p>`,
        methode: R`<p>$\left[\overline{x} \pm z\frac{\sigma}{\sqrt n}\right]$ avec $z = 1{,}96$ (95 %) ou $2{,}5758$ (99 %).</p>`,
        etapes: [
          R`<b>Écart-type de la moyenne.</b> $\frac{\sigma}{\sqrt n} = \frac{3}{\sqrt{36}} = 0{,}5$ g.`,
          R`<b>95 %.</b> $248{,}9 \pm 0{,}98$ : $[247{,}92 ; 249{,}88]$.`,
          R`<b>99 %.</b> $248{,}9 \pm 1{,}29$ : $[247{,}61 ; 250{,}19]$, plus large.`,
          R`<b>Conclusion.</b> $250 \notin [247{,}92 ; 249{,}88]$ : au risque de 5 %, la machine semble sous-remplir. Mais $250 \in [247{,}61 ; 250{,}19]$ : au risque de 1 %, les données restent compatibles avec le réglage annoncé.`
        ],
        retenir: R`<p>Plus le niveau de confiance est élevé, plus l'intervalle est large : on gagne en sûreté ce qu'on perd en précision.</p>`
      }
    },
    {
      id: 'interpretation', title: 'Interpréter un intervalle de confiance', diff: 1, gen: 'icProportion',
      enonce: R`<p>Un sondage donne, pour la proportion $p$ d'électeurs de A, l'intervalle de confiance $[0{,}48 ; 0{,}54]$ au niveau 95 %. Vrai ou faux ?</p><ol><li>« $p$ a 95 % de chances d'être compris entre $0{,}48$ et $0{,}54$. »</li><li>« Si l'on refaisait 100 sondages indépendants de même taille, environ 95 des intervalles obtenus contiendraient $p$. »</li><li>« 95 % des électeurs ont une opinion comprise entre 48 % et 54 %. »</li><li>« Au niveau 99 %, on aurait obtenu un intervalle plus large. »</li><li>« Avec 4 fois plus de personnes interrogées, l'intervalle serait environ 2 fois plus étroit. »</li></ol>`,
      correction: R`<p>1. Faux (au sens strict) : $p$ n'est pas aléatoire ; c'est l'intervalle qui l'est. 2. Vrai. 3. Faux (cela n'a pas de sens). 4. Vrai ($z$ passe de $1{,}96$ à $2{,}5758$). 5. Vrai (largeur en $\frac{1}{\sqrt n}$).</p>`,
      detail: {
        but: R`<p>Comprendre ce que garantit (et ne garantit pas) un intervalle de confiance.</p>`,
        methode: R`<p>Revenir à la définition : $\Proba(p \in I_n) \ge 1 - \alpha$, où $I_n$ est un intervalle <b>aléatoire</b> et $p$ un nombre fixé inconnu.</p>`,
        etapes: [
          R`<b>Affirmation 1.</b> Une fois calculé, $[0{,}48 ; 0{,}54]$ est un intervalle fixe, et $p$ est un nombre fixe : il est dedans ou non. Le « 95 % » porte sur la <b>méthode</b>, pas sur cet intervalle-là. (Dans le langage courant, cette phrase est souvent tolérée, mais elle est incorrecte.)`,
          R`<b>Affirmation 2.</b> C'est exactement le sens de $\Proba(p \in I_n) \approx 0{,}95$ : sur de nombreux échantillons, environ 95 % des intervalles contiennent $p$ (loi des grands nombres).`,
          R`<b>Affirmation 3.</b> Confusion : l'intervalle porte sur un paramètre de la population, pas sur les individus.`,
          R`<b>Affirmation 4.</b> La demi-largeur $z\sqrt{\frac{f(1-f)}{n}}$ croît avec $z$, et $z_{99\,\%} = 2{,}5758 \gt z_{95\,\%} = 1{,}96$.`,
          R`<b>Affirmation 5.</b> La demi-largeur est proportionnelle à $\frac{1}{\sqrt n}$ : $n \times 4$ donne une largeur $\div 2$.`
        ],
        retenir: R`<p>L'intervalle est aléatoire, le paramètre est fixe. Niveau plus élevé ⇒ intervalle plus large ; $n$ plus grand ⇒ intervalle plus étroit.</p>`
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
    },
    {
      title: 'Majorer une probabilité : Markov, Bienaymé-Tchebychev', gen: 'grandsNombres',
      cas: R`« Majorer », « minorer », « montrer que la probabilité est au moins… », loi inconnue`, debut: R`Calculer $\Esp(X)$ et $\Var(X)$, puis <b>$\Proba(|X - \Esp X| \ge \eps) \le \frac{\Var X}{\eps^2}$</b>.`,
      etapes: [
        R`$X \ge 0$ et seule l'espérance est connue : Markov, $\Proba(X \ge a) \le \frac{\Esp(X)}{a}$.`,
        R`Variance connue : mettre l'événement sous la forme $|X - \Esp X| \ge \eps$ (intervalle <b>centré</b> sur l'espérance).`,
        R`Pour une minoration, passer au contraire : $\Proba(|X - \Esp X| \lt \eps) \ge 1 - \frac{\Var X}{\eps^2}$.`,
        R`Variable entière : $|S - m| \le 10 \iff |S - m| \lt 11$ (on peut gagner un peu).`
      ],
      exemple: {
        enonce: R`<p>$X$ a pour espérance $10$ et variance $4$. Minorer $\Proba(5 \lt X \lt 15)$.</p>`,
        solution: R`<p>$\Proba(|X - 10| \ge 5) \le \frac{4}{25}$, donc $\Proba(5 \lt X \lt 15) \ge \frac{21}{25} = 0{,}84$.</p>`
      },
      pieges: [R`Appliquer Bienaymé-Tchebychev à un intervalle non centré sur $\Esp(X)$ sans le ramener à un intervalle centré.`]
    },
    {
      title: 'Loi des grands nombres : nombre de répétitions', gen: 'grandsNombres',
      cas: R`« Combien de lancers (de mesures, de tirages) pour que la fréquence (la moyenne) soit à moins de $\eps$ avec probabilité $\ge 1 - \alpha$ ? »`, debut: R`<b>$\Proba(|\overline{X}_n - m| \ge \eps) \le \frac{\sigma^2}{n\eps^2}$</b>, puis $\frac{\sigma^2}{n\eps^2} \le \alpha$.`,
      etapes: [
        R`Écrire la fréquence ou la moyenne comme $\overline{X}_n$ avec des $X_k$ i.i.d. ; fréquence : $X_k \sim \mathcal B(p)$, $\sigma^2 = p(1-p)$.`,
        R`$p$ inconnu : majorer $p(1 - p) \le \frac14$.`,
        R`Résoudre $\frac{\sigma^2}{n\eps^2} \le \alpha$ : $n \ge \frac{\sigma^2}{\alpha\eps^2}$.`,
        R`Version TCL (approchée, plus économe) : $n \ge \left(\frac{z\sigma}{\eps}\right)^2$ avec $\Phi(z) = 1 - \frac\alpha2$.`
      ],
      exemple: {
        enonce: R`<p>Fréquence d'un « 6 » à $0{,}01$ près avec probabilité $\ge 0{,}9$ ?</p>`,
        solution: R`<p>$\sigma^2 = \frac{5}{36}$ : $n \ge \frac{5/36}{0{,}1 \times 10^{-4}} \approx 13\,889$ (Bienaymé-Tchebychev).</p>`
      }
    },
    {
      title: 'Appliquer le théorème central limite', gen: 'tcl',
      cas: R`Somme ou moyenne d'un <b>grand nombre</b> de variables indépendantes de même loi (durées, masses, erreurs, gains)`, debut: R`$S_n \approx \mathcal N(nm, n\sigma^2)$ : <b>centrer-réduire</b> avec $nm$ et $\sigma\sqrt n$.`,
      etapes: [
        R`Identifier les $X_k$ i.i.d. et calculer $m = \Esp(X_1)$, $\sigma^2 = \Var(X_1)$ (lois usuelles du cours).`,
        R`$\Esp(S_n) = nm$, $\sigma(S_n) = \sigma\sqrt n$ (et pour la moyenne : $m$ et $\frac{\sigma}{\sqrt n}$).`,
        R`$\Proba(S_n \le x) \approx \Phi\left(\frac{x - nm}{\sigma\sqrt n}\right)$, puis table.`,
        R`Pour dimensionner ($n$ maximal, seuil) : écrire la condition avec le quantile $z$ et résoudre (souvent en $\sqrt n$).`
      ],
      exemple: {
        enonce: R`<p>$48$ variables i.i.d. de loi $\mathcal U([0, 1])$ : $\Proba(S \ge 27)$ ?</p>`,
        solution: R`<p>$\Esp(S) = 24$, $\Var(S) = \frac{48}{12} = 4$ : $\Proba(S \ge 27) \approx 1 - \Phi(1{,}5) \approx 0{,}0668$.</p>`
      },
      pieges: [R`Multiplier l'écart-type par $n$ au lieu de $\sqrt n$.`, R`Oublier que le TCL ne donne qu'une approximation.`]
    },
    {
      title: 'Approcher une loi binomiale par une loi normale', gen: 'moivre',
      cas: R`$S \sim \mathcal B(n, p)$ avec $n$ grand ($n \ge 30$, $np \ge 5$, $nq \ge 5$)`, debut: R`$S \approx \mathcal N(np, npq)$, avec la <b>correction de continuité</b> : $[k, l] \to [k - \frac12, l + \frac12]$.`,
      etapes: [
        R`Vérifier les conditions ; sinon ($p$ petit, $np$ modéré), penser à la loi de Poisson.`,
        R`Ramener l'événement à des inégalités <b>larges entre entiers</b> : $S \lt k \iff S \le k - 1$.`,
        R`Élargir de $\frac12$ : $\Proba(k \le S \le l) \approx \Phi\left(\frac{l + \frac12 - np}{\sqrt{npq}}\right) - \Phi\left(\frac{k - \frac12 - np}{\sqrt{npq}}\right)$.`,
        R`$\Proba(S = k)$ : aire entre $k - \frac12$ et $k + \frac12$.`
      ],
      exemple: {
        enonce: R`<p>$S \sim \mathcal B(100, \frac12)$ : $\Proba(S \lt 45)$ ?</p>`,
        solution: R`<p>$= \Proba(S \le 44) \approx \Phi\left(\frac{44{,}5 - 50}{5}\right) = \Phi(-1{,}1) = 1 - 0{,}8643 = 0{,}1357$.</p>`
      },
      pieges: [R`Appliquer la correction sur une inégalité stricte sans l'avoir convertie.`]
    },
    {
      title: 'Construire un intervalle de confiance', gen: 'icProportion',
      cas: R`« Estimer $p$ (ou $m$) au niveau $1 - \alpha$ », sondage, contrôle qualité, mesures répétées`, debut: R`Proportion : <b>$\left[f \pm z\sqrt{\frac{f(1-f)}{n}}\right]$</b> ; moyenne ($\sigma$ connu) : <b>$\left[\overline{x} \pm z\frac{\sigma}{\sqrt n}\right]$</b>.`,
      etapes: [
        R`Calculer l'estimation : fréquence $f = \frac{k}{n}$ ou moyenne $\overline{x}$.`,
        R`Quantile : $\Phi(z) = 1 - \frac\alpha2$ : $z = 1{,}6449$ (90 %), $1{,}96$ (95 %), $2{,}5758$ (99 %).`,
        R`Demi-largeur : $z\sqrt{\frac{f(1-f)}{n}}$ ou $\frac{z}{2\sqrt n}$ (proportion), $z\frac{\sigma}{\sqrt n}$ (moyenne) ; sans approximation : $\frac{1}{2\sqrt{n\alpha}}$ ou $\frac{\sigma}{\sqrt{n\alpha}}$ (Bienaymé-Tchebychev).`,
        R`Conclure : une valeur hors de l'intervalle est mise en doute au risque $\alpha$.`,
        R`Taille d'échantillon : demi-largeur $\le e$, résoudre en $n$.`
      ],
      exemple: {
        enonce: R`<p>$n = 400$, $k = 100$ : intervalle à 95 % ?</p>`,
        solution: R`<p>$f = 0{,}25$ ; $1{,}96\sqrt{\frac{0{,}25 \times 0{,}75}{400}} \approx 0{,}042$ : $p \in [0{,}208 ; 0{,}292]$.</p>`
      },
      pieges: [R`Dire que « $p$ a 95 % de chances d'être dans l'intervalle » : c'est l'intervalle qui est aléatoire.`]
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
      { titre: 'Sommes et moyennes de $n$ variables', faire: R`Écrire la grandeur comme $S_n$ ou $\overline{X}_n$ (i.i.d.) : <b>Bienaymé-Tchebychev / loi faible</b> pour une majoration garantie, <b>théorème central limite</b> (et Moivre-Laplace avec correction de continuité) pour une approximation.` },
      { titre: 'Estimer : intervalle de confiance', faire: R`Estimation $f$ ou $\overline{x}$, quantile $z$, demi-largeur en $\frac{1}{\sqrt n}$ ; interpréter et, si besoin, dimensionner $n$.` },
      { titre: 'Vérifier', faire: R`$F_X$ croissante de 0 à 1, probabilités dans $[0, 1]$, $\Var \ge 0$, ordre de grandeur (règle 68 – 95 – 99,7, médiane) ; une approximation normale doit rester proche des majorations.` }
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
    { etape: 5, si: R`« Majorer / minorer une probabilité », loi inconnue mais $\Esp$ et $\Var$ connues`, alors: R`<b>Bienaymé-Tchebychev</b> (ou Markov si $X \ge 0$).` },
    { etape: 5, si: R`« Combien de répétitions pour que la fréquence soit à $\eps$ près ? »`, alors: R`<b>Loi faible</b> : $n \ge \frac{p(1-p)}{\alpha\eps^2}$, avec $p(1-p) \le \frac14$ si $p$ est inconnu.` },
    { etape: 5, si: R`La fréquence ou la moyenne « tend vers » ; simulation, calcul d'intégrale par tirages`, alors: R`<b>Loi forte</b> des grands nombres (Monte-Carlo).` },
    { etape: 5, si: R`Somme de nombreuses durées, masses, erreurs indépendantes`, alors: R`<b>TCL</b> : $S_n \approx \mathcal N(nm, n\sigma^2)$.` },
    { etape: 5, si: R`$\mathcal B(n, p)$ avec $n \ge 30$, $np \ge 5$, $nq \ge 5$`, alors: R`$\mathcal N(np, npq)$ avec <b>correction de continuité</b> ($\pm\frac12$).` },
    { etape: 5, si: R`« Nombre maximal de billets, de clients… pour une probabilité $\ge 0{,}95$ »`, alors: R`Condition $\frac{\dots}{\sigma\sqrt n} \ge 1{,}6449$, à résoudre en $n$ (ou en $\sqrt n$).` },
    { etape: 6, si: R`Sondage, contrôle d'un échantillon : « estimer la proportion »`, alors: R`$\left[f \pm z\sqrt{\frac{f(1-f)}{n}}\right]$, $z = 1{,}96$ à 95 %.` },
    { etape: 6, si: R`Moyenne de mesures, écart-type connu`, alors: R`$\left[\overline{x} \pm z\frac{\sigma}{\sqrt n}\right]$.` },
    { etape: 6, si: R`« Valable sans approximation », « pour tout $n$ »`, alors: R`Intervalle de <b>Bienaymé-Tchebychev</b> : $\left[f \pm \frac{1}{2\sqrt{n\alpha}}\right]$.` },
    { etape: 6, si: R`« Quelle taille d'échantillon pour une précision $e$ ? »`, alors: R`$n \ge \left(\frac{z}{2e}\right)^2$ (proportion), $n \ge \left(\frac{z\sigma}{e}\right)^2$ (moyenne).` },
    { etape: 7, si: R`$f(x) \gt 1$ quelque part`, alors: R`Pas d'erreur : une densité n'est pas une probabilité ; seule l'aire compte.` }
  ];

  L2.chapter('probas', 'va-densite', {
    intro: R`<p>Une variable aléatoire peut prendre un continuum de valeurs (une durée, une taille, une mesure) : chaque valeur isolée a alors une probabilité nulle, et la loi est décrite par une <strong>densité</strong> $f$, la probabilité d'un intervalle étant l'<strong>aire</strong> sous la courbe de $f$. On étudie les lois usuelles (<strong>uniforme</strong>, <strong>exponentielle</strong>, <strong>normale</strong>), la fonction de répartition et l'espérance. On démontre ensuite les <strong>théorèmes limites</strong> : lois des grands nombres (la moyenne de nombreuses observations se rapproche de l'espérance) et <strong>théorème central limite</strong> (elle fluctue selon une loi normale), avec l'approximation normale de la loi binomiale. On en déduit enfin des <strong>intervalles de confiance</strong> pour estimer une proportion ou une moyenne.</p>`,
    cours, fiche, exercices, methodes, generateurs, plan, reperes
  });
})();
