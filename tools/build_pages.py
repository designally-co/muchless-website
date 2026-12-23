import sys, pathlib
OUT = pathlib.Path(sys.argv[1])

NAV = [("work.html", "Work"), ("services.html", "Services"), ("how-we-work.html", "How we work"), ("about.html", "About")]
REASSURE = "A short conversation, no commitment. We'll tell you honestly whether we're the right fit."

def header(cur):
    AC = ' aria-current="page"'
    # the header shows Work, Services and Company; Company opens a menu holding About and How we work (menu.js).
    # Without the script its link goes to About. The phone menu keeps all four links and groups them (mobile-menu.js).
    TOP = [("work.html", "Work"), ("services.html", "Services"), ("about.html", "Company")]
    COMPANY = ("about.html", "how-we-work.html")
    links = "\n    ".join(f'<a href="{h}"{" data-company" if t == "Company" else ""}{AC if h == cur or (t == "Company" and cur in COMPANY) else ""}>{t}</a>' for h, t in TOP)
    menu = "\n      ".join(f'<a href="{h}">{t}</a>' for h, t in NAV)
    return f'''<header class="top docked">
  <div class="top-bar">
  <div class="top-left">
    <a class="logo" href="index.html" aria-label="muchless home"><img class="mark" src="img/muchless-logo-ink.svg" alt="muchless"></a>
  </div>
  <nav class="top-links" aria-label="Main">
    {links}
  </nav>
  <div class="top-right">
  <a class="top-cta" href="contact.html">Book a call</a><a class="top-cta top-idea" href="contact.html?path=idea">Start a project</a>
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
      <p class="foot-line"><span>AI, design and automation</span> <span>for business.</span></p>
    </div>
    <div class="foot-cols">
      <nav aria-label="Explore">
        <h3>Explore</h3>
        <a href="work.html">Work</a>
        <a href="services.html">Services</a>
        <a href="how-we-work.html">How we work</a>
        <a href="about.html">About</a>
      </nav>
      <nav aria-label="Start">
        <h3>Start</h3>
        <a href="contact.html">Book a call</a>
        <a href="mailto:hello@muchless.example">hello@muchless.example</a>
      </nav>
      <nav aria-label="Legal">
        <h3>Legal</h3>
        <a href="privacy.html">Privacy</a>
        <a href="terms.html">Terms</a>
      </nav>
      <p class="foot-copy">&copy; 2026 muchless</p>
    </div>
  </div>
</footer>
<script src="footer.js?v=2" defer></script>
<script src="qa.js?v=1" defer></script>
<script src="chat.js?v=49" defer></script>'''

def page(file, title, desc, cur, body, closing=True, base="", css=""):
    close = f'''
  <section class="cta" aria-labelledby="cta-h">
    <div class="cta-card">
      <div class="cta-copy"><h2 id="cta-h">Let’s talk about your project.</h2>
        <p>A short conversation, no commitment. We'll tell you honestly whether we're the right fit.</p>
        <div class="cta-btns"><a class="btn-primary" href="contact.html">Book a call</a></div>
      </div>
      <div class="cta-art" aria-hidden="true"><div class="scene-screen"><img class="on" src="img/hero/01-orders.jpg" alt="" loading="lazy"><img src="img/hero/10-brand-portal.jpg" alt="" loading="lazy"><img src="img/hero/08-frame-6.jpg" alt="" loading="lazy"><img src="img/hero/03-assistant.jpg" alt="" loading="lazy"><img src="img/hero/05-team-projects.jpg" alt="" loading="lazy"></div><img class="scene-photo" src="img/cta/laptop-cut.webp" srcset="img/cta/laptop-cut-1000.webp 1000w, img/cta/laptop-cut.webp 2000w" sizes="(max-width: 767px) 100vw, 1400px" alt="" width="2000" height="1125" loading="lazy"></div>
    </div>
  </section>''' if closing else ""
    base_tag = f'\n<base href="{base}">' if base else ""
    extra = f'\n<link rel="stylesheet" href="{css}">\n<script src="services.js?v=66" defer></script>' if css else ""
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
<script src="transitions.js?v=5"></script>
<script src="logo.js?v=2"></script>
<script src="site.js?v=7" defer></script>
<link rel="stylesheet" href="type.css?v=15">
<link rel="stylesheet" href="buttons.css?v=20">
<link rel="stylesheet" href="cta2.css?v=24">
<script src="cta2.js?v=2" defer></script>
<link rel="stylesheet" href="menu.css?v=17">
<script src="menu.js?v=8" defer></script>
<link rel="stylesheet" href="footer.css?v=28">{extra}
<link rel="stylesheet" href="book.css?v=114"><script src="book.js?v=65" defer></script>
</head>
<body>

{header(cur)}

<main>
<div class="wrap">
{body}{close}
</div>
</main>

{FOOTER}
<script src="hide-header.js?v=3" defer></script>
<script src="mobile-menu.js?v=12" defer></script>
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
    "kr": ("kd-recruit.html", "KD Recruit", "Restaurant hiring", "img/kr/cover.jpg", "img/logos/kd-recruit.svg", "dark", ""),
    "s185": ("studio185.html", "Studio185", "Photo studio booking", "img/s185/cover.jpg", "img/logos/studio185.svg", "light", ""),
}
USED_IN = {"discovery": ["kin", "bp", "as"], "ai-integration": ["kin", "as", "kr"], "workflow-automation": ["kin", "kr"],
           "custom-apps": ["kin", "bp", "as", "kr", "s185"], "ux-ui": ["bp", "s185"], "ongoing-care": ["kin", "bp", "as"]}
GROUPS = [("First step", ["discovery"], None),
          ("Improve how work gets done", ["workflow-automation", "ux-ui"], ("contact.html?path=workflow", "Start a project")),
          ("Build a useful new capability", ["ai-integration", "custom-apps"], ("contact.html?path=idea", "Start a project")),
          ("After handover", ["ongoing-care"], None)]
STEPS = [("Understand", "Learn how the work runs today and what gets in the way."),
         ("Define", "Agree the outcome, the scope and how we'll know it worked."),
         ("Design", "Shape the flow and the screens with the people who will use them."),
         ("Build and test", "Build in small steps and test with real work."),
         ("Introduce and hand over", "Launch with your team, with documentation and access in your hands."),
         ("Review", "Check the result against what we agreed and decide what's next.")]
# the short form of the pricing cards on How we work: the two offers with their chip, name, line and price, and the
# running-costs note underneath
COSTS = [("Fixed fee, starting from", "Custom project", "Designing, building and introducing the agreed solution.", "฿50,000"),
         ("Monthly fee, starting from", "Ongoing care", "Maintenance, troubleshooting and continuing support for the solution we delivered. Available after a custom project.", "฿20,000")]
RUN_NOTE = "Running costs, like hosting and AI usage, are paid at cost in your own accounts. Each proposal shows the expected monthly amount."

# the pricing section, shared by How we work and Services: one dark card with the project, its list and care below
PROJ = [("A written proposal with the scope and responsibilities",
         '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M16 13H8"/><path d="M16 17H8"/><path d="M10 9H8"/>'),
        ("Design, build and testing against the real workflow",
         '<path d="M15.707 21.293a1 1 0 0 1-1.414 0l-1.586-1.586a1 1 0 0 1 0-1.414l5.586-5.586a1 1 0 0 1 1.414 0l1.586 1.586a1 1 0 0 1 0 1.414z"/><path d="m18 13-1.375-6.874a1 1 0 0 0-.746-.776L3.235 2.028a1 1 0 0 0-1.207 1.207L5.35 15.879a1 1 0 0 0 .776.746L13 18"/><path d="m2.3 2.3 7.286 7.286"/><circle cx="11" cy="11" r="2"/>'),
        ("Introduction to the team, documentation and handover",
         '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>'),
        ("30 days of fixes against the agreed scope",
         '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="m9 16 2 2 4-4"/>')]
CARE = ["Correcting issues against the delivered scope", "Account access and documentation",
        "Support on weekdays, 9:30–17:30 Bangkok time", "A response within one working day"]
PRICE_CARD = ('<div class="pc one"><div class="pc-proj"><div class="pc-main"><div class="pc-top"><h3>Custom project</h3><p>Designing, building and introducing the agreed solution.</p></div>'
         '<div class="pc-foot"><small>Fixed fee, starting from</small><b>฿50,000</b><a class="svx-btn" href="contact.html?path=idea">Start a project</a></div></div>'
         '<ul class="pc-list">' + "".join(f'<li><svg class="pc-ic" viewBox="0 0 24 24" aria-hidden="true">{ic}</svg>{x}</li>' for x, ic in PROJ) + '</ul></div>'
         '<div class="pc-add"><div class="pa-head"><h4>Ongoing care</h4><small>Optional, after handover</small></div>'
         '<div class="pa-price"><small><span class="pa-lg">Monthly fee, starting from</span><span class="pa-sm">Monthly, from</span></small><b>฿20,000</b></div></div></div>')
def pricing_sec():
    return ('  <section class="svx-sec pr band-dark">\n'
            + hd("Make the total cost clear.", "A fixed fee for the project, and optional care once it is running.")
            + f'      <div class="pr-cards solo">{PRICE_CARD}</div>\n'
            + f'      <p class="pr-run">{RUN_NOTE}</p>\n'
            + '  </section>\n')
SVC_FAQ = [
    ("What does a project cost?", "Projects start from ฿50,000 for an agreed scope. Once the scope is sufficiently clear, a fixed fee gives you a defined commitment, paid 50% at the start and 50% at handover. Running costs are paid at cost in your own accounts, and ongoing care starts from ฿20,000 a month."),
    ("What are running costs?", "Hosting, software subscriptions, AI usage and other services the solution needs. They run in your own accounts and are paid at cost. We show an expected monthly running cost, with assumptions where usage can vary."),
    ("Can we start small?", "Yes. Begin with one meaningful improvement that can be introduced and used by the business. This gives the client a manageable commitment and a concrete result to assess."),
    ("What happens after handover?", "For 30 days after handover, we correct issues against the delivered scope at no extra cost. Every project also establishes account access, documentation and responsibility for running the solution. Ongoing care, from ฿20,000 a month, covers maintenance and support after that, and new functionality can be scoped as a subsequent project."),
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
    return pricing_sec()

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
page("services.html", "Services | muchless", "Business discovery and planning, AI integration, workflow automation and connected systems, custom apps and business tools, product and UX/UI improvement, and ongoing care.", "services.html", body, css="services.css?v=421")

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
    page(f'services/{sl}.html', f'{a["name"]} | muchless', a["covers"], "services.html", body, base="../", css="services.css?v=421")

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
      '<span class="ph-nav"><span class="ph-back"><svg viewBox="0 0 10 18" aria-hidden="true"><path d="M8.5 1.5 1.5 9l7 7.5"/></svg>Drafts</span><span class="ph-src">3 sources</span></span>'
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
         "An example would be improving how a studio handles enquiries and bookings, from the first request through to confirmation.", "Start a project"),
        ("contact.html?path=idea", "img/hero/03-assistant.jpg", "Build a useful new capability",
         "Help a business turn an idea into a practical tool or experience.",
         "An example would be creating a tool that helps a team turn its knowledge and approved source material into content ready for review.", "Start a project")]
hw += ('  <section class="svx-sec hw-first">\n' + hd("Two ways to start a project.", "Projects may address both needs. The scope follows the business need.").replace("<h2>", "<h1>").replace("</h2>", "</h1>")
       + '      <div class="hw-ways v-bento">' + "".join(
           f'<div class="hw-way"><span class="hw-way-img hw-g" aria-hidden="true">{HW_GFX[im]}</span>'
           f'<span class="hw-way-txt"><strong>{t}</strong><span>{p}</span></span></div>' for h, im, t, p, ex, cta in ways)   # two starting points of one journey: graphics, not links
       + '</div>\n'
       + '  </section>\n')

# 3. the first project as a decision (unslop): the conversation as a calendar invite on a desk, splitting into the two
# real things it can lead to: a one-page proposal, or an assessment pack whose four outputs are a ticked list. The
# guide's copy is kept word for word; the invite time and the proposal's rows are illustrative mock content.
CHECK = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-6.5"/></svg>'
CAL_IC = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="2" y="3" width="12" height="11" rx="2"/><path d="M2 6.5h12M5.5 1.5v3M10.5 1.5v3"/></svg>'
# the first conversation and the proposal now open the delivery steps (one journey from the first call to the review)
INVITE = ('<div class="fp-invite"><div class="fp-inv-main"><span class="fp-date"><small>Tue</small><b>9</b></span>'
       '<span class="fp-inv-t"><span class="fp-meta">' + CAL_IC + 'Tue 9 June · 10:00 – 10:30</span><strong>Intro call with Lin Studio</strong></span></div>'
       '<div class="fp-inv-foot"><span class="fp-people"><i class="pa"><img src=\"img/people/client-booking-desk.png\" alt=\"Sarah Lin\" width=\"28\" height=\"28\"></i><i class="pb"><svg viewBox=\"0 -183 201 183\" aria-hidden=\"true\"><path fill=\"#222522\" fill-rule=\"evenodd\" d=\"M0 -59.78L123.04 -182.82L200.82 -105.04L111.78 -16L200.82 -16L200.82 0L59.78 0ZM22.63 -59.78L60.81 -97.97L115.97 -42.81L89.15 -16L66.41 -16Z\"/></svg></i></span>'
       '<span class="fp-where"><svg viewBox="0 0 16 16" aria-hidden="true"><rect x="1.5" y="4" width="9" height="8" rx="1.5"/><path d="M10.5 7l4-2.5v7l-4-2.5"/></svg>Video call · 30 min</span>'
       '<span class="fp-rsvp"><span class="pd">Pending</span><span class="ac"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-6.5"/></svg>Accepted</span></span></div></div>')
OK_IC_P = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-6.5"/></svg>'
PROPOSAL = ('<div class="fp-path a"><div class="fp-doc"><span class="fp-doc-h">Your project proposal</span>'
            '<span class="fp-cap">One solution, shaped around your workflow.</span>'
            '<span class="fp-fees"><i>Fixed project fee</i><i>Expected running costs</i></span><span class="fp-agreed">' + OK_IC_P + 'Agreed</span>'
            '<ol class="fp-defs">' + "".join(f'<li><b>{k+1:02d}</b>{t.rstrip(".")}</li>' for k, t in enumerate(G_INCLUDES)) + '</ol></div></div>')

# 4. delivery: the steps scroll past while their names stay pinned on the left with the progress line
names = "".join(f'<li data-k="{k}">{t}</li>' for k, (t, d) in enumerate(G_STEPS))
# each step carries a clip (local placeholder) that falls back to one of our own screens
STEP_MEDIA = ["discovery", "workflow-automation", "ux-ui", "custom-apps", "ai-integration", "ongoing-care"]
# each step shows a small product card in the same style as the invite. They follow one illustrative client (a photo
# studio's bookings); names, file names and tasks are mock content, the step wording comes from the guide.
def ic(d): return f'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="{d}"/></svg>'
OK_IC = ic("M3.5 8.5l3 3 6-6.5")
def dc(meta, title, rows, foot):
    return (f'<div class="dc"><div class="dc-main"><span class="dc-meta">{meta}</span><strong>{title}</strong>'
            f'<ul class="dc-rows">{rows}</ul></div><div class="dc-foot">{foot}</div></div>')
def row(t, tag="", on=False, done=False):
    mark = f'<b class="dc-ok">{OK_IC}</b>' if done else '<b class="dc-dot"></b>'
    return f'<li class="{"on" if on else ""}">{mark}<span>{t}</span>{f"<em>{tag}</em>" if tag else ""}</li>'
AV = '<img src="img/people/client-booking-desk.png" alt="" width="24" height="24">'
MARK = '<svg viewBox="0 -183 201 183" aria-hidden="true"><path fill="#222522" fill-rule="evenodd" d="M0 -59.78L123.04 -182.82L200.82 -105.04L111.78 -16L200.82 -16L200.82 0L59.78 0ZM22.63 -59.78L60.81 -97.97L115.97 -42.81L89.15 -16L66.41 -16Z"/></svg>'
VIS = {
 # a process map of today's workflow, the slow step marked to improve
 "Understand": ('<div class="ui-map"><span class="ui-bar"><b>Booking process</b><small>Today</small></span><div class="ui-flow">'
     '<span class="nd"><i>' + ic("M2 4h12v8H2zM2 4l6 5 6-5") + '</i>Enquiry<small>Email</small></span><span class="ar"></span>'
     '<span class="nd hot"><i>' + ic("M2 3h12v10H2zM2 6.5h12M2 10h12M6 3v10") + '</i>Booking<small>Spreadsheet</small><em>To improve</em></span><span class="ar"></span>'
     '<span class="nd"><i>' + ic("M4 2.5l2 3-1.5 1.5a8 8 0 0 0 4.5 4.5L10.5 10l3 2-1 2C7 14 2 9 2 3.5z") + '</i>Confirmation<small>Phone call</small></span>'
     '</div></div>'),
 # the booking screen being designed, inside a phone
 # a design tool: two booking frames on the canvas, a designer selecting and filling the button, the client commenting
 "Design": ('<div class="fg"><div class="fg-main"><div class="fg-layers"><span class="fl"><b>Lin Studio</b><small>Booking</small></span>'
     '<small class="hd">Pages</small><span class="on">Booking flow</span><span>Archive</span>'
     '<small class="hd">Layers</small><span class="fr">#&nbsp; Booking</span><span class="sub">Dates</span><span class="sub">Times</span><span class="sub btnl">Button</span><span class="fr">#&nbsp; Confirmed</span></div>'
     '<div class="fg-canvas"><span class="fg-frame f1"><small>Booking</small><span class="fg-scr"><b>Book a session</b>'
     '<span class="fg-row">' + "".join(f'<i class="{"on" if k == 2 else ""}"><small>{w}</small>{d}</i>' for k, (w, d) in enumerate([("Thu","11"),("Fri","12"),("Sat","13"),("Sun","14")])) + '</span>'
     '<span class="fg-row t">' + "".join(f'<i class="{"on" if t == "10:00" else ""}">{t}</i>' for t in ["09:00","10:00","11:00"]) + '</span>'
     '<span class="fg-btn">Book Saturday, 10:00</span><span class="fg-sel"><i></i><i></i><i></i><i></i><em>146 × 30</em></span></span></span>'
     '<span class="fg-frame f2"><small>Confirmed</small><span class="fg-scr c"><span class="ok">' + OK_IC + '</span><b>You\'re booked</b><i></i><i class="s"></i></span></span>'
     '<span class="pin"><b>1</b><span>Show times first?</span></span>'
     '<span class="mc c1"><i></i><b>muchless</b></span><span class="mc c2"><i></i><b>Sarah</b></span>'
     '<span class="fg-dock">' + "".join(f'<i class="{c}">' + ic(d) + '</i>' for c, d in [("on", "M3 2l10 6-4.5 1L6.5 13z"), ("", "M3 5.5h10M3 10.5h10M5.5 3v10M10.5 3v10"), ("", "M3 3h10v10H3z"), ("", "M3 13l3-1 7-7-2-2-7 7z"), ("", "M4 3.5h8M8 3.5V13"), ("", "M3 4h10v6H8l-3 3v-3H3z")]) + '</span></div>'
     '<div class="fg-props"><span class="fg-av"><span class="av m">' + MARK + '</span><span class="av">' + AV + '</span><em>Share</em></span>'
     '<span class="tabs"><b>Design</b><span>Prototype</span><span class="z">100%</span></span><small>Button</small><span class="pr"><em>Fill</em><span class="sw"><i></i><b class="hx0">#EEF0EE</b><b class="hx1">#C2F03C</b></span></span>'
     '<span class="pr"><em>Radius</em><b>8</b></span><span class="pr"><em>Height</em><b>30</b></span><span class="pr"><em>Text</em><b>15 · Medium</b></span></div></div></div>'),
 # a test run of the new flow against the real workflow
 "Build and test": ('<div class="ui-run"><span class="ui-bar"><b>Test run</b><small>Booking flow</small><em class="cnt">passed</em></span><ul>'
     + "".join(f'<li><i class="sp"></i><i class="ck">{OK_IC}</i><span>{t}</span><small><b class="run">Running</b><b class="ok">Passed</b></small></li>' for t in ["A new booking reaches the calendar", "The client gets a confirmation", "The studio calendar updates"])
     + '</ul></div>'),
 # the handbook the team keeps after handover
 "Introduce and hand over": ('<div class="ui-doc"><nav><b>Studio handbook</b><span class="on">Getting started</span><span>Taking bookings</span><span>Accounts and access</span><span>Who to contact</span></nav>'
     '<div class="ui-doc-body"><strong>Getting started</strong><i></i><i></i><i class="s"></i><span class="ui-own"><img src="img/people/client-booking-desk.png" alt="" width="24" height="24">Owner: the studio</span></div></div>'),
 # a small board: what improved, and the next worthwhile step
 "Review": ('<div class="ui-board"><div class="col"><span class="h">Improved</span><span class="it done"><i>' + OK_IC + '</i>Online booking</span><span class="it done"><i>' + OK_IC + '</i>Automatic confirmations</span></div>'
     '<div class="col"><span class="h">Next step</span><span class="it next">Online deposits</span></div></div>'),
}

DEL = [("First conversation", "A short conversation about your workflow and what you'd like to improve.", ("html", INVITE))] + \
      [(t, d, ("html", PROPOSAL if t == "Define" else VIS[t])) for k, (t, d) in enumerate(G_STEPS)]
# extra layers behind / around each step's UI, for depth (they pop in after the main UI)
def app(title): return f'<span class="ly app"><span class="app-bar"><i></i><i></i><i></i><b>{title}</b></span><span class="app-side"><i></i><i></i><i></i><i></i></span></span>'
LAYERS = {
 "First conversation": '<span class="ly wk">' + "".join(f'<b style="--c:{k+1}">{d}</b>' for k, d in enumerate(["Mon 8", "Tue 9", "Wed 10", "Thu 11", "Fri 12"])) + '<i style="--c:1;--r:3"></i><i class="me" style="--c:2;--r:2">Intro call</i><i style="--c:3;--r:4"></i><i style="--c:4;--r:2"></i><i style="--c:5;--r:3"></i></span>' + '<span class="ly call"><span class="call-t"><span class="tile">' + AV + '<small>Sarah</small></span><span class="tile m">' + MARK + '<small>muchless</small></span></span><span class="call-c"><i></i><i></i><i class="end"></i></span></span>',
 "Understand": app("Workshop board") + '<span class="ly note">Mapped with the team</span>'
     '<span class="ly quote"><span class="q-who">' + AV + '<b>Sarah, studio manager</b></span>“Every booking gets copied into the spreadsheet by hand.”</span>',
 "Define": '<i class="ly sh s2"></i><i class="ly sh s1"></i>'
     '<span class="ly toast appr">' + AV + '<span>Sarah Lin approved<small>the proposal · just now</small></span></span>',
 "Design": '',
 "Build and test": '<span class="ly mcal"><span class="mcal-h"><b>Studio calendar</b><small>Sat 13 June</small></span><span class="mcal-g"><i>09:00</i><span></span><i>10:00</i><span class="new">Portrait · Sarah Lin</span><i>11:00</i><span></span></span></span>'
     '<span class="ly toast"><b>' + OK_IC + '</b><span>New booking<small>Sat 13 June · 10:00</small></span></span>',
 "Introduce and hand over": '<span class="ly live"><span class="live-h"><i></i>Live</span><strong>Book a session</strong><span class="live-r"><i></i><i></i><i></i></span><span class="live-b"></span></span>'
     '<span class="ly team"><span class="av">' + AV + '</span><span class="av b">JL</span><span class="av c">MK</span><small>Walkthrough done</small></span>'
     '<span class="ly toast"><b>' + OK_IC + '</b><span>Access transferred<small>Owner: the studio</small></span></span>',
 "Review": '<span class="ly ba"><span class="ba-c"><small>Before</small><span><i>Email</i><i>Spreadsheet</i><i>Phone</i></span></span><span class="ba-ar"></span><span class="ba-c now"><small>Now</small><span><i>One booking page</i></span></span></span>',
}
def del_media(t, m):
    if m[0] == "html":
        return (f'<span class="hw-del-media card s-{t.split()[0].lower()}" aria-hidden="true"><span class="hw-del-stage">{LAYERS.get(t, "")}'
                f'<span class="hw-del-card">{m[1]}</span></span></span>')
    return (f'<span class="hw-del-media" aria-hidden="true"><video src="img/placeholder/{m[1]}.mp4#t=0.1" data-fallback="{SHOTS[m[1]][0]}" '
            'muted loop playsinline preload="metadata"></video></span>')
details = "".join(f'<li data-k="{k}"><div class="txt"><span class="n">{t}</span><p>{d}</p></div>{del_media(t, m)}</li>' for k, (t, d, m) in enumerate(DEL))
hw += ('  <section class="svx-sec hw-del">\n'
       '      <div class="hw-del-side"><h2>From first call to review.</h2><p class="lead">Every project follows the same path. You always know which step we are on and what comes next.</p>'
       '<ol class="hw-del-names">' + "".join(f'<li data-k="{k}">{t}</li>' for k, (t, d, m) in enumerate(DEL)) + '</ol>'
       '</div>\n'
       f'      <ol class="hw-del-steps">{details}</ol>\n  </section>\n')


# 6. the total cost (after BoldCreatives' pricing section): the heading as a small label beside the guide's model as a
# large statement, then the three kinds of cost as cards with an example price and what it covers in the studio
# project; the project fee card is the highlighted one.
TICK = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-6.5"/></svg>'
# one card: the custom project is the thing you buy; ongoing care sits inside it as the optional add-on after
# handover, so it can't be read as something offered on its own
# each project item carries a line icon for what it is (lucide shapes): proposal, design and build, handover, fixes
hw += pricing_sec()


# 8. good project fit: no longer a section of its own; the guide's seven signs live in the FAQ below
fit_ans = ('<p>A useful, focused and supportable project usually has:</p><ul class="qa-list">'
           + "".join(f'<li>{t.rstrip(".")}</li>' for t in G_FIT) + '</ul>')
HW_FAQ = SVC_FAQ + [("What makes a project a good fit?", fit_ans)]

hw_faq = "".join(f'<details class="qa" name="faq"{" open" if k == 0 else ""}><summary>{q}{CHEV}</summary>{a_ if a_.startswith("<") else f"<p>{a_}</p>"}</details>' for k, (q, a_) in enumerate(HW_FAQ))
hw += f'  <section class="svx-sec svx-faq">\n      <h2>Your questions, answered.</h2>\n      <div class="svx-qas">{hw_faq}</div>\n  </section>\n'
hw += '</div>\n'
page("how-we-work.html", "How we work | muchless", "How a muchless project starts, runs and continues after handover, and what it costs.", "how-we-work.html", hw, css="services.css?v=421")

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
# hero: the company, in one card at the How we work hero's polish: one window that says who muchless is. All the
# wording is the site's own: the page description, the ambition, the homepage FAQ's "who we work with" and the founder.
def _ic(d): return f'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="{d}"/></svg>'
AB_BAR = lambda t: f'<div class="ab-bar"><i class="r"></i><i class="y"></i><i class="g"></i><em>{t}</em></div>'
# the window is a document about the company: its title, the line, a table of properties, and the founder's signature
AB_PROPS = [(_ic("M3 3h4v4H3zM9 3h4v4H9zM3 9h4v4H3zM9 9h4v4H9z"), "What we do", "AI, design and automation"),
            (_ic("M8 3.5v4.5l3 2M14 8A6 6 0 1 1 2 8a6 6 0 0 1 12 0z"), "Working hours", "Weekdays, Bangkok time (UTC+7)"),
            (_ic("M8 14s5-4.5 5-8.5A5 5 0 0 0 3 5.5C3 9.5 8 14 8 14zM8 7.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"), "Studio", "Bangkok, Thailand")]
AB_CO = ('<div class="ab-win ab-co"><div class="ab-doc">'   # a sheet of paper: no window bar
         # a running head, as a printed document has: what it is on the left, the page on the right, a rule under them
         '<div class="ab-doc-run"><span>muchless · Company profile</span><span>Page 1</span></div>'
         f'<div class="ab-doc-h"><span class="ab-st-mark">{MARK}</span><b>About muchless</b></div>'
         '<p class="ab-doc-p">muchless puts useful technology within reach of more businesses, helping them achieve more while demanding less of the people behind them.</p>'
         '<dl class="ab-props">' + "".join(f'<div><dt>{ic}{k}</dt><dd>{v}</dd></div>' for ic, k, v in AB_PROPS) + '</dl>'
         # a letter's sign-off: the signature over a signing line, then the name and the role
         # the signature, drawn by hand as one fast monoline (an original in the style the user pointed to): a tall rising N,
         # a quick i and c, a looped k and a trailing stroke. It writes itself in when the card comes into view.
         '<div class="ab-sign ab-signoff"><svg class="ab-sig-pen" viewBox="0 0 280 140" role="img" aria-label="Signed, Nick">'
         '<path pathLength="1" d="M18 134C40 92 70 40 92 16C100 8 106 14 104 26C100 60 92 100 90 118C89 128 96 130 102 122C118 102 138 76 154 54"/>'
         '<path pathLength="1" d="M108 112C116 104 124 98 130 100C134 104 126 116 132 118C142 120 152 106 160 104C166 102 164 114 170 114C178 114 188 100 200 86C216 64 234 34 236 22C238 12 228 14 222 26C210 52 198 88 196 108C206 96 216 92 220 98C222 104 212 108 210 112C222 112 244 110 266 110"/>'
         '<path pathLength="1" d="M131 80L134 88"/></svg>'
         '<b>Nick</b><small>Founder, muchless</small></div>'
         '</div></div>')
ab = '<div class="svx ab">\n'
# hero: the mission with its line directly under it
ab += ('  <section class="svx-top ab-top">\n    <h1>Give businesses the capability to go further.</h1>\n'
       '    <p class="svx-desc">AI, design and automation for business.</p>\n'
       f'    <div class="ab-stage"><div class="ab-panel"><div class="ab-art" aria-hidden="true">{AB_CO}</div></div></div>\n  </section>\n')
# why we exist: a manifesto that reads itself as you scroll (after microdose.studio): each word fills from grey to ink.
# The guide's foundation, trimmed; the heading is the first line, set at the same size.
ab += ('  <section class="svx-sec ab-mf">\n      <div class="mf" data-mf>'
       '<h2>Useful technology should be within reach of businesses of all sizes.</h2>'
       + paras([
    "muchless exists to expand what businesses can do. We create room to improve how they operate, act on ideas and pursue opportunities.",
    "Budget, technical knowledge and complexity can prevent a business from accessing tools that would make a meaningful difference. We believe access means being able to afford a solution, understand it and use it confidently.",
    "Reducing the effort absorbed by running a business creates room for other priorities."])
       + '</div>\n  </section>\n')
# values: a compact two-column list, title and one line each, no numbering
# values (after the reference the user supplied): a large statement on top, then the five values side by side, each
# with a large light numeral, its name and one line
ab += ('  <section class="svx-sec ab-v">\n      <h2 class="ab-v-h">The values behind our work.</h2>\n'
       '      <ol class="ab-v-list">' + "".join(f'<li><span class="n">{k+1:02d}</span><h3>{t.rstrip(".")}</h3><p>{d}</p></li>' for k, (t, d) in enumerate(VALUES)) + '</ol>\n  </section>\n')
# the name: the page's one moment. "Much less" (from the guide: less time, cost, complexity and routine administration)
# is rubbed out by the muchless eraser line by line; "Much more" fills with what that frees up (the guide's own examples).
LESS = ["Time", "Cost", "Complexity"]
ab += ('  <section class="svx-sec ab-name">\n'
       # the trade: "Much less" reads into each item ("Much less time"); while the section holds the screen the eraser
       # rubs the items out one by one, leaving "Much less" (services.js)
       '      <div class="tr-pin" data-trade><div class="tr">'
       # one scroll story in three parts, shown one after another in the same place: the belief, the trade, the ambition
       '<h2 class="tr-head"><span class="tr-brand">muchless</span> expresses the belief that a business can achieve more while demanding less of the people behind it.</h2>'
       '<p class="tr-sr">Much less time, cost and complexity.</p>'
       '<div class="tr-row" aria-hidden="true"><span class="tr-lead">Much less</span>'
       '<ol class="tr-list">' + "".join(f'<li><span class="tr-less">{l.lower()}</span></li>' for l in LESS) + '</ol></div>'
       # the eraser on its own (the mark's eraser without the short line, as drawn in Figma), ink with a white face, like the mark, so it reads
       # as the one bright thing on the screen and the letters it passes over don't show through it
       '<span class="tr-eraser" aria-hidden="true"><svg viewBox="0 -183 201 183" aria-hidden="true"><path fill="#ffffff" d="M0 -59.78L123.04 -182.82L200.82 -105.04L95.78 0L59.78 0Z"/>'
       '<path fill="#222522" fill-rule="evenodd" d="M0 -59.78L123.04 -182.82L200.82 -105.04L95.78 0L59.78 0ZM22.63 -59.78L60.81 -97.97L115.97 -42.81L89.15 -16L66.41 -16Z"/></svg></span>'
       # when everything is rubbed out, "Much less" goes too and the ambition takes its place
       '<p class="tr-end">Our ambition is to build a small, trusted studio that businesses return to as their needs develop.</p></div></div>\n'


       '  </section>\n')
ab += '</div>\n'
page("about.html", "About | muchless", "muchless puts useful technology within reach of more businesses, helping them achieve more while demanding less of the people behind them.", "about.html", ab, css="services.css?v=421")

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
page("contact.html", "Book a call | muchless", "Book a call or send muchless a message about your workflow or your idea.", "contact.html", ct, closing=False, css="services.css?v=421")

# ---------- Thanks ----------
th = '<div class="svx ab">\n'
th += ('  <section class="svx-top">\n    <h1>Thank you.</h1>\n'
       '    <p class="svx-desc">We’ve received your message.</p>\n  </section>\n')
th += ab_split("What happens next.", rows([("We read it", "Within two working days."), ("We reply", "With whether we can help, and any questions."),
                                          ("We talk", "A short conversation to agree a sensible first step.")])
               + '<div class="ab-act">' + btn("work.html", "View the work") + '</div>')
th = th.replace('class="svx-sec ab-split"', 'class="svx-sec svx-first ab-split"', 1)
th += '</div>\n'
page("thanks.html", "Thank you | muchless", "Your message has reached muchless.", "", th, closing=False, css="services.css?v=421")

# ---------- Privacy / Terms ----------
# the legal text has to come from the business; until then the page carries only its title, no placeholder box
for f, t in (("privacy.html", "Privacy"), ("terms.html", "Terms")):
    lg = '<div class="svx ab legal">\n'
    lg += f'  <section class="svx-top">\n    <h1>{t}</h1>\n    <p class="svx-desc">Last updated: to be confirmed.</p>\n  </section>\n'
    lg += '</div>\n'
    page(f, f"{t} | muchless", f"muchless {t.lower()}.", "", lg, closing=False, css="services.css?v=421")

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
