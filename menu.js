// Header menus: clicking "Services" or "Company" in the header opens its panel under the header, as wide as the
// dock it hangs from and in its colours. One is open at a time. It closes when the pointer leaves, on Escape, or
// when the page scrolls. book.js drives the same menus through window.mlMenu when it swaps panels.
(() => {
  const top = document.querySelector(".top");
  if (!top) return;
  const svcLink = top.querySelector('.top-links a[href$="services.html"]');
  const coLink = top.querySelector(".top-links a[data-company]");

  const icon = {
    map: '<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/>',
    flow: '<rect x="3" y="3" width="6" height="6" rx="1.5"/><rect x="15" y="15" width="6" height="6" rx="1.5"/><path d="M9 6h4a3 3 0 0 1 3 3v6"/>',
    spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
    layout: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 9v11"/>',
    app: '<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M9 7h6M9 11h6M9 15h3"/>',
    care: '<path d="M12 21s-7-4.4-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.6-9 9-9 9z"/>',
    about: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
    steps: '<path d="M4 18h5v-5h5V8h6"/><circle cx="4" cy="18" r="1.2"/><circle cx="20" cy="8" r="1.2"/>',
  };
  const arrow = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4"/></svg>';
  const card = ([href, ic, name, tag]) => `<li><a href="${href}"><svg viewBox="0 0 24 24" aria-hidden="true">${icon[ic]}</svg><strong>${name}</strong><small>${tag}</small></a></li>`;

  // Services: the service areas with the brand guide's names and "what it covers" text, in the guide's order.
  const services = [
    ["services/discovery.html", "map", "Discovery and planning", "Define a practical project from a real problem."],
    ["services/ai-integration.html", "spark", "AI integration", "Bring AI into documents, knowledge and content."],
    ["services/workflow-automation.html", "flow", "Workflow automation", "Connect your tools and automate repeated steps."],
    ["services/custom-apps.html", "app", "Custom apps", "Build internal tools, portals and customer apps."],
    ["services/ux-ui.html", "layout", "UX/UI improvement", "Improve an existing app’s usability and journeys."],
    ["services/ongoing-care.html", "care", "Ongoing care", "Agreed maintenance and support after handover."],
  ];
  // Company: the two pages about us; each line is its page's own description, trimmed
  const company = [
    ["about.html", "about", "About", "Useful technology within reach of more businesses."],
    ["how-we-work.html", "steps", "How we work", "How a project starts, runs and continues after handover."],
  ];

  const menus = {};
  function build(key, link, items, foot) {
    if (!link) return;
    const panel = document.createElement("div");
    panel.className = "svc-menu" + (key === "co" ? " co-menu" : "");
    panel.id = key + "-menu";
    panel.innerHTML = `<ul class="svc-menu-grid">${items.map(card).join("")}</ul>` + (foot ? `<a class="svc-menu-foot" href="${foot[0]}">${foot[1]} ${arrow}</a>` : "");
    top.appendChild(panel);
    link.dataset.menu = key;
    link.setAttribute("aria-haspopup", "true");
    link.setAttribute("aria-expanded", "false");
    link.setAttribute("aria-controls", panel.id);
    menus[key] = { link, panel };
    // clicking the link opens and closes its panel instead of leaving the page (as Bricx)
    link.addEventListener("click", (e) => { e.preventDefault(); top.dataset.open === key && top.classList.contains("menu-open") ? close() : open(key); });
    panel.addEventListener("focusout", (e) => { if (!panel.contains(e.relatedTarget) && e.relatedTarget !== link) later(); });
  }

  let closeTimer = 0;
  function open(key) {
    clearTimeout(closeTimer);
    if (!menus[key]) return;
    Object.entries(menus).forEach(([k, m]) => { const on = k === key; m.panel.classList.toggle("on", on); m.link.setAttribute("aria-expanded", String(on)); });
    top.dataset.open = key;
    top.classList.add("menu-open");
  }
  function close() {
    top.classList.remove("menu-open");
    Object.values(menus).forEach((m) => m.link.setAttribute("aria-expanded", "false"));
  }
  const later = () => { clearTimeout(closeTimer); closeTimer = setTimeout(close, 160); };

  build("svc", svcLink, services, ["services.html", "Explore all services"]);
  build("co", coLink, company);
  window.mlMenu = { open, close, which: () => (top.classList.contains("menu-open") ? top.dataset.open : null), panel: (k) => menus[k]?.panel, link: (k) => menus[k]?.link };

  document.addEventListener("pointerdown", (e) => { if (top.classList.contains("menu-open") && !top.contains(e.target)) close(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && top.classList.contains("menu-open")) { const k = top.dataset.open; close(); menus[k]?.link.focus(); } });
  addEventListener("scroll", () => { if (top.classList.contains("menu-open")) close(); }, { passive: true });
  // the header changing state (docking) while open would move the panel under the pointer, so close it
  let docked = top.classList.contains("docked");
  new MutationObserver(() => {
    const now = top.classList.contains("docked");
    if (now !== docked) { docked = now; if (top.classList.contains("menu-open")) close(); }
  }).observe(top, { attributes: true, attributeFilter: ["class"] });
})();
