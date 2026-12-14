// Looping motion plays through once and then rests, instead of running forever.
// - Drawn sequences (the Why visuals, Article Studio's step drawings) wait until they are on screen, play one full
//   cycle and stop on the frame where everything is shown.
// - Ambient drift (orbits, the idea strip, the brand-page corridor) runs for a few seconds once on screen, then glides
//   to a stop. Pieces in the same block slow down together, so counter-rotating parts stay upright.
(function () {
  if (!document.getAnimations || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var GLIDE = /^(orbit|counter|idea-drift|gate)/, SKIP = /^(cs-sweep|mlc-glow-a|mlc-glow-b)$/;
  var REST = { whyTravel: .99, whyWin: .99, "cs-art-rise": .5, "cs-art-caret": .25, "cs-art-scan": .98, "cs-art-search": .98, "cs-art-travel": .95, "cs-art-pop": .8, "cs-art-write": .8 };
  var RUN = 6000, EASE = 1600, done = new WeakSet(), groups = new Map();
  var watch = function (el, fn) {
    var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { io.disconnect(); fn(); } }, { rootMargin: "-20% 0px" });
    io.observe(el);
  };
  var cycle = function (a, el) {
    var t = a.effect.getTiming(), d = +t.duration, at = (t.delay || 0) + d * (REST[a.animationName] || .88);
    if (!(d > 0) || at < 0) return;
    a.pause(); a.currentTime = 0;
    watch(el, function () {
      a.play();
      var tick = function () {
        if (a.playState !== "running") return;
        if (a.currentTime >= at) { a.currentTime = at; a.pause(); } else requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  };
  var glide = function (a, el) {
    var root = el.closest("section, figure") || document.body, g = groups.get(root);
    if (!g) {
      g = []; g.over = false; groups.set(root, g);
      watch(root, function () {
        setTimeout(function () {
          var t0 = performance.now();
          var step = function (now) {
            var k = Math.min(1, (now - t0) / EASE), r = Math.pow(1 - k, 2);
            g.forEach(function (x) { if (k < 1) x.playbackRate = Math.max(r, .001); else { x.pause(); x.playbackRate = 1; } });
            if (k < 1) requestAnimationFrame(step); else g.over = true;
          };
          requestAnimationFrame(step);
        }, RUN);
      });
    }
    // a block shown again later (the hero swaps its screens) restarts its animations: once the block has come to
    // rest, they stay still
    if (g.over) a.pause(); else g.push(a);
  };
  var take = function (a) {
    if (done.has(a) || !a.effect || !a.animationName || a.effect.getTiming().iterations !== Infinity || SKIP.test(a.animationName)) return;
    var el = a.effect.target; if (!el || !el.closest) return;
    // the homepage screen row keeps its live screens moving (the brand portal's cards, Article Studio's orbit)
    if (el.closest(".screens")) return;
    done.add(a);
    (GLIDE.test(a.animationName) ? glide : cycle)(a, el);
  };
  var scan = function () { document.getAnimations().forEach(take); };
  scan();
  // drawings added later (Article Studio swaps its step art) are picked up as they start
  document.addEventListener("animationstart", function (e) { e.target.getAnimations().forEach(take); }, true);
  addEventListener("load", scan);
})();
