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
  var FAQ = [
    ["What does a project cost?", "The proposed starting model is a project fee for an agreed scope. Once the scope is sufficiently clear, a fixed fee gives the client a defined commitment. Clients should see three separate costs: the project fee, running costs and ongoing care."],
    ["Can we start small?", "Yes. Begin with one meaningful improvement that can be introduced and used by the business. This gives the client a manageable commitment and a concrete result to assess."],
    ["Who do you work with?", "Established businesses with lean teams and a clear opportunity to improve how they work: improving how work gets done, or building a useful new capability."],
    ["How do you use AI?", "We use AI to reduce the effort and cost of creating useful technology, and apply it where it contributes to the result or makes delivery more efficient."]
  ];
  var T = {
    launcher: "Ask muchless",
    sub: ENDPOINT ? "AI assistant · answers from this site" : "Preview · answers from our FAQ",
    hello: "Hi. Ask about our services, how a project runs or how pricing works. For anything about your own project, book a call.",
    placeholder: "Ask a question",
    pending: "Thinking",
    fromFaq: "From our FAQ",
    preview: "Live answers aren’t switched on yet. Book a call or email " + EMAIL + " and we’ll answer you directly.",
    error: "Something went wrong. Try again, or book a call.",
    note: ENDPOINT ? "Answers come from AI and can be wrong. Please don’t share personal details." : "Preview: suggested answers are taken from our FAQ."
  };

  var state = load();
  var busy = false;
  var root, panel, launcher, log, input, sendBtn;

  var css = document.createElement("link");
  css.rel = "stylesheet";
  css.href = "chat.css?v=1";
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

  function build() {
    root = el("div", "mlc");
    root.id = "mlc";

    launcher = el("button", "mlc-launch");
    launcher.type = "button";
    launcher.setAttribute("aria-expanded", "false");
    launcher.setAttribute("aria-controls", "mlc-panel");
    launcher.appendChild(el("i", "mlc-minus"));
    launcher.appendChild(el("span", null, T.launcher));
    launcher.addEventListener("click", function () { setOpen(true); });

    panel = el("section", "mlc-panel");
    panel.id = "mlc-panel";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", T.launcher);
    panel.hidden = true;

    var head = el("div", "mlc-head");
    var titles = el("div", "mlc-titles");
    titles.appendChild(el("p", "mlc-title", T.launcher));
    titles.appendChild(el("p", "mlc-sub", T.sub));
    var clear = el("button", "mlc-hbtn", "Clear");
    clear.type = "button";
    clear.addEventListener("click", function () { if (busy) return; state.msgs = []; save(); render(); input.focus(); });
    var close = el("button", "mlc-hbtn mlc-close");
    close.type = "button";
    close.setAttribute("aria-label", "Close");
    close.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg>';
    close.addEventListener("click", function () { setOpen(false); launcher.focus(); });
    head.appendChild(titles);
    head.appendChild(clear);
    head.appendChild(close);

    log = el("div", "mlc-log");
    log.setAttribute("aria-live", "polite");

    var foot = el("div", "mlc-foot");
    var hand = el("div", "mlc-hand");
    var book = el("a", "mlc-book", "Book a call");
    book.href = "contact.html";
    var mail = el("a", "mlc-mail", "Email us");
    mail.href = "mailto:" + EMAIL;
    hand.appendChild(book);
    hand.appendChild(mail);

    var form = el("form", "mlc-form");
    input = el("textarea", "mlc-input");
    input.rows = 1;
    input.maxLength = 800;
    input.placeholder = T.placeholder;
    input.setAttribute("aria-label", T.placeholder);
    sendBtn = el("button", "mlc-send", "Send");
    sendBtn.type = "submit";
    form.appendChild(input);
    form.appendChild(sendBtn);
    form.addEventListener("submit", function (e) { e.preventDefault(); ask(input.value); });
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); ask(input.value); }
    });
    input.addEventListener("input", grow);
    input.style.overflowY = "hidden";

    foot.appendChild(hand);
    foot.appendChild(form);
    foot.appendChild(el("p", "mlc-note", T.note));

    panel.appendChild(head);
    panel.appendChild(log);
    panel.appendChild(foot);
    root.appendChild(launcher);
    root.appendChild(panel);
    document.body.appendChild(root);

    panel.addEventListener("keydown", function (e) { if (e.key === "Escape") { setOpen(false); launcher.focus(); } });
    render();
    // Reopen across pages on wider screens only; on a phone the sheet would cover each new page.
    setOpen(!!state.open && !window.matchMedia("(max-width: 640px)").matches, true);
  }

  function setOpen(open, quiet) {
    state.open = open;
    save();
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
    log.appendChild(bubble({ role: "assistant", content: T.hello }));
    state.msgs.forEach(function (m) { log.appendChild(bubble(m)); });
    if (!state.msgs.some(function (m) { return m.role === "user"; })) {
      var chips = el("div", "mlc-chips");
      FAQ.forEach(function (q) {
        var c = el("button", "mlc-chip", q[0]);
        c.type = "button";
        c.addEventListener("click", function () { ask(q[0]); });
        chips.appendChild(c);
      });
      log.appendChild(chips);
    }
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
      state.msgs.push(hit ? { role: "assistant", content: hit[1], faq: true } : { role: "assistant", content: T.preview });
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
