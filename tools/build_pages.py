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
  <a class="top-cta" href="contact.html">Book a conversation</a>
  <div class="more">
    <button class="more-btn" type="button" aria-label="Menu" aria-expanded="false" aria-controls="more-menu">···</button>
    <nav class="more-menu" id="more-menu">
      {menu}
      <a href="contact.html">Book a conversation</a>
    </nav>
  </div>
  </div>
  </div>
</header>'''

FOOTER = '''<footer class="site-foot">
  <div class="foot-in">
    <div>
      <a href="index.html" aria-label="muchless home"><img class="mark" src="img/muchless-logo-paper.svg" alt="muchless"></a>
      <p>AI, design and automation for business.</p>
    </div>
    <nav aria-label="Footer">
      <h3>Explore</h3>
      <a href="work.html">Work</a>
      <a href="services.html">Services</a>
      <a href="how-we-work.html">How we work</a>
      <a href="about.html">About</a>
    </nav>
    <nav aria-label="Contact">
      <h3>Start</h3>
      <a href="contact.html?path=workflow">Discuss your workflow</a>
      <a href="contact.html?path=idea">Discuss your idea</a>
      <a href="mailto:hello@muchless.example">hello@muchless.example</a>
    </nav>
  </div>
  <div class="foot-base">
    <span>&copy; 2026 muchless</span>
    <nav aria-label="Legal"><a href="privacy.html">Privacy</a><a href="terms.html">Terms</a></nav>
  </div>
</footer>'''

def page(file, title, desc, cur, body, closing=True, base=""):
    close = f'''
  <section class="closing">
    <h2>Much more within reach.</h2>
    <div class="actions">
      <a class="btn btn-lime" href="contact.html?path=workflow">Discuss your workflow</a>
      <a class="btn btn-line" href="contact.html?path=idea">Discuss your idea</a>
    </div>
    <p class="reassure">{REASSURE}</p>
  </section>''' if closing else ""
    base_tag = f'\n<base href="{base}">' if base else ""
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
<!-- Skeleton page: structure and draft copy from the brand guide. Dashed boxes (.sk) are content still to design. -->
<link rel="stylesheet" href="site.css?v=5">
<link rel="stylesheet" href="transitions.css">
<script src="transitions.js"></script>
<script src="logo.js"></script>
<script src="site.js?v=2" defer></script>
<link rel="stylesheet" href="type.css?v=6">
<link rel="stylesheet" href="buttons.css?v=3">
<link rel="stylesheet" href="menu.css?v=8">
<script src="menu.js?v=4" defer></script>
</head>
<body>

{header(cur)}

<main>
<div class="wrap">
{body}{close}
</div>
</main>

{FOOTER}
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
AREAS = [
    dict(slug="discovery", name="Discovery and planning", pun="Much more clarity before you commit.",
         promise="Know what to change first, and what can wait.",
         desc="Map how the work runs today, find where time goes and agree what is worth changing first.",
         img="img/hero/05-team-projects.jpg", alt="Brand portal: all projects",
         how="We sit with the people who do the work, follow a few real tasks from start to finish and look at the tools and data involved. Then we agree together which changes are worth making first.",
         outcome="A shared picture of how the work runs, a short list of changes ranked by value and effort, and a clear first step.",
         get=["A map of the current workflow", "Where time and effort go", "A ranked list of opportunities", "A recommended first project with scope and cost", "Questions still to answer"],
         case=("kindeum.html", "Kinventory")),
    dict(slug="ai-integration", name="AI integration", pun="muchless hunting for answers.",
         promise="AI where it helps, grounded in your own information.",
         desc="Put AI where it helps: drafting, searching your own documents, sorting requests and answering routine questions.",
         img="img/hero/03-assistant.jpg", alt="Kinventory with the assistant panel open",
         how="We start from a task people repeat or a question they keep asking, connect AI to the information it needs, and keep a person in the loop wherever a decision matters.",
         outcome="Answers and drafts that come from your own data, in the tools your team already uses, with clear limits on what the AI does by itself.",
         get=["A working AI feature inside your workflow", "Connection to your documents or data", "Review steps for anything that matters", "Running-cost estimate", "Guidance for your team"],
         case=("article-studio.html", "Article Studio")),
    dict(slug="workflow-automation", name="Workflow automation and connected systems", pun="muchless repetition.",
         promise="Information that moves by itself.",
         desc="Connect the tools you already use so information moves by itself instead of being copied by hand.",
         img="img/hero/01-orders.jpg", alt="Kinventory orders at every stage",
         how="We trace where the same information is typed twice, connect the systems involved and automate the steps that follow a rule, leaving exceptions to people.",
         outcome="Fewer manual steps, fewer copying errors and a record of what happened at each step.",
         get=["Connections between your existing tools", "Automated steps with clear rules", "Alerts for exceptions", "A log of what ran and when", "Documentation and access"],
         case=("kindeum.html", "Kinventory")),
    dict(slug="custom-apps", name="Custom apps and business tools", pun="Much more within reach.",
         promise="The tool your team keeps wishing existed.",
         desc="Build the tool your team keeps wishing existed, shaped around how you actually work.",
         img="img/hero/08-frame-6.jpg", alt="Article Studio researching a topic",
         how="We design with the people who will use it, build in small steps and test with real work before anything is launched.",
         outcome="A tool built around your process, that your team can use from day one and that you fully own.",
         get=["A working web or mobile app", "A design your team has tested", "Hosting set up in your accounts", "Code, data and access in your hands", "Documentation and handover"],
         case=("brand-guideline-portal.html", "Brand Guideline Portal")),
    dict(slug="ux-ui", name="Product and UX/UI improvement", pun="muchless “What do I do next?”",
         promise="Products people can use without asking for help.",
         desc="Make an existing product or internal tool clearer, so people finish tasks without asking for help.",
         img="img/hero/10-brand-portal.jpg", alt="Brand Guideline Portal access screen",
         how="We watch people use the product, find where they hesitate or get stuck, and redesign those moments first.",
         outcome="Clearer flows, fewer support questions and a design system your team can keep using.",
         get=["Usability review with findings", "Redesigned key flows", "Interface design and prototype", "Design system basics", "Support for your developers"],
         case=("brand-guideline-portal.html", "Brand Guideline Portal")),
    dict(slug="ongoing-care", name="Ongoing care and improvement", pun="muchless “Any update?”",
         promise="Keep it running, and keep it improving.",
         desc="Keep what we build running, measured and improving after launch.",
         img="img/kd/cover.jpg", alt="Kinventory",
         how="After handover we monitor what we built, fix what breaks and agree a small list of improvements each month.",
         outcome="Tools that stay reliable as your business changes, without needing to start a new project each time.",
         get=["Monitoring and fixes", "Monthly improvement plan", "Updates to connected services", "Usage and running-cost review", "A direct contact"],
         case=("kindeum.html", "Kinventory")),
]

# ---------- Services overview ----------
nav = "\n".join(f'          <li><a href="services/{a["slug"]}.html" data-area="{i+1}"><span>{i+1:02d}</span>{a["name"]}</a></li>' for i, a in enumerate(AREAS))
panels = "\n".join(f'''        <article class="area" id="area-{i+1}" data-area="{i+1}">
          <figure><img src="{a["img"]}" alt="{a["alt"]}" loading="lazy"></figure>
          <p class="pun">{a["pun"]}</p>
          <h3>{a["name"]}</h3>
          <p>{a["desc"]}</p>
          <a class="more-link" href="services/{a["slug"]}.html">More about this service &rarr;</a>
        </article>''' for i, a in enumerate(AREAS))
body = head("Services", "Two ways to start, six areas of work. Every project begins with how your business runs, not with a technology.")
body += sec("Two ways to start", "Most projects start with one of two needs.", '''      <div class="grid">
        <article class="card"><h3>Improve how work gets done</h3><p>Your team loses time to repeated steps, scattered information or tools that don't talk to each other.</p><a class="more-link" href="contact.html?path=workflow">Discuss your workflow &rarr;</a></article>
        <article class="card"><h3>Build a useful new capability</h3><p>You have an idea for a tool, product or service that would let the business do something new.</p><a class="more-link" href="contact.html?path=idea">Discuss your idea &rarr;</a></article>
      </div>''')
body += f'''
  <!-- Service areas: the list stays put on the left while the areas scroll past
       on the right; the area in view is highlighted (site.js). Each links to its own page. -->
  <section class="sec areas-sec">
    <div class="sec-head areas-aside">
      <p class="label">Service areas</p>
      <h2>What muchless can bring to either.</h2>
      <nav aria-label="Service areas">
        <ol class="area-nav">
{nav}
        </ol>
      </nav>
    </div>
    <div class="areas">
{panels}
    </div>
  </section>
'''
body += sec("How we work together", "Three ways to work with us.", '''      <div class="grid three">
        <article class="card"><h3>A focused first project</h3><p>One piece of work with a clear goal, scope and cost, chosen to prove its value quickly.</p><ul class="ticks small"><li>Agreed scope and timeline</li><li>Fixed project fee</li><li>Full handover</li></ul>''' + sk("Price from (still to agree)") + '''</article>
        <article class="card"><h3>A paid assessment or prototype</h3><p>A short piece of work to answer the important questions before you commit to a full build.</p><ul class="ticks small"><li>Workflow map or working prototype</li><li>Recommendation and estimate</li><li>Credited if you go ahead</li></ul>''' + sk("Price from (still to agree)") + '''</article>
        <article class="card"><h3>Ongoing care</h3><p>We keep what we built running and improving after launch, month to month.</p><ul class="ticks small"><li>Monitoring and fixes</li><li>Monthly improvements</li><li>Pause or stop anytime</li></ul>''' + sk("Monthly fee (still to agree)") + '''</article>
      </div>
      <a class="more-link" href="how-we-work.html">How a project runs &rarr;</a>''')
page("services.html", "Services | muchless", "AI, design and automation for business: discovery, AI integration, workflow automation, custom apps, UX/UI and ongoing care.", "services.html", body)

# ---------- Service detail pages ----------
for i, a in enumerate(AREAS):
    others = [b for b in AREAS if b is not a][:3]
    body = head(a["name"], a["promise"], crumb=f'<a href="services.html">Services</a> / {a["name"]}</p><p class="pun-l">{a["pun"]}')
    body += f'''  <figure class="detail-shot"><img src="{a["img"]}" alt="{a["alt"]}"></figure>
'''
    body += sec("01", "How it works", f'      <p>{a["how"]}</p>')
    body += sec("02", "The outcome", f'      <p>{a["outcome"]}</p>')
    body += sec("03", "What you get", ticks(a["get"]))
    body += sec("In practice", "See it in a real project.", f'      <a class="card" href="{a["case"][0]}"><p class="label">Case study</p><h3>{a["case"][1]}</h3>' + sk("Case cover") + '</a>')
    body += sec("Other services", "Often paired with", '      <div class="grid three">\n' + "\n".join(
        f'        <a class="card" href="services/{b["slug"]}.html"><p class="pun">{b["pun"]}</p><h3>{b["name"]}</h3></a>' for b in others) + "\n      </div>")
    page(f'services/{a["slug"]}.html', f'{a["name"]} | muchless', a["desc"], "services.html", body, base="../")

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
body = head("How we work", "Clear steps, clear commitments and clear costs, from the first conversation to after handover.")
body += sec("First step", "Start small and focused.", '''      <div class="grid">
        <article class="card"><h3>A focused first project</h3><p>When the need is clear, we start with one piece of work that proves its value quickly.</p></article>
        <article class="card"><h3>A short paid assessment or prototype</h3><p>When important questions remain, we answer them first, before you commit to a full build.</p></article>
      </div>''')
body += sec("Delivery", "Six steps, every project.", f'      <ol class="steps">\n{st}\n      </ol>')
body += sec("What a project includes", "Every proposal spells it out.", ticks(["The outcome we are working towards", "What is included, and what is not", "Who does what, on both sides", "Timeline and milestones", "What you receive at handover"]))
body += sec("What it costs", "Three separate costs, never mixed together.", '''      <div class="grid three">
        <article class="card"><h3>Project fee</h3><p>The work to design, build and introduce it.</p></article>
        <article class="card"><h3>Running costs</h3><p>Hosting, software and AI usage, paid at cost.</p></article>
        <article class="card"><h3>Ongoing care</h3><p>Optional support and improvement after launch.</p></article>
      </div>
''' + sk("Pricing ranges and payment milestones (still to agree)"))
body += sec("After handover", "Yours to keep, and to run.", ticks(["Fixes for anything that doesn't work as agreed", "Full access to accounts, code and data", "Documentation your team can follow", "Care options if you want us to stay involved"]))
body += sec("Is it a fit?", "Good to know before we talk.", '''      <div class="grid">
        <article class="card"><h3>A good fit</h3>''' + sk("Good-fit list from the brand guide") + '''</article>
        <article class="card"><h3>Worth a careful conversation</h3>''' + sk("Approach-cautiously list from the brand guide") + '''</article>
      </div>''')
body += sec("Questions", "Answers before the call.", f'      <div class="faq">\n{faq_html}\n      </div>\n      <p>Still have a question? <a class="inline" href="contact.html">Send us a message</a>.</p>')
page("how-we-work.html", "How we work | muchless", "How a muchless project starts, runs and continues after handover, and what it costs.", "how-we-work.html", body)

# ---------- About ----------
body = head('About <span class="brand">muchless</span>', "A small, trusted studio that combines business understanding, AI and thoughtful design.")
body += sec("Our story", "Why we started muchless.", sk("Founding story", "tall"))
body += sec("Purpose", "Why we exist.", sk("Purpose, belief and promise"))
body += sec("Values", "What we hold to.", '      <div class="grid">\n' + "\n".join(sk(f"Value {i}") for i in range(1, 6)) + '\n      </div>')
body += sec("In practice", "How the values show up in the work.", sk("Seven ways we put the values into practice", "tall"))
body += sec("The name", "Why muchless.", '      <p>Much more from much less: less repetition, less searching, less waiting, and more of what matters.</p>')
body += sec("Founders", "Who you'll work with.", '      <div class="grid">\n' + "\n".join(sk("Founder photo, name and role") for _ in range(2)) + '\n      </div>')
body += sec("Selected work", "What we've built.", '''      <div class="grid three">
        <a class="card" href="kindeum.html"><p class="pun">muchless repetition.</p><h3>Kinventory</h3></a>
        <a class="card" href="brand-guideline-portal.html"><p class="pun">muchless ‘Which version?’</p><h3>Brand Guideline Portal</h3></a>
        <a class="card" href="article-studio.html"><p class="pun">muchless blank page.</p><h3>Article Studio</h3></a>
      </div>
      <a class="more-link" href="work.html">All work &rarr;</a>''')
body += sec("Ambition", "Where we're going.", sk("A small, trusted studio"))
page("about.html", "About | muchless", "muchless is a small, trusted studio combining business understanding, AI and thoughtful design.", "about.html", body)

# ---------- Contact ----------
body = head("Book a conversation", "Book a call, or send us a message. Either way, we'll tell you honestly whether we can help.")
body += '''
  <section class="sec">
    <div class="sec-head">
      <p class="label">Two ways to reach us</p>
      <div class="tabs" role="tablist" aria-label="Contact options">
        <button role="tab" id="t-call" aria-controls="p-call" aria-selected="true">Book a call</button>
        <button role="tab" id="t-msg" aria-controls="p-msg" aria-selected="false" tabindex="-1">Send a message</button>
      </div>
      <p class="reassure">''' + REASSURE + '''</p>
      <p class="reassure">Prefer email? <a class="inline" href="mailto:hello@muchless.example">hello@muchless.example</a></p>
    </div>
    <div class="sec-body">
      <div role="tabpanel" id="p-call" aria-labelledby="t-call">
''' + sk("Calendar booking embed (e.g. Cal.com or Calendly)", "tall") + '''
      </div>
      <div role="tabpanel" id="p-msg" aria-labelledby="t-msg" hidden>
      <form class="form" action="thanks.html" method="get">
        <fieldset class="field full paths">
          <legend class="label" style="grid-column:1/-1;margin-bottom:4px">What would you like to discuss?</legend>
          <label class="path"><input type="radio" name="path" value="workflow" checked><strong>Your workflow</strong><span>Improve how work gets done</span></label>
          <label class="path"><input type="radio" name="path" value="idea"><strong>Your idea</strong><span>Build a useful new capability</span></label>
        </fieldset>
        <div class="field"><label for="f-name">Name</label><input id="f-name" name="name" autocomplete="name" required></div>
        <div class="field"><label for="f-email">Email</label><input id="f-email" name="email" type="email" autocomplete="email" required></div>
        <div class="field full"><label for="f-what">What's in the way, or what would you like to build?</label><textarea id="f-what" name="what" required></textarea></div>
        <details class="field full more-detail">
          <summary>Add more detail (optional)</summary>
          <div class="form">
            <div class="field"><label for="f-company">Company</label><input id="f-company" name="company" autocomplete="organization"></div>
            <div class="field"><label for="f-who">Who decides?</label><input id="f-who" name="who"></div>
            <div class="field full"><label for="f-when">When would you like to start?</label><select id="f-when" name="when"><option>Not sure yet</option><option>As soon as possible</option><option>In the next three months</option><option>Later this year</option></select></div>
          </div>
        </details>
        <div class="field full"><button class="btn btn-lime" type="submit" style="border:0;cursor:pointer;justify-self:start">Send</button></div>
      </form>
      </div>
    </div>
  </section>
  <script>
    // Tabs: Book a call | Send a message. ?path=workflow|idea opens the message tab with that path chosen.
    {
      const tabs = [...document.querySelectorAll('[role=tab]')];
      const show = (t) => tabs.forEach((x) => {
        const on = x === t;
        x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1;
        document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
      });
      tabs.forEach((t, i) => {
        t.addEventListener('click', () => show(t));
        t.addEventListener('keydown', (e) => {
          if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
          const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length]; show(n); n.focus();
        });
      });
      const p = new URLSearchParams(location.search).get('path');
      const r = p && document.querySelector(`input[name=path][value="${p}"]`);
      if (r) { r.checked = true; show(tabs[1]); }
    }
  </script>
'''
page("contact.html", "Book a conversation | muchless", "Book a call or send muchless a message about your workflow or your idea.", "contact.html", body, closing=False)

# ---------- Thanks ----------
body = head("Thank you.", "We've received your message.")
body += sec("What happens next", "Three short steps.", '''      <ol class="steps">
        <li><h3>We read it</h3><p>Within two working days.</p></li>
        <li><h3>We reply</h3><p>With whether we can help, and any questions.</p></li>
        <li><h3>We talk</h3><p>A short conversation to agree a sensible first step.</p></li>
      </ol>''')
body += sec("Meanwhile", "See what we've built.", '      <div class="actions"><a class="btn btn-line" href="work.html">View the work</a></div>')
page("thanks.html", "Thank you | muchless", "Your message has reached muchless.", "", body, closing=False)

# ---------- Privacy / Terms ----------
for f, t in (("privacy.html", "Privacy"), ("terms.html", "Terms")):
    body = head(t, "Last updated: to be confirmed.")
    body += '  <div class="prose">\n' + sk(f"{t} text to be written") + '\n  </div>\n'
    page(f, f"{t} | muchless", f"muchless {t.lower()}.", "", body, closing=False)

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
