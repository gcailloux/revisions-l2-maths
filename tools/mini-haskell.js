/* Mini-Haskell (outil de développement, non chargé par le site).
   Interprète paresseux + vérification des types (Hindley-Milner et classes) pour le sous-ensemble de
   Haskell utilisé dans le cours, afin de tester le code du site sans installer GHC.
   Utilisé par tools/verif-haskell.js. */
'use strict';

/* ============================ Lexer ============================ */
const RES = new Set('if then else case of let in where data type class instance deriving import module do infixl infixr infix newtype'.split(' '));
const SYM = '!#$%&*+./<=>?@\\^|-~:';
function lex(src) {
  const toks = []; let i = 0, line = 1, bol = 0, lastLine = 0;
  const push = (k, v, start) => { toks.push({ k, v, line, col: start - bol + 1, first: line !== lastLine, pos: start, end: i }); lastLine = line; };
  while (i < src.length) {
    const ch = src[i], s = i;
    if (ch === '\n') { i++; line++; bol = i; continue; }
    if (/\s/.test(ch)) { i++; continue; }
    if (src.startsWith('{-', i)) { const e = src.indexOf('-}', i); const t = src.slice(i, e + 2); for (let k = 0; k < t.length; k++) if (t[k] === '\n') { line++; bol = i + k + 1; } i = e + 2; continue; }
    const mc = /^--+(?![!#$%&*+./<=>?@\\^|~:])[^\n]*/.exec(src.slice(i));
    if (mc) { i += mc[0].length; continue; }
    let m;
    const rest = src.slice(i);
    if ((m = /^\d+(\.\d+(e-?\d+)?|e-?\d+)?/.exec(rest))) { i += m[0].length; m[1] ? push('float', parseFloat(m[0]), s) : push('int', BigInt(m[0]), s); continue; }
    if ((m = /^[\p{L}_][\p{L}\p{N}_']*/u.exec(rest))) {
      i += m[0].length; const w = m[0];
      push(RES.has(w) ? 'res' : w === '_' ? 'var' : /^\p{Lu}/u.test(w) ? 'con' : 'var', w, s); continue;
    }
    const un = t => t.replace(/\\(n|t|"|'|\\|\d+)/g, (_, c) => c === 'n' ? '\n' : c === 't' ? '\t' : /\d/.test(c) ? String.fromCodePoint(+c) : c);
    if ((m = /^'(\\[^']+|\\'|[^'\\])'/.exec(rest))) { i += m[0].length; push('char', un(m[1]), s); continue; }
    if ((m = /^"((?:\\.|[^"\\\n])*)"/.exec(rest))) { i += m[0].length; push('str', un(m[1]), s); continue; }
    if (ch === '`') { m = /^`([^`]+)`/.exec(rest); i += m[0].length; push('op', m[1], s); toks[toks.length - 1].bq = true; continue; }
    if ('()[]{},;'.includes(ch)) { i++; push('sp', ch, s); continue; }
    if (SYM.includes(ch)) { while (i < src.length && SYM.includes(src[i])) i++; const v = src.slice(s, i); push(['=', '|', '->', '<-', '\\', '::', '..', '@', '=>'].includes(v) ? 'rop' : 'op', v, s); continue; }
    throw new Error('lexer : caractère « ' + ch + ' » ligne ' + line);
  }
  toks.push({ k: 'eof', v: '<fin>', line: line + 1, col: 0, first: true, pos: i, end: i });
  return toks;
}

/* ============================ Parser ============================ */
const FIX0 = {
  '.': [9, 'r'], '!!': [9, 'l'], '^': [8, 'r'], '**': [8, 'r'], '^^': [8, 'r'], '*': [7, 'l'], '/': [7, 'l'], div: [7, 'l'], mod: [7, 'l'], quot: [7, 'l'], rem: [7, 'l'],
  '+': [6, 'l'], '-': [6, 'l'], ':': [5, 'r'], '++': [5, 'r'], '==': [4, 'n'], '/=': [4, 'n'], '<': [4, 'n'], '<=': [4, 'n'], '>': [4, 'n'], '>=': [4, 'n'],
  elem: [4, 'n'], notElem: [4, 'n'], '&&': [3, 'r'], '||': [2, 'r'], '$': [0, 'r'], '>>=': [1, 'l'], '>>': [1, 'l']
};
class Parser {
  constructor(src, fix) {
    this.src = src; this.t = lex(src); this.i = 0; this.ctx = []; this.semi = new Map(); this.fix = Object.assign({}, FIX0, fix);
    this.t.forEach((x, k) => { if (x.k === 'res' && /^infix/.test(x.v)) for (let j = k + 2; this.t[j] && this.t[j].k === 'op'; j += 2) this.fix[this.t[j].v] = [Number(this.t[k + 1].v), { infixl: 'l', infixr: 'r', infix: 'n' }[x.v]]; });
  }
  get tok() {
    const t = this.t[this.i];
    if (this.ctx.length) {
      const c = this.ctx[this.ctx.length - 1];
      if (t.k === 'eof') return { k: 'vclose', v: '<fin de bloc>', line: t.line };
      if (t.first && t.col < c) return { k: 'vclose', v: '<fin de bloc>', line: t.line };
      if (t.first && t.col === c && this.semi.get(this.i) !== this.ctx.length) return { k: 'vsemi', v: '<nouvelle ligne>', line: t.line };
    }
    return t;
  }
  is(k, v) { const t = this.tok; return t.k === k && (v === undefined || t.v === v); }
  next() { const t = this.tok; if (t.k === 'vsemi') { this.semi.set(this.i, this.ctx.length); return t; } if (t.k === 'vclose') throw this.err('fin de bloc inattendue'); this.i++; return t; }
  err(m) { const t = this.tok; const l = this.t[this.i].line; return new Error(`syntaxe ligne ${l} : ${m} (trouvé « ${t.v} ») dans : ${(this.src.split('\n')[l - 1] || '').trim()}`); }
  eat(k, v) { if (!this.is(k, v)) throw this.err('attendu « ' + (v || k) + ' »'); return this.next(); }
  opt(k, v) { if (this.is(k, v)) { this.next(); return true; } return false; }
  block(item) {
    const t = this.t[this.i], out = [];
    if (t.v === '{' && t.k === 'sp') { this.ctx.push(0); this.i++; while (!this.is('sp', '}')) { if (this.opt('sp', ';')) continue; out.push(item()); } this.i++; this.ctx.pop(); return out; }
    this.ctx.push(t.k === 'eof' ? 1 : t.col); this.semi.set(this.i, this.ctx.length);
    for (;;) {
      while (this.is('vsemi') || this.is('sp', ';')) this.next();
      if (this.is('vclose')) break;
      out.push(item());
      if (!(this.is('vsemi') || this.is('sp', ';'))) break;
    }
    this.ctx.pop();
    return out;
  }
  program() { this.ctx = [1]; const out = []; for (;;) { while (this.is('vsemi') || this.is('sp', ';')) this.next(); if (this.is('vclose')) { if (this.t[this.i].k === 'eof') break; throw this.err('indentation'); } const d = this.topdecl(); if (d) out.push(d); if (!this.is('vsemi') && !this.is('vclose')) throw this.err('fin de déclaration attendue'); } return out; }
  skipItem() { while (!this.is('vsemi') && !this.is('vclose')) this.next(); }

  /* ---- types ---- */
  type() { const a = this.btype(); if (this.opt('rop', '->')) return { fn: [a, this.type()] }; return a; }
  btype() {
    if (this.is('con')) { const n = this.next().v, args = []; while (this.isAt()) args.push(this.atype()); return { con: n, args }; }
    return this.atype();
  }
  isAt() { return this.is('con') || this.is('var') || this.is('sp', '(') || this.is('sp', '['); }
  atype() {
    if (this.is('con')) return { con: this.next().v, args: [] };
    if (this.is('var')) return { v: this.next().v };
    if (this.opt('sp', '[')) { const t = this.type(); this.eat('sp', ']'); return { con: '[]', args: [t] }; }
    this.eat('sp', '('); const l = []; if (!this.is('sp', ')')) do l.push(this.type()); while (this.opt('sp', ',')); this.eat('sp', ')');
    return l.length === 1 ? l[0] : { con: '(' + ','.repeat(Math.max(0, l.length - 1)) + ')', args: l };
  }
  qtype() {
    let depth = 0, has = false;
    for (let j = this.i; j < this.t.length; j++) { const t = this.t[j]; if (j > this.i && t.first && this.ctx.length && t.col <= this.ctx[this.ctx.length - 1]) break; if (t.v === '(' ) depth++; if (t.v === ')') { depth--; if (depth < 0) break; } if (t.k === 'rop' && t.v === '=>') { has = true; break; } if (t.v === '=' || t.k === 'eof') break; }
    let ctx = [];
    if (has) { const c = this.btype(); this.eat('rop', '=>'); ctx = (/^\(/.test(c.con) ? c.args : [c]).map(x => [x.con, x.args[0].v]); }
    return { ctx, t: this.type() };
  }

  /* ---- déclarations ---- */
  topdecl() {
    if (this.is('res', 'import') || this.is('res', 'module')) { this.skipItem(); return null; }
    if (this.is('res', 'infixl') || this.is('res', 'infixr') || this.is('res', 'infix')) { this.skipItem(); return null; }
    if (this.opt('res', 'type')) { const n = this.eat('con').v, ps = []; while (this.is('var')) ps.push(this.next().v); this.eat('rop', '='); return { d: 'type', n, ps, t: this.type() }; }
    if (this.is('res', 'data') || this.is('res', 'newtype')) {
      this.next(); const n = this.eat('con').v, ps = []; while (this.is('var')) ps.push(this.next().v); this.eat('rop', '='); const cons = [];
      do {
        const c = this.eat('con').v, args = [], fields = [];
        if (this.opt('sp', '{')) { if (!this.is('sp', '}')) do { const fs = [this.eat('var').v]; while (this.opt('sp', ',')) fs.push(this.eat('var').v); this.eat('rop', '::'); const t = this.type(); fs.forEach(f => { fields.push(f); args.push(t); }); } while (this.opt('sp', ',')); this.eat('sp', '}'); }
        else while (this.isAt()) args.push(this.atype());
        cons.push({ c, args, fields });
      } while (this.opt('rop', '|'));
      let der = [];
      if (this.opt('res', 'deriving')) { if (this.opt('sp', '(')) { do der.push(this.eat('con').v); while (this.opt('sp', ',')); this.eat('sp', ')'); } else der = [this.eat('con').v]; }
      return { d: 'data', n, ps, cons, der };
    }
    if (this.is('res', 'class') || this.is('res', 'instance')) {
      const kind = this.next().v, q = this.qtype(); let ds = [];
      if (this.opt('res', 'where')) ds = this.block(() => this.decl());
      return kind === 'class' ? { d: 'class', ctx: q.ctx, n: q.t.con, v: q.t.args[0].v, ds } : { d: 'instance', ctx: q.ctx, n: q.t.con, t: q.t.args[0], ds };
    }
    return this.decl();
  }
  decl() {
    // signature ?
    let j = this.i, names = [];
    for (;;) {
      const t = this.t[j];
      if (t.k === 'var') { names.push(t.v); j++; } else if (t.v === '(' && this.t[j + 1].k === 'op' && this.t[j + 2].v === ')') { names.push(this.t[j + 1].v); j += 3; } else { names = []; break; }
      if (this.t[j].v === ',') { j++; continue; }
      break;
    }
    if (names.length && this.t[j].k === 'rop' && this.t[j].v === '::') { while (this.i <= j) this.next(); return { d: 'sig', names, q: this.qtype() }; }
    const line = this.t[this.i].line, lhs = this.opexp(true), rhs = this.rhs('=');
    // f p1 p2 | x op y | motif
    if (lhs.e === 'bin' && lhs.op !== ':' && !(/^\p{Lu}/u.test(lhs.op))) return { d: 'fun', n: lhs.op, pats: [this.pat(lhs.l), this.pat(lhs.r)], rhs, line };
    let h = lhs, args = []; while (h.e === 'app') { args.unshift(h.a); h = h.f; }
    if (h.e === 'paren' && h.x.e === 'bin' && args.length) return { d: 'fun', n: h.x.op, pats: [this.pat(h.x.l), this.pat(h.x.r), ...args.map(a => this.pat(a))], rhs, line };
    if (h.e === 'var' && h.n !== '_') return { d: 'fun', n: h.n, pats: args.map(a => this.pat(a)), rhs, line };
    return { d: 'pat', p: this.pat(lhs), rhs, line };
  }
  rhs(sep) {
    const gs = [];
    if (this.is('rop', '|')) while (this.opt('rop', '|')) { const c = this.exp(); this.eat('rop', sep); gs.push([c, this.exp()]); }
    else { this.eat('rop', sep); gs.push([null, this.exp()]); }
    let wh = []; if (this.opt('res', 'where')) wh = this.block(() => this.decl());
    return { gs, wh: wh.length ? group(wh) : [] };
  }
  pat(e) {
    switch (e.e) {
      case 'var': return e.n === '_' ? { p: 'wild' } : { p: 'var', n: e.n };
      case 'lit': return { p: 'lit', v: e.v, k: e.k };
      case 'neg': return { p: 'lit', v: -e.x.v, k: e.x.k };
      case 'paren': return this.pat(e.x);
      case 'as': return { p: 'as', n: e.n, x: this.pat(e.x) };
      case 'tuple': return { p: 'con', c: '(' + ','.repeat(Math.max(0, e.xs.length - 1)) + ')', a: e.xs.map(x => this.pat(x)) };
      case 'list': return e.xs.reduceRight((acc, x) => ({ p: 'con', c: ':', a: [this.pat(x), acc] }), { p: 'con', c: '[]', a: [] });
      case 'bin': if (e.op === ':') return { p: 'con', c: ':', a: [this.pat(e.l), this.pat(e.r)] }; break;
      case 'con': return { p: 'con', c: e.n, a: [] };
      case 'app': { let h = e, a = []; while (h.e === 'app') { a.unshift(h.a); h = h.f; } if (h.e === 'con') return { p: 'con', c: h.n, a: a.map(x => this.pat(x)) }; }
    }
    throw this.err('motif invalide (' + e.e + ')');
  }

  /* ---- expressions ---- */
  exp() {
    const e = this.opexp();
    if (this.opt('rop', '::')) return { e: 'sig', x: e, q: this.qtype() };
    return e;
  }
  opexp() {
    const items = []; // alternance opérandes / opérateurs
    for (;;) {
      if (this.is('op', '-')) { this.next(); items.push({ neg: true }); continue; }
      items.push({ x: this.exp10() });
      if (this.is('op')) { const save = this.i, op = this.next().v; if (this.is('sp', ')')) { this.i = save; break; } items.push({ op }); continue; }
      break;
    }
    return this.resolve(items);
  }
  resolve(items) {
    let k = 0; const self = this;
    function prim() { const it = items[k++]; if (it.neg) { const x = go(7, prim()); return { e: 'neg', x: x.e === 'neg' ? x : x }; } return it.x; }
    function go(min, l) {
      while (k < items.length && items[k].op) {
        const op = items[k].op, [p, as] = self.fix[op] || [9, 'l'];
        if (p < min) break;
        k++; let r = prim();
        r = go(as === 'r' ? p : p + 1, r);
        if (as === 'n' && k < items.length && items[k].op && (self.fix[items[k].op] || [9])[0] === p) throw self.err('opérateurs non associatifs enchaînés : ' + op);
        l = { e: 'bin', op, l, r };
      }
      return l;
    }
    return go(0, prim());
  }
  exp10() {
    if (this.opt('rop', '\\')) { const ps = []; while (!this.is('rop', '->')) ps.push(this.pat(this.aexp())); this.next(); return { e: 'lam', ps, x: this.exp() }; }
    if (this.opt('res', 'let')) { const ds = group(this.block(() => this.decl())); if (this.inLetStmt && !this.is('res', 'in')) return { e: 'letstmt', ds }; this.opt('vsemi'); this.eat('res', 'in'); return { e: 'let', ds, x: this.exp() }; }
    if (this.opt('res', 'if')) { const c = this.exp(); this.opt('vsemi'); this.eat('res', 'then'); const a = this.exp(); this.opt('vsemi'); this.eat('res', 'else'); return { e: 'if', c, a, b: this.exp() }; }
    if (this.opt('res', 'case')) { const x = this.exp(); this.eat('res', 'of'); return { e: 'case', x, alts: this.block(() => { const p = this.pat(this.opexp()); return { p, rhs: this.rhs('->') }; }) }; }
    if (this.opt('res', 'do')) return { e: 'do', ss: this.block(() => this.stmt()) };
    let f = this.aexp(); while (this.isA()) f = { e: 'app', f, a: this.aexp() };
    return f;
  }
  stmt() {
    const s = this.inLetStmt; this.inLetStmt = true; const e = this.exp(); this.inLetStmt = s;
    if (e.e === 'letstmt') return { s: 'let', ds: e.ds };
    if (this.opt('rop', '<-')) return { s: 'gen', p: this.pat(e), x: this.exp() };
    return { s: 'exp', x: e };
  }
  isA() { const t = this.tok; return ['var', 'con', 'int', 'float', 'char', 'str'].includes(t.k) || (t.k === 'sp' && (t.v === '(' || t.v === '[')); }
  aexp() {
    let e = this.aexp1();
    while (this.is('sp', '{')) { this.next(); const fs = []; if (!this.is('sp', '}')) do { const n = this.eat('var').v; this.eat('rop', '='); fs.push([n, this.exp()]); } while (this.opt('sp', ',')); this.eat('sp', '}'); e = { e: 'rec', x: e, fs }; }
    return e;
  }
  aexp1() {
    const sv = this.inLetStmt; this.inLetStmt = false;
    try {
      const t = this.next();
      if (t.k === 'var') { if (this.is('rop', '@')) { this.next(); return { e: 'as', n: t.v, x: this.aexp() }; } return { e: 'var', n: t.v, line: t.line }; }
      if (t.k === 'con') return { e: 'con', n: t.v };
      if (t.k === 'int' || t.k === 'float' || t.k === 'char' || t.k === 'str') return { e: 'lit', k: t.k, v: t.v };
      if (t.v === '(') {
        if (this.opt('sp', ')')) return { e: 'tuple', xs: [] };
        if (this.is('sp', ',')) { let n = 0; while (this.opt('sp', ',')) n++; this.eat('sp', ')'); return { e: 'con', n: '(' + ','.repeat(n) + ')' }; }
        if (this.is('op')) {
          const save = this.i, op = this.next().v;
          if (this.opt('sp', ')')) return op === ':' ? { e: 'con', n: ':' } : { e: 'var', n: op };
          if (op !== '-') { const x = this.opexp(); this.eat('sp', ')'); return { e: 'rsec', op, x }; }
          this.i = save;
        }
        const e = this.exp();
        if (this.is('op')) { const op = this.next().v; this.eat('sp', ')'); return { e: 'lsec', op, x: e }; }
        if (this.is('sp', ',')) { const xs = [e]; while (this.opt('sp', ',')) xs.push(this.exp()); this.eat('sp', ')'); return { e: 'tuple', xs }; }
        this.eat('sp', ')'); return { e: 'paren', x: e };
      }
      if (t.v === '[') {
        if (this.opt('sp', ']')) return { e: 'list', xs: [] };
        const a = this.exp();
        if (this.opt('rop', '|')) { const qs = []; do qs.push(this.stmt()); while (this.opt('sp', ',')); this.eat('sp', ']'); return { e: 'comp', x: a, qs }; }
        if (this.opt('rop', '..')) { const to = this.is('sp', ']') ? null : this.exp(); this.eat('sp', ']'); return { e: 'range', a, b: null, to }; }
        const xs = [a]; while (this.opt('sp', ',')) xs.push(this.exp());
        if (xs.length === 2 && this.opt('rop', '..')) { const to = this.is('sp', ']') ? null : this.exp(); this.eat('sp', ']'); return { e: 'range', a, b: xs[1], to }; }
        this.eat('sp', ']'); return { e: 'list', xs };
      }
      this.i--; throw this.err('expression attendue');
    } finally { this.inLetStmt = sv; }
  }
}
/* Regroupe les clauses consécutives d'une même fonction. */
function group(ds) {
  const out = [];
  for (const d of ds) {
    if (!d) continue;
    const l = out[out.length - 1];
    if (d.d === 'fun') {
      if (l && l.d === 'bind' && l.n === d.n && d.pats.length) { if (l.cl[0].pats.length !== d.pats.length) throw new Error(`« ${d.n} » : les équations n'ont pas toutes le même nombre d'arguments`); l.cl.push(d); }
      else { if (out.some(o => o.d === 'bind' && o.n === d.n)) throw new Error(`« ${d.n} » : définie plusieurs fois (équations non consécutives)`); out.push({ d: 'bind', n: d.n, cl: [d], line: d.line }); }
    } else out.push(d);
  }
  return out;
}

/* ============================ Évaluation ============================ */
class Thunk { constructor(f) { this.f = f; this.v = undefined; } }
function force(t) { while (t instanceof Thunk) { if (t.f) { const f = t.f; t.f = () => { throw new HsErr('boucle infinie (<<loop>>)'); }; try { t.v = force(f()); } catch (e) { t.f = f; throw e; } t.f = null; } t = t.v; } return t; }
class HsErr extends Error {}
class Char { constructor(c) { this.c = c; } }
class Con { constructor(n, a) { this.n = n; this.a = a; } }
class IO { constructor(run) { this.run = run; } }
const bool = b => new Con(b ? 'True' : 'False', []);
const NIL = new Con('[]', []), cons = (h, t) => new Con(':', [h, t]);
const isT = v => force(v).n === 'True';
const list = a => a.reduceRight((t, h) => cons(h, t), NIL);
const str = s => list([...s].map(c => new Char(c)));
const arr = l => { const o = []; let x = force(l), n = 0; while (x.n === ':') { if (++n > 200000) throw new HsErr('liste infinie ?'); o.push(x.a[0]); x = force(x.a[1]); } return o; };
const ap = (f, ...xs) => { for (const x of xs) { f = force(f); if (typeof f !== 'function') throw new HsErr('application d\'une valeur qui n\'est pas une fonction'); f = f(x); } return f; };
const fn = (n, f) => { const go = a => x => { const b = [...a, x]; return b.length === n ? f(...b) : go(b); }; return n ? go([]) : f(); };

function showDouble(x) {
  if (!isFinite(x)) return isNaN(x) ? 'NaN' : x > 0 ? 'Infinity' : '-Infinity';
  if (x === 0) return Object.is(x, -0) ? '-0.0' : '0.0';
  const ax = Math.abs(x), sg = x < 0 ? '-' : '';
  let [m, e] = ax.toExponential().split('e'); e = +e; const dg = m.replace('.', '');
  if (ax >= 0.1 && ax < 1e7) { if (e < 0) return sg + '0.' + '0'.repeat(-e - 1) + dg; const ip = dg.padEnd(e + 1, '0'); return sg + ip.slice(0, e + 1) + '.' + (ip.slice(e + 1) || '0'); }
  return sg + dg[0] + '.' + (dg.slice(1) || '0') + 'e' + e;
}
function makeRuntime() {
  const conInfo = { True: { ty: 'Bool', i: 1 }, False: { ty: 'Bool', i: 0 }, '[]': { ty: '[]', i: 0, ar: 0 }, ':': { ty: '[]', i: 1, ar: 2 }, LT: { ty: 'Ordering', i: 0 }, EQ: { ty: 'Ordering', i: 1 }, GT: { ty: 'Ordering', i: 2 } };
  const tyCons = { Bool: ['False', 'True'], Ordering: ['LT', 'EQ', 'GT'] };
  const inst = {}; // méthode → type → implémentation (thunk)
  const defaults = {};
  const tyName = v => typeof v === 'bigint' ? 'Integer' : typeof v === 'number' ? 'Double' : v instanceof Char ? 'Char' : typeof v === 'function' ? '->' : v instanceof IO ? 'IO' : /^\(/.test(v.n) ? v.n : (conInfo[v.n] || {}).ty || v.n;
  const find = (m, v) => { const T = inst[m]; if (!T) return null; const n = tyName(v); return T[n] || (n === 'Integer' ? T.Int : n === 'Double' ? T.Float : null) || null; };
  const chEsc = (c, q) => c === '\n' ? '\\n' : c === '\t' ? '\\t' : c === '\\' ? '\\\\' : c === q ? '\\' + q : c.codePointAt(0) > 126 ? '\\' + c.codePointAt(0) : c;
  function show(v, p) {
    v = force(v); p = p || 0;
    const u = find('show', v); if (u) return arr(ap(u, v)).map(c => force(c).c).join('');
    if (typeof v === 'bigint') return v < 0n && p > 6 ? '(' + v + ')' : String(v);
    if (typeof v === 'number') { const s = showDouble(v); return v < 0 && p > 6 ? '(' + s + ')' : s; }
    if (v instanceof Char) return "'" + chEsc(v.c, "'") + "'";
    if (typeof v === 'function') throw new HsErr('No instance for (Show (a -> b))');
    if (v.n === '[]') return '[]';
    if (v.n === ':') { const xs = arr(v).map(force); return xs[0] instanceof Char ? '"' + xs.map(c => chEsc(c.c, '"')).join('') + '"' : '[' + xs.map(x => show(x)).join(',') + ']'; }
    if (/^\(/.test(v.n)) return '(' + v.a.map(x => show(x)).join(',') + ')';
    if (!v.a.length) return v.n;
    const fs = (conInfo[v.n] || {}).fields;
    const s = fs && fs.length ? v.n + ' {' + fs.map((f, i) => f + ' = ' + show(v.a[i])).join(', ') + '}' : v.n + ' ' + v.a.map(x => show(x, 11)).join(' ');
    return p > 10 ? '(' + s + ')' : s;
  }
  function eq(a, b) {
    for (;;) {
      a = force(a); b = force(b);
      const u = find('==', a); if (u) return isT(ap(u, a, b));
      const w = find('/=', a); if (w) return !isT(ap(w, a, b));
      if (typeof a === 'bigint' || typeof a === 'number') return a == b; // eslint-disable-line eqeqeq
      if (a instanceof Char) return a.c === b.c;
      if (a.n !== b.n) return false;
      if (!a.a.length) return true;
      for (let i = 0; i < a.a.length - 1; i++) if (!eq(a.a[i], b.a[i])) return false;
      [a, b] = [a.a[a.a.length - 1], b.a[b.a.length - 1]];
    }
  }
  function cmp(a, b) {
    for (;;) {
      a = force(a); b = force(b);
      const u = find('compare', a); if (u) return conInfo[force(ap(u, a, b)).n].i - 1;
      const w = find('<=', a); if (w) return isT(ap(w, a, b)) ? (eq(a, b) ? 0 : -1) : 1;
      if (typeof a === 'bigint' || typeof a === 'number') return a < b ? -1 : a > b ? 1 : 0;
      if (a instanceof Char) return Math.sign(a.c.codePointAt(0) - b.c.codePointAt(0));
      if (a.n !== b.n) return Math.sign(conInfo[a.n].i - conInfo[b.n].i);
      if (!a.a.length) return 0;
      for (let i = 0; i < a.a.length - 1; i++) { const c = cmp(a.a[i], b.a[i]); if (c) return c; }
      [a, b] = [a.a[a.a.length - 1], b.a[b.a.length - 1]];
    }
  }
  const num = (op, f) => fn(2, (a, b) => { a = force(a); const u = find(op, a); if (u) return ap(u, a, b); b = force(b); if (typeof a !== typeof b) { a = Number(a); b = Number(b); } return f(a, b); });
  const int = f => fn(2, (a, b) => { a = force(a); b = force(b); if (b === 0n) throw new HsErr('divide by zero'); return f(a, b); });
  const fdiv = (a, b) => { const q = a / b; return (a % b !== 0n && (a < 0n) !== (b < 0n)) ? q - 1n : q; };
  const enumOf = v => { v = force(v); return typeof v === 'bigint' ? v : typeof v === 'number' ? v : v instanceof Char ? BigInt(v.c.codePointAt(0)) : BigInt(conInfo[v.n].i); };
  const fromE = (n, like) => { if (typeof like === 'bigint' || typeof like === 'number') return n; if (like instanceof Char) return new Char(String.fromCodePoint(Number(n))); const cs = tyCons[tyName(like)]; if (n < 0n || n >= cs.length) throw new HsErr('Prelude.Enum : pas de successeur ou de prédécesseur'); return new Con(cs[Number(n)], []); };
  function range(a, b, to) {
    a = force(a); let x = enumOf(a), st = b === null ? (typeof x === 'number' ? 1 : 1n) : null, lim = to === null ? null : enumOf(to);
    if (b !== null) { let y = enumOf(b); if (typeof x !== typeof y) { x = Number(x); y = Number(y); } st = y - x; }
    if (typeof x === 'number' || typeof st === 'number' || typeof lim === 'number') { x = Number(x); st = Number(st); lim = lim === null ? null : Number(lim) + st / 2; }
    if (lim === null && !(typeof a === 'bigint' || typeof a === 'number')) lim = a instanceof Char ? 1114111n : BigInt(tyCons[tyName(a)].length - 1);
    const x0 = x; const go = k => { const v = typeof x0 === 'number' ? x0 + k * st : x0 + BigInt(k) * st; if (lim !== null && (st >= 0 ? v > lim : v < lim)) return NIL; return cons(fromE(v, a), new Thunk(() => go(k + 1))); };
    return go(0);
  }
  const G = Object.create(null);
  const N = (n, k, f) => { G[n] = fn(k, f); };
  const fl = f => a => f(Number(force(a)));
  G['+'] = num('+', (a, b) => a + b); G['-'] = num('-', (a, b) => a - b); G['*'] = num('*', (a, b) => a * b);
  G['/'] = fn(2, (a, b) => Number(force(a)) / Number(force(b))); G['**'] = fn(2, (a, b) => Number(force(a)) ** Number(force(b)));
  G['^'] = fn(2, (a, b) => { a = force(a); b = force(b); if (b < 0n) throw new HsErr('Negative exponent'); if (typeof a === 'bigint') return a ** b; let r = 1; for (let i = 0n; i < b; i++) r *= a; return r; });
  G.div = int(fdiv); G.mod = int((a, b) => a - b * fdiv(a, b)); G.quot = int((a, b) => a / b); G.rem = int((a, b) => a % b);
  N('negate', 1, a => { a = force(a); const u = find('negate', a); return u ? ap(u, a) : -a; }); N('abs', 1, a => { a = force(a); const u = find('abs', a); return u ? ap(u, a) : a < 0 ? -a : a; });
  N('signum', 1, a => { a = force(a); return typeof a === 'bigint' ? (a > 0n ? 1n : a < 0n ? -1n : 0n) : Math.sign(a); });
  N('fromIntegral', 1, a => force(a)); N('fromInteger', 1, a => force(a)); N('toInteger', 1, a => force(a)); N('realToFrac', 1, a => force(a));
  N('sqrt', 1, fl(Math.sqrt)); N('exp', 1, fl(Math.exp)); N('log', 1, fl(Math.log)); N('sin', 1, fl(Math.sin)); N('cos', 1, fl(Math.cos)); G.pi = Math.PI;
  N('truncate', 1, a => BigInt(Math.trunc(Number(force(a))))); N('floor', 1, a => BigInt(Math.floor(Number(force(a))))); N('ceiling', 1, a => BigInt(Math.ceil(Number(force(a)))));
  N('round', 1, a => { const x = Number(force(a)), f = Math.floor(x), d = x - f; return BigInt(d < 0.5 ? f : d > 0.5 ? f + 1 : f % 2 ? f + 1 : f); });
  const C = (op, f) => N(op, 2, (a, b) => { const u = find(op, force(a)); return u ? ap(u, a, b) : bool(f(a, b)); });
  C('==', eq); C('/=', (a, b) => !eq(a, b)); C('<', (a, b) => cmp(a, b) < 0); C('<=', (a, b) => cmp(a, b) <= 0); C('>', (a, b) => cmp(a, b) > 0); C('>=', (a, b) => cmp(a, b) >= 0);
  N('compare', 2, (a, b) => new Con(['LT', 'EQ', 'GT'][cmp(a, b) + 1], [])); N('max', 2, (a, b) => cmp(a, b) > 0 ? force(a) : force(b)); N('min', 2, (a, b) => cmp(a, b) <= 0 ? force(a) : force(b));
  N('&&', 2, (a, b) => isT(a) ? force(b) : bool(false)); N('||', 2, (a, b) => isT(a) ? bool(true) : force(b));
  N('succ', 1, a => { const v = force(a), e = enumOf(v); return fromE(typeof e === 'number' ? e + 1 : e + 1n, v); }); N('pred', 1, a => { const v = force(a), e = enumOf(v); return fromE(typeof e === 'number' ? e - 1 : e - 1n, v); });
  N('fromEnum', 1, a => enumOf(a)); N('ord', 1, a => enumOf(a)); N('chr', 1, a => new Char(String.fromCodePoint(Number(force(a)))));
  G.toEnum = G.chr; // suffisant pour :: Char
  N('toUpper', 1, a => new Char(force(a).c.toUpperCase())); N('toLower', 1, a => new Char(force(a).c.toLowerCase()));
  N('isUpper', 1, a => bool(/\p{Lu}/u.test(force(a).c))); N('isLower', 1, a => bool(/\p{Ll}/u.test(force(a).c))); N('isAlpha', 1, a => bool(/\p{L}/u.test(force(a).c))); N('isDigit', 1, a => bool(/\d/.test(force(a).c)));
  N('digitToInt', 1, a => BigInt(parseInt(force(a).c, 16)));
  N('show', 1, a => str(show(a))); N('error', 1, a => { throw new HsErr(arr(a).map(c => force(c).c).join('')); }); G.undefined = new Thunk(() => { throw new HsErr('Prelude.undefined'); });
  N('seq', 2, (a, b) => { force(a); return force(b); });
  N('sort', 1, l => list(arr(l).map((x, i) => [x, i]).sort((x, y) => cmp(x[0], y[0]) || x[1] - y[1]).map(x => x[0])));
  const UNIT = new Con('()', []), txt = l => arr(l).map(c => force(c).c).join('');
  const out = { s: '' };
  N('putStr', 1, l => new IO(() => { out.s += txt(l); return UNIT; })); N('putStrLn', 1, l => new IO(() => { out.s += txt(l) + '\n'; return UNIT; })); N('print', 1, a => new IO(() => { out.s += show(a) + '\n'; return UNIT; }));
  N('return', 1, a => new IO(() => a)); N('>>=', 2, (m, f) => new IO(() => force(ap(f, force(m).run())).run())); N('>>', 2, (m, n) => new IO(() => { force(m).run(); return force(n).run(); }));

  /* ---- motifs ---- */
  function match(p, v, env) {
    switch (p.p) {
      case 'wild': return true;
      case 'var': env[p.n] = v; return true;
      case 'as': env[p.n] = v; return match(p.x, v, env);
      case 'lit': { const x = force(v); return p.k === 'str' ? eq(x, str(p.v)) : p.k === 'char' ? x.c === p.v : x == p.v; } // eslint-disable-line eqeqeq
      case 'con': { const x = force(v); if (x.n !== p.c) return false; for (let i = 0; i < p.a.length; i++) if (!match(p.a[i], x.a[i], env)) return false; return true; }
    }
  }
  const pvars = (p, o = []) => { if (p.n && p.p !== 'con') o.push(p.n); if (p.x) pvars(p.x, o); (p.a || []).forEach(q => pvars(q, o)); return o; };
  function bindAll(ds, env) {
    for (const d of ds) {
      if (d.d === 'bind') {
        const ar = d.cl[0].pats.length;
        if (!ar) env[d.n] = new Thunk(() => { const r = rhs(d.cl[0].rhs, env); if (r === FAIL) throw new HsErr('Non-exhaustive guards in ' + d.n); return r; });
        else env[d.n] = fn(ar, (...xs) => { for (const c of d.cl) { const e = Object.create(env); if (c.pats.every((p, i) => match(p, xs[i], e))) { const r = rhs(c.rhs, e); if (r !== FAIL) return r; } } throw new HsErr('Non-exhaustive patterns in function ' + d.n); });
      } else if (d.d === 'pat') {
        const all = new Thunk(() => { const e = Object.create(null); if (!match(d.p, new Thunk(() => rhs(d.rhs, env)), e)) throw new HsErr('Irrefutable pattern failed'); return e; });
        pvars(d.p).forEach(n => { env[n] = new Thunk(() => { all.f && (all.v = all.f(), all.f = null); return all.v[n]; }); });
      }
    }
  }
  const FAIL = { fail: true };
  let steps = 0;
  function rhs(r, env) {
    let e = env; if (r.wh.length) { e = Object.create(env); bindAll(r.wh, e); }
    for (const [c, x] of r.gs) if (!c || isT(ev(c, e))) return ev(x, e);
    return FAIL;
  }
  const lazy = (x, env) => x.e === 'lit' && x.k !== 'str' ? ev(x, env) : new Thunk(() => ev(x, env));
  function ev(x, env) {
    if (++steps > 3e7) throw new HsErr('calcul trop long');
    switch (x.e) {
      case 'var': { const v = env[x.n]; if (v === undefined) throw new HsErr('Variable not in scope: ' + x.n); return force(v); }
      case 'con': { if (/^\(,/.test(x.n)) return fn(x.n.length - 1, (...a) => new Con(x.n, a)); const ci = conInfo[x.n]; if (!ci) throw new HsErr('Data constructor not in scope: ' + x.n); return ci.ar ? fn(ci.ar, (...a) => new Con(x.n, a.map((y, i) => (ci.dbl && ci.dbl[i] ? new Thunk(() => Number(force(y))) : y)))) : new Con(x.n, []); }
      case 'lit': return x.k === 'str' ? str(x.v) : x.k === 'char' ? new Char(x.v) : x.v;
      case 'paren': return ev(x.x, env);
      case 'sig': { const v = ev(x.x, env); return typeof v === 'bigint' && ['Float', 'Double'].includes(x.q.t.con) ? Number(v) : v; }
      case 'neg': return ap(G.negate, lazy(x.x, env));
      case 'app': return force(ap(ev(x.f, env), lazy(x.a, env)));
      case 'bin': return force(ap(x.op === ':' ? fn(2, cons) : /^\p{Lu}/u.test(x.op) ? ev({ e: 'con', n: x.op }, env) : ev({ e: 'var', n: x.op }, env), lazy(x.l, env), lazy(x.r, env)));
      case 'lsec': { const l = lazy(x.x, env); return y => ap(x.op === ':' ? fn(2, cons) : env[x.op], l, y); }
      case 'rsec': { const r = lazy(x.x, env); return y => ap(x.op === ':' ? fn(2, cons) : env[x.op], y, r); }
      case 'lam': return fn(x.ps.length, (...a) => { const e = Object.create(env); if (!x.ps.every((p, i) => match(p, a[i], e))) throw new HsErr('Non-exhaustive patterns in lambda'); return ev(x.x, e); });
      case 'let': { const e = Object.create(env); bindAll(x.ds, e); return ev(x.x, e); }
      case 'if': return ev(isT(ev(x.c, env)) ? x.a : x.b, env);
      case 'case': { const v = lazy(x.x, env); for (const a of x.alts) { const e = Object.create(env); if (match(a.p, v, e)) { const r = rhs(a.rhs, e); if (r !== FAIL) return r; } } throw new HsErr('Non-exhaustive patterns in case'); }
      case 'tuple': return x.xs.length ? new Con('(' + ','.repeat(x.xs.length - 1) + ')', x.xs.map(y => lazy(y, env))) : new Con('()', []);
      case 'list': return list(x.xs.map(y => lazy(y, env)));
      case 'range': return range(lazy(x.a, env), x.b && lazy(x.b, env), x.to && lazy(x.to, env));
      case 'comp': {
        const go = (k, e, rest) => {
          if (k === x.qs.length) return cons(lazy(x.x, e), rest);
          const q = x.qs[k];
          if (q.s === 'exp') return isT(ev(q.x, e)) ? go(k + 1, e, rest) : force(rest);
          if (q.s === 'let') { const e2 = Object.create(e); bindAll(q.ds, e2); return go(k + 1, e2, rest); }
          const loop = l => { l = force(l); for (;;) { if (l.n === '[]') return force(rest); const e2 = Object.create(e), tl = l.a[1]; if (match(q.p, l.a[0], e2)) { const ret = new Thunk(() => loop(tl)); return go(k + 1, e2, ret); } l = force(tl); } };
          return loop(ev(q.x, e));
        };
        return go(0, env, NIL);
      }
      case 'do': {
        const go = (k, e) => { const s = x.ss[k]; if (s.s === 'let') { const e2 = Object.create(e); bindAll(s.ds, e2); return go(k + 1, e2); } const m = ev(s.x, e); if (k === x.ss.length - 1) return m; return new IO(() => { const v = m.run(), e2 = Object.create(e); if (s.s === 'gen') match(s.p, v, e2); return go(k + 1, e2).run(); }); };
        return go(0, env);
      }
      case 'rec': {
        if (x.x.e === 'con') { const ci = conInfo[x.x.n]; return new Con(x.x.n, ci.fields.map(f => { const h = x.fs.find(g => g[0] === f); return h ? lazy(h[1], env) : new Thunk(() => { throw new HsErr('Missing field ' + f); }); })); }
        const v = ev(x.x, env), ci = conInfo[v.n]; return new Con(v.n, v.a.map((y, i) => { const h = x.fs.find(g => g[0] === ci.fields[i]); return h ? lazy(h[1], env) : y; }));
      }
    }
    throw new HsErr('évaluation : ' + x.e);
  }
  function load(ds) {
    for (const d of ds) {
      if (d.d === 'data') {
        tyCons[d.n] = d.cons.map(c => c.c);
        d.cons.forEach((c, i) => { conInfo[c.c] = { ty: d.n, i, ar: c.args.length, fields: c.fields, dbl: c.args.map(a => ['Double', 'Float'].includes(a.con)) }; });
        const fs = new Set(d.cons.flatMap(c => c.fields));
        fs.forEach(f => { G[f] = r => { r = force(r); const i = conInfo[r.n].fields.indexOf(f); if (i < 0) throw new HsErr('No match in record selector ' + f); return force(r.a[i]); }; });
      } else if (d.d === 'class') {
        const defs = Object.create(G); bindAll(group(d.ds.filter(x => x.d === 'fun')), defs);
        const ms = d.ds.filter(x => x.d === 'sig').flatMap(x => x.names);
        ms.forEach(m => {
          inst[m] = {}; if (Object.prototype.hasOwnProperty.call(defs, m)) defaults[m] = defs[m];
          const disp = a => x => { const b = [...a, x], v = force(x), u = find(m, v); if (u) return force(ap(u, ...b)); if (b.length >= 4) throw new HsErr('No instance for ' + m); return disp(b); };
          G[m] = disp([]);
        });
        d.methods = ms; classes[d.n] = d;
      } else if (d.d === 'instance') {
        const e = Object.create(G); bindAll(group(d.ds.filter(x => x.d === 'fun')), e);
        const T = d.t.fn ? '->' : d.t.con, own = Object.keys(e);
        own.forEach(m => { (inst[m] = inst[m] || {})[T] = e[m]; });
        // les autres définitions voient les méthodes via le dispatch global
        own.forEach(m => { delete e[m]; });
        const k = classes[d.n]; if (k) k.methods.forEach(m => { if (!own.includes(m) && defaults[m]) inst[m][T] = defaults[m]; });
      }
    }
    bindAll(ds.filter(d => d.d === 'bind' || d.d === 'pat'), G);
  }
  const classes = {};
  return { G, load, ev: (x) => { steps = 0; return ev(x, G); }, show, out, IO, reset: () => { out.s = ''; } };
}

/* ============================ Types ============================ */
let uid = 0;
class TV { constructor(cs) { this.id = ++uid; this.ref = null; this.cs = new Set(cs || []); } }
const T = (n, ...a) => ({ n, a });
const FN = (a, b) => T('->', a, b), LIST = a => T('[]', a);
const prune = t => { while (t instanceof TV && t.ref) t = t.ref; return t; };
const SUPER = { Ord: ['Eq'], Num: [], Real: ['Num', 'Ord'], Integral: ['Real', 'Enum'], Fractional: ['Num'], Floating: ['Fractional'], RealFrac: ['Real', 'Fractional'] };
class TypeErr extends Error {}
function makeChecker() {
  const sup = Object.assign(Object.create(null), SUPER);
  const closure = c => new Set([c, ...(sup[c] || []).flatMap(x => [...closure(x)])]);
  const insts = Object.create(null); // classe → type → contexte par argument
  const addI = (c, t, ctx) => { (insts[c] = insts[c] || Object.create(null))[t] = ctx || []; };
  for (const [t, cs] of Object.entries({ Int: 'Eq Ord Show Read Enum Num Real Integral Bounded', Integer: 'Eq Ord Show Read Enum Num Real Integral', Double: 'Eq Ord Show Read Enum Num Real Fractional Floating RealFrac', Float: 'Eq Ord Show Read Enum Num Real Fractional Floating RealFrac', Char: 'Eq Ord Show Read Enum Bounded', Bool: 'Eq Ord Show Read Enum Bounded', Ordering: 'Eq Ord Show Read Enum', '()': 'Eq Ord Show' })) cs.split(' ').forEach(c => addI(c, t));
  ['Eq', 'Ord', 'Show', 'Read'].forEach(c => { addI(c, '[]', [[c]]); addI(c, 'Maybe', [[c]]); for (let n = 1; n < 5; n++) addI(c, '(' + ','.repeat(n) + ')', Array(n + 1).fill([c])); });
  const syn = { String: { ps: [], t: { con: '[]', args: [{ con: 'Char', args: [] }] } } }, kinds = { Int: 0, Integer: 0, Double: 0, Float: 0, Char: 0, Bool: 0, Ordering: 0, IO: 1 };
  const conT = Object.create(null), fieldT = Object.create(null), genv = Object.create(null), classMeth = Object.create(null);

  function showT(t, names, p) {
    t = prune(t); names = names || new Map(); p = p || 0;
    if (t instanceof TV) { if (!names.has(t)) names.set(t, 'abcdefghijklmnopqrstuvwxyz'[names.size]); return names.get(t); }
    if (t.sk) return t.sk;
    if (t.n === '->') { const s = showT(t.a[0], names, 1) + ' -> ' + showT(t.a[1], names, 0); return p > 0 ? '(' + s + ')' : s; }
    if (t.n === '[]') return prune(t.a[0]).n === 'Char' ? 'String' : '[' + showT(t.a[0], names) + ']';
    if (/^\(/.test(t.n)) return '(' + t.a.map(x => showT(x, names)).join(', ') + ')';
    const s = [t.n, ...t.a.map(x => showT(x, names, 2))].join(' '); return p > 1 && t.a.length ? '(' + s + ')' : s;
  }
  function showQ(t) { const names = new Map(), s = showT(t, names), cs = []; names.forEach((n, v) => { const min = [...v.cs].filter(c => ![...v.cs].some(d => d !== c && closure(d).has(c))); min.sort().forEach(c => cs.push(c + ' ' + n)); }); return (cs.length ? (cs.length > 1 ? '(' + cs.join(', ') + ')' : cs[0]) + ' => ' : '') + s; }
  function need(c, t) {
    t = prune(t);
    if (t instanceof TV) { t.cs.add(c); return; }
    if (t.sk) { if (![...t.cls].some(d => closure(d).has(c))) throw new TypeErr(`contrainte manquante dans la signature : (${c} ${t.sk})`); return; }
    const I = insts[c] && insts[c][t.n]; if (!I) throw new TypeErr(`No instance for (${c} ${showT(t, null, 2)})`);
    t.a.forEach((x, i) => (I[i] || []).forEach(d => need(d, x)));
  }
  const occurs = (v, t) => { t = prune(t); return t === v || (!(t instanceof TV) && t.a.some(x => occurs(v, x))); };
  function unify(a, b) {
    a = prune(a); b = prune(b); if (a === b) return;
    if (a instanceof TV) { if (occurs(a, b)) throw new TypeErr(`type infini : ${showT(a)} ~ ${showT(b)}`); a.ref = b; a.cs.forEach(c => need(c, b)); return; }
    if (b instanceof TV) return unify(b, a);
    if (a.n !== b.n || a.sk !== b.sk || a.a.length !== b.a.length) throw new TypeErr(`types incompatibles : ${showT(a)} et ${showT(b)}`);
    a.a.forEach((x, i) => unify(x, b.a[i]));
  }
  function conv(t, vs) { // type syntaxique → type interne
    if (t.fn) return FN(conv(t.fn[0], vs), conv(t.fn[1], vs));
    if (t.v) { if (!vs[t.v]) vs[t.v] = vs.$new ? vs.$new(t.v) : new TV(); return vs[t.v]; }
    if (syn[t.con]) { const s = syn[t.con]; if (s.ps.length !== t.args.length) throw new TypeErr(`le synonyme ${t.con} attend ${s.ps.length} paramètre(s)`); const w = Object.create(null); s.ps.forEach((p, i) => { w[p] = conv(t.args[i], vs); }); return conv(s.t, w); }
    if (!/^[[(]/.test(t.con)) { if (!(t.con in kinds)) throw new TypeErr('type inconnu : ' + t.con); if (kinds[t.con] !== t.args.length) throw new TypeErr(`le type ${t.con} attend ${kinds[t.con]} paramètre(s)`); }
    return T(t.con, ...t.args.map(x => conv(x, vs)));
  }
  const conQ = q => { const vs = Object.create(null); const t = conv(q.t, vs); q.ctx.forEach(([c, v]) => { if (!vs[v]) throw new TypeErr('variable de contrainte inutilisée : ' + v); if (!insts[c]) throw new TypeErr('classe inconnue : ' + c); vs[v].cs.add(c); }); return t; };
  const skolem = q => { const vs = Object.create(null); vs.$new = n => ({ n: 'sk' + (++uid), sk: n, a: [], cls: new Set(q.ctx.filter(c => c[1] === n).map(c => c[0])) }); return conv(q.t, vs); };
  const ftv = (t, o) => { t = prune(t); if (t instanceof TV) o.add(t); else t.a.forEach(x => ftv(x, o)); return o; };
  const gen = (t, mono, noCs) => { const fixed = new Set(); mono.forEach(m => ftv(m, fixed)); return { t, vs: [...ftv(t, new Set())].filter(v => !fixed.has(v) && !(noCs && v.cs.size)) }; };
  function inst(s) { if (!s.vs.length) return s.t; const m = new Map(s.vs.map(v => [v, new TV(v.cs)])); const go = t => { t = prune(t); if (t instanceof TV) return m.get(t) || t; return t.a.length ? { n: t.n, sk: t.sk, cls: t.cls, a: t.a.map(go) } : t; }; return go(s.t); }
  const M = t => ({ t, vs: [] });
  const con = n => { if (/^\(,/.test(n)) { const vs = Array.from({ length: n.length - 1 }, () => new TV()); return vs.reduceRight((r, v) => FN(v, r), T(n, ...vs)); } if (n === '()') return T('()'); if (!conT[n]) throw new TypeErr('constructeur inconnu : ' + n); return inst(conT[n]); };

  function pat(p, env, mono) {
    switch (p.p) {
      case 'wild': return new TV();
      case 'var': { if (Object.prototype.hasOwnProperty.call(env, p.n) && env[p.n].fresh === mono.key) throw new TypeErr(`variable « ${p.n} » répétée dans un motif`); const v = new TV(); env[p.n] = M(v); env[p.n].fresh = mono.key; mono.push(v); return v; }
      case 'as': { const t = pat(p.x, env, mono); env[p.n] = M(t); mono.push(t); return t; }
      case 'lit': return p.k === 'str' ? LIST(T('Char')) : p.k === 'char' ? T('Char') : new TV(p.k === 'int' ? ['Num', 'Eq'] : ['Fractional', 'Eq']);
      case 'con': { let t = con(p.c); for (const a of p.a) { t = prune(t); if (t.n !== '->') throw new TypeErr('trop d\'arguments pour le constructeur ' + p.c); unify(t.a[0], pat(a, env, mono)); t = t.a[1]; } if (prune(t).n === '->') throw new TypeErr('pas assez d\'arguments pour le constructeur ' + p.c); return t; }
    }
  }
  const sub = (env, mono) => { const e = Object.create(env), m = mono.slice(); m.key = {}; return [e, m]; };
  function rhs(r, env, mono, res) {
    let [e, m] = [env, mono]; if (r.wh.length) { [e, m] = sub(env, mono); binds(r.wh, e, m); }
    for (const [c, x] of r.gs) { if (c) unify(T('Bool'), inf(c, e, m)); unify(res, inf(x, e, m)); }
  }
  function clauses(d, env, mono, ty) {
    for (const c of d.cl) { const [e, m] = sub(env, mono); let t = ty; for (const p of c.pats) { t = prune(t); if (t instanceof TV) { const f = FN(new TV(), new TV()); unify(t, f); t = f; } if (t.n !== '->') throw new TypeErr('trop d\'arguments par rapport au type'); unify(t.a[0], pat(p, e, m)); t = t.a[1]; } rhs(c.rhs, e, m, t); }
  }
  const at = (d, f) => { try { return f(); } catch (e) { if (e instanceof TypeErr && !e.where) { e.where = d.n; e.message = `type, dans « ${d.n || 'motif'} » : ` + e.message; } throw e; } };
  function uses(x, o = new Set()) { if (Array.isArray(x)) x.forEach(y => uses(y, o)); else if (x && typeof x === 'object') { if (x.e === 'var') o.add(x.n); if (x.op) o.add(x.op); for (const k in x) if (typeof x[k] === 'object') uses(x[k], o); } return o; }
  const pvars = (p, o = []) => { if (p.n && p.p !== 'con') o.push(p.n); if (p.x) pvars(p.x, o); (p.a || []).forEach(q => pvars(q, o)); return o; };
  function binds(ds, env, mono) {
    const sigs = {}; ds.filter(d => d.d === 'sig').forEach(d => d.names.forEach(n => { sigs[n] = d.q; at({ n }, () => { env[n] = gen(conQ(d.q), []); }); }));
    const bs = ds.filter(d => d.d === 'bind' || d.d === 'pat'), names = b => b.d === 'bind' ? [b.n] : pvars(b.p);
    Object.keys(sigs).forEach(n => { if (!bs.some(b => names(b).includes(n))) throw new TypeErr('signature sans définition : ' + n); });
    const free = bs.filter(b => !(b.d === 'bind' && sigs[b.n])), own = new Map(); free.forEach(b => names(b).forEach(n => own.set(n, b)));
    // composantes fortement connexes
    const idx = new Map(), low = new Map(), st = [], comps = []; let k = 0;
    const visit = b => { idx.set(b, k); low.set(b, k++); st.push(b); uses(b.cl || b.rhs).forEach(n => { const c = own.get(n); if (!c) return; if (!idx.has(c)) { visit(c); low.set(b, Math.min(low.get(b), low.get(c))); } else if (st.includes(c)) low.set(b, Math.min(low.get(b), idx.get(c))); }); if (low.get(b) === idx.get(b)) { const c = []; let x; do { x = st.pop(); c.push(x); } while (x !== b); comps.push(c); } };
    free.forEach(b => { if (!idx.has(b)) visit(b); });
    for (const c of comps) {
      const mm = mono.slice(); mm.key = {};
      c.forEach(b => { if (b.d === 'bind') { const v = new TV(); env[b.n] = M(v); mm.push(v); } else { b.ty = pat(b.p, env, mm); } });
      c.forEach(b => at(b, () => { if (b.d === 'bind') clauses(b, env, mm, env[b.n].t); else rhs(b.rhs, env, mm, b.ty); }));
      const mr = c.some(b => b.d === 'pat' || !b.cl[0].pats.length);
      c.forEach(b => names(b).forEach(n => { env[n] = gen(env[n].t, mono, mr); }));
    }
    bs.filter(b => b.d === 'bind' && sigs[b.n]).forEach(b => at(b, () => clauses(b, env, mono, skolem(sigs[b.n]))));
  }
  function inf(x, env, mono) {
    switch (x.e) {
      case 'var': { const s = env[x.n]; if (!s) throw new TypeErr('Variable not in scope: ' + x.n); return inst(s); }
      case 'con': return con(x.n);
      case 'lit': return x.k === 'str' ? LIST(T('Char')) : x.k === 'char' ? T('Char') : new TV([x.k === 'int' ? 'Num' : 'Fractional']);
      case 'paren': return inf(x.x, env, mono);
      case 'sig': { const t = conQ(x.q); unify(t, inf(x.x, env, mono)); return t; }
      case 'neg': { const t = inf(x.x, env, mono); need('Num', t); return t; }
      case 'app': { const f = inf(x.f, env, mono), a = inf(x.a, env, mono), r = new TV(); unify(f, FN(a, r)); return r; }
      case 'bin': { const f = /^(:|\p{Lu})/u.test(x.op) ? con(x.op) : inf({ e: 'var', n: x.op }, env, mono), l = inf(x.l, env, mono), r = inf(x.r, env, mono), t = new TV(); unify(f, FN(l, FN(r, t))); return t; }
      case 'lsec': case 'rsec': { const f = x.op === ':' ? con(':') : inf({ e: 'var', n: x.op }, env, mono), s = inf(x.x, env, mono), o = new TV(), r = new TV(); unify(f, x.e === 'lsec' ? FN(s, FN(o, r)) : FN(o, FN(s, r))); return FN(o, r); }
      case 'lam': { const [e, m] = sub(env, mono), ps = x.ps.map(p => pat(p, e, m)), r = inf(x.x, e, m); return ps.reduceRight((a, b) => FN(b, a), r); }
      case 'let': { const [e, m] = sub(env, mono); binds(x.ds, e, m); return inf(x.x, e, m); }
      case 'if': { unify(T('Bool'), inf(x.c, env, mono)); const t = inf(x.a, env, mono); unify(t, inf(x.b, env, mono)); return t; }
      case 'case': { const s = inf(x.x, env, mono), r = new TV(); for (const a of x.alts) { const [e, m] = sub(env, mono); unify(s, pat(a.p, e, m)); rhs(a.rhs, e, m, r); } return r; }
      case 'tuple': return x.xs.length ? T('(' + ','.repeat(x.xs.length - 1) + ')', ...x.xs.map(y => inf(y, env, mono))) : T('()');
      case 'list': { const t = new TV(); x.xs.forEach(y => unify(t, inf(y, env, mono))); return LIST(t); }
      case 'range': { const t = new TV(['Enum']); [x.a, x.b, x.to].forEach(y => { if (y) unify(t, inf(y, env, mono)); }); return LIST(t); }
      case 'comp': { let e = env, m = mono; for (const q of x.qs) { if (q.s === 'exp') unify(T('Bool'), inf(q.x, e, m)); else if (q.s === 'let') { [e, m] = sub(e, m); binds(q.ds, e, m); } else { const s = inf(q.x, e, m); [e, m] = sub(e, m); unify(s, LIST(pat(q.p, e, m))); } } return LIST(inf(x.x, e, m)); }
      case 'do': { let e = env, m = mono, r; x.ss.forEach(s => { if (s.s === 'let') { [e, m] = sub(e, m); binds(s.ds, e, m); return; } r = inf(s.x, e, m); const v = new TV(); unify(r, T('IO', v)); if (s.s === 'gen') { [e, m] = sub(e, m); unify(v, pat(s.p, e, m)); } }); return r; }
      case 'rec': { let t; if (x.x.e === 'con') { t = con(x.x.n); while (prune(t).n === '->') t = prune(t).a[1]; } else t = inf(x.x, env, mono); x.fs.forEach(([f, y]) => { if (!fieldT[f]) throw new TypeErr('champ inconnu : ' + f); const v = new TV(); unify(inst(fieldT[f]), FN(t, v)); unify(v, inf(y, env, mono)); }); return t; }
    }
    throw new TypeErr('type : ' + x.e);
  }
  const top = []; top.key = {};
  function load(ds) {
    ds.forEach(d => { if (d.d === 'data') { kinds[d.n] = d.ps.length; delete syn[d.n]; } if (d.d === 'type') { syn[d.n] = d; } });
    ds.forEach(d => {
      if (d.d === 'type') at(d, () => conv(d.t, Object.create(null)));
      if (d.d === 'data') at(d, () => {
        const ctx = c => d.ps.map(p => d.cons.some(k => JSON.stringify(k.args).includes(`{"v":"${p}"}`)) ? [c] : []);
        for (const c in insts) delete insts[c][d.n];
        d.der.forEach(c => { if (!insts[c]) throw new TypeErr('classe inconnue : ' + c); if (c === 'Ord' && !d.der.includes('Eq')) throw new TypeErr('deriving Ord sans Eq'); if (c === 'Enum' && d.cons.some(k => k.args.length)) throw new TypeErr('deriving Enum impossible'); addI(c, d.n, ctx(c)); });
        d.cons.forEach(c => { const vs = Object.create(null); d.ps.forEach(p => { vs[p] = new TV(); }); vs.$new = v => { throw new TypeErr('variable de type inconnue : ' + v); }; const r = T(d.n, ...d.ps.map(p => vs[p])), as = c.args.map(a => conv(a, vs)); conT[c.c] = gen(as.reduceRight((x, y) => FN(y, x), r), []); c.fields.forEach((f, i) => { fieldT[f] = genv[f] = gen(FN(r, as[i]), []); }); });
      });
      if (d.d === 'class') { sup[d.n] = d.ctx.map(c => c[0]); insts[d.n] = insts[d.n] || Object.create(null); classMeth[d.n] = d; d.ds.filter(x => x.d === 'sig').forEach(s => s.names.forEach(n => { genv[n] = gen(conQ({ ctx: [...s.q.ctx, [d.n, d.v]], t: s.q.t }), []); (d.ms = d.ms || {})[n] = s.q; })); }
      if (d.d === 'instance') { const ctx = d.t.args.map(a => d.ctx.filter(c => c[1] === a.v).map(c => c[0])); addI(d.n, d.t.con, ctx); }
    });
    // dérivation : les composants doivent avoir l'instance
    ds.forEach(d => { if (d.d === 'data') at(d, () => d.der.forEach(c => d.cons.forEach(k => { const vs = Object.create(null); vs.$new = n => ({ n: 'sk' + (++uid), sk: n, a: [], cls: new Set([c]) }); k.args.forEach(a => need(c, conv(a, vs))); }))); });
    binds(group2(ds), genv, top);
    ds.forEach(d => {
      if (d.d !== 'class' && d.d !== 'instance') return;
      const k = classMeth[d.n], bs = group(d.ds.filter(x => x.d === 'fun'));
      if (d.d === 'instance') { (sup[d.n] || []).forEach(s => { const vs = Object.create(null); vs.$new = n => ({ n: 'sk' + (++uid), sk: n, a: [], cls: new Set(d.ctx.filter(c => c[1] === n).map(c => c[0])) }); at({ n: 'instance ' + d.n }, () => need(s, conv(d.t, vs))); }); }
      if (k) bs.forEach(b => at({ n: d.d + ' ' + d.n + ' / ' + b.n }, () => {
        const q = k.ms[b.n]; if (!q) throw new TypeErr(`« ${b.n} » n'est pas une méthode de ${d.n}`);
        let t = q.t, ctx = q.ctx;
        if (d.d === 'instance') { const s = z => z.fn ? { fn: z.fn.map(s) } : z.v ? (z.v === k.v ? d.t : z) : { con: z.con, args: z.args.map(s) }; t = s(t); ctx = ctx.concat(d.ctx); } else ctx = ctx.concat([[d.n, k.v]]);
        clauses(b, genv, top, skolem({ ctx, t }));
      }));
    });
  }
  const group2 = ds => ds.filter(d => ['sig', 'bind', 'pat'].includes(d.d));
  conT.True = conT.False = M(T('Bool')); conT.LT = conT.EQ = conT.GT = M(T('Ordering')); { const a = new TV(); conT['[]'] = { t: LIST(a), vs: [a] }; const b = new TV(); conT[':'] = { t: FN(b, FN(LIST(b), LIST(b))), vs: [b] }; }
  const builtinClass = (n, v, ms) => { classMeth[n] = { v, ms: {} }; ms.split(';').forEach(s => { const p = new Parser(s); p.ctx = []; const d = p.decl(); d.names.forEach(m => { classMeth[n].ms[m] = d.q; genv[m] = gen(conQ({ ctx: [[n, v]], t: d.q.t }), []); }); }); };
  builtinClass('Eq', 'a', '(==), (/=) :: a -> a -> Bool'); builtinClass('Ord', 'a', '(<), (<=), (>), (>=) :: a -> a -> Bool;compare :: a -> a -> Ordering;max, min :: a -> a -> a'); builtinClass('Show', 'a', 'show :: a -> String');
  builtinClass('Num', 'a', '(+), (-), (*) :: a -> a -> a;negate, abs, signum :: a -> a;fromInteger :: Integer -> a');
  return { load, genv, conQ, gen, infer: x => { const t = inf(x, genv, top); return t; }, showQ, ambig: t => t, prim(src) { src.trim().split('\n').forEach(l => { const p = new Parser(l.trim()); p.ctx = []; const d = p.decl(); d.names.forEach(n => { genv[n] = gen(conQ(d.q), []); }); }); } };
}

const PRIMS = `
(/) :: Fractional a => a -> a -> a
(**) :: Floating a => a -> a -> a
(^) :: (Num a, Integral b) => a -> b -> a
div, mod, quot, rem :: Integral a => a -> a -> a
fromIntegral :: (Integral a, Num b) => a -> b
toInteger :: Integral a => a -> Integer
realToFrac :: (Real a, Fractional b) => a -> b
sqrt, exp, log, sin, cos :: Floating a => a -> a
pi :: Floating a => a
truncate, floor, ceiling, round :: (RealFrac a, Integral b) => a -> b
(&&), (||) :: Bool -> Bool -> Bool
succ, pred :: Enum a => a -> a
fromEnum :: Enum a => a -> Int
toEnum :: Enum a => Int -> a
ord, digitToInt :: Char -> Int
chr :: Int -> Char
toUpper, toLower :: Char -> Char
isUpper, isLower, isAlpha, isDigit :: Char -> Bool
error :: [Char] -> a
undefined :: a
seq :: a -> b -> b
sort :: Ord a => [a] -> [a]
putStr, putStrLn :: String -> IO ()
print :: Show a => a -> IO ()
return :: a -> IO a
(>>=) :: IO a -> (a -> IO b) -> IO b
(>>) :: IO a -> IO b -> IO b`;
const PRELUDE = `
data Maybe a = Nothing | Just a deriving (Eq, Ord, Show)
infixr 5 ++
otherwise :: Bool
otherwise = True
not :: Bool -> Bool
not True = False
not False = True
id :: a -> a
id x = x
const :: a -> b -> a
const x _ = x
subtract :: Num a => a -> a -> a
subtract x y = y - x
flip :: (a -> b -> c) -> b -> a -> c
flip f x y = f y x
(.) :: (b -> c) -> (a -> b) -> a -> c
(.) f g = \\x -> f (g x)
($) :: (a -> b) -> a -> b
f $ x = f x
fst :: (a, b) -> a
fst (x, _) = x
snd :: (a, b) -> b
snd (_, y) = y
curry :: ((a, b) -> c) -> a -> b -> c
curry f x y = f (x, y)
uncurry :: (a -> b -> c) -> (a, b) -> c
uncurry f p = f (fst p) (snd p)
until :: (a -> Bool) -> (a -> a) -> a -> a
until p f x = if p x then x else until p f (f x)
even, odd :: Integral a => a -> Bool
even n = n \`mod\` 2 == 0
odd n = not (even n)
gcd, lcm :: Integral a => a -> a -> a
gcd a b = if b == 0 then abs a else gcd b (a \`mod\` b)
lcm a b = if a == 0 || b == 0 then 0 else abs ((a \`div\` gcd a b) * b)
divMod :: Integral a => a -> a -> (a, a)
divMod a b = (div a b, mod a b)
map :: (a -> b) -> [a] -> [b]
map _ [] = []
map f (x:xs) = f x : map f xs
(++) :: [a] -> [a] -> [a]
[] ++ ys = ys
(x:xs) ++ ys = x : (xs ++ ys)
filter :: (a -> Bool) -> [a] -> [a]
filter _ [] = []
filter p (x:xs) = if p x then x : filter p xs else filter p xs
concat :: [[a]] -> [a]
concat = foldr (++) []
concatMap :: (a -> [b]) -> [a] -> [b]
concatMap f = concat . map f
head :: [a] -> a
head (x:_) = x
head [] = error "Prelude.head: empty list"
tail :: [a] -> [a]
tail (_:xs) = xs
tail [] = error "Prelude.tail: empty list"
last :: [a] -> a
last [x] = x
last (_:xs) = last xs
last [] = error "Prelude.last: empty list"
init :: [a] -> [a]
init [x] = []
init (x:xs) = x : init xs
init [] = error "Prelude.init: empty list"
null :: [a] -> Bool
null [] = True
null _ = False
length :: [a] -> Int
length = foldl (\\n _ -> n + 1) 0
(!!) :: [a] -> Int -> a
[] !! _ = error "Prelude.!!: index too large"
(x:xs) !! n = if n == 0 then x else if n < 0 then error "Prelude.!!: negative index" else xs !! (n - 1)
reverse :: [a] -> [a]
reverse = foldl (flip (:)) []
foldr :: (a -> b -> b) -> b -> [a] -> b
foldr _ z [] = z
foldr f z (x:xs) = f x (foldr f z xs)
foldl :: (b -> a -> b) -> b -> [a] -> b
foldl _ z [] = z
foldl f z (x:xs) = foldl f (f z x) xs
foldr1, foldl1 :: (a -> a -> a) -> [a] -> a
foldr1 _ [x] = x
foldr1 f (x:xs) = f x (foldr1 f xs)
foldr1 _ [] = error "Prelude.foldr1: empty list"
foldl1 f (x:xs) = foldl f x xs
foldl1 _ [] = error "Prelude.foldl1: empty list"
sum, product :: Num a => [a] -> a
sum = foldl (+) 0
product = foldl (*) 1
and, or :: [Bool] -> Bool
and = foldr (&&) True
or = foldr (||) False
all, any :: (a -> Bool) -> [a] -> Bool
all p = and . map p
any p = or . map p
elem, notElem :: Eq a => a -> [a] -> Bool
elem x = any (== x)
notElem x = all (/= x)
maximum, minimum :: Ord a => [a] -> a
maximum = foldl1 max
minimum = foldl1 min
take, drop :: Int -> [a] -> [a]
take n xs = if n <= 0 then [] else case xs of { [] -> []; (y:ys) -> y : take (n - 1) ys }
drop n xs = if n <= 0 then xs else case xs of { [] -> []; (_:ys) -> drop (n - 1) ys }
splitAt :: Int -> [a] -> ([a], [a])
splitAt n xs = (take n xs, drop n xs)
takeWhile, dropWhile :: (a -> Bool) -> [a] -> [a]
takeWhile _ [] = []
takeWhile p (x:xs) = if p x then x : takeWhile p xs else []
dropWhile _ [] = []
dropWhile p (x:xs) = if p x then dropWhile p xs else x : xs
span :: (a -> Bool) -> [a] -> ([a], [a])
span p xs = (takeWhile p xs, dropWhile p xs)
zip :: [a] -> [b] -> [(a, b)]
zip = zipWith (,)
zipWith :: (a -> b -> c) -> [a] -> [b] -> [c]
zipWith f (x:xs) (y:ys) = f x y : zipWith f xs ys
zipWith _ _ _ = []
unzip :: [(a, b)] -> ([a], [b])
unzip ps = (map fst ps, map snd ps)
lookup :: Eq a => a -> [(a, b)] -> Maybe b
lookup _ [] = Nothing
lookup k ((x,v):r) = if k == x then Just v else lookup k r
replicate :: Int -> a -> [a]
replicate n x = take n (repeat x)
repeat :: a -> [a]
repeat x = x : repeat x
iterate :: (a -> a) -> a -> [a]
iterate f x = x : iterate f (f x)
cycle :: [a] -> [a]
cycle xs = xs ++ cycle xs
unlines :: [String] -> String
unlines = concatMap (++ "\\n")
unwords :: [String] -> String
unwords [] = ""
unwords [w] = w
unwords (w:ws) = w ++ " " ++ unwords ws
lines :: String -> [String]
lines "" = []
lines s = let { (l, r) = span (/= '\\n') s } in l : (if null r then [] else lines (tail r))
words :: String -> [String]
words s = case dropWhile (== ' ') s of { "" -> []; t -> let { (w, r) = span (/= ' ') t } in w : words r }`;

class Session {
  constructor() { this.fix = {}; this.rt = makeRuntime(); this.tc = makeChecker(); this.tc.prim(PRIMS); this.load(PRELUDE); }
  load(src) { const p = new Parser(src, this.fix); const ds = group(p.program()); this.fix = p.fix; this.tc.load(ds); this.rt.load(ds); }
  parse(src) { const p = new Parser(src, this.fix); const e = p.exp(); if (p.tok.k !== 'eof') throw p.err('fin attendue'); return e; }
  type(src) { return this.tc.showQ(this.tc.infer(this.parse(src))); }
  norm(sig) { const p = new Parser('x :: ' + sig, this.fix); return this.tc.showQ(this.tc.conQ(p.decl().q)); }
  /* Renvoie l'affichage GHCi de l'expression. */
  eval(src) {
    const e = this.parse(src), t = this.tc.infer(e); this.tc.showQ(t);
    let v = this.rt.ev(e); this.rt.reset();
    if (v instanceof this.rt.IO) { v.run(); return this.rt.out.s; }
    // littéral entier dont le type est fractionnaire : affichage en flottant
    const ty = this.tc.showQ(t);
    if (typeof v === 'bigint' && /Fractional|Floating|Double|Float/.test(ty)) v = Number(v);
    if (v && v.n === '[]' && /(^|=> )String$/.test(ty)) return '""';
    return this.rt.show(v);
  }
}
module.exports = { Session, HsErr, TypeErr };
