/* Vérification d'un chapitre avec Node, sans navigateur :
     node tools/verif-maths.js <matière> <chapitre> [nombre de graines]
   Formules KaTeX, valeurs indéfinies, balises HTML déséquilibrées, corrections détaillées manquantes, et
   contrôle numérique des exercices générés : un générateur peut renvoyer `verif`, une fonction qui
   recalcule la réponse par un autre moyen (force brute) et renvoie true si elle est juste. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const [sid, cid, seeds = 100] = process.argv.slice(2);
global.window = global;
const load = f => vm.runInThisContext(fs.readFileSync(path.join(root, f), 'utf8'), { filename: f });
const katex = require(path.join(root, 'vendor/katex/katex.min.js'));
['js/core/registry.js', 'js/core/mathlib.js', 'js/core/plot.js'].forEach(load);
load(`js/content/${sid}/${cid}.js`);
const MAC = eval('(' + fs.readFileSync(path.join(root, 'js/app.js'), 'utf8').match(/const MACROS = (\{[\s\S]*?\r?\n  \});/)[1] + ')');
const C = L2.get(sid, cid), errs = [], vus = new Set(); let nF = 0, nG = 0, nV = 0;
const err = (l, m) => errs.push(l + ' : ' + m);
function test(lab, html) {
  if (typeof html !== 'string') return;
  if (/undefined|NaN|Infinity|\[object|\bnull\b/.test(html)) err(lab, 'valeur indéfinie ' + (html.match(/.{0,40}(undefined|NaN|Infinity|\[object|\bnull\b).{0,20}/) || [''])[0]);
  const sans = html.replace(/<(pre|code)[\s\S]*?<\/\1>/g, '');
  const reste = sans.replace(/\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g, (_, d, i) => {
    const t = d || i; nF++;
    if (/<\/?[a-zA-Z]/.test(t)) err(lab, 'balise ou « < » collé dans une formule : ' + t.slice(0, 70));
    if (!vus.has(t)) { vus.add(t); try { katex.renderToString(t.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'), { displayMode: !!d, macros: { ...MAC }, throwOnError: true, strict: false }); } catch (e) { err(lab, e.message.slice(0, 160)); } }
    return '';
  });
  if (reste.includes('$')) err(lab, '$ orphelin ' + (reste.match(/.{0,30}\$.{0,30}/) || [''])[0]);
  if (/\\[a-zA-Z]{2,}/.test(reste)) err(lab, 'commande LaTeX hors formule ' + reste.match(/.{0,30}\\[a-zA-Z]{2,}.{0,20}/)[0]);
  const st = [];
  for (const [, f, t] of html.replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/\$\$[\s\S]+?\$\$|\$[^$]+?\$/g, '').matchAll(/<(\/?)([a-zA-Z][a-zA-Z0-9]*)\b[^>]*?>/g)) {
    if (/^(br|img|line|circle|rect|hr)$/i.test(t)) continue;
    if (!f) st.push(t); else if (st.pop() !== t) { err(lab, 'balise mal fermée </' + t + '>'); break; }
  }
  if (st.length) err(lab, 'balise non fermée <' + st.join('><') + '>');
}
const walk = (x, l) => { if (typeof x === 'string') test(l, x); else if (x && typeof x === 'object') for (const k in x) walk(x[k], l + '.' + k); };
['intro', 'cours', 'fiche', 'exercices', 'details', 'methodes', 'plan', 'reperes'].forEach(k => walk(C[k], k));
C.exercices.forEach(e => { if (!e.detail && !(C.details || {})[e.id]) err(e.id, 'pas de correction détaillée'); if (e.gen && !C.generateurs[e.gen]) err(e.id, 'générateur inconnu ' + e.gen); });
Object.keys(C.details || {}).forEach(k => { if (!C.exercices.some(e => e.id === k.split('#')[0])) err(k, 'correction détaillée sans exercice'); });
(C.methodes || []).forEach(m => { if (m.gen && !C.generateurs[m.gen]) err(m.title, 'générateur inconnu ' + m.gen); });
for (const [k, g] of Object.entries(C.generateurs)) for (let s = 1; s <= +seeds; s++) {
  try { const it = g.make(ML.rng(s)); nG++; if (!it.detail) err(k, 'sans détail'); if (it.verif) { nV++; if (it.verif() !== true) err(k + ':' + s, 'RÉPONSE FAUSSE ' + it.enonce.slice(0, 120)); } walk({ ...it, verif: 0 }, k + ':' + s); } catch (e) { err(k + ':' + s, e.message); }
}
console.log(`${sid}/${cid} : ${C.exercices.length} exercices, ${nG} générés (${nV} contrôlés), ${nF} formules, ${errs.length} problème(s)`);
[...new Set(errs)].slice(0, 25).forEach(e => console.log('✗ ' + e));
process.exit(errs.length ? 1 : 0);
