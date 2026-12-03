import os, sys
OUT = sys.argv[1]
FAV = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Crect width='40' height='40' rx='9' fill='%23F47A20'/%3E%3Cpath d='M9 10h6l5 7 5-7h6L23 20l8 10h-6l-5-7-5 7H9l8-10z' fill='%23111'/%3E%3C/svg%3E"

def head(title, desc, page, noindex=False):
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
{'<meta name="robots" content="noindex">' if noindex else ''}
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:type" content="website">
<meta name="theme-color" content="#0E0E0F">
<link rel="icon" href="{FAV}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/css/styles.css">
</head>
<body data-page="{page}">
<div id="site-header"></div>
<main id="main">
'''

def tail():
    return '''
</main>
<div id="site-footer"></div>
<script src="/assets/js/config.js"></script>
<script src="/assets/js/data.js"></script>
<script src="/assets/js/images.js"></script>
<script src="/assets/js/local-images.js"></script>
<script src="/assets/js/app.js"></script>
</body>
</html>
'''

def hero(title, lead, crumbs, img="code"):
    c = '<li><a href="index.html">Home</a></li>' + ''.join(f'<li>{x}</li>' for x in crumbs)
    return f'''<section class="page-hero has-img dark"><img data-img="{img}" data-w="1600" alt="" width="1600" height="700"><div class="container"><ul class="crumbs">{c}</ul><h1>{title}</h1><p class="lead">{lead}</p></div></section>'''

CTA = '''<section class="section"><div class="container"><div class="cta reveal"><span class="eyebrow">Let's talk</span><h2>Have a project, a problem or just an idea?</h2><p>Tell us what you're trying to achieve. We'll come back with questions, not a sales script.</p><a class="btn btn-primary" href="contact.html">Discuss a Project</a></div></div></section>'''

pages = {}

pages['index.html'] = head("XIX BASE | Software, Security & Design", "XIX BASE builds software, secures systems and designs digital experiences — and is building towards technology products for multiple sectors.", "home") + '''
<section class="hero">
 <div class="container hero-grid">
  <div>
   <span class="eyebrow">Technology company</span>
   <h1>Software, security and design that <em>just works</em>.</h1>
   <p class="lead">XIX BASE helps organisations build, protect and maintain the technology they depend on — and is growing into products for multiple sectors.</p>
   <div class="hero-actions"><a class="btn btn-primary" href="contact.html">Discuss a Project</a><a class="btn btn-ghost" href="services.html">Explore services</a></div>
  </div>
  <div class="hero-art"><img data-img="hero" data-w="1000" alt="Developer working on code" width="800" height="1000"><div class="stack"><img data-img="cybersecurity" data-w="500" alt="" width="400" height="400"></div><div class="hero-badge"><b>Plain-language delivery.</b> Clear scope, small steps, honest trade-offs.</div></div>
 </div>
</section>
<div class="marquee" id="marquee"></div>

<section class="section">
 <div class="container">
  <div class="section-head"><span class="eyebrow">What we do</span><h2>Services for every stage of your technology journey</h2><p class="lead">From first idea to long-term support — choose one service or combine several.</p></div>
  <div class="grid g3" id="services-grid"></div>
 </div>
</section>

<section class="band">
 <img data-img="office" data-w="1600" alt="" width="1600" height="800">
 <div class="container">
  <span class="eyebrow" style="color:#F47A20">Why XIX BASE</span>
  <h2>One team across software, security and design.</h2>
  <p class="lead" style="max-width:56ch">Fewer hand-offs, clearer accountability. Whether you need one service or several, you work with the same people.</p>
  <div class="facts">
   <div class="fact"><b id="svc-count">10</b><span>Services under one roof</span></div>
   <div class="fact"><b>5</b><span>Step delivery process</span></div>
   <div class="fact"><b>2 min</b><span>To send an enquiry</span></div>
   <div class="fact"><b>0</b><span>Jargon-only proposals</span></div>
  </div>
 </div>
</section>

<section class="section">
 <div class="container split">
  <div class="mosaic"><div class="photo"><img data-img="collab" data-w="900" alt="Team planning with sticky notes" width="900" height="900"></div><div class="photo"><img data-img="whiteboard" data-w="600" alt="" width="600" height="400"></div><div class="photo"><img data-img="sketch" data-w="600" alt="" width="600" height="400"></div></div>
  <div><span class="eyebrow">Our principles</span><h2>Practices you can hold us to</h2><p class="lead">We'd rather earn trust with clear practices than big claims.</p><div id="principles"></div><a class="btn btn-dark" style="margin-top:12px" href="about.html">About us</a></div>
 </div>
</section>

<section class="section alt">
 <div class="container">
  <div class="section-head center"><span class="eyebrow">How we work</span><h2>A simple, repeatable process</h2><p class="lead">The shape of most engagements. We adapt it to your project.</p></div>
  <ol class="steps" id="process"></ol>
  <p class="note center">An outline of our usual approach — not a contractual commitment.</p>
 </div>
</section>

<section class="section dark">
 <div class="container split">
  <div><span class="eyebrow">Technologies</span><h2>Modern, well-supported tools</h2><p class="lead">We pick tools that fit the job and that your team can maintain.</p><ul class="tech" id="tech"></ul></div>
  <div class="photo"><img data-img="servers" data-w="1000" alt="Server racks in a data centre" width="1000" height="750"></div>
 </div>
</section>

<section class="section alt">
 <div class="container">
  <div class="section-head"><span class="eyebrow">Projects</span><h2>Selected work</h2><p class="lead">A look at what we build, secure and design.</p></div>
  <div class="proj-grid" id="projects-grid" data-limit="4" data-featured="1"></div>
  <p style="margin-top:28px"><a class="btn btn-dark" href="projects.html">View all projects</a></p>
 </div>
</section>

<section class="section">
 <div class="container">
  <div class="section-head"><span class="eyebrow">Insights</span><h2>Thoughts &amp; updates</h2><p class="lead">Practical notes on software, security and design.</p></div>
  <div class="grid g3" id="insights-grid" data-limit="3"></div>
 </div>
</section>

<section class="section alt">
 <div class="container split">
  <div><span class="eyebrow">Products &amp; Innovation</span><h2>Building towards products for multiple sectors</h2><p class="lead">Alongside our services, we're exploring technology products across the economy. We'll only show a product once it is real and approved — and we'll label it honestly.</p><a class="btn btn-dark" style="margin-top:12px" href="products.html">See our direction</a></div>
  <div class="photo"><img data-img="team" data-w="1000" alt="Team working in an open office" width="1000" height="750"></div>
 </div>
</section>
''' + CTA + tail()

pages['services.html'] = head("Services | XIX BASE", "Custom software, web and mobile development, support, cybersecurity, design, data analytics, cloud and IT consulting from XIX BASE.", "services") + hero("Services", "Pick the service that fits — or combine them. Each page explains what we do, what you get and how we work.", ["Services"], "code") + '''
<section class="section"><div class="container"><div class="grid g3" id="services-grid"></div>
<p class="note center" style="margin-top:32px">Not sure which service you need? <a href="contact.html?service=other"><strong>Tell us your goal</strong></a> and we'll point you the right way.</p></div></section>
<section class="section alt"><div class="container"><div class="section-head center"><span class="eyebrow">How we work</span><h2>Our usual approach</h2></div><ol class="steps" id="process"></ol></div></section>
''' + CTA + tail()

pages['projects.html'] = head("Projects | XIX BASE", "Selected web, mobile, analytics, security and design projects from XIX BASE.", "projects") + hero("Projects", "Selected work across web, mobile, data, security and design.", ["Projects"], "code") + '''
<section class="section"><div class="container"><div class="filters" id="project-filters" role="group" aria-label="Filter projects by type"></div><div class="proj-grid" id="projects-grid"></div><div id="projects-empty"></div></div></section>
''' + CTA + tail()

pages['project.html'] = head("Project | XIX BASE", "XIX BASE project.", "projects") + '''
<div id="project-detail"></div>
''' + CTA + tail()

pages['service.html'] = head("Service | XIX BASE", "XIX BASE service details.", "services") + '''
<div id="service-detail"></div>
''' + CTA + tail()

pages['about.html'] = head("About | XIX BASE", "XIX BASE is a technology company providing software, security and design services, building towards multi-sector products.", "about") + hero("About XIX BASE", "A technology company with a practical focus: build things that work, keep them secure, and make them easy to use.", ["About"], "about") + '''
<section class="section"><div class="container split">
 <div class="photo"><img data-img="about" alt="" width="800" height="600"></div>
 <div class="prose"><span class="eyebrow">Who we are</span><h2>Technology with a long-term view</h2>
 <p>XIX BASE is a technology company providing a portfolio of services — software development, software management and support, cybersecurity, design, data analytics, cloud services and IT consulting.</p>
 <p>We also intend to build technology products for multiple sectors of the economy. That ambition shapes how we work: modular systems, clear documentation and security from the start.</p>
 <ul class="checks"><li>Plain-language communication</li><li>Security and privacy by default</li><li>Evidence before claims</li></ul>
 <a class="btn btn-primary" href="contact.html">Discuss a Project</a></div>
</div></section>
<section class="section dark"><div class="container split"><div><span class="eyebrow">Mission &amp; vision</span><h2>Make technology easy to understand and easy to trust</h2></div>
 <div><div class="card"><h3>Mission</h3><p>Help organisations build, protect and maintain the technology they rely on.</p></div><div class="card" style="margin-top:20px"><h3>Vision</h3><p>A growing portfolio of services and products that serve multiple sectors well.</p></div></div></div></section>
<section class="band"><img data-img="team" data-w="1600" alt="" width="1600" height="800"><div class="container"><span class="eyebrow" style="color:#F47A20">What drives us</span><h2>Useful technology, honestly delivered.</h2><p class="lead" style="max-width:56ch">We keep promises small and evidence-based, and we'd rather say "not yet" than overclaim.</p></div></section>
<section class="section"><div class="container split"><div><span class="eyebrow">Principles</span><h2>How we operate</h2><p class="lead">The commitments behind our work.</p></div><div id="principles" class="light-principles"></div></div></section>
''' + CTA + tail()

pages['products.html'] = head("Products & Innovation | XIX BASE", "Where XIX BASE is heading: technology products for multiple sectors. Only approved, honestly-labelled entries are shown.", "products") + hero("Products &amp; Innovation", "Our long-term ambition is to build technology products across sectors. This page shows our direction — and only approved products.", ["Products &amp; Innovation"], "servers") + '''
<section class="section"><div class="container">
 <div class="banner"><strong>Transparency note:</strong> Concepts are not launched products. Entries appear below only when approved, and are labelled Concept, In Development or Available.</div>
 <div id="products-list"></div>
 <div class="section-head" style="margin-top:72px"><span class="eyebrow">Sectors we're exploring</span><h2>Where technology can help most</h2><p class="lead">These are areas of interest, not announced products.</p></div>
 <div class="grid g3" id="sectors"></div>
</div></section>
<section class="section alt"><div class="container center"><h2>Interested in a product or partnership?</h2><p class="lead">If you're working in one of these sectors and want to explore ideas together, get in touch.</p><a class="btn btn-primary" href="contact.html?service=other">Start a conversation</a></div></section>
''' + tail()

pages['faq.html'] = head("FAQ | XIX BASE", "Answers to common questions about working with XIX BASE.", "faq") + hero("Frequently asked questions", "Quick answers about our services, process and how we handle your information.", ["FAQ"], "collab") + '''
<section class="section"><div class="container"><div class="faq" id="faq-list"></div></div></section>
''' + CTA + tail()

pages['contact.html'] = head("Contact | XIX BASE", "Discuss a project with XIX BASE. Send an enquiry about software, security, design, data, cloud or IT consulting.", "contact") + hero("Contact us", "Tell us what you're trying to achieve. We'll follow up to understand the problem before suggesting anything.", ["Contact"], "office") + '''
<section class="section"><div class="container split" style="align-items:start">
 <div>
  <span class="eyebrow">Discuss a project</span><h2>Let's start the conversation</h2>
  <p class="lead">It takes about two minutes. Please don't include passwords, keys, network diagrams or other sensitive information.</p>
  <ul class="contact-list" id="contact-list"></ul>
 </div>
 <div class="form-card">
  <div id="form-wrap">
   <div id="error-summary" class="summary-box" role="alert" tabindex="-1"></div>
   <form id="enquiry-form" novalidate>
    <div class="fields">
     <div class="field"><label for="name">Full name <span class="req" aria-hidden="true">*</span><span class="opt"> (required)</span></label><input id="name" name="name" autocomplete="name" required aria-describedby="name-err"><span class="err" id="name-err"></span></div>
     <div class="field"><label for="email">Work email <span class="req" aria-hidden="true">*</span><span class="opt"> (required)</span></label><input id="email" name="email" type="email" autocomplete="email" required><span class="err"></span></div>
     <div class="field"><label for="organization">Organization <span class="opt">(optional)</span></label><input id="organization" name="organization" autocomplete="organization"><span class="err"></span></div>
     <div class="field"><label for="phone">Phone <span class="opt">(optional)</span></label><input id="phone" name="phone" type="tel" autocomplete="tel"><span class="err"></span></div>
     <div class="field full"><label for="service">Service of interest <span class="req" aria-hidden="true">*</span><span class="opt"> (required)</span></label><select id="service" name="service" required></select><span class="err"></span></div>
     <div class="field full"><label for="summary">Project / challenge summary <span class="req" aria-hidden="true">*</span><span class="opt"> (required)</span></label><textarea id="summary" name="summary" required aria-describedby="summary-help"></textarea><span class="help" id="summary-help">Share your goals and context — not secrets. 20–3,000 characters.</span><span class="err"></span></div>
     <div class="field"><label for="budget">Budget range <span class="opt">(optional)</span></label><select id="budget"></select></div>
     <div class="field"><label for="timeline">Desired timeline <span class="opt">(optional)</span></label><select id="timeline"></select></div>
     <div class="field full"><label for="contact-method">Preferred contact method <span class="opt">(optional)</span></label><select id="contact-method"><option value="email" selected>Email</option><option value="phone">Phone</option><option value="either">Either</option></select></div>
     <div class="hp" aria-hidden="true"><label for="website">Leave this field empty</label><input id="website" name="website" tabindex="-1" autocomplete="off"></div>
     <div class="field full check-field"><div class="check"><input id="privacy" type="checkbox" required><label for="privacy">I have read and acknowledge the <a href="privacy.html" target="_blank" rel="noopener"><strong>Privacy Policy</strong></a>. <span class="req" aria-hidden="true">*</span></label></div><span class="err"></span></div>
    </div>
    <button class="btn btn-primary" id="submit" type="submit" style="margin-top:24px;width:100%"><span class="spinner" aria-hidden="true"></span><span class="label">Send enquiry</span></button>
    <div class="alert fail" id="fail" role="alert"></div>
   </form>
  </div>
  <div class="success" id="success" tabindex="-1" role="status">
   <div class="tick"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg></div>
   <h2 style="font-size:1.8rem">Your enquiry has been received</h2><p>Thank you. Keep this reference for any follow-up:</p><div class="ref" id="ref"></div>
   <p class="note">This is a confirmation of receipt, not a promise of a response time.</p><a class="btn btn-dark" href="index.html">Back to home</a>
  </div>
 </div>
</div></section>
''' + tail()

def legal(title, body, page):
    return head(f"{title} | XIX BASE", f"{title} for the XIX BASE website.", page) + hero(title, "Draft for legal review — not final.", [title]) + f'''
<section class="section"><div class="container legal"><div class="banner"><strong>Draft:</strong> This text is a placeholder structure only. It must be reviewed and approved by the legal/privacy owner (including applicable Nigerian and other data-protection obligations) before launch.</div>{body}</div></section>
''' + tail()

pages['privacy.html'] = legal("Privacy Policy", '''
<h2>Information we collect</h2><p>When you submit an enquiry we collect your name, email, optional organization and phone, your project summary, and optional budget and timeline. We collect only what we need to respond.</p>
<h2>How we use it</h2><p>To respond to your enquiry, assess whether we can help, and manage our relationship with you. We do not sell your information, and we do not use enquiries as training data.</p>
<h2>Who can see it</h2><p>Access is restricted to authorised staff. Email delivery is handled by a service provider acting on our behalf.</p>
<h2>Retention</h2><p>[Retention period to be defined by the business/privacy owner.]</p>
<h2>Your rights</h2><p>You can ask us to access, correct or delete your information where the law allows. Contact us using the details on our Contact page.</p>
<h2>Analytics &amp; cookies</h2><p>[To be completed once the analytics solution and consent requirements are confirmed.] We will never send form contents to analytics tools.</p>
<h2>Privacy notice version</h2><p>2026-10 (draft)</p>''', "privacy")

pages['terms.html'] = legal("Terms of Use", '''
<h2>Using this website</h2><p>You may use this website for lawful purposes. Please do not attempt to disrupt it, probe it for vulnerabilities without permission, or submit unlawful or malicious content.</p>
<h2>Information on this site</h2><p>Content is provided for general information and may change. Descriptions of services are not offers or contractual commitments; engagements are agreed in writing.</p>
<h2>Products and concepts</h2><p>Items labelled Concept or In Development are not available products.</p>
<h2>Intellectual property</h2><p>Site content and branding belong to XIX BASE or its licensors unless stated otherwise.</p>
<h2>Liability</h2><p>[Limitation of liability wording to be provided by the legal reviewer.]</p>
<h2>Governing law</h2><p>[To be confirmed by the legal reviewer.]</p>''', "terms")


pages['insights.html'] = head("Insights | XIX BASE", "Practical articles on software, cybersecurity and design from XIX BASE.", "insights") + hero("Insights", "Practical notes on software, security and design — written in plain language.", ["Insights"], "whiteboard") + '''
<section class="section"><div class="container"><div class="banner" id="insights-banner"><strong>Sample content:</strong> these articles are placeholders for design review. Real articles are published from the admin panel.</div><div class="grid g3" id="insights-grid"></div></div></section>
''' + CTA + tail()

pages['article.html'] = head("Article | XIX BASE", "XIX BASE insight article.", "insights") + '''
<div id="article"></div>
''' + CTA + tail()

pages['404.html'] = head("Page not found | XIX BASE", "The page you're looking for couldn't be found.", "404", noindex=True) + '''
<section class="notfound"><div class="container"><div class="big">4<span>0</span>4</div><h1 style="font-size:2rem">We couldn't find that page</h1><p class="lead" style="margin:0 auto 28px">The link may be broken or the page may have moved.</p><div class="hero-actions" style="justify-content:center"><a class="btn btn-primary" href="index.html">Back to home</a><a class="btn btn-dark" href="services.html">Browse services</a></div></div></section>
''' + tail()

import re
def clean(html):
    html = re.sub(r'href="index\.html"', 'href="/"', html)
    html = re.sub(r'href="([a-z0-9-]+)\.html', lambda m: 'href="/' + m.group(1), html)
    return html
for name, html in pages.items():
    html = clean(html)
    with open(os.path.join(OUT, name), 'w') as f:
        f.write(html)
print("wrote", len(pages), "pages")
