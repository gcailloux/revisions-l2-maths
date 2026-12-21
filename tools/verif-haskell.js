/* Teste tout le code Haskell d'un chapitre avec tools/mini-haskell.js (développement uniquement).
     node --stack-size=4000 tools/verif-haskell.js bases [nombre de graines]
   - les blocs <pre class="code hs"> sont chargés (syntaxe + types) ;
   - chaque « > expr ==> résultat » (bloc ou code dans le texte) est évalué et comparé ;
   - « > :type e » suivi de « e :: T » compare le type.
   Le cours est cumulatif ; chaque exercice repart du cours complet. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const { Session } = require('./mini-haskell.js');
const root = path.join(__dirname, '..');
global.window = global;
const run = f => vm.runInThisContext(fs.readFileSync(path.join(root, f), 'utf8'), { filename: f });
['js/core/registry.js', 'js/core/mathlib.js', 'js/content/subjects.js'].forEach(run);
const cid = process.argv[2], seeds = +(process.argv[3] || 12);
run('js/content/progfonc/' + cid + '.js');
const C = L2.get('progfonc', cid);
const dec = s => s.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
let nb = 0, nt = 0, ko = 0;
const bad = (lab, m) => { ko++; console.log('✗ ' + lab + ' : ' + m); };
const flat = s => s.replace(/\s+/g, '');
function test(S, lab, expr, want) {
  if (expr === 'expr') return; nt++; let got;
  try { got = S.eval(expr); } catch (e) { got = 'erreur'; if (!/^erreur/.test(want)) return bad(lab, expr + ' → ' + e.message); }
  if (/^erreur/.test(want) ? got !== 'erreur' : flat(got) !== flat(want)) bad(lab, `${expr} → ${got}   (écrit : ${want})`);
}
function html(S, lab, h) {
  if (!h) return;
  const re = /<pre class="code hs( nt)?"><code>([\s\S]*?)<\/code><\/pre>|<code>([\s\S]*?)<\/code>/g; let m;
  while ((m = re.exec(h))) {
    if (m[1]) continue;
    if (m[3] !== undefined) { const t = dec(m[3]).split(' ==> '); if (t.length === 2 && !/…/.test(t[1])) test(S, lab, t[0].replace(/^> /, ''), t[1]); continue; }
    nb++;
    const L = dec(m[2]).split('\n'), defs = [], tests = [];
    for (let i = 0; i < L.length; i++) {
      if (!L[i].startsWith('> ')) { defs.push(L[i]); continue; }
      defs.push(''); const s = L[i].slice(2);
      if (s.startsWith(':type ')) { const e = s.slice(6).trim(), t = L[++i]; defs.push(''); tests.push(() => { nt++; try { const g = S.type(e), w = S.norm(t.slice(t.indexOf('::') + 2)); if (g !== w) bad(lab, `:type ${e} → ${g}   (écrit : ${w})`); } catch (x) { bad(lab, ':type ' + e + ' → ' + x.message); } }); continue; }
      let [e, w] = s.split('==>'); if (w === undefined && /^\s*==>/.test(L[i + 1] || '')) { w = L[++i].replace(/^\s*==>/, ''); defs.push(''); }
      if (w === undefined) continue;
      w = w.replace(/\s--.*$/, '').trim(); if (/…/.test(w)) continue; tests.push(() => test(S, lab, e.trim(), w));
    }
    try { S.load(defs.join('\n')); } catch (e) { bad(lab, e.message + '\n      | ' + defs.filter(x => x.trim()).slice(0, 4).join('\n      | ')); }
    tests.forEach(f => f());
  }
}
const all = o => !o ? '' : typeof o === 'string' ? o : Array.isArray(o) ? o.map(all).join('\n') : ['but', 'methode', 'etapes', 'retenir', 'enonce', 'solution', 'indication', 'correction', 'detail', 'faire', 'questions', 'body', 'proof', 'sol', 'hyp', 'concl', 'b', 'si', 'alors', 'ex', 'cas', 'debut', 'exemple', 'pieges'].map(k => all(o[k])).join('\n');
const cours = S => { let n = 0; C.cours.forEach(b => { n++; html(S, `cours[${n}] ${b.title || ''}`, all(b)); }); return S; };
cours(new Session());
const quiet = f => { const a = [nb, nt, ko], l = console.log; console.log = () => {}; const r = f(); console.log = l; [nb, nt, ko] = a; return r; };
const base = () => quiet(() => cours(new Session()));
C.fiche.forEach(it => html(base(), 'fiche ' + it.t, all(it)));
C.methodes.forEach(m => html(base(), 'méthode ' + m.title, all(m)));
{ const S = base(); html(S, 'plan', all(C.plan && [C.plan.intro, C.plan.etapes])); (C.reperes || []).forEach(r => html(base(), 'repère ' + r.si, all(r))); }
C.exercices.forEach(e => {
  html(base(), e.id, [all(e), all(C.details[e.id])].join('\n'));
  (e.similaires || []).forEach((v, i) => { const k = e.id + '#' + (i + 1); html(base(), k, [all(v), all(C.details[k])].join('\n')); });
});
Object.entries(C.generateurs || {}).forEach(([g, G]) => { for (let s = 1; s <= seeds; s++) { try { html(base(), g + ':' + s, all(G.make(ML.rng(s * 7919)))); } catch (e) { bad(g + ':' + s, e.stack.split('\n').slice(0, 3).join(' ')); } } });
console.log(`${cid} : ${nb} blocs, ${nt} tests, ${ko} problème(s)`);
process.exitCode = ko ? 1 : 0;
