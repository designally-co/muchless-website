/* "Ask muchless": a chat panel that answers from the site's own facts and hands off to a call or email.
   Answers come from the chat endpoint (api/chat.js). Set its absolute URL below once it is deployed.
   With no endpoint it runs as a preview: the suggested questions show the FAQ answers word for word,
   and anything typed is handed straight to Book a call or email. The conversation is kept in this tab
   only (sessionStorage), so it carries across pages and is gone when the tab closes. */
(function () {
  var ENDPOINT = window.MUCHLESS_CHAT_ENDPOINT || "";   // e.g. "https://chat.muchless.example/"
  var EMAIL = "hello@muchless.example";
  var KEY = "mlc:v1";
  var TIMEOUT = 30000;

  // Suggested questions, answered from the site's FAQ (verbatim) when there is no endpoint.
  // [question, card subline, FAQ answer]
  var FAQ = [
    ["What does a project cost?", "Fees and running costs", "The proposed starting model is a project fee for an agreed scope. Once the scope is sufficiently clear, a fixed fee gives the client a defined commitment. Clients should see three separate costs: the project fee, running costs and ongoing care."],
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
  css.href = "chat.css?v=16";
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
    calendar: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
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
    launcher.addEventListener("click", function () { setOpen(true); });

    panel = el("section", "mlc-panel");
    panel.id = "mlc-panel";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", T.launcher);
    panel.hidden = true;

    var head = el("div", "mlc-head");
    head.appendChild(el("p", "mlc-title", T.title));
    // Icon only; the hidden label keeps the link named and lets book.js open the booking popover for it.
    var book = el("a", "mlc-ibtn mlc-book");
    book.href = "contact.html";
    book.title = "Book a call";
    book.innerHTML = svg("calendar");
    book.appendChild(el("span", "mlc-sr", "Book a call"));
    var fresh = iconBtn("mlc-new", "Clear chat", "clear");
    fresh.addEventListener("click", function () { if (busy) return; state.msgs = []; save(); render(); input.focus(); });
    var close = iconBtn("mlc-close", "Close", "close");
    close.addEventListener("click", function () { setOpen(false); launcher.focus(); });
    head.appendChild(book);
    head.appendChild(fresh);
    head.appendChild(close);

    log = el("div", "mlc-log");
    log.setAttribute("aria-live", "polite");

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
    var noteMail = el("span", "mlc-note-mail", " " + T.emailLead); // hidden in the footer, which lists the email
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

    // Handing off: the booking popover (book.js) anchors to this button and sits above the panel, so the panel
    // stays put here but won't reopen on the next page. Email hands off to the mail app, so the panel closes.
    book.addEventListener("click", function () { state.open = false; save(); });
    mail.addEventListener("click", function () { setOpen(false); });

    // Escape closes the floating panel wherever focus is, unless the booking popover is open on top of it.
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape" || panel.hidden || docked) return;
      if (document.querySelector(".bk-back:not([hidden]), .br-wrap:not([hidden])")) return;
      setOpen(false);
      launcher.focus();
    });
    render();
    // Reopen across pages on wider screens only; on a phone the sheet would cover each new page.
    setOpen(!!state.open && !window.matchMedia("(max-width: 640px)").matches, true);
    setupDock();
  }

  // In the footer the chat becomes its third container: when the footer comes into view the panel moves
  // into a slot there (same conversation, same input) and the launcher hides; scrolling back up returns it.
  function setupDock() {
    var footIn = document.querySelector(".site-foot .foot-in");
    if (!footIn || !window.IntersectionObserver) return;
    dock = el("div", "mlc-dock mlc-ui");
    footIn.appendChild(dock);
    footIn.classList.add("has-chat");
    new IntersectionObserver(function (entries) {
      setDocked(entries[entries.length - 1].isIntersecting);
    }, { rootMargin: "0px 0px 240px 0px" }).observe(dock);
  }

  function setDocked(on) {
    if (on === docked) return;
    var active = document.activeElement, hadFocus = panel.contains(active);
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

  function setOpen(open, quiet) {
    state.open = open;
    save();
    if (docked) return;
    panel.hidden = !open;
    launcher.hidden = open;
    launcher.setAttribute("aria-expanded", String(open));
    root.classList.toggle("is-open", open);
    if (open) { scrollDown(); if (!quiet) input.focus(); }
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
  }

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
