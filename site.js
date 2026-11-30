// Shared behaviour for the skeleton pages: the header docks once the page
// title scrolls under it, and the phone menu opens and closes.
(() => {
  const top = document.querySelector(".top");
  const marker = document.querySelector("main h1");
  if (top && marker) {
    let ticking = false;
    const update = () => {
      ticking = false;
      top.classList.toggle("docked", marker.getBoundingClientRect().top < top.offsetHeight);
    };
    addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  const more = document.querySelector(".more");
  if (!more) return;
  const btn = more.querySelector(".more-btn");
  const set = (open) => { more.classList.toggle("open", open); btn.setAttribute("aria-expanded", String(open)); };
  btn.addEventListener("click", () => set(!more.classList.contains("open")));
  more.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => set(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") set(false); });
  document.addEventListener("pointerdown", (e) => { if (!more.contains(e.target)) set(false); });
})();
