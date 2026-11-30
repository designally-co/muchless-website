// Phones: the header is not sticky. It slides away as the reader scrolls down and comes back as soon as
// they scroll up, then hides again on the next scroll down (after Bricx). It never hides near the top of
// the page or while the menu is open.
(() => {
  const top = document.querySelector(".top");
  if (!top) return;
  const phone = matchMedia("(max-width: 767px)");
  let last = scrollY, ticking = false;
  const update = () => {
    ticking = false;
    const y = scrollY, dy = y - last;
    if (!phone.matches || y < 80 || top.querySelector(".more.open")) top.classList.remove("top-hidden");
    else if (dy > 4) top.classList.add("top-hidden");
    else if (dy < -4) top.classList.remove("top-hidden");
    if (Math.abs(dy) > 4) last = y;
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  phone.addEventListener("change", update);
})();
