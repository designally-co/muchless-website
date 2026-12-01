// Services menu: clicking "Services" in the header opens a panel of the service
// areas under the header, as wide as the header it hangs from and in its colours. It closes when the pointer leaves, on Escape, or when the page scrolls.
(() => {
  const top = document.querySelector(".top");
  const link = top && top.querySelector('.top-links a[href$="services.html"]');
  if (!top || !link) return;

  const icon = {
    map: '<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/>',
    flow: '<rect x="3" y="3" width="6" height="6" rx="1.5"/><rect x="15" y="15" width="6" height="6" rx="1.5"/><path d="M9 6h4a3 3 0 0 1 3 3v6"/>',
    spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
    layout: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 9v11"/>',
    app: '<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M9 7h6M9 11h6M9 15h3"/>',
    care: '<path d="M12 21s-7-4.4-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.6-9 9-9 9z"/>',
  };
  // The service areas with the brand guide's names and "what it covers" text, in the guide's order, ungrouped as the guide has them.
  const items = [
    ["discovery", "map", "Discovery and planning", "Define a practical project from a real problem."],
    ["ai-integration", "spark", "AI integration", "Bring AI into documents, knowledge and content."],
    ["workflow-automation", "flow", "Workflow automation", "Connect your tools and automate repeated steps."],
    ["custom-apps", "app", "Custom apps", "Build internal tools, portals and customer apps."],
    ["ux-ui", "layout", "UX/UI improvement", "Improve an existing app’s usability and journeys."],
    ["ongoing-care", "care", "Ongoing care", "Agreed maintenance and support after handover."],
  ];
  const panel = document.createElement("div");
  panel.className = "svc-menu";
  panel.id = "svc-menu";
  panel.innerHTML = '<ul class="svc-menu-grid">' +
    items.map(([slug, ic, name, tag]) => `<li><a href="services/${slug}.html"><svg viewBox="0 0 24 24" aria-hidden="true">${icon[ic]}</svg><strong>${name}</strong><small>${tag}</small></a></li>`).join("") +
    "</ul>" +
    '<a class="svc-menu-foot" href="services.html">Explore all services <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4"/></svg></a>';
  top.appendChild(panel);
  link.dataset.menu = "";
  link.setAttribute("aria-haspopup", "true");
  link.setAttribute("aria-expanded", "false");
  link.setAttribute("aria-controls", "svc-menu");

  let closeTimer = 0;
  const open = () => {
    clearTimeout(closeTimer);
    if (top.classList.contains("menu-open")) return;
    top.classList.add("menu-open");
    link.setAttribute("aria-expanded", "true");
  };
  const close = () => {
    top.classList.remove("menu-open");
    link.setAttribute("aria-expanded", "false");
  };
  const later = () => { clearTimeout(closeTimer); closeTimer = setTimeout(close, 160); };

  // Clicking "Services" opens and closes the panel instead of leaving the page (as Bricx); the panel's
  // "Explore all services" link goes to the overview. A click outside the header closes it.
  link.addEventListener("click", (e) => {
    e.preventDefault();
    top.classList.contains("menu-open") ? close() : open();
  });
  document.addEventListener("pointerdown", (e) => { if (top.classList.contains("menu-open") && !top.contains(e.target)) close(); });
  panel.addEventListener("focusout", (e) => { if (!panel.contains(e.relatedTarget) && e.relatedTarget !== link) later(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && top.classList.contains("menu-open")) { close(); link.focus(); } });
  addEventListener("scroll", () => { if (top.classList.contains("menu-open")) close(); }, { passive: true });
  // the header changing state (docking) while open would move the panel under the pointer, so close it
  let docked = top.classList.contains("docked");
  new MutationObserver(() => {
    const now = top.classList.contains("docked");
    if (now !== docked) { docked = now; if (top.classList.contains("menu-open")) close(); }
  }).observe(top, { attributes: true, attributeFilter: ["class"] });
})();
