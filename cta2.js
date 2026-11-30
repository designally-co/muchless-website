// Final call to action, version 2: the laptop's screen cycles through our product screens while the banner
// is on screen. Reduced motion: the first screen stays.
(() => {
  const el = document.querySelector(".cta .scene-screen");
  if (!el) return;
  const shots = [...el.querySelectorAll("img")];
  if (shots.length < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let i = 0, timer = 0;
  const next = () => { shots[i].classList.remove("on"); i = (i + 1) % shots.length; shots[i].classList.add("on"); };
  new IntersectionObserver(([e]) => {
    clearInterval(timer);
    if (e.isIntersecting) timer = setInterval(next, 2800);
  }, { threshold: 0.3 }).observe(el);
})();
