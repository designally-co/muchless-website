import sys, pathlib
OUT = pathlib.Path(sys.argv[1])

NAV = [("work.html", "Work"), ("services.html", "Services"), ("how-we-work.html", "How we work"), ("about.html", "About")]
REASSURE = "A short conversation, no commitment. We'll tell you honestly whether we're the right fit."

def header(cur):
    AC = ' aria-current="page"'
    links = "\n    ".join(f'<a href="{h}"{AC if h == cur else ""}>{t}</a>' for h, t in NAV)
    menu = "\n      ".join(f'<a href="{h}">{t}</a>' for h, t in NAV)
    return f'''<header class="top">
  <div class="top-bar">
  <div class="top-left">
    <a class="logo" href="index.html" aria-label="muchless home"><img class="mark" src="img/muchless-logo-ink.svg" alt="muchless"></a>
  </div>
  <nav class="top-links" aria-label="Main">
    {links}
  </nav>
  <div class="top-right">
  <a class="top-cta" href="contact.html">Book a call</a>
  <div class="more">
    <button class="more-btn" type="button" aria-label="Menu" aria-expanded="false" aria-controls="more-menu"><span class="mb-l"></span><span class="mb-l"></span></button>
    <nav class="more-menu" id="more-menu">
      {menu}
      <a href="contact.html">Book a call</a>
    </nav>
  </div>
  </div>
  </div>
</header>'''

FOOTER = '''<footer class="site-foot">
  <div class="foot-in">
    <div class="foot-brand">
      <a href="index.html" aria-label="muchless home"><img class="mark" src="img/muchless-logo-ink.svg" alt="muchless"></a>
      <p class="foot-line">AI, design and automation for business.</p>
      <p class="foot-copy">&copy; 2026 muchless</p>
    </div>
    <div class="foot-cols">
      <nav aria-label="Explore">
        <h3>Explore</h3>
        <a href="work.html">Work</a>
        <a href="services.html">Services</a>
        <a href="how-we-work.html">How we work</a>
        <a href="about.html">About</a>
      </nav>
      <nav aria-label="Services">
        <h3>Services</h3>
        <a href="services/discovery.html">Discovery and planning</a>
        <a href="services/ai-integration.html">AI integration</a>
        <a href="services/workflow-automation.html">Workflow automation</a>
        <a href="services/custom-apps.html">Custom apps</a>
        <a href="services/ux-ui.html">UX/UI improvement</a>
        <a href="services/ongoing-care.html">Ongoing care</a>
      </nav>
      <nav aria-label="Start">
        <h3>Start</h3>
        <a href="contact.html">Book a call</a>
        <a href="contact.html?path=workflow">Discuss your workflow</a>
        <a href="contact.html?path=idea">Discuss your idea</a>
        <a href="mailto:hello@muchless.example">hello@muchless.example</a>
      </nav>
      <nav aria-label="Legal">
        <h3>Legal</h3>
        <a href="privacy.html">Privacy</a>
        <a href="terms.html">Terms</a>
      </nav>
    </div>
  </div>
</footer>
<script src="footer.js?v=1" defer></script>'''

def page(file, title, desc, cur, body, closing=True, base="", css=""):
    close = f'''
  <section class="cta" aria-labelledby="cta-h">
    <div class="cta-card">
      <div class="cta-copy"><img class="cta-logo" src="img/muchless-logo-ink.svg" alt="muchless" width="140" height="35">
        <h2 id="cta-h">Much more <span>within reach.</span></h2>
        <p>A short conversation, no commitment. We'll tell you honestly whether we're the right fit.</p>
        <div class="cta-btns"><a class="btn-primary" href="contact.html?path=workflow">Discuss your workflow</a></div>
      </div>
      <div class="cta-art" aria-hidden="true"><div class="scene-screen"><img class="on" src="img/hero/01-orders.jpg" alt="" loading="lazy"><img src="img/hero/10-brand-portal.jpg" alt="" loading="lazy"><img src="img/hero/08-frame-6.jpg" alt="" loading="lazy"><img src="img/hero/03-assistant.jpg" alt="" loading="lazy"><img src="img/hero/05-team-projects.jpg" alt="" loading="lazy"></div><img class="scene-photo" src="img/cta/laptop-cut.webp" srcset="img/cta/laptop-cut-1000.webp 1000w, img/cta/laptop-cut.webp 2000w" sizes="(max-width: 767px) 100vw, 1400px" alt="" width="2000" height="1125" loading="lazy"></div>
    </div>
  </section>''' if closing else ""
    base_tag = f'\n<base href="{base}">' if base else ""
    extra = f'\n<link rel="stylesheet" href="{css}">\n<script src="services.js?v=37" defer></script>' if css else ""
    html = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">{base_tag}
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Mulish:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<!-- Built by tools/build_pages.py. Copy from the brand guide. -->
<link rel="stylesheet" href="site.css?v=8">
<link rel="stylesheet" href="transitions.css?v=2">
<script src="transitions.js"></script>
<script src="logo.js"></script>
<script src="site.js?v=2" defer></script>
<link rel="stylesheet" href="type.css?v=9">
<link rel="stylesheet" href="buttons.css?v=20">
<link rel="stylesheet" href="cta2.css?v=14">
<script src="cta2.js?v=2" defer></script>
<link rel="stylesheet" href="menu.css?v=9">
<script src="menu.js?v=7" defer></script>
<link rel="stylesheet" href="footer.css?v=11">{extra}
</head>
<body>

{header(cur)}

<main>
<div class="wrap">
{body}{close}
</div>
</main>

{FOOTER}
<script src="hide-header.js?v=2" defer></script>
<script src="mobile-menu.js?v=6" defer></script>
</body>
</html>
'''
    path = OUT / file
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(html)

def head(h1, lede, crumb=""):
    c = f'<p class="crumb">{crumb}</p>' if crumb else ""
    return f'''  <section class="page-head">
    <div>{c}<h1>{h1}</h1></div>
    <p class="lede">{lede}</p>
  </section>
'''

def sec(label, h2, inner, cls="sec"):
    return f'''
  <section class="{cls}">
    <div class="sec-head"><p class="label">{label}</p><h2>{h2}</h2></div>
    <div class="sec-body">
{inner}
    </div>
  </section>
'''

def sk(text, cls=""):
    return f'      <div class="sk {cls}">{text}</div>'

def ticks(items):
    return '      <ul class="ticks">\n' + "\n".join(f"        <li>{i}</li>" for i in items) + "\n      </ul>"

# ---------- service areas (one source for the overview and the detail pages) ----------
# Service areas: short names and one-line descriptions condensed from the brand guide; the guide's full
# "what it covers" text is kept as each service page's intro. Source: the guide's own words (chapter 05, "Service area"
# table). Headlines are the guide's illustrative marketing lines (chapter 06), used only where the
# guide gives one for that area. Nothing else is invented here; what the guide does not cover is left out.
AREAS = [
    dict(slug="discovery", name="Discovery and planning", short_desc="Define a practical project from a real problem.", pun="",
         covers="Understand a problem or opportunity, identify useful applications of technology and define a practical project.",
         img="img/hero/05-team-projects.jpg", alt="Brand portal: all projects", case=("kindeum.html", "Kinventory")),
    dict(slug="ai-integration", name="AI integration", short_desc="Bring AI into documents, knowledge and content.", pun="",
         covers="Bring AI into business activities such as handling documents, using internal knowledge or producing content.",
         img="img/hero/03-assistant.jpg", alt="Kinventory with the assistant panel open", case=("article-studio.html", "Article Studio")),
    dict(slug="workflow-automation", name="Workflow automation", short_desc="Connect your tools and automate repeated steps.", pun="muchless repetition.",
         covers="Connect existing tools and automate repeated steps, follow-ups and information handoffs.",
         img="img/hero/01-orders.jpg", alt="Kinventory orders at every stage", case=("kindeum.html", "Kinventory")),
    dict(slug="custom-apps", name="Custom apps", short_desc="Build internal tools, portals and customer apps.", pun="Much more within reach.",
         covers="Design and build internal tools, operational apps, portals and useful customer-facing capabilities.",
         img="img/hero/08-frame-6.jpg", alt="Article Studio researching a topic", case=("brand-guideline-portal.html", "Brand Guideline Portal")),
    dict(slug="ux-ui", name="UX/UI improvement", short_desc="Improve an existing app’s usability and journeys.", pun="muchless “What do I do next?”",
         covers="Improve an existing app’s usability, interface, user journeys and supporting functionality.",
         img="img/hero/10-brand-portal.jpg", alt="Brand Guideline Portal access screen", case=("brand-guideline-portal.html", "Brand Guideline Portal")),
    dict(slug="ongoing-care", name="Ongoing care", short_desc="Agreed maintenance and support after handover.", pun="",
         covers="Supports these services through an agreed maintenance or continuing arrangement.",
         img="img/kd/cover.jpg", alt="Kinventory", case=("kindeum.html", "Kinventory")),
]
COMBINE = "A project may combine several service areas according to the business need."
AFTER_HANDOVER = ("Every project should establish what happens after handover. Agree the period and process for correcting issues "
    "against the delivered scope, along with account access, documentation and responsibility for running the solution. "
    "Offer ongoing care where useful, with clear coverage, support hours and response expectations. New functionality and "
    "further improvements can be scoped as subsequent projects or included within a separately agreed continuing arrangement.")

def pun_html(a, cls="pun"):
    return f'<p class="{cls}">{a["pun"]}</p>' if a["pun"] else ""

# ---------- Services overview and service pages ----------
# Structure after Bricx's services page and service pages; copy only from the brand guide and the site's existing
# guide-based text: each area's "what it covers" line (split into its own listed parts), the two ways to start,
# the six delivery steps, the three costs, after handover and the homepage FAQ answers.
SHOTS = {
    "discovery": ["img/hero/05-team-projects.jpg", "img/bp/section.jpg", "img/as/sources.jpg"],
    "ai-integration": ["img/hero/03-assistant.jpg", "img/as/draft.jpg", "img/kd/assistant.jpg"],
    "workflow-automation": ["img/hero/01-orders.jpg", "img/kd/xero.jpg", "img/kd/order-capture.jpg"],
    "custom-apps": ["img/hero/08-frame-6.jpg", "img/as/editor.jpg", "img/kd/dashboard.jpg"],
    "ux-ui": ["img/hero/10-brand-portal.jpg", "img/bp/editor.jpg", "img/kd/order-after.jpg"],
    "ongoing-care": ["img/kd/cover.jpg", "img/bp/published.jpg", "img/as/publish.jpg"],
}
PARTS = {
    "discovery": ["Understand a problem or opportunity", "Identify useful applications of technology", "Define a practical project"],
    "ai-integration": ["Handling documents", "Using internal knowledge", "Producing content"],
    "workflow-automation": ["Connecting existing tools", "Repeated steps", "Follow-ups", "Information handoffs"],
    "custom-apps": ["Internal tools", "Operational apps", "Portals", "Useful customer-facing capabilities"],
    "ux-ui": ["Usability", "Interface", "User journeys", "Supporting functionality"],
    "ongoing-care": ["Correcting issues against the delivered scope", "Account access and documentation", "Responsibility for running the solution", "Clear coverage, support hours and response expectations"],
}
CASES = {   # as the homepage tiles: link, name, line, cover, logo, tone, cover position
    "kin": ("kindeum.html", "Kinventory", "Inventory and orders", "img/kd/cover.jpg", "img/logos/kinventory.svg", "dark", "center 85%"),
    "bp": ("brand-guideline-portal.html", "Brand Guideline Portal", "Live brand guidelines", "img/bp/cover.jpg", "img/logos/article-studio.svg", "light", ""),
    "as": ("article-studio.html", "Article Studio", "AI writing studio", "img/as/cover.jpg", "img/logos/article-studio.svg", "dark", ""),
}
USED_IN = {"discovery": ["kin", "bp", "as"], "ai-integration": ["kin", "as"], "workflow-automation": ["kin"],
           "custom-apps": ["kin", "bp", "as"], "ux-ui": ["bp"], "ongoing-care": ["kin", "bp", "as"]}
GROUPS = [("First step", ["discovery"], None),
          ("Improve how work gets done", ["workflow-automation", "ux-ui"], ("contact.html?path=workflow", "Discuss your workflow")),
          ("Build a useful new capability", ["ai-integration", "custom-apps"], ("contact.html?path=idea", "Discuss your idea")),
          ("After handover", ["ongoing-care"], None)]
STEPS = [("Understand", "Learn how the work runs today and what gets in the way."),
         ("Define", "Agree the outcome, the scope and how we'll know it worked."),
         ("Design", "Shape the flow and the screens with the people who will use them."),
         ("Build and test", "Build in small steps and test with real work."),
         ("Introduce and hand over", "Launch with your team, with documentation and access in your hands."),
         ("Review", "Check the result against what we agreed and decide what's next.")]
COSTS = [("Project fee", "The work to design, build and introduce it."),
         ("Running costs", "Hosting, software and AI usage, paid at cost."),
         ("Ongoing care", "Optional support and improvement after launch.")]
SVC_FAQ = [
    ("What does a project cost?", "The proposed starting model is a project fee for an agreed scope. Once the scope is sufficiently clear, a fixed fee gives the client a defined commitment. Clients should see three separate costs: the project fee, running costs and ongoing care."),
    ("What are running costs?", "Hosting, software subscriptions, AI usage and other services the solution needs. We show an expected monthly running cost, with assumptions where usage can vary."),
    ("Can we start small?", "Yes. Begin with one meaningful improvement that can be introduced and used by the business. This gives the client a manageable commitment and a concrete result to assess."),
    ("What if important questions remain?", "We can first offer a short, paid assessment or prototype with defined outputs. That assessment should leave the client with a clearer process, recommended approach, feasibility findings and a proposed next step."),
    ("What happens after handover?", "Every project establishes what happens after handover: the period and process for correcting issues against the delivered scope, along with account access, documentation and responsibility for running the solution."),
]
BY = {a["slug"]: a for a in AREAS}
ARROW = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4"/></svg>'
CHEV = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4"/></svg>'

def hd(h2, desc="", side=""):
    if side:
        right = f'<div class="svx-side"><p>{desc}</p>{side}</div>'
    else:
        right = f'<p>{desc}</p>' if desc else ""
    return f'      <div class="svx-hd"><h2>{h2}</h2>{right}</div>\n'

def shots(slug, alt):
    imgs = "".join(f'<div class="svx-shot"><img src="{p}" alt="{alt if k == 0 else ""}" loading="lazy"></div>' for k, p in enumerate(SHOTS[slug][:2]))
    return f'      <div class="svx-shots">{imgs}</div>\n'

def parts(slug):
    return '<ol class="svx-list">' + "".join(f'<li><span>{k+1:02d}</span>{t}</li>' for k, t in enumerate(PARTS[slug])) + '</ol>'

def cases_html(keys):
    go = '<span class="tile-go" aria-hidden="true"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>'
    tiles = ""
    for k in keys:
        href, name, line, cover, logo, tone, pos = CASES[k]
        st = f' style="object-position: {pos}"' if pos else ""
        tiles += (f'<a class="tile {tone}" href="{href}"><img class="tile-img"{st} src="{cover}" alt="" loading="lazy">'
                  f'<span class="tile-top"><span class="tile-id"><img class="tile-logo" src="{logo}" alt="" width="40" height="40"><span><strong>{name}</strong><small>{line}</small></span></span>{go}</span></a>')
    return f'      <div class="tiles">{tiles}</div>\n'

def btn(href, text, line=True):
    return f'<a class="svx-btn{" line" if line else ""}" href="{href}">{text}</a>'

def costs_sec():
    cards = "".join(f'<li class="svx-card"><h3>{t}</h3><p>{d}</p></li>' for t, d in COSTS)
    return ('  <section class="svx-sec">\n'
            + hd("Three separate costs, never mixed together.", "Every proposal states each one, so you can see what you are paying for.", btn("how-we-work.html", "How we work"))
            + f'      <ul class="svx-cards">{cards}</ul>\n  </section>\n')

def faq_sec():
    qs = "".join(f'<details class="qa" name="faq"{" open" if k == 0 else ""}><summary>{q}{CHEV}</summary><p>{a}</p></details>' for k, (q, a) in enumerate(SVC_FAQ))
    return f'  <section class="svx-sec svx-faq">\n      <h2>Your questions, answered.</h2>\n      <div class="svx-qas">{qs}</div>\n  </section>\n'

# overview
NUM = {a["slug"]: i + 1 for i, a in enumerate(AREAS)}
# the six areas as the header's services panel in its docked (ink) look, at page size: icon, name and short line in
# their own boxes inside one ink container (icons as menu.js)
ICONS = {
    "discovery": '<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/>',
    "ai-integration": '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
    "workflow-automation": '<rect x="3" y="3" width="6" height="6" rx="1.5"/><rect x="15" y="15" width="6" height="6" rx="1.5"/><path d="M9 6h4a3 3 0 0 1 3 3v6"/>',
    "custom-apps": '<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M9 7h6M9 11h6M9 15h3"/>',
    "ux-ui": '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 9v11"/>',
    "ongoing-care": '<path d="M12 21s-7-4.4-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.6-9 9-9 9z"/>',
}
idx = "".join(f'<li><a class="svx-row" data-k="{i}" data-name="{a["name"]}" data-covers="{a["covers"]}" data-page="services/{a["slug"]}.html" href="services.html#{a["slug"]}"><svg viewBox="0 0 24 24" aria-hidden="true">{ICONS[a["slug"]]}</svg><strong>{a["name"]}</strong><small>{a["short_desc"]}</small><i class="svx-bar" aria-hidden="true"></i></a></li>' for i, a in enumerate(AREAS))
# placeholder clips from cosmos.so (local only, see .gitignore) until our own motion is made.
# one motion scene per area, after the Paper launch film the user gave as reference: a light stage with a cluster of
# soft dots, the area's real project screens zooming and sliding in, the guide's parts of the area popping in as chips
# and a cursor that clicks the last one. Built in HTML/CSS (services.css), restarted by services.js on each switch.
CURSOR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3l14 8-6 1.5L10 19z" fill="#222522" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>'
def scene(i, a):
    sl = a["slug"]
    dots = "".join(f'<i style="--d:{k}"></i>' for k in range(9))
    chips = "".join(f'<span style="--c:{k}"><b>{ICONS_SM(sl)}</b>{t}</span>' for k, t in enumerate(PARTS[sl]))
    return (f'<div class="mo" data-k="{i}" data-scene="{sl}"><div class="mo-dots">{dots}</div>'
            f'<figure class="mo-v"><video src="img/placeholder/{sl}.mp4" muted loop playsinline preload="{"auto" if i == 0 else "none"}"></video></figure>'
            f'<div class="mo-chips">{chips}</div><div class="mo-cursor">{CURSOR}</div></div>')
def ICONS_SM(sl):
    return f'<svg viewBox="0 0 24 24" aria-hidden="true">{ICONS[sl]}</svg>'
prev = "".join(scene(i, a) for i, a in enumerate(AREAS))
body = '<div class="svx">\n'
body += ('  <section class="svx-top">\n    <h1>AI, design and automation for business.</h1>\n'
         '    <p class="svx-desc">Clear, descriptive service areas, and two ways to start a project.</p>\n  </section>\n')
body += f'  <section class="svx-sec svx-first">\n      <div class="svx-explore"><div class="svx-bartop"><div class="svx-panel"><ul class="svx-panel-grid">{idx}</ul></div><a class="svx-btn svx-go-btn" href="services.html">Explore</a></div><div class="svx-preview"><div class="svx-vids" aria-hidden="true">{prev}</div></div></div>\n  </section>\n'
for i, a in enumerate(AREAS):
    body += (f'  <section class="svx-area" id="{a["slug"]}">\n      <div class="svx-area-top">\n'
             f'        <div><h2>{a["name"]}</h2><p class="lead">{a["covers"]}</p>{btn("services/" + a["slug"] + ".html", "Explore " + a["name"], line=False)}</div>\n'
             f'        <div><p class="svx-label">What it covers</p>{parts(a["slug"])}</div>\n      </div>\n'
             + shots(a["slug"], a["alt"]) + '  </section>\n')
body += costs_sec() + faq_sec() + '</div>\n'
page("services.html", "Services | muchless", "Business discovery and planning, AI integration, workflow automation and connected systems, custom apps and business tools, product and UX/UI improvement, and ongoing care.", "services.html", body, css="services.css?v=196")

# service pages
for i, a in enumerate(AREAS):
    sl = a["slug"]
    body = '<div class="svx">\n'
    body += (f'  <section class="svx-top">\n    <div><p class="svx-crumb"><a href="services.html">Services</a> / {a["name"]}</p><h1>{a["name"]}</h1></div>\n'
             f'    <p class="svx-desc">{a["covers"]}</p>\n  </section>\n'
             f'  <figure class="svx-frame" aria-hidden="true"><video src="img/placeholder/{sl}.mp4" poster="{SHOTS[sl][0]}" muted loop playsinline preload="auto"></video></figure>\n')
    # after Bricx's "What product design actually includes": the parts as tabs over a tick ruler that rises under
    # the current one, then the part's name and the guide line on the left and a screen on the right
    title = "What happens after handover." if sl == "ongoing-care" else f'What {a["name"]} covers.'
    lead = ("Offered where useful. New functionality and further improvements can be scoped as subsequent projects."
            if sl == "ongoing-care" else a["covers"])
    tabs = "".join(f'<button type="button" role="tab" class="svx-inc-tab{" on" if k == 0 else ""}" aria-selected="{"true" if k == 0 else "false"}" data-k="{k}">{t}<i class="svx-inc-fill" aria-hidden="true"></i></button>' for k, t in enumerate(PARTS[sl]))
    panes = "".join(f'<div class="svx-inc-pane{" on" if k == 0 else ""}" data-k="{k}"><div class="txt"><h3>{t}</h3><p>{lead}</p></div>'
                    f'<figure class="svx-inc-shot"><img src="img/placeholder/bricx/{sl}-{k+1:02d}.webp" data-fallback="{SHOTS[sl][k % len(SHOTS[sl])]}" onerror="if(this.dataset.fallback){{this.src=this.dataset.fallback;this.removeAttribute(\'data-fallback\');this.parentNode.classList.add(\'own\')}}" alt="" loading="lazy"></figure></div>' for k, t in enumerate(PARTS[sl]))
    # one fixed control at the right: up, a column of squares (the ink one slides to the current part), down
    incnav = ('<div class="svx-car-nav svx-inc-nav"><button type="button" class="svx-car-btn" data-dir="-1" aria-label="Previous"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 10l5-5 5 5"/></svg></button>'
              + '<span class="svx-inc-dots">' + "".join(f'<button type="button" class="svx-inc-dot" data-k="{j}" aria-label="Part {j+1}"></button>' for j in range(len(PARTS[sl]))) + '<i class="svx-inc-mark" aria-hidden="true"></i></span>'
              + '<button type="button" class="svx-car-btn" data-dir="1" aria-label="Next"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 6l5 5 5-5"/></svg></button></div>')
    body += (f'  <section class="svx-sec svx-inc">\n      <h2>{title}</h2>\n'
             f'      <div class="svx-inc-body">{panes}{incnav}</div>\n  </section>\n')
    body += ('  <section class="svx-sec">\n' + hd("See it in real projects.")
             + cases_html(["kin", "bp", "as"]) + '  </section>\n')
    # after Bricx's "How product design runs with us": a centred heading, then the six steps as cards that alternate
    # either side of a centre line; the line fills as the reader scrolls (services.js)
    steps = "".join(f'<li><h3>{t}</h3><p>{d}</p></li>' for k, (t, d) in enumerate(STEPS))
    body += ('  <section class="svx-sec svx-run">\n      <div class="svx-run-hd"><h2>Six steps, every project.</h2>'
             '<p>Clear steps, clear commitments and clear costs, from the first conversation to after handover.</p></div>\n'
             f'      <ol class="svx-steps">{steps}</ol>\n  </section>\n')
    # after Bricx's "Everything else we do": a sideways carousel of the other areas, each a tall clip with its name and
    # line under it, the next one peeking in at the edge, and previous/next buttons at the top right
    others = "".join(f'<a class="svx-card svx-card-v" href="services/{b["slug"]}.html"><span class="svx-card-media" aria-hidden="true"><video src="img/placeholder/{b["slug"]}.mp4#t=0.1" data-fallback="{SHOTS[b["slug"]][0]}" muted loop playsinline preload="metadata"></video></span><h3>{b["name"]}</h3><p>{b["covers"]}</p></a>' for b in AREAS if b is not a)
    chev = lambda d: f'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="{d}"/></svg>'
    nav = ('<div class="svx-car-nav"><button type="button" class="svx-car-btn" data-dir="-1" aria-label="Previous">' + chev("M10 3 5 8l5 5")
           + '</button><button type="button" class="svx-car-btn" data-dir="1" aria-label="Next">' + chev("M6 3l5 5-5 5") + '</button></div>')
    body += ('  <section class="svx-sec svx-car">\n' + f'      <div class="svx-hd"><h2>Other service areas.</h2>{nav}</div>\n'
             + f'      <div class="svx-car-track">{others}</div>\n  </section>\n')
    body += faq_sec() + '</div>\n'
    page(f'services/{sl}.html', f'{a["name"]} | muchless', a["covers"], "services.html", body, base="../", css="services.css?v=196")

# ---------- How we work ----------
steps = [("Understand", "Learn how the work runs today and what gets in the way."),
         ("Define", "Agree the outcome, the scope and how we'll know it worked."),
         ("Design", "Shape the flow and the screens with the people who will use them."),
         ("Build and test", "Build in small steps and test with real work."),
         ("Introduce and hand over", "Launch with your team, with documentation and access in your hands."),
         ("Review", "Check the result against what we agreed and decide what's next.")]
st = "\n".join(f'        <li><h3>{a}</h3><p>{b}</p></li>' for a, b in steps)
faq = [
    ("What does a project cost?", "Every proposal states a fixed project fee for the agreed scope. Running costs and ongoing care are quoted separately, so you can see each one."),
    ("What are running costs?", "Hosting, software subscriptions and AI usage. They are paid at cost, usually in your own accounts, and we estimate them before you commit."),
    ("Who owns what we build?", "You do: the code, the data and the accounts. We set everything up in your name."),
    ("What happens after handover?", "We fix anything that doesn't work as agreed, hand over documentation and access, and offer ongoing care if you want us to stay involved."),
    ("How much of my team's time does it take?", "A few hours a week from the people who do the work, mostly at the start and when we test. One person on your side makes decisions."),
    ("Can we start small?", "Yes. Most clients start with a focused first project or a short paid assessment before anything bigger."),
]
faq_html = "\n".join(f'        <details class="faq-item"><summary>{q}</summary><p>{a}</p></details>' for q, a in faq)
# How we work, in the services pages' system, with the brand strategy's own wording (Figma "Brand strategy &
# identity", chapter 02 Target customer and chapter 03 Services & commercial offer, Canva guide pages 12 and 14–19).
G_STEPS = [("Understand", "Examine the current situation and agree what should improve."),
           ("Define", "Confirm the scope, responsibilities, fee and expected running costs."),
           ("Design", "Make the proposed experience tangible enough to review."),
           ("Build and test", "Develop the solution and check it against the real workflow."),
           ("Introduce and hand over", "Help the team begin using it and establish ongoing ownership."),
           ("Review", "Assess the improvement and identify any worthwhile next step.")]
G_INCLUDES = ["The problem or opportunity and the intended improvement.", "The people, process and systems involved.",
              "The functionality and design being delivered.", "Testing and the conditions for accepting the work.",
              "Introduction to the team, documentation and handover.", "Ongoing costs and responsibilities.",
              "What is outside the agreed scope."]
G_COSTS = [("Project fee", "Designing, building and introducing the agreed solution."),
           ("Running costs", "Hosting, software subscriptions, AI usage and other services the solution needs."),
           ("Ongoing care", "Any agreed maintenance, troubleshooting or continuing support.")]
G_FIT = ["A clear problem or opportunity.", "One person who can make decisions.", "Access to the people doing the work.",
         "A focused first project with a useful result.", "Funding for delivery and ongoing costs.",
         "Support needs within the studio’s capacity.", "Willingness to test and adopt the solution."]
G_CAUTION = ["Large, undefined builds with many dependencies.", "No clear owner or access to users.",
             "Adding AI before identifying a useful outcome.", "Commitments beyond the studio’s capacity.",
             "No plan for adoption, maintenance or running costs."]
def nlist(items):
    return '<ol class="svx-list">' + "".join(f'<li><span>{k+1:02d}</span>{t}</li>' for k, t in enumerate(items)) + '</ol>'
def split_sec(title, lead, right, extra=""):
    return (f'  <section class="svx-sec svx-area svx-area-page">\n      <div class="svx-area-top">\n'
            f'        <div><h2>{title}</h2><p class="lead">{lead}</p>{extra}</div>\n        <div>{right}</div>\n      </div>\n  </section>\n')
hw = '<div class="svx hw">\n'

# the two ways as their own examples, built in code (unslop): a studio enquiry becoming a confirmed booking, and
# approved sources becoming a draft ready for review. Each plays once on view; a lime square marks the finished step.
DOC_IC = '<svg viewBox="0 0 16 16"><path d="M4 1.5h5l3 3v10H4z"/><path d="M9 1.5v3h3"/></svg>'
LIGHTS = '<i class="r"></i><i class="y"></i><i class="g"></i>'
MAIL_IC = '<svg viewBox="0 0 16 16"><rect x="1.5" y="3.5" width="13" height="9" rx="1.5"/><path d="M2 4.5l6 4.5 6-4.5"/></svg>'
_ev = lambda col, row, t, tm, cls="": f'<span class="cal-ev{cls}" style="--c:{col};--r:{row}"><b>{t}</b><small>{tm}</small></span>'
# improve: three tools the business already has, joined up, the enquiry moving through them (a wide chain)
_row = lambda n, sess, d, st, cls="": f'<span class="sh-r{cls}"><span>{n}</span><span>{st}</span><span>{sess}</span><span>{d}</span></span>'
WF = ('<span class="ex-stage wf">'
      '<svg class="links" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M20 22 V40 H44 V58"/><path d="M50 50 V68 H74 V80"/></svg>'
      '<span class="win tool t1"><span class="win-bar">' + LIGHTS + '<em>Mail</em></span>'
      '<span class="mail-head"><span class="av">SL</span><span class="who"><strong>Sarah Lin</strong><small>Portrait session on Saturday?</small></span><i class="unread"></i></span>'
      '<span class="mail-txt">Could we book Saturday morning? Two people, about an hour.</span></span>'
      '<span class="win tool t2"><span class="win-bar">' + LIGHTS + '<em>Bookings</em></span>'
      '<span class="bk-day"><strong>Sat 13</strong><small>June</small></span>'
      '<span class="bk"><span class="bk-t">09:00</span><span class="cal-ev sky"><b>Headshots</b></span></span>'
      '<span class="bk"><span class="bk-t">10:00</span><span class="cal-ev new"><b>Portrait · Sarah Lin</b></span></span>'
      '<span class="bk"><span class="bk-t">11:00</span><span class="bk-free">Free</span></span></span>'
      '<span class="win tool t3"><span class="win-bar">' + LIGHTS + '<em>Clients</em></span>'
      '<span class="sh">' + _row("Name", "Session", "Date", "Status", " hd") + '<span class="sh-r new"><span>Sarah Lin</span><span class="state"><span class="pend">Pending</span><span class="ok"><i></i>Confirmed</span></span><span>Portrait</span><span>Sat 13</span></span>' + _row("Mia Chen", "Headshots", "Sat 13", "Confirmed") + _row("Tom Reid", "Product", "Sun 14", "Confirmed") + _row("Ana Ruiz", "Family", "Sun 14", "Confirmed") + _row("Leo Park", "Headshots", "Mon 15", "Confirmed")
      + '</span></span>'
      '</span>')
FILE = lambda ext, c: f'<span class="fi {c}"><svg viewBox="0 0 24 28"><path d="M3 1.5h12l6 6v19H3z"/><path d="M15 1.5v6h6"/></svg><b>{ext}</b></span>'
TB = ''.join(f'<span class="tb">{x}</span>' for x in ['<b>B</b>', '<i>I</i>', '<u>U</u>']) + '<span class="tb-sep"></span>' + ''.join(f'<span class="tb">{x}</span>' for x in ['H1', 'H2']) + '<span class="tb-sep"></span><span class="tb"><svg viewBox="0 0 16 16"><path d="M6 4h8M6 8h8M6 12h8"/><circle cx="2.5" cy="4" r="1"/><circle cx="2.5" cy="8" r="1"/><circle cx="2.5" cy="12" r="1"/></svg></span>'
# new capability: one new thing, a phone running the new tool, with the approved files feeding in from the side
ID = ('<span class="ex-stage id">'
      '<span class="srcs">' + "".join(f'<span class="src {c}" style="--k:{k}">{FILE(e, c)}<span class="src-t"><strong>{n}</strong><small>{m}</small></span></span>'
          for k, (n, e, c, m) in enumerate([("Brand guide.pdf", "PDF", "pdf", "Approved"), ("Service notes.docx", "DOC", "doc", "Approved"), ("Client interview.txt", "TXT", "txt", "Approved")])) + '</span>'
      '<span class="phone"><span class="ph-scr"><img class="ph-status" src="img/mockup/iphone-18-pro-max-status-bar.png" alt="" width="440" height="62">'
      '<span class="ph-nav"><span>‹ Drafts</span><span class="ph-src">3 sources</span></span>'
      '<span class="dr-body"><small class="ph-kicker">Service page</small><strong class="dr-h">Your first session</strong>'
      '<span class="dr-l" style="--k:0">We start with a short chat about how you’ll use the photos <sup class="pdf">1</sup></span>'
      '<span class="dr-l" style="--k:1">Most sessions take about an hour in the studio <sup class="doc">2</sup></span>'
      '<span class="dr-l" style="--k:2">You choose your favourites within a week <sup class="txt">3</sup></span></span>'
      '<span class="ph-foot"><span class="state"><span class="pend">Writing…</span><span class="ok"><i></i>Ready for review</span></span></span>'
      '</span></span>'
      '</span>')
HW_GFX = {"img/hero/01-orders.jpg": WF, "img/hero/03-assistant.jpg": ID}
# 2. two ways to start: a choice of two cards, each with a screen
ways = [("contact.html?path=workflow", "img/hero/01-orders.jpg", "Improve how work gets done",
         "Help an established business simplify a process, connect its tools or improve an existing system.",
         "An example would be improving how a studio handles enquiries and bookings, from the first request through to confirmation.", "Discuss your workflow"),
        ("contact.html?path=idea", "img/hero/03-assistant.jpg", "Build a useful new capability",
         "Help a business turn an idea into a practical tool or experience.",
         "An example would be creating a tool that helps a team turn its knowledge and approved source material into content ready for review.", "Discuss your idea")]
hw += ('  <section class="svx-sec hw-first">\n' + hd("Two ways to start a project.", "Projects may address both needs. The scope follows the business need.").replace("<h2>", "<h1>").replace("</h2>", "</h1>")
       + '      <div class="hw-ways v-bento">' + "".join(
           f'<a class="hw-way" href="{h}"><span class="hw-way-img hw-g" aria-hidden="true">{HW_GFX[im]}</span>'
           f'<span class="hw-way-txt"><strong>{t}</strong><span>{p}</span></span></a>' for h, im, t, p, ex, cta in ways)
       + '</div>\n'
       + '  </section>\n')

# 3. the first project as a decision (unslop): the conversation as a calendar invite on a desk, splitting into the two
# real things it can lead to: a one-page proposal, or an assessment pack whose four outputs are a ticked list. The
# guide's copy is kept word for word; the invite time and the proposal's rows are illustrative mock content.
CHECK = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-6.5"/></svg>'
CAL_IC = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="2" y="3" width="12" height="11" rx="2"/><path d="M2 6.5h12M5.5 1.5v3M10.5 1.5v3"/></svg>'
outs = ["A clearer process", "A recommended approach", "Feasibility findings", "A proposed next step"]
hw += ('  <section class="svx-sec">\n      <div class="hw-decide full">\n'
       + hd("A focused first project.", "Begin with one meaningful improvement that can be introduced and used by the business. This gives the client a manageable commitment and a concrete result to assess.")
       + '        <div class="fp sc">'
       '<div class="fp-invite" data-at="0"><div class="fp-inv-main"><span class="fp-date"><small>Tue</small><b>9</b></span>'
       '<span class="fp-inv-t"><span class="fp-meta">' + CAL_IC + 'Tue 9 June · 10:00 – 10:30</span><strong>An initial conversation establishes whether we can help.</strong></span></div>'
       '<div class="fp-inv-foot"><span class="fp-people"><i class="pa"><img src=\"img/people/client-booking-desk.png\" alt=\"Sarah Lin\" width=\"28\" height=\"28\"></i><i class="pb"><svg viewBox=\"0 -183 201 183\" aria-hidden=\"true\"><path fill=\"#222522\" fill-rule=\"evenodd\" d=\"M0 -59.78L123.04 -182.82L200.82 -105.04L111.78 -16L200.82 -16L200.82 0L59.78 0ZM22.63 -59.78L60.81 -97.97L115.97 -42.81L89.15 -16L66.41 -16Z\"/></svg></i></span>'
       '<span class="fp-where"><svg viewBox="0 0 16 16" aria-hidden="true"><rect x="1.5" y="4" width="9" height="8" rx="1.5"/><path d="M10.5 7l4-2.5v7l-4-2.5"/></svg>Video call · 30 min</span>'
       '<span class="fp-rsvp"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-6.5"/></svg>Accepted</span></div></div>'
       '<div class="fp-tree" aria-hidden="true"><i class="stem"></i><i class="knot"></i><i class="arm l"></i><i class="arm r"></i></div>'
       '<div class="fp-paths">'
       '<div class="fp-path a"><span class="fp-if" data-at=".36"><b><svg viewBox=\"0 0 16 16\" aria-hidden=\"true\"><path d=\"M3.5 8.5l3 3 6-6.5\"/></svg></b><span class="fp-if-t"><strong>The need is clear</strong><small>We propose the project</small></span></span><i class="fp-down" aria-hidden="true"></i>'
       '<div class="fp-doc" data-at=".56"><span class="fp-doc-h">Project proposal</span>'
       '<span class="fp-cap">We can propose the project directly.</span><span class="fp-rows">'
       '<span class="fp-row"><em>Scope</em><span>Enquiries to bookings</span></span>'
       '<span class="fp-row"><em>Outcome</em><span>One booking flow</span></span>'
       '<span class="fp-row"><em>Fee</em><span>Fixed</span></span></span>'
       '<span class="fp-foot"><img src="img/muchless-logo-ink.svg" alt="" width="72" height="16"><small>Proposal · 1 page</small></span></div></div>'
       '<div class="fp-path b"><span class="fp-if" data-at=".36"><b><svg viewBox=\"0 0 16 16\" aria-hidden=\"true\"><path d=\"M5.2 5.6a2.9 2.9 0 1 1 4.3 2.5c-.9.5-1.5 1-1.5 2v.5\"/><circle cx=\"8\" cy=\"13.1\" r=\"1.05\"/></svg></b><span class="fp-if-t"><strong>Important questions remain</strong><small>We assess them first</small></span></span><i class="fp-down" aria-hidden="true"></i>'
       '<div class="fp-pack" data-at=".62"><i class="fp-sheet s2"></i><i class="fp-sheet s1"></i>'
       '<div class="fp-doc"><span class="fp-doc-h">Assessment</span>'
       '<span class="fp-cap">A short, paid assessment or prototype with defined outputs.</span>'
       '<ul class="fp-outs">' + "".join(('<li class="last">' if k == 3 else '<li>') + CHECK + t + '</li>' for k, t in enumerate(outs)) + '</ul>'
       '<span class="fp-foot"><img src="img/muchless-logo-ink.svg" alt="" width="72" height="16"><small>Assessment · 4 outputs</small></span></div></div></div>'
       '</div></div>\n      </div>\n  </section>\n')

# 4. delivery: the steps scroll past while their names stay pinned on the left with the progress line
names = "".join(f'<li data-k="{k}">{t}</li>' for k, (t, d) in enumerate(G_STEPS))
# each step carries a clip (local placeholder) that falls back to one of our own screens
STEP_MEDIA = ["discovery", "workflow-automation", "ux-ui", "custom-apps", "ai-integration", "ongoing-care"]
details = "".join(f'<li data-k="{k}"><div class="txt"><span class="n">{t}</span><p>{d}</p></div>'
                  f'<span class="hw-del-media" aria-hidden="true"><video src="img/placeholder/{STEP_MEDIA[k]}.mp4#t=0.1" data-fallback="{SHOTS[STEP_MEDIA[k]][0]}" muted loop playsinline preload="metadata"></video></span></li>'
                  for k, (t, d) in enumerate(G_STEPS))
hw += ('  <section class="svx-sec hw-del">\n'
       '      <div class="hw-del-side"><h2>How delivery works.</h2><p class="lead">Timelines should follow the scope, technical uncertainty, client availability and our capacity. Each proposal should identify the milestones and dependencies affecting delivery.</p>'
       '</div>\n'
       f'      <ol class="hw-del-steps">{details}</ol>\n  </section>\n')

# 5. what a project includes (unslop): a real muchless proposal page for the studio booking example used through the
# page, its seven sections matching the guide's list. Pointing at a list item marks its section with the brand's lime
# Highlight. The section headings shorten the guide's items; the one-line contents are illustrative sample copy.
DOC_PARTS = [("Problem and improvement", "Enquiries arrive by email and take hours to confirm."),
             ("People, process and systems", "The front desk, the shared inbox and the studio calendar."),
             ("Functionality and design", "A booking form that checks the calendar and confirms in minutes."),
             ("Testing and acceptance", "Ten real bookings confirmed without help from the team."),
             ("Introduction and handover", "A short walkthrough for the front desk and a one-page guide."),
             ("Ongoing costs", "Hosting and calendar sync, billed monthly."),
             ("Outside the scope", "Payments and deposits, left for a later project.")]
doc = "".join(f'<div class="hw-doc-part" data-k="{k}"><b>{k+1:02d}</b><span><strong><mark>{h}</mark></strong><small>{t}</small></span></div>' for k, (h, t) in enumerate(DOC_PARTS))
inc = "".join(f'<li data-k="{k}"><span>{k+1:02d}</span>{t}</li>' for k, t in enumerate(G_INCLUDES))
hw += ('  <section class="svx-sec hw-anat">\n' + hd("What a project includes.", "The client should understand what they are buying and what they will be able to do with it.")
       + '      <div class="hw-anat-body"><div class="hw-doc" aria-hidden="true">'
       '<div class="hw-doc-top"><img src="img/muchless-logo-ink.svg" alt="" width="88" height="22"><small>Proposal · 1 page</small></div>'
       '<div class="hw-doc-title"><strong>Enquiries to bookings</strong><small>Prepared for a photography studio</small></div>'
       f'{doc}</div>'
       f'<div><p class="svx-label">Each proposal should define</p><ol class="svx-list hw-anat-list">{inc}</ol></div></div>\n  </section>\n')

# 6. the total cost as three separate blocks: upfront, monthly, where useful
stack = [("Upfront", "Project fee", "Designing, building and introducing the agreed solution.", "fee"),
         ("Monthly", "Running costs", "Hosting, software subscriptions, AI usage and other services the solution needs.", "run"),
         ("Where useful", "Ongoing care", "Any agreed maintenance, troubleshooting or continuing support.", "care")]
hw += ('  <section class="svx-sec">\n' + hd("Make the total cost clear.", "The proposed starting model is a project fee for an agreed scope. Once the scope is sufficiently clear, a fixed fee gives the client a defined commitment.")
       + '      <div class="hw-stack">' + "".join(f'<div class="hw-cost {c}"><span class="hw-when">{w}</span><h3>{t}</h3><p>{d}</p></div>' for w, t, d, c in stack) + '</div>\n'
       + '      <p class="svx-note">Show the upfront cost and an expected monthly running cost, with assumptions where usage can vary.</p>\n  </section>\n')

# 7. after handover: a numbered list beside the heading (quiet; the page's moments are elsewhere)
hw += split_sec("What happens after handover.",
                "Every project should establish what happens after handover. New functionality and further improvements can be scoped as subsequent projects or included within a separately agreed continuing arrangement.",
                nlist(["The period and process for correcting issues against the delivered scope", "Account access and documentation",
                       "Responsibility for running the solution", "Ongoing care where useful, with clear coverage, support hours and response expectations"]))

# 8. fit check
tick = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3L13 5"/></svg>'
dash = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 8h8"/></svg>'
hw += ('  <section class="svx-sec">\n' + hd("Useful, focused and supportable.")
       + '      <div class="hw-fit"><div class="good"><h3>Good project fit</h3><ul>' + "".join(f'<li>{tick}{t}</li>' for t in G_FIT) + '</ul></div>'
       + '<div class="caution"><h3>Approach cautiously</h3><ul>' + "".join(f'<li>{dash}{t}</li>' for t in G_CAUTION) + '</ul></div></div>\n  </section>\n')

hw_faq = "".join(f'<details class="qa" name="faq"{" open" if k == 0 else ""}><summary>{q}{CHEV}</summary><p>{a_}</p></details>' for k, (q, a_) in enumerate(SVC_FAQ))
hw += f'  <section class="svx-sec svx-faq">\n      <h2>Your questions, answered.</h2>\n      <div class="svx-qas">{hw_faq}</div>\n  </section>\n'
hw += '</div>\n'
page("how-we-work.html", "How we work | muchless", "How a muchless project starts, runs and continues after handover, and what it costs.", "how-we-work.html", hw, css="services.css?v=196")

# ---------- About ----------
# In the services pages' system, with the brand strategy's own words (Figma "Brand strategy & identity", 01 Brand
# foundation and Name). The guide has no founding story or founders, so those sections are left out until it does.
def ab_split(title, inner, lead=""):
    ld = f'<p class="lead">{lead}</p>' if lead else ""
    return (f'  <section class="svx-sec ab-split">\n      <div class="ab-hd"><h2>{title}</h2>{ld}</div>\n'
            f'      <div class="ab-body">{inner}</div>\n  </section>\n')
def paras(ps):
    return "".join(f'<p>{p}</p>' for p in ps)
def rows(items):
    return '<ol class="ab-rows">' + "".join(f'<li><span>{k+1:02d}</span><div><h3>{t}</h3><p>{d}</p></div></li>' for k, (t, d) in enumerate(items)) + '</ol>'
VALUES = [("Respect people’s time.", "We keep our communication, collaboration and delivery focused, with clear expectations and purposeful steps."),
          ("Understand the work.", "We listen carefully, question assumptions and stay curious about the circumstances behind a request."),
          ("Make the next step clear.", "We explain our thinking plainly and help people make informed choices."),
          ("Make care visible.", "We pay attention to the details that build confidence, from consistent design to reliable behaviour."),
          ("Keep the solution proportionate.", "We match scope, cost and complexity to the problem, considering what the business can adopt and sustain.")]
PRACTICE = ["Examine the existing workflow with the people who use it.", "Agree on a meaningful improvement and how we will assess it.",
            "Reuse useful tools and build where the business needs something different.", "Apply AI where it contributes to the result or makes delivery more efficient.",
            "Begin with a focused, useful version and improve it through real use.", "Test the complete experience, including waiting, errors, exceptions and recovery.",
            "Explain costs, dependencies, ownership and ongoing responsibilities before handover."]
ab = '<div class="svx ab">\n'
ab += ('  <section class="svx-top">\n    <h1>Give businesses the capability to go further.</h1>\n'
       '    <p class="svx-desc">AI, design and automation for business.</p>\n  </section>\n')
ab += ab_split("Useful technology should be within reach of businesses of all sizes.", paras([
    "muchless exists to expand what businesses can do. We create room to improve how they operate, act on ideas and pursue opportunities. The aim is a more capable business, with less time, cost and complexity standing in the way of its ambitions.",
    "Budget, technical knowledge and complexity can prevent a business from accessing tools that would make a meaningful difference. We believe access means being able to afford a solution, understand it and use it confidently."]))
ab += ab_split("Give people more choice over how they spend their time.", paras([
    "We make everyday business work easier to get done. People should experience the improvement through simpler processes, clearer decisions and less time spent on routine administration. The solution should fit how the business operates and remain manageable in daily use.",
    "Reducing the effort absorbed by running a business creates room for other priorities. That might mean looking after customers, developing an idea, learning something new or finishing the day earlier. The value of that time belongs to the person who gets it back."]))
ab += ab_split("muchless brings business understanding and thoughtful design together.", paras([
    "We begin by understanding how work happens, where effort accumulates and what people need to accomplish. That understanding guides the solution.",
    "We use AI to reduce the effort and cost of creating useful technology. Thoughtful design makes that technology approachable and effective in practice.",
    "We consider the whole experience: how a system works, how someone uses it and what happens when something goes wrong. Routine work should need less attention, while important decisions remain clear and controllable."]))
ab += ab_split("The values behind our work.", rows(VALUES))
ab += ab_split("How we put this into practice.", nlist(PRACTICE), "These principles guide our decisions. Their application can change to suit the project.")
ab += ab_split("More becomes possible when running the business takes much less.", paras([
    "muchless expresses the belief that a business can achieve more while demanding less of the people behind it.",
    "“Less” refers to the time and effort needed to get work done. It represents a lighter burden of running the business and greater freedom to choose where attention goes. The name gives us a way to recognise progress: less effort keeping things moving, less complexity as the business grows and more room for what comes next."]))
ab += ab_split("Build a small, trusted studio that businesses return to as their needs develop.", paras([
    "We want lasting relationships grounded in useful work and a clear understanding of each client’s business. We intend to stay lean, develop reusable knowledge and automate our own repeated work. Our way of operating should demonstrate the same care and efficiency we bring to our clients."]))
ab += ('  <section class="svx-sec">\n' + hd("See it in real projects.") + cases_html(["kin", "bp", "as"]) + '  </section>\n')
ab += '</div>\n'
page("about.html", "About | muchless", "muchless puts useful technology within reach of more businesses, helping them achieve more while demanding less of the people behind them.", "about.html", ab, css="services.css?v=196")

# ---------- Contact ----------
# The message form in the services system. BOOKING_URL is the calendar link (Cal.com, Calendly); while it is empty the
# page shows no booking option rather than a placeholder.
BOOKING_URL = ""
EMAIL = "hello@muchless.example"
book = (f'<a class="svx-btn" href="{BOOKING_URL}" target="_blank" rel="noopener">Book a call</a>' if BOOKING_URL else "")
ct = '<div class="svx ct">\n'
ct += ('  <section class="svx-top">\n    <h1>Book a call</h1>\n'
       '    <p class="svx-desc">Book a call, or send us a message. Either way, we’ll tell you honestly whether we can help.</p>\n  </section>\n')
ct += ('  <section class="svx-sec svx-first ab-split">\n'
       '      <div class="ab-hd"><h2>What would you like to discuss?</h2>'
       f'<p class="lead">{REASSURE}</p>{book}'
       f'<p class="ct-mail">Prefer email? <a href="mailto:{EMAIL}">{EMAIL}</a></p></div>\n'
       '      <div class="ab-body"><form class="ct-form" action="thanks.html" method="get">\n'
       '        <fieldset class="ct-paths"><legend class="sr-only">What would you like to discuss?</legend>'
       '<label class="ct-path"><input type="radio" name="path" value="workflow" checked><strong>Your workflow</strong><span>Improve how work gets done</span></label>'
       '<label class="ct-path"><input type="radio" name="path" value="idea"><strong>Your idea</strong><span>Build a useful new capability</span></label></fieldset>\n'
       '        <div class="ct-field"><label for="f-name">Name</label><input id="f-name" name="name" autocomplete="name" required></div>\n'
       '        <div class="ct-field"><label for="f-email">Email</label><input id="f-email" name="email" type="email" autocomplete="email" required></div>\n'
       '        <div class="ct-field full"><label for="f-what">What’s in the way, or what would you like to build?</label><textarea id="f-what" name="what" required></textarea></div>\n'
       '        <details class="ct-more full"><summary>Add more detail (optional)' + CHEV + '</summary><div class="ct-more-in">'
       '<div class="ct-field"><label for="f-company">Company</label><input id="f-company" name="company" autocomplete="organization"></div>'
       '<div class="ct-field"><label for="f-who">Who decides?</label><input id="f-who" name="who"></div>'
       '<div class="ct-field full"><label for="f-when">When would you like to start?</label><select id="f-when" name="when"><option>Not sure yet</option><option>As soon as possible</option><option>In the next three months</option><option>Later this year</option></select></div>'
       '</div></details>\n'
       '        <div class="full"><button class="svx-btn" type="submit">Send</button></div>\n'
       '      </form></div>\n  </section>\n')
ct += '''  <script>
    // ?path=workflow|idea picks that option
    { const p = new URLSearchParams(location.search).get('path'); const r = p && document.querySelector(`input[name=path][value="${p}"]`); if (r) r.checked = true; }
  </script>
'''
ct += '</div>\n'
page("contact.html", "Book a call | muchless", "Book a call or send muchless a message about your workflow or your idea.", "contact.html", ct, closing=False, css="services.css?v=196")

# ---------- Thanks ----------
th = '<div class="svx ab">\n'
th += ('  <section class="svx-top">\n    <h1>Thank you.</h1>\n'
       '    <p class="svx-desc">We’ve received your message.</p>\n  </section>\n')
th += ab_split("What happens next.", rows([("We read it", "Within two working days."), ("We reply", "With whether we can help, and any questions."),
                                          ("We talk", "A short conversation to agree a sensible first step.")])
               + '<div class="ab-act">' + btn("work.html", "View the work") + '</div>')
th = th.replace('class="svx-sec ab-split"', 'class="svx-sec svx-first ab-split"', 1)
th += '</div>\n'
page("thanks.html", "Thank you | muchless", "Your message has reached muchless.", "", th, closing=False, css="services.css?v=196")

# ---------- Privacy / Terms ----------
# the legal text has to come from the business; until then the page carries only its title, no placeholder box
for f, t in (("privacy.html", "Privacy"), ("terms.html", "Terms")):
    lg = '<div class="svx ab">\n'
    lg += f'  <section class="svx-top">\n    <h1>{t}</h1>\n    <p class="svx-desc">Last updated: to be confirmed.</p>\n  </section>\n'
    lg += '</div>\n'
    page(f, f"{t} | muchless", f"muchless {t.lower()}.", "", lg, closing=False, css="services.css?v=196")

# ---------- 404 ----------
body = head("muchless page.", "This one doesn't exist. Try one of these instead.")
body += '''  <div class="actions" style="padding-bottom:96px">
    <a class="btn btn-lime" href="index.html">Home</a>
    <a class="btn btn-line" href="work.html">Work</a>
    <a class="btn btn-line" href="services.html">Services</a>
  </div>
'''
page("404.html", "Page not found | muchless", "Page not found.", "", body, closing=False)
print("ok")
