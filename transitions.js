// Page transitions: gives the one homepage card being opened (or returned to)
// the same names as the case page's cover and title, so they morph.
// Names go on that card only, because duplicate names cancel the transition.
// Load in <head> so the listeners exist before the first render.

(() => {
  const cardFor = (url) => {
    if (!url) return null;
    const path = new URL(url, location.href).pathname;
    return [...document.querySelectorAll("a.work, a.case-row, a.tile, a.rtile")]
      .find((a) => new URL(a.href).pathname === path) || null;
  };

  const name = (card) => {
    card.querySelector(".tile-img, .rt-img, .case-shot, .tile").style.viewTransitionName = "case-cover";
    card.querySelector("h2, .tile-id strong, .rt-id strong").style.viewTransitionName = "case-title";
  };
  const unname = (card) => {
    card.querySelector(".tile-img, .rt-img, .case-shot, .tile").style.viewTransitionName = "";
    card.querySelector("h2, .tile-id strong, .rt-id strong").style.viewTransitionName = "";
  };

  // Leaving the homepage for a case study
  addEventListener("pageswap", (e) => {
    if (!e.viewTransition || !e.activation) return;
    const card = cardFor(e.activation.entry.url);
    if (!card) return;
    name(card);
    // clean up, so the page can go into the back/forward cache with no stale names
    e.viewTransition.finished.finally(() => unname(card));
  });

  // Arriving back on the homepage from a case study
  addEventListener("pagereveal", async (e) => {
    if (!e.viewTransition) return;
    const card = cardFor(window.navigation?.activation?.from?.url);
    if (!card) return;
    name(card);
    try { await e.viewTransition.ready; }
    catch (err) { if (err.name !== "InvalidStateError") throw err; }
    finally {
      await e.viewTransition.finished.catch(() => {});
      unname(card);
    }
  });
})();
