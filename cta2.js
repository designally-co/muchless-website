// Final call to action, version 2: the laptop's screen changes through our product screens while the banner is
// on screen, each change made with the square-pixel swap (pixels.js). Reduced motion: the first screen stays.
(() => {
  const el = document.querySelector(".cta .scene-screen");
  if (!el) return;
  const shots = [...el.querySelectorAll("img")];
  if (shots.length < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let i = 0, timer = 0;
  const show = (k) => shots.forEach((s, n) => s.classList.toggle("on", n === k));
  const next = () => { const k = (i + 1) % shots.length; i = k; if (window.PX) PX.swap(el, () => show(k)); else show(k); };
  new IntersectionObserver(([e]) => {
    clearInterval(timer);
    if (e.isIntersecting) timer = setInterval(next, 2800);
  }, { threshold: 0.3 }).observe(el);
})();
