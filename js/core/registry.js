/* Registre global : matières, chapitres rédigés, générateurs. */
window.L2 = (function () {
  'use strict';
  const subjects = [];
  const byId = {};
  const content = {};
  /* Semestre affiché par défaut (accueil et menu) ; les autres restent accessibles par leur onglet. */
  const semestreCourant = 2;

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  return {
    subjects, byId, content, esc, semestreCourant,

    /* Déclare une matière (sem : numéro du semestre) et la liste ordonnée de ses chapitres. */
    subject(def) {
      def.sem = def.sem || 1;
      def.chapters = def.chapters || [];
      def.chapters.forEach((c, i) => { c.num = i + 1; c.subject = def.id; });
      subjects.push(def);
      byId[def.id] = def;
    },

    /* Enregistre le contenu d'un chapitre :
       { intro, cours:[blocs], fiche:[items], exercices:[...], methodes:[...], generateurs:{id:{title,diff,make(rng)}} } */
    chapter(sid, cid, def) {
      def.sid = sid; def.cid = cid;
      def.cours = def.cours || [];
      def.fiche = def.fiche || [];
      def.exercices = def.exercices || [];
      def.methodes = def.methodes || [];
      def.generateurs = def.generateurs || {};
      content[sid + '/' + cid] = def;
    },

    get(sid, cid) { return content[sid + '/' + cid] || null; },

    /* Bloc de code Python (échappé, coloré au rendu). */
    code(src) {
      return '<pre class="code"><code>' + esc(src.replace(/^\n+|\s+$/g, '')) + '</code></pre>';
    },

    /* Gabarit étiqueté pour les textes contenant du Haskell : L2.hs`…`
         {{code}}        code dans le texte (échappé : on peut écrire < et &)
         ~~~ … ~~~       bloc de code, testé par tools/verif-haskell.js (lignes « > expr ==> résultat »)
         ~~~x … ~~~      bloc non testé (code à compléter ou volontairement faux)
         ´               remplace l'accent grave de Haskell (x ´div´ y) dans le code */
    hs(strings, ...vals) {
      const bq = s => esc(s.replace(/´/g, '`'));
      // le code peut suivre l'indentation du fichier JS : on retire la marge commune
      const dedent = src => {
        const L = src.split('\n'), m = Math.min(...L.filter(l => l.trim()).map(l => l.search(/\S/)));
        return L.map(l => l.slice(m)).join('\n').replace(/^\n+|\s+$/g, '');
      };
      return (typeof strings === 'string' ? [strings] : strings.raw).map((s, i) => (i ? String(vals[i - 1]) : '') + s).join('')
        .replace(/~~~(x?)\n([\s\S]*?)\n?[ \t]*~~~/g, (_, x, src) => '<pre class="code hs' + (x ? ' nt' : '') + '"><code>' + bq(dedent(src)) + '</code></pre>')
        .replace(/\{\{([\s\S]+?)\}\}/g, (_, src) => '<code>' + bq(src) + '</code>');
    },

    /* Bloc de pseudo-code (échappé, mots-clés colorés au rendu). */
    algo(src) {
      return '<pre class="code pseudo"><code>' + esc(src.replace(/^\n+|\s+$/g, '')) + '</code></pre>';
    }
  };
})();
