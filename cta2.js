// Final call to action, version 2: the laptop's screen slides through our product screens, right to left,
// while the banner is on screen. Reduced motion: the first screen stays.
(() => {
  const el = document.querySelector(".cta .scene-screen");
  if (!el) return;
  const shots = [...el.querySelectorAll("img")];
  if (shots.length < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let i = 0, timer = 0;
  const next = () => {
    const cur = shots[i], nxt = shots[(i + 1) % shots.length];
    // park the incoming screen on the right without animating, then slide both
    nxt.classList.add("reset"); nxt.classList.remove("out", "on"); void nxt.offsetWidth; nxt.classList.remove("reset");
    cur.classList.remove("on"); cur.classList.add("out");
    nxt.classList.add("on");
    i = (i + 1) % shots.length;
  };
  new IntersectionObserver(([e]) => {
    clearInterval(timer);
    if (e.isIntersecting) timer = setInterval(next, 2800);
  }, { threshold: 0.3 }).observe(el);
})();
