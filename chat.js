/* "Ask muchless": a chat panel that answers from the site's own facts and hands off to a call or email.
   Answers come from the chat endpoint (api/chat.js, served by Vercel at /api/chat).
   With no endpoint it runs as a preview: the suggested questions show the FAQ answers word for word,
   and anything typed is handed straight to Book a call or email. The conversation is kept in this tab
   only (sessionStorage), so it carries across pages and is gone when the tab closes. */
(function () {
  // The site's own /api/chat (Vercel). On a local preview (python http.server) there is no endpoint, so it runs as the FAQ preview.
  var LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || location.protocol === "file:";
  var ENDPOINT = window.MUCHLESS_CHAT_ENDPOINT || (LOCAL ? "" : "/api/chat");
  var EMAIL = "hello@muchless.example";
  var KEY = "mlc:v1";
  var TIMEOUT = 30000;

  // Suggested questions, answered from the site's FAQ (verbatim) when there is no endpoint.
  // [question, card subline, FAQ answer]
  var FAQ = [
    ["What does a project cost?", "Fees and running costs", "Projects start from ฿50,000 for an agreed scope. Once the scope is sufficiently clear, a fixed fee gives you a defined commitment, paid 50% at the start and 50% at handover. Running costs are paid at cost in your own accounts, and ongoing care starts from ฿20,000 a month."],
    ["Can we start small?", "One focused first project", "Yes. Begin with one meaningful improvement that can be introduced and used by the business. This gives the client a manageable commitment and a concrete result to assess."],
    ["Who do you work with?", "Who we suit best", "Established businesses with lean teams and a clear opportunity to improve how they work: improving how work gets done, or building a useful new capability."],
    ["How do you use AI?", "Where it earns its place", "We use AI to reduce the effort and cost of creating useful technology, and apply it where it contributes to the result or makes delivery more efficient."]
  ];
  var T = {
    launcher: "Ask muchless",
    title: "Assistant",
    hero: "Ask muchless anything",
    heroSub: "Our services, how a project runs or how pricing works. For your own project, book a call.",
    placeholder: "Message",
    pending: "Thinking",
    fromFaq: "From our FAQ",
    preview: "Live answers aren’t switched on yet. Book a call or email " + EMAIL + " and we’ll answer you directly.",
    error: "Something went wrong. Try again, or book a call.",
    note: ENDPOINT ? "AI can make mistakes." : "Answers from our FAQ.",
    emailLead: "Or email "
  };

  var state = load();
  var busy = false;
  var root, panel, launcher, log, input, sendBtn, dock, docked = false;

  var css = document.createElement("link");
  css.rel = "stylesheet";
  css.href = "chat.css?v=49";
  css.onload = build;
  document.head.appendChild(css);

  function load() {
    try { var s = JSON.parse(sessionStorage.getItem(KEY)); if (s && Array.isArray(s.msgs)) return s; } catch (e) {}
    return { open: false, msgs: [] };
  }
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  // One icon set (Lucide, 24px grid), drawn at one size and stroke by chat.css.
  var ICON = {
    chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    clear: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
    close: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    send: '<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>'
  };
  function svg(name) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICON[name] + '</svg>'; }

  function iconBtn(cls, label, name) {
    var b = el("button", "mlc-ibtn " + cls);
    b.type = "button";
    b.setAttribute("aria-label", label);
    b.title = label;
    b.innerHTML = svg(name);
    return b;
  }

  function build() {
    if (root) return; // the stylesheet's load event can fire again; build once
    root = el("div", "mlc mlc-ui");
    root.id = "mlc";

    launcher = el("button", "mlc-launch");
    launcher.type = "button";
    launcher.setAttribute("aria-expanded", "false");
    launcher.setAttribute("aria-controls", "mlc-panel");
    launcher.innerHTML = svg("chat");
    launcher.appendChild(el("span", "mlc-sr", T.launcher));
    launcher.title = T.launcher;
    launcher.addEventListener("click", function () { if (!reopenDock()) setOpen(true); });

    panel = el("section", "mlc-panel");
    panel.id = "mlc-panel";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", T.launcher);
    panel.hidden = true;

    var head = el("div", "mlc-head");
    head.appendChild(el("p", "mlc-title", T.title));
    var fresh = iconBtn("mlc-new", "Clear chat", "clear");
    fresh.addEventListener("click", function () { if (busy) return; state.msgs = []; save(); render(); input.focus(); });
    var close = iconBtn("mlc-close", "Close", "close");
    close.addEventListener("click", function () { if (docked && minimise()) return; setOpen(false); launcher.focus(); });
    head.appendChild(fresh);
    head.appendChild(close);

    log = el("div", "mlc-log");
    log.setAttribute("aria-live", "polite");
    if (window.ResizeObserver) new ResizeObserver(fit).observe(log);

    var foot = el("div", "mlc-foot");
    var form = el("form", "mlc-form");
    input = el("textarea", "mlc-input");
    input.rows = 1;
    input.maxLength = 800;
    input.placeholder = T.placeholder;
    input.setAttribute("aria-label", T.placeholder);
    sendBtn = el("button", "mlc-send");
    sendBtn.type = "submit";
    sendBtn.setAttribute("aria-label", "Send");
    sendBtn.title = "Send";
    sendBtn.innerHTML = svg("send");
    form.appendChild(input);
    form.appendChild(sendBtn);
    form.addEventListener("submit", function (e) { e.preventDefault(); ask(input.value); });
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); ask(input.value); }
    });
    input.addEventListener("input", grow);
    input.style.overflowY = "hidden";

    var note = el("p", "mlc-note", T.note);
    var noteMail = el("span", "mlc-note-mail", " " + T.emailLead);
    var mail = el("a", "mlc-mail", EMAIL);
    mail.href = "mailto:" + EMAIL;
    noteMail.appendChild(mail);
    note.appendChild(noteMail);

    foot.appendChild(form);
    foot.appendChild(note);

    panel.appendChild(head);
    panel.appendChild(log);
    panel.appendChild(foot);
    root.appendChild(launcher);
    root.appendChild(panel);
    document.body.appendChild(root);

    // Email hands off to the mail app, so the floating panel closes.
    mail.addEventListener("click", function () { setOpen(false); });

    // Escape closes the floating panel wherever focus is, unless the booking popover is open on top of it.
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape" || !state.open || docked) return;
      if (document.querySelector(".bk-back:not([hidden]), .br-wrap:not([hidden])")) return;
      setOpen(false);
      launcher.focus();
    });
    // A press anywhere outside the floating panel closes it too (the docked chat is part of the footer and stays).
    // That press only closes the chat: the click it would make on the page underneath is swallowed.
    var swallow = false;
    document.addEventListener("pointerdown", function (e) {
      swallow = false;
      if (!state.open || docked || panel.contains(e.target) || launcher.contains(e.target)) return;
      if (document.querySelector(".bk-back:not([hidden]), .br-wrap:not([hidden])")) return;
      swallow = true;
      setTimeout(function () { swallow = false; }, 800);   // a touch that scrolled instead never clicks
      if (e.pointerType === "mouse") e.preventDefault();   // no focus move or text selection either
      setOpen(false);
    }, true);
    document.addEventListener("click", function (e) {
      if (!swallow) return;
      swallow = false;
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
    }, true);
    render();
    // Reopen across pages on wider screens only; on a phone the sheet would cover each new page.
    setOpen(!!state.open && !window.matchMedia("(max-width: 640px)").matches, true);
    setupDock();
    // Read the background under the button as the page scrolls; over a dark section it turns white.
    window.addEventListener("scroll", queueTone, { passive: true });
    window.addEventListener("resize", queueTone);
    tone();
  }

  var toneQueued = false;
  function queueTone() { if (!toneQueued) { toneQueued = true; requestAnimationFrame(tone); } }
  function tone() {
    toneQueued = false;
    if (launcher.hidden) return;
    var r = launcher.getBoundingClientRect();
    var under = document.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2).filter(function (n) { return !root.contains(n) && n !== shell; })[0];
    var dark = false;
    for (var n = under; n && n.nodeType === 1; n = n.parentElement) {
      var c = getComputedStyle(n).backgroundColor.match(/[\d.]+/g);
      if (!c || (c.length > 3 && +c[3] < 0.5)) continue;
      dark = (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255 < 0.4;
      break;
    }
    root.classList.toggle("on-dark", dark);
  }

  // In the footer the chat becomes its third container (same conversation, same input).
  // From 1200px the move follows the scroll the whole way, from the footer's top entering the window to its
  // bottom reaching the window's bottom edge: the launcher (or the open panel) grows into a shell that fills
  // the third column down to the footer's bottom edge, the links container gives up that column beside it,
  // and the docked content fades in over the last stretch. GSAP eases the timeline toward the scroll position
  // so every step is drawn smoothly; scrolling back up runs it backwards.
  // Narrower screens (no third column to give up), reduced motion, or no GSAP: the chat simply swaps in.
  var footIn, cols, shell, wide, still, tl = null, past = null, settled = false, minimised = false, dirty = false;
  var m = { g: 0, fade: 0 }, morphing = false, refocus = null, start = null, ticking = false;
  var GSAP = "https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"; // the copy book.js loads
  var INK = [34, 37, 34], SURFACE = [244, 245, 244];
  var GROWN = 0.85; // timeline progress where the shell is full size; the rest fades the content in

  function setupDock() {
    footIn = document.querySelector(".site-foot .foot-in");
    if (!footIn) return;
    cols = footIn.querySelector(".foot-cols");
    dock = el("div", "mlc-dock mlc-ui");
    footIn.appendChild(dock);
    shell = el("div", "mlc-shell mlc-ui");
    shell.setAttribute("aria-hidden", "true");
    shell.innerHTML = svg("chat");
    shell.hidden = true;
    document.body.appendChild(shell);
    wide = window.matchMedia("(min-width: 1200px)");
    still = window.matchMedia("(prefers-reduced-motion: reduce)");
    function queue() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", function () { start = null; dirty = true; queue(); });
    window.addEventListener("pageshow", function (e) { if (e.persisted) past = null; queue(); });
    frame();
    if (cols) loadGsap(function () {
      tl = window.gsap.timeline({ paused: true, onUpdate: apply })
        .to(m, { g: 1, duration: GROWN, ease: "power1.inOut" })
        .to(m, { fade: 1, duration: 1 - GROWN, ease: "none" });
      past = null;
      frame();
    });
  }

  function loadGsap(done) {
    if (window.gsap) return done();
    var sc = document.querySelector('script[src="' + GSAP + '"]');
    if (!sc) { sc = el("script"); sc.src = GSAP; sc.async = true; document.head.appendChild(sc); }
    sc.addEventListener("load", function () { if (window.gsap) done(); });
  }

  function clamp(n) { return n < 0 ? 0 : n > 1 ? 1 : n; }
  function mix(a, b, t) { return a + (b - a) * t; }
  function motion() { return !!tl && wide.matches && !still.matches; }

  function frame() {
    ticking = false;
    var r = footIn.getBoundingClientRect(), vh = window.innerHeight;
    // below 1200px the footer is one column, so there is no third column to dock into: the chat stays a popup
    var room = wide.matches;
    dock.hidden = !room;
    footIn.classList.toggle("has-chat", room);
    if (!motion()) {
      dock.classList.remove("can-min");
      minimised = false;
      if (tl) { window.gsap.killTweensOf(tl); tl.pause(); }
      past = null;
      endMorph();
      if (cols) cols.style.marginRight = "";
      panel.style.removeProperty("--mlc-in");
      setDocked(room && r.top < vh + 240);
      return;
    }
    // 0 as the footer's top enters the window, 1 once its bottom is in view
    var p = clamp((vh - r.top) / r.height);
    dock.classList.toggle("can-min", true);
    // closed in the footer: the chat stays a button and the links keep both columns until the footer has
    // left the window (or the button is pressed)
    if (minimised) {
      if (p > 0) { if (morphing || dirty) apply(); dirty = false; return; }
      minimised = false;
    }
    if (past === null) {
      // a page that opens (or returns, or widens) with the footer in view shows it docked, not half-way;
      // the move takes over again once the footer has left the window
      past = true;
      settled = p > 0;
      window.gsap.killTweensOf(tl);
      tl.progress(settled ? 1 : 0);
      apply();
      return;
    }
    if (settled) {
      if (p > 0) { if (dirty) apply(); dirty = false; return; }
      settled = false;
    }
    window.gsap.to(tl, { progress: p, duration: 0.35, ease: "power2.out", overwrite: true });
    if (morphing || dirty) apply(); // the page moved under the shell, or the columns changed size
    dirty = false;
  }

  function footerShown() {
    var r = footIn.getBoundingClientRect();
    return r.top < window.innerHeight && r.bottom > 0;
  }

  // Close in the footer: the chat shrinks back into the button and the links take both columns again.
  function minimise() {
    if (!motion()) return false;
    minimised = true;
    settled = false;
    state.open = false;
    save();
    // skip the content fade (the last stretch of the timeline) so the shrink starts at once
    window.gsap.killTweensOf(tl);
    tl.progress(Math.min(tl.progress(), GROWN));
    window.gsap.to(tl, { progress: 0, duration: 0.6, ease: "none",
      onComplete: function () { launcher.focus({ preventScroll: true }); } });
    return true;
  }

  // The button while the footer is in view grows the chat back into the footer, where it then stays put
  // until the footer has left the window.
  function reopenDock() {
    if (!motion() || !footerShown()) return false;
    minimised = false;
    settled = true;
    window.gsap.killTweensOf(tl);
    window.gsap.timeline()
      .to(tl, { progress: GROWN, duration: 0.6, ease: "none" })
      .to(tl, { progress: 1, duration: 0.2, ease: "none", onComplete: function () { input.focus({ preventScroll: true }); } });
    return true;
  }

  function apply() {
    if (!motion()) return;
    var slot = dock.getBoundingClientRect();
    var gap = parseFloat(getComputedStyle(footIn).columnGap) || 0;
    // the links span both columns until the chat arrives, then give up exactly what the shell takes
    function links(right) { cols.style.marginRight = -(right - (slot.left - gap)) + "px"; }
    var g = m.g;
    if (g <= 0) { endMorph(); refocus = null; setDocked(false); links(slot.right); return; }
    if (g < 1) {
      // keep track of focus in the docked chat so it comes back if the move plays forward again
      if (docked && panel.contains(document.activeElement)) refocus = document.activeElement;
      setDocked(false);
      beginMorph();
      var s = start, left = mix(s.left, slot.left, g);
      // beside the shell, except at the very start, where they ease out from the full width
      var edge = Math.min(slot.right, left - gap);
      links(Math.max(slot.left - gap, mix(slot.right, edge, clamp(g / 0.12))));
      // docked, the chat is the same ink as the button, so from the button the colour holds and from the open panel it darkens
      var from = s.ink ? INK : SURFACE, c = from.map(function (v, i) { return Math.round(mix(v, INK[i], g)); });
      var st = shell.style;
      st.left = left + "px";
      st.top = mix(s.top, slot.top, g) + "px";
      st.width = mix(s.width, slot.width, g) + "px";
      st.height = mix(s.height, slot.height, g) + "px"; // ends on the footer's bottom edge
      st.borderRadius = mix(s.radius, 20, g) + "px";
      st.backgroundColor = "rgb(" + c.join(",") + ")";
      st.setProperty("--mlc-icon", s.ink ? String(clamp(1 - g / 0.25)) : "0");
      return;
    }
    endMorph();
    cols.style.marginRight = "";
    setDocked(true);
    if (m.fade >= 1) panel.style.removeProperty("--mlc-in");
    else panel.style.setProperty("--mlc-in", String(m.fade));
  }

  // The shell starts where the chat is: the launcher, or the floating panel when it is open.
  function beginMorph() {
    if (morphing) return;
    if (!start) {
      var open = state.open && !panel.hidden && !docked, b = (open ? panel : launcher).getBoundingClientRect();
      if (!b.width) b = { left: window.innerWidth - 72, top: window.innerHeight - 72, width: 48, height: 48 };
      start = { left: b.left, top: b.top, width: b.width, height: b.height, radius: open ? 16 : 8, ink: !open };
    }
    morphing = true;
    if (!refocus && panel.contains(document.activeElement)) refocus = document.activeElement;
    root.classList.add("is-morphing");
    shell.hidden = false;
  }

  function endMorph() {
    if (!morphing) return;
    morphing = false;
    start = null;
    root.classList.remove("is-morphing");
    shell.hidden = true;
    shell.removeAttribute("style");
  }

  function setDocked(on) {
    if (on !== docked) stopAnims();
    if (on === docked) { if (!on) panel.style.removeProperty("--mlc-in"); return; }
    var back = on ? refocus : null;
    var active = back || document.activeElement, hadFocus = !!back || panel.contains(active);
    if (on) refocus = null;
    if (!on) panel.style.removeProperty("--mlc-in");
    docked = on;
    (on ? dock : root).appendChild(panel);
    panel.classList.toggle("is-docked", on);
    if (on) {
      panel.setAttribute("role", "region");
      panel.hidden = false;
      launcher.hidden = true;
    } else {
      panel.setAttribute("role", "dialog");
      setOpen(!!state.open, true);
    }
    if (hadFocus && active && active.focus) active.focus({ preventScroll: true });
    scrollDown();
  }

  // The button grows into the panel and the panel shrinks back into the button: one shape that changes size,
  // corner radius and colour, with the panel's content fading in only once it is nearly full size. Closing plays
  // the same motion backwards, and turning around mid-way just reverses it from where it is. Quiet calls
  // (restoring across pages, leaving the footer) and reduced motion skip it.
  var MORPH_MS = 560, MORPH_EASE = "cubic-bezier(.55, 0, .25, 1)";
  var morph = null, reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  function stopAnims() { if (morph) { morph.anims.forEach(function (a) { a.cancel(); }); morph = null; } }

  function setOpen(open, quiet) {
    state.open = open;
    save();
    if (docked) { stopAnims(); return; }
    launcher.setAttribute("aria-expanded", String(open));
    if (morph) {
      if (morph.open !== open) { morph.open = open; morph.anims.forEach(function (a) { a.reverse(); }); }
      if (open && !quiet) input.focus({ preventScroll: true });
      return;
    }
    var shown = !panel.hidden;
    if (shown === open) { launcher.hidden = open; root.classList.toggle("is-open", open); return; }
    if (quiet || reduceMotion.matches || !panel.animate) {
      panel.hidden = !open;
      launcher.hidden = open;
      root.classList.toggle("is-open", open);
      if (open) { scrollDown(); if (!quiet) input.focus(); } else queueTone();
      return;
    }
    // both are on screen while the shape moves: the button sits on top and fades as the panel grows under it
    root.classList.add("is-open");
    panel.hidden = false;
    launcher.hidden = false;
    if (open) scrollDown();
    var a = launcher.getBoundingClientRect(), b = panel.getBoundingClientRect();
    var ps = getComputedStyle(panel), ls = getComputedStyle(launcher);
    var opts = { duration: MORPH_MS, easing: MORPH_EASE, fill: "both", direction: open ? "normal" : "reverse" };
    var shape = panel.animate([
      { width: a.width + "px", height: a.height + "px", borderRadius: ls.borderRadius, backgroundColor: ls.backgroundColor,
        boxShadow: ls.boxShadow, transform: "translate(" + (a.right - b.right) + "px, " + (a.bottom - b.bottom) + "px)" },
      { width: b.width + "px", height: b.height + "px", borderRadius: ps.borderRadius, backgroundColor: ps.backgroundColor,
        boxShadow: ps.boxShadow, transform: "none" }
    ], opts);
    var anims = [shape, launcher.animate([{ opacity: 1 }, { opacity: 0, offset: 0.3 }, { opacity: 0 }], opts)];
    Array.prototype.forEach.call(panel.children, function (c) {
      anims.push(c.animate([{ opacity: 0 }, { opacity: 0, offset: 0.55 }, { opacity: 1 }], opts));
    });
    if (!open) anims.forEach(function (x) { x.playbackRate = 1.2; });   // closing is a touch quicker
    morph = { open: open, anims: anims };
    if (open) input.focus({ preventScroll: true });
    shape.onfinish = function () {
      var m = morph;
      if (!m) return;
      if (m.open) launcher.hidden = true;
      else { panel.hidden = true; root.classList.remove("is-open"); queueTone(); }
      m.anims.forEach(function (x) { x.cancel(); });
      morph = null;
    };
  }

  function grow() {
    input.style.height = "auto";
    input.style.height = Math.min(input.scrollHeight, 120) + "px";
    input.style.overflowY = input.scrollHeight > 120 ? "auto" : "hidden";
    panel.classList.toggle("has-text", !!input.value.trim());
  }

  function scrollDown() { log.scrollTop = log.scrollHeight; }

  function bubble(m) {
    var b = el("div", "mlc-msg " + (m.role === "user" ? "is-user" : "is-bot") + (m.error ? " is-error" : ""));
    if (m.faq) b.appendChild(el("span", "mlc-tag", T.fromFaq));
    b.appendChild(el("p", null, m.content));
    return b;
  }

  function render() {
    log.textContent = "";
    var started = state.msgs.length > 0;
    panel.classList.toggle("is-empty", !started);
    if (!started) {
      var hero = el("div", "mlc-hero");
      hero.appendChild(el("p", "mlc-hero-h", T.hero));
      hero.appendChild(el("p", "mlc-hero-p", T.heroSub));
      log.appendChild(hero);
      var cards = el("div", "mlc-cards");
      FAQ.forEach(function (q) {
        var c = el("button", "mlc-card");
        c.type = "button";
        c.appendChild(el("span", "mlc-card-h", q[0]));
        c.appendChild(el("span", "mlc-card-p", q[1]));
        c.addEventListener("click", function () { ask(q[0]); });
        cards.appendChild(c);
      });
      log.appendChild(cards);
    }
    state.msgs.forEach(function (m) { log.appendChild(bubble(m)); });
    if (busy) {
      var p = el("div", "mlc-msg is-bot is-pending");
      p.appendChild(el("i", "mlc-minus"));
      p.appendChild(el("span", null, T.pending));
      log.appendChild(p);
    }
    scrollDown();
    fit();
  }

  // Hold the wheel inside the log only when it has something to scroll; otherwise the page scrolls under the cursor.
  function fit() { log.classList.toggle("can-scroll", log.scrollHeight > log.clientHeight + 1); }

  function setBusy(b) {
    busy = b;
    input.disabled = b;
    sendBtn.disabled = b;
    render();
  }

  function ask(raw) {
    var text = String(raw || "").trim();
    if (!text || busy) return;
    input.value = "";
    grow();
    state.msgs.push({ role: "user", content: text });
    save();

    if (!ENDPOINT) {
      var hit = FAQ.filter(function (q) { return q[0] === text; })[0];
      state.msgs.push(hit ? { role: "assistant", content: hit[2], faq: true } : { role: "assistant", content: T.preview });
      save();
      render();
      return;
    }

    setBusy(true);
    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, TIMEOUT);
    var history = state.msgs.filter(function (m) { return !m.error; }).map(function (m) { return { role: m.role, content: m.content }; });
    fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: history }),
      signal: ctrl ? ctrl.signal : undefined
    })
      .then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
      .then(function (d) {
        if (!d || typeof d.reply !== "string" || !d.reply.trim()) throw new Error("empty");
        state.msgs.push({ role: "assistant", content: d.reply.trim() });
      })
      .catch(function () { state.msgs.push({ role: "assistant", content: T.error, error: true }); })
      .then(function () {
        clearTimeout(timer);
        save();
        setBusy(false);
        input.focus();
      });
  }
})();
