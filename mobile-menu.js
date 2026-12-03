// Phone menu, after Bricx: the menu opens as a full-width card under the header. Services expands in place
// to list the six service areas (names from the brand guide) and "Explore all services". The header's "Book a call"
// is removed from the menu list; on phones the menu ends with Start a project and Book a call, which close it.
(() => {
  const menu = document.getElementById("more-menu");
  if (!menu) return;
  const book = [...menu.querySelectorAll("a")].find((a) => /book a call/i.test(a.textContent));
  if (book) book.remove();
  const svc = [...menu.querySelectorAll("a")].find((a) => /services\.html$/.test(a.getAttribute("href") || ""));
  if (!svc) return;
  // the same icons as the desktop Services menu (menu.js)
  const icon = {
    map: '<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/>',
    flow: '<rect x="3" y="3" width="6" height="6" rx="1.5"/><rect x="15" y="15" width="6" height="6" rx="1.5"/><path d="M9 6h4a3 3 0 0 1 3 3v6"/>',
    spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
    layout: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 9v11"/>',
    app: '<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M9 7h6M9 11h6M9 15h3"/>',
    care: '<path d="M12 21s-7-4.4-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.6-9 9-9 9z"/>',
  };
  // names and short descriptions as in the desktop Services menu (menu.js), from the brand guide
  const areas = [
    ["discovery", "map", "Discovery and planning", "Define a practical project from a real problem."],
    ["ai-integration", "spark", "AI integration", "Bring AI into documents, knowledge and content."],
    ["workflow-automation", "flow", "Workflow automation", "Connect your tools and automate repeated steps."],
    ["custom-apps", "app", "Custom apps", "Build internal tools, portals and customer apps."],
    ["ux-ui", "layout", "UX/UI improvement", "Improve an existing app\u2019s usability and journeys."],
    ["ongoing-care", "care", "Ongoing care", "Agreed maintenance and support after handover."],
  ];
  const wrap = document.createElement("div");
  wrap.className = "mm-group";
  wrap.innerHTML =
    '<button class="mm-toggle" type="button" aria-expanded="false" aria-controls="mm-svc">Services' +
    '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4"/></svg></button>' +
    '<div class="mm-sub" id="mm-svc"><div>' +
    areas.map(([slug, ic, name, tag]) => `<a href="services/${slug}.html"><svg viewBox="0 0 24 24" aria-hidden="true">${icon[ic]}</svg><strong>${name}</strong><small>${tag}</small></a>`).join("") +
    '<a class="mm-all" href="services.html">Explore all services <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4"/></svg></a></div></div>';
  svc.replaceWith(wrap);
  const t = wrap.querySelector(".mm-toggle");
  // one group open at a time: opening Services or Company closes the other
  const only = (g) => menu.querySelectorAll(".mm-group.open").forEach((o) => { if (o !== g) { o.classList.remove("open"); o.querySelector(".mm-toggle")?.setAttribute("aria-expanded", "false"); } });
  t.addEventListener("click", () => {
    const open = !wrap.classList.contains("open");
    if (open) only(wrap);
    wrap.classList.toggle("open", open);
    t.setAttribute("aria-expanded", String(open));
  });
  // Company: About and How we work become one group, as in the desktop header's Company menu (menu.js)
  const hw = [...menu.querySelectorAll("a")].find((a) => /how-we-work\.html$/.test(a.getAttribute("href") || ""));
  const ab = [...menu.querySelectorAll("a")].find((a) => /about\.html$/.test(a.getAttribute("href") || ""));
  if (hw && ab) {
    const co = document.createElement("div");
    co.className = "mm-group";
    co.innerHTML =
      '<button class="mm-toggle" type="button" aria-expanded="false" aria-controls="mm-co">Company' +
      '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4"/></svg></button>' +
      '<div class="mm-sub" id="mm-co"><div>' +
      '<a href="about.html"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg><strong>About</strong><small>Useful technology within reach of more businesses.</small></a>' +
      '<a href="how-we-work.html"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 18h5v-5h5V8h6"/><circle cx="4" cy="18" r="1.2"/><circle cx="20" cy="8" r="1.2"/></svg><strong>How we work</strong><small>How a project starts, runs and continues after handover.</small></a>' +
      '</div></div>';
    hw.replaceWith(co); ab.remove();
    const ct = co.querySelector(".mm-toggle");
    ct.addEventListener("click", () => { const o = !co.classList.contains("open"); if (o) only(co); co.classList.toggle("open", o); ct.setAttribute("aria-expanded", String(o)); });
  }
  // "Book a call" sits in the header; "Start a project" has no room there on phones, so it ends the menu
  // on phones both actions live at the end of the menu: Start a project (lime) and Book a call (outline)
  const ctas = document.createElement("div");
  ctas.className = "mm-ctas";
  ctas.innerHTML = '<a class="mm-book" href="contact.html">Book a call</a><a class="mm-start" href="contact.html?path=idea">Start a project</a>'; // same order as the desktop header
  menu.appendChild(ctas);
  ctas.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => { const m = menu.closest(".more"); if (m) { m.classList.remove("open"); m.querySelector(".more-btn")?.setAttribute("aria-expanded", "false"); } }));
  // dim the page behind the open menu (tapping the dimmed page closes it, via the existing outside-tap handler)
  const more = menu.closest(".more");
  if (more) new MutationObserver(() => document.body.classList.toggle("menu-dim", more.classList.contains("open")))
    .observe(more, { attributes: true, attributeFilter: ["class"] });
  // a tap on the dimmed page only closes the menu; it must not also open whatever is underneath
  if (more) {
    let swallow = false;
    document.addEventListener("pointerdown", (e) => {
      swallow = document.body.classList.contains("menu-dim") && !more.contains(e.target);
      if (swallow) {   // close it here (not via a synthetic click, which the guard below would swallow)
        e.stopPropagation();
        more.classList.remove("open");
        more.querySelector(".more-btn").setAttribute("aria-expanded", "false");
      }
    }, true);
    ["pointerup", "click"].forEach((type) => document.addEventListener(type, (e) => {
      if (!swallow) return;
      e.preventDefault(); e.stopPropagation();
      if (type === "click") swallow = false;
    }, true));
  }
})();
