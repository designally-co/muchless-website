// Book a call and Discuss your idea/workflow, after meyalab.com.
// Every "Book a call" link opens a scheduler modal (person panel, month, time slots, then a short form).
// Every contact.html?path=… link opens a brief popover anchored to the button (a bottom sheet on phones).
// Both still submit to thanks.html, and the links keep working without JavaScript.
// The scheduler is front-end only: the times shown are sample availability until a real calendar is connected.
(() => {
  const REASSURE = "A short conversation, no commitment. We'll tell you honestly whether we're the right fit.";
  const AREAS = ["Discovery and planning", "Workflow automation", "UX/UI improvement", "Custom apps", "AI integration", "Ongoing care"];
  const SLOTS = ["09:30", "10:00", "11:00", "13:30", "14:00", "15:30"]; // sample availability
  const MARK = '<svg viewBox="0 -183 201 183" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M0 -59.78L123.04 -182.82L200.82 -105.04L111.78 -16L200.82 -16L200.82 0L59.78 0ZM22.63 -59.78L60.81 -97.97L115.97 -42.81L89.15 -16L66.41 -16Z"/></svg>';
  const X = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg>';
  const CH = (d) => `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="${d}"/></svg>`;
  const zone = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone.replace(/_/g, " "); } catch { return ""; } })();
  const el = (h) => { const t = document.createElement("template"); t.innerHTML = h.trim(); return t.content.firstChild; };
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const paths = (sel) => `<div class="bk-chips" role="radiogroup" aria-label="What would you like to discuss?">
      <label><input type="radio" name="path" value="workflow"${sel === "workflow" ? " checked" : ""}><span>Your workflow</span></label>
      <label><input type="radio" name="path" value="idea"${sel === "idea" ? " checked" : ""}><span>Your idea</span></label></div>`;

  let last = null; // the element that opened a panel, to return focus
  const lock = (on) => document.documentElement.classList.toggle("bk-lock", on);

  /* ---------- scheduler ---------- */
  let sched, view, pick, pickT, h24 = false;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const free = (d) => d > today && d.getDay() % 6 !== 0 && (d - today) / 864e5 <= 42;
  const fmtT = (t) => { if (h24) return t; const [h, m] = t.split(":").map(Number); return `${(h % 12) || 12}:${String(m).padStart(2, "0")}${h < 12 ? "am" : "pm"}`; };

  function buildSched() {
    sched = el(`<div class="bk-back" hidden><div class="bkm" role="dialog" aria-modal="true" aria-labelledby="bk-t">
      <header class="bk-hd"><span class="bk-av">${MARK}</span><h2 id="bk-t">Book a call</h2><button class="bk-x" type="button" aria-label="Close">${X}</button></header>
      <aside class="bk-who"><p>${REASSURE}</p>
        <ul class="bk-meta"><li>${CH("M8 3.5v4.5l3 2M14 8A6 6 0 1 1 2 8a6 6 0 0 1 12 0z")}30 min</li><li>${CH("M2.5 5h8v6h-8zM10.5 7.5l3-2v5l-3-2")}Video call</li>${zone ? `<li>${CH("M8 2a6 6 0 1 0 0 12A6 6 0 0 0 8 2zM2 8h12M8 2c2 2 2 10 0 12M8 2c-2 2-2 10 0 12")}${esc(zone)}</li>` : ""}</ul>
        <p class="bk-pick" hidden></p></aside>
      <div class="bk-step s1"><div class="bk-cal"><div class="bk-mh"><b></b><span><button type="button" class="pv" aria-label="Previous month">${CH("M10 4L6 8l4 4")}</button><button type="button" class="nx" aria-label="Next month">${CH("M6 4l4 4-4 4")}</button></span></div>
          <div class="bk-dw">${["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => `<span>${d}</span>`).join("")}</div><div class="bk-days"></div></div>
        <div class="bk-times"><div class="bk-th"><b></b><span class="bk-fmt"><button type="button" data-f="12" class="on">12h</button><button type="button" data-f="24">24h</button></span></div><div class="bk-slots"></div></div></div>
      <form class="bk-step s2" action="thanks.html" method="get" hidden>
        <button type="button" class="bk-backbtn">Back</button>
        <input type="hidden" name="when">
        <div class="bk-row"><label>Name<input name="name" autocomplete="name" required></label><label>Email<input name="email" type="email" autocomplete="email" required></label></div>
        <span class="bk-lab">What would you like to discuss?</span>${paths("workflow")}
        <label>What’s in the way, or what would you like to build?<textarea name="what" rows="3"></textarea></label>
        <button class="bk-go" type="submit">Book a call</button></form>
    </div></div>`);
    document.body.append(sched);
    const q = (s) => sched.querySelector(s);
    q(".bk-x").onclick = closeSched;
    sched.addEventListener("pointerdown", (e) => { if (e.target === sched) closeSched(); });
    q(".pv").onclick = () => { view.setMonth(view.getMonth() - 1); drawCal(); };
    q(".nx").onclick = () => { view.setMonth(view.getMonth() + 1); drawCal(); };
    sched.querySelectorAll(".bk-fmt button").forEach((b) => b.onclick = () => { h24 = b.dataset.f === "24"; sched.querySelectorAll(".bk-fmt button").forEach((x) => x.classList.toggle("on", x === b)); drawSlots(); });
    q(".bk-backbtn").onclick = () => step(1);
  }
  function drawCal() {
    const q = (s) => sched.querySelector(s);
    q(".bk-mh b").innerHTML = view.toLocaleDateString("en-GB", { month: "long" }) + ` <span>${view.getFullYear()}</span>`;
    const first = new Date(view.getFullYear(), view.getMonth(), 1), n = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
    let h = "<span></span>".repeat(first.getDay());
    for (let i = 1; i <= n; i++) {
      const d = new Date(view.getFullYear(), view.getMonth(), i), ok = free(d), on = pick && +d === +pick;
      h += `<button type="button" data-d="${+d}"${ok ? "" : " disabled"} class="${ok ? "ok" : ""}${on ? " on" : ""}${+d === +today ? " td" : ""}">${i}</button>`;
    }
    q(".bk-days").innerHTML = h;
    q(".pv").disabled = view <= new Date(today.getFullYear(), today.getMonth(), 1);
    q(".nx").disabled = view >= new Date(today.getFullYear(), today.getMonth() + 1, 1);
    sched.querySelectorAll(".bk-days .ok").forEach((b) => b.onclick = () => { pick = new Date(+b.dataset.d); drawCal(); drawSlots(); });
  }
  function drawSlots() {
    const q = (s) => sched.querySelector(s);
    q(".bk-th b").innerHTML = pick ? pick.toLocaleDateString("en-GB", { weekday: "short" }) + ` <span>${pick.getDate()}</span>` : "";
    q(".bk-slots").innerHTML = pick ? SLOTS.map((t) => `<button type="button" data-t="${t}">${fmtT(t)}</button>`).join("") : "";
    sched.querySelectorAll(".bk-slots button").forEach((b, i) => { b.style.setProperty("--i", i); b.onclick = () => { pickT = b.dataset.t; step(2); }; });
  }
  function step(n) {
    const s2 = n === 2, q = (s) => sched.querySelector(s);
    q(".s1").hidden = s2; q(".s2").hidden = !s2;
    const p = q(".bk-pick");
    p.hidden = !s2;
    if (s2) {
      const label = pick.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }) + ", " + fmtT(pickT);
      p.innerHTML = CH("M2.5 4h11v9.5h-11zM2.5 7h11M5.5 2.5v3M10.5 2.5v3") + esc(label);
      q('[name="when"]').value = label;
      q('[name="name"]').focus();
    }
    sched.querySelector(".bkm").classList.toggle("is2", s2);
  }
  function openSched(from) {
    if (!sched) buildSched();
    last = from; view = new Date(today.getFullYear(), today.getMonth(), 1);
    pick = null; for (let d = new Date(today); ; d.setDate(d.getDate() + 1)) if (free(d)) { pick = new Date(d); break; }
    view = new Date(pick.getFullYear(), pick.getMonth(), 1);
    drawCal(); drawSlots(); step(1);
    sched.hidden = false; lock(true);
    requestAnimationFrame(() => { sched.classList.add("in"); sched.querySelector(".bk-days .on")?.focus({ preventScroll: true }); });
  }
  function closeSched() { if (!sched || sched.hidden) return; sched.classList.remove("in"); lock(false); setTimeout(() => (sched.hidden = true), 200); last?.focus?.({ preventScroll: true }); }

  /* ---------- brief popover ---------- */
  let brief;
  function buildBrief() {
    brief = el(`<div class="br-wrap" hidden><form class="br" role="dialog" aria-modal="true" aria-labelledby="br-t" action="thanks.html" method="get">
      <div class="br-hd"><h2 id="br-t">What would you like to discuss?</h2><button class="bk-x" type="button" aria-label="Close">${X}</button></div>
      <p class="br-sub">${REASSURE}</p>
      <div class="bk-row"><input name="name" placeholder="Name" aria-label="Name" autocomplete="name" required><input name="email" type="email" placeholder="Email" aria-label="Email" autocomplete="email" required></div>
      <span class="bk-lab">Where to start</span>${paths("idea")}
      <span class="bk-lab">Which areas? <em>Optional</em></span>
      <div class="bk-chips multi">${AREAS.map((a) => `<label><input type="checkbox" name="area" value="${a}"><span>${a}</span></label>`).join("")}</div>
      <textarea name="what" rows="3" placeholder="What’s in the way, or what would you like to build?" aria-label="What’s in the way, or what would you like to build?" required></textarea>
      <button class="bk-go" type="submit">Send</button></form></div>`);
    document.body.append(brief);
    brief.querySelector(".bk-x").onclick = closeBrief;
    brief.addEventListener("pointerdown", (e) => { if (e.target === brief) closeBrief(); });
  }
  function openBrief(from, path) {
    if (!brief) buildBrief();
    last = from;
    brief.querySelector(`[name="path"][value="${path}"]`).checked = true;
    const f = brief.querySelector(".br"), phone = innerWidth < 768;
    brief.hidden = false; brief.classList.toggle("sheet", phone); lock(phone);
    if (!phone) {
      const r = from.getBoundingClientRect(), w = f.offsetWidth, h = f.offsetHeight;
      let x = Math.min(Math.max(16, r.left + r.width / 2 - w / 2), innerWidth - w - 16);
      let y = r.bottom + 10; if (y + h > innerHeight - 16) y = Math.max(16, r.top - h - 10);
      if (y + h > innerHeight - 16) y = Math.max(16, (innerHeight - h) / 2);
      f.style.left = x + "px"; f.style.top = y + "px";
      f.style.transformOrigin = `${r.left + r.width / 2 - x}px ${y > r.top ? 0 : h}px`;
    } else { f.style.left = f.style.top = ""; }
    requestAnimationFrame(() => { brief.classList.add("in"); brief.querySelector('[name="name"]').focus({ preventScroll: true }); });
  }
  function closeBrief() { if (!brief || brief.hidden) return; brief.classList.remove("in"); lock(false); setTimeout(() => (brief.hidden = true), 180); last?.focus?.({ preventScroll: true }); }

  /* ---------- wiring ---------- */
  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest("a[href]");
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const href = a.getAttribute("href") || "";
    if (/(^|\/)contact\.html$/.test(href) && /book a call/i.test(a.textContent)) { e.preventDefault(); closeBrief(); openSched(a); return; }
    const m = href.match(/(^|\/)contact\.html\?path=(workflow|idea)/);
    if (m) { e.preventDefault(); closeSched(); openBrief(a, m[2]); }
  }, true);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeSched(); closeBrief(); } });
  addEventListener("resize", () => { if (brief && !brief.hidden && !brief.classList.contains("sheet")) closeBrief(); });
})();
