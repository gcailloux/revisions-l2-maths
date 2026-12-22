/* Service worker : met tout le site en cache pour un usage 100 % hors ligne.
   La liste PRECACHE et la VERSION sont régénérées par tools/maj-hors-ligne.ps1
   (à relancer après chaque ajout ou modification de fichier). */
// <auto>
const VERSION = '20261222-091935';
const PRECACHE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/style.css',
  './js/app.js',
  './js/content/subjects.js',
  './js/content/aai/courbes.js',
  './js/content/aai/riemann.js',
  './js/content/aai/suites-fonctions.js',
  './js/content/algebre3/coordonnees.js',
  './js/content/algebre3/diagonalisation.js',
  './js/content/algo/arbres.js',
  './js/content/algo/listes.js',
  './js/content/analyse3/integrales-gen.js',
  './js/content/analyse3/series.js',
  './js/content/analyse4/series-entieres.js',
  './js/content/analyse4/series-fonctions.js',
  './js/content/arith-groupes/congruences.js',
  './js/content/arith-groupes/entiers.js',
  './js/content/arith-groupes/groupes.js',
  './js/content/arith-groupes/permutations.js',
  './js/content/arith-groupes/znz.js',
  './js/content/probas/denombrement.js',
  './js/content/probas/va-densite.js',
  './js/content/probas/va-discretes.js',
  './js/content/progfonc/arbres.js',
  './js/content/progfonc/bases.js',
  './js/content/progfonc/ordre-superieur.js',
  './js/content/progfonc/recursivite.js',
  './js/content/progfonc/types.js',
  './js/content/progfonc/zf-classes.js',
  './js/core/mathlib.js',
  './js/core/plot.js',
  './js/core/registry.js',
  './vendor/html-to-image/html-to-image.js',
  './vendor/katex/katex.min.css',
  './vendor/katex/katex.min.js',
  './vendor/katex/contrib/auto-render.min.js',
  './vendor/katex/fonts/KaTeX_AMS-Regular.woff2',
  './vendor/katex/fonts/KaTeX_Caligraphic-Bold.woff2',
  './vendor/katex/fonts/KaTeX_Caligraphic-Regular.woff2',
  './vendor/katex/fonts/KaTeX_Fraktur-Bold.woff2',
  './vendor/katex/fonts/KaTeX_Fraktur-Regular.woff2',
  './vendor/katex/fonts/KaTeX_Main-Bold.woff2',
  './vendor/katex/fonts/KaTeX_Main-BoldItalic.woff2',
  './vendor/katex/fonts/KaTeX_Main-Italic.woff2',
  './vendor/katex/fonts/KaTeX_Main-Regular.woff2',
  './vendor/katex/fonts/KaTeX_Math-BoldItalic.woff2',
  './vendor/katex/fonts/KaTeX_Math-Italic.woff2',
  './vendor/katex/fonts/KaTeX_SansSerif-Bold.woff2',
  './vendor/katex/fonts/KaTeX_SansSerif-Italic.woff2',
  './vendor/katex/fonts/KaTeX_SansSerif-Regular.woff2',
  './vendor/katex/fonts/KaTeX_Script-Regular.woff2',
  './vendor/katex/fonts/KaTeX_Size1-Regular.woff2',
  './vendor/katex/fonts/KaTeX_Size2-Regular.woff2',
  './vendor/katex/fonts/KaTeX_Size3-Regular.woff2',
  './vendor/katex/fonts/KaTeX_Size4-Regular.woff2',
  './vendor/katex/fonts/KaTeX_Typewriter-Regular.woff2',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon.svg'
];
// </auto>

const CACHE = 'revisions-l2-' + VERSION;

self.addEventListener('install', event => {
  // cache: 'reload' contourne le cache HTTP du navigateur : on récupère toujours la version publiée.
  event.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(PRECACHE.map(u => new Request(u, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('revisions-l2-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Cache d'abord (hors ligne), puis réseau ; les nouvelles réponses sont ajoutées au cache.
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(res => {
      if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match('./index.html')))
  );
});
