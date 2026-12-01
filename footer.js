/* footer: the back to top button scrolls smoothly (instantly when reduced motion is on) */
(function () {
  var b = document.querySelector(".site-foot .to-top");
  if (!b) return;
  b.addEventListener("click", function () {
    var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
  });
})();
