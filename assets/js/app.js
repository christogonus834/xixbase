/* XIX BASE — public site behaviour (vanilla JS, no dependencies).
   Renders immediately from built-in sample data, then swaps in live content from /api/v1 (managed in the admin).
   If the API can't be reached (e.g. a static preview), the built-in content stays and the form runs in demo mode. */
(function () {
  var S = window.SITE, IC = window.ICONS;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]; }); };
  var page = document.body.getAttribute("data-page") || "";
  var parts = location.pathname.replace(/\/+$/, "").split("/");
  var pathSlug = parts.length > 2 ? decodeURIComponent(parts[parts.length - 1]) : "";
  var apiOk = false;

  /* ---------- Data (static fallback, normalised to one shape) ---------- */
  var D = {
    services: window.SERVICES.slice(),
    projects: (window.PROJECTS || []).slice(),
    articles: window.ARTICLES.slice(),
    products: (window.PRODUCTS || []).slice(),
    faqs: window.GENERAL_FAQS.slice()
  };
  var safeUrl = function (u) { return /^https:\/\//i.test(u || "") ? u : ""; };
  var paras = function (t) { return String(t || "").split(/\n{2,}/).map(function (x) { return x.trim(); }).filter(Boolean); };

  function mapService(r) {
    return { slug: r.slug, name: r.name, short: r.short_description, headline: r.headline || r.name, body: r.body || "", problems: r.problems || [], deliverables: r.deliverables || [],
      process: r.process_steps || [], faqs: (r.faqs || []).map(function (f) { return [f.q, f.a]; }), icon: IC[r.icon] ? r.icon : "code", image: r.slug, imageUrl: r.image_url || "", imageAlt: r.image_alt || "" };
  }
  function mapArticle(r) {
    return { slug: r.slug, title: r.title, category: r.category || "Insight", excerpt: r.excerpt, author: r.author_name || "XIX BASE team", date: r.published_at ? new Date(r.published_at).toLocaleDateString(undefined, { dateStyle: "medium" }) : "",
      body: paras(r.body), image: r.slug, imageUrl: r.image_url || "", imageAlt: r.image_alt || "", is_sample: !!r.is_sample };
  }
  function mapFaq(r) { return [r.question, r.answer]; }

  function api(path) {
    var c = new AbortController(), t = setTimeout(function () { c.abort(); }, 6000);
    return fetch((S.apiBase || "/api/v1") + path, { signal: c.signal, headers: { Accept: "application/json" } })
      .then(function (r) { clearTimeout(t); if (!r.ok) throw new Error(String(r.status)); return r.json(); })
      .then(function (j) { return j.data; });
  }

  /* ---------- Shared building blocks ---------- */
  var mark = '<svg class="logo-mark" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="9" fill="#F47A20"/><path d="M9 10h6l5 7 5-7h6L23 20l8 10h-6l-5-7-5 7H9l8-10z" fill="#111"/></svg>';
  var logo = function () { return '<a class="logo" href="/" aria-label="' + esc(S.name) + ' home">' + mark + '<span>XIX <b>BASE</b></span></a>'; };
  var svcUrl = function (s) { return "/services/" + s.slug; };

  function header() {
    var cur = function (p) { return page === p ? ' aria-current="page"' : ""; };
    var svcLinks = D.services.map(function (s) { return '<li><a href="' + svcUrl(s) + '">' + esc(s.name) + '</a></li>'; }).join("");
    return '<a class="skip" href="#main">Skip to content</a><header class="site-header"><div class="container nav">' + logo() +
      '<ul class="nav-links" id="nav-links">' +
      '<li><a href="/"' + cur("home") + '>Home</a></li>' +
      '<li class="has-dd"><button class="dd" type="button" aria-expanded="false" aria-haspopup="true">Services <span style="width:14px;display:inline-block">' + IC.chev + '</span></button>' +
      '<ul class="dropdown"><li><a href="/services">All services</a></li>' + svcLinks + '</ul></li>' +
      '<li><a href="/projects"' + cur("projects") + '>Projects</a></li>' +
      '<li><a href="/products"' + cur("products") + '>Products &amp; Innovation</a></li>' +
      '<li><a href="/about"' + cur("about") + '>About</a></li>' +
      '<li><a href="/insights"' + cur("insights") + '>Insights</a></li><li><a href="/faq"' + cur("faq") + '>FAQ</a></li>' +
      '<li><a href="/contact"' + cur("contact") + '>Contact</a></li>' +
      '<li class="mobile-cta"><a href="/contact">' + esc(S.ctaLabel) + '</a></li></ul>' +
      '<div class="nav-cta"><a class="btn btn-primary" href="/contact">' + esc(S.ctaLabel) + '</a>' +
      '<button class="nav-toggle" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="nav-links">' + IC.menu + '</button></div></div></header>';
  }
  function footer() {
    var soc = "";
    [["linkedin", "LinkedIn"], ["x", "X"], ["instagram", "Instagram"], ["github", "GitHub"]].forEach(function (p) {
      var u = safeUrl((S.socials || {})[p[0]]);
      if (u) soc += '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer" aria-label="' + p[1] + '">' + IC[p[0]] + '</a>';
    });
    var contact = "";
    if (S.email) contact += '<li><a href="mailto:' + esc(S.email) + '">' + esc(S.email) + '</a></li>';
    if (S.phone) contact += '<li><a href="tel:' + esc(S.phone.replace(/\s/g, "")) + '">' + esc(S.phone) + '</a></li>';
    if (S.address) contact += '<li>' + esc(S.address) + '</li>';
    var svc = D.services.slice(0, 6).map(function (s) { return '<li><a href="' + svcUrl(s) + '">' + esc(s.name) + '</a></li>'; }).join("");
    return '<footer class="site-footer"><div class="container"><div class="foot-grid"><div>' + logo() +
      '<p style="margin-top:18px;max-width:34ch">' + esc(S.tagline) + '</p>' + (soc ? '<div class="social">' + soc + '</div>' : "") + '</div>' +
      '<div><h4>Services</h4><ul>' + svc + '<li><a href="/services">View all →</a></li></ul></div>' +
      '<div><h4>Company</h4><ul><li><a href="/about">About</a></li><li><a href="/projects">Projects</a></li><li><a href="/products">Products &amp; Innovation</a></li><li><a href="/insights">Insights</a></li><li><a href="/faq">FAQ</a></li><li><a href="/contact">Contact</a></li></ul></div>' +
      '<div><h4>Get in touch</h4><ul>' + contact + '<li><a href="/contact" style="color:#F47A20;font-weight:600">' + esc(S.ctaLabel) + ' →</a></li></ul></div></div>' +
      '<div class="foot-bottom"><span>© ' + new Date().getFullYear() + ' ' + esc(S.name) + '. All rights reserved. · Photos via <a href="https://unsplash.com" target="_blank" rel="noopener noreferrer">Unsplash</a></span><nav aria-label="Legal"><a href="/privacy">Privacy Policy</a><a href="/terms">Terms of Use</a></nav></div></div></footer>';
  }
  function chrome() {
    var h = $("#site-header") || $("header.site-header"), f = $("#site-footer") || $("footer.site-footer");
    // The skip link is a sibling of <header>; replace the pair together on re-render.
    var skip = $("a.skip");
    if (skip && h && h.tagName === "HEADER") skip.remove();
    if (h) h.outerHTML = header();
    if (f) f.outerHTML = footer();
  }

  /* Nav behaviour uses delegation, so it survives re-rendering the header. */
  function setMenu(open) {
    var links = $("#nav-links"), toggle = $(".nav-toggle"); if (!links || !toggle) return;
    links.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", open);
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    toggle.innerHTML = open ? IC.close : IC.menu;
    document.body.style.overflow = open ? "hidden" : "";
  }
  document.addEventListener("click", function (e) {
    var t = e.target;
    if (t.closest(".nav-toggle")) { var l = $("#nav-links"); setMenu(!l.classList.contains("open")); return; }
    var dd = t.closest("button.dd");
    if (dd) { var li = dd.parentNode, o = !li.classList.contains("open"); li.classList.toggle("open", o); dd.setAttribute("aria-expanded", o); return; }
    if (t.closest(".nav-links a")) setMenu(false);
    var sk = t.closest("a.skip");
    if (sk) { e.preventDefault(); var m = $("#main"); if (m) { m.setAttribute("tabindex", "-1"); m.focus(); } }
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    setMenu(false);
    $$("li.has-dd.open").forEach(function (l) { l.classList.remove("open"); $("button.dd", l).setAttribute("aria-expanded", "false"); });
  });

  /* ---------- Images ---------- */
  function loadImgs(root) {
    $$("img[data-img],img[data-src]", root).forEach(function (im) {
      var k = im.getAttribute("data-img") || im.getAttribute("alt") || "XIX BASE", u = im.getAttribute("data-src");
      im.onerror = function () { im.onerror = null; im.src = window.artFor(k); };
      if (!im.hasAttribute("loading") && !im.closest(".hero")) im.loading = "lazy";
      im.decoding = "async";
      var want = u && safeUrlOrLocal(u) ? u : window.imgFor(k, parseInt(im.getAttribute("data-w"), 10) || 1200);
      if (im.getAttribute("src") !== want) im.src = want;
    });
  }
  function safeUrlOrLocal(u) { return /^https:\/\//i.test(u) || /^\/uploads\//.test(u); }
  // <img> for an item that may have a real URL (from the admin) or just a built-in key.
  function pic(url, key, alt, w, h) {
    return '<img ' + (url ? 'data-src="' + esc(url) + '" ' : "") + 'data-img="' + esc(key) + '" data-w="' + (w || 700) + '" alt="' + esc(alt || "") + '" width="' + (w || 700) + '" height="' + (h || 440) + '">';
  }

  /* ---------- Cards ---------- */
  function svcCard(s) {
    return '<article class="card card-photo"><div class="card-img">' + pic(s.imageUrl, s.slug, s.imageAlt, 700, 440) + '</div><div class="card-body"><div class="icon">' + IC[s.icon] + '</div><h3>' + esc(s.name) + '</h3><p>' + esc(s.short) + '</p>' +
      '<a class="card-link" href="' + svcUrl(s) + '">Learn more ' + IC.arrow + '</a></div></article>';
  }
  function projCard(p) {
    var im = (p.images || [])[0] || {};
    return '<article class="card card-photo proj-card"><div class="card-img">' + pic(im.url, p.service_slug || "code", im.alt, 700, 440) + '</div><div class="card-body"><div class="tags"><span class="tag o">' + esc(p.project_type) + '</span>' + (p.is_sample ? '<span class="tag sample">Sample</span>' : "") + '</div>' +
      '<h3>' + esc(p.title) + '</h3><p>' + esc(p.summary) + '</p><a class="card-link" href="/projects/' + esc(p.slug) + '">View project ' + IC.arrow + '</a></div></article>';
  }
  function artCard(a) {
    return '<article class="card card-photo"><div class="card-img">' + pic(a.imageUrl, a.slug, a.imageAlt, 700, 440) + '</div><div class="card-body"><span class="tag o">' + esc(a.category) + '</span><h3>' + esc(a.title) + '</h3><p>' + esc(a.excerpt) + '</p><a class="card-link" href="/insights/' + esc(a.slug) + '">Read article ' + IC.arrow + '</a></div></article>';
  }
  function faqHtml(list) { return list.map(function (q) { return '<details><summary>' + esc(q[0]) + '</summary><div><p>' + esc(q[1]) + '</p></div></details>'; }).join(""); }
  var notFound = function (what, back, label) { return '<div class="container notfound"><div><div class="big" style="font-size:6rem">4<span>0</span>4</div><h1 style="font-size:2rem">We couldn\'t find that ' + what + '</h1><p class="lead" style="margin:0 auto 24px">It may have moved or isn\'t published.</p><a class="btn btn-primary" href="' + back + '">' + label + '</a></div></div>'; };
  function setMeta(title, desc) {
    document.title = title + " | " + S.name;
    var md = $('meta[name="description"]'); if (md && desc) md.content = desc;
  }
  function jsonld(obj) {
    $$('script[data-xb-ld]').forEach(function (n) { n.remove(); });
    var t = document.createElement("script"); t.type = "application/ld+json"; t.setAttribute("data-xb-ld", "1");
    t.textContent = JSON.stringify(obj).replace(/</g, "\\u003c"); document.head.appendChild(t);
  }

  /* ---------- Section renderers (idempotent: safe to run again when live data arrives) ---------- */
  var projectFilter = "all";
  function renderProjects() {
    var grid = $("#projects-grid"); if (!grid) return;
    var lim = parseInt(grid.getAttribute("data-limit"), 10), feat = grid.getAttribute("data-featured");
    var list = D.projects.slice();
    if (feat) { var f = list.filter(function (p) { return p.featured; }); if (f.length) list = f; }
    var bar = $("#project-filters");
    if (bar) {
      var types = []; list.forEach(function (p) { if (types.indexOf(p.project_type) < 0) types.push(p.project_type); });
      if (projectFilter !== "all" && types.indexOf(projectFilter) < 0) projectFilter = "all";
      bar.innerHTML = types.length > 1 ? ['all'].concat(types).map(function (t) { return '<button type="button" data-type="' + esc(t) + '" aria-pressed="' + (t === projectFilter) + '">' + (t === "all" ? "All" : esc(t)) + "</button>"; }).join("") : "";
      if (projectFilter !== "all") list = list.filter(function (p) { return p.project_type === projectFilter; });
    }
    if (lim) list = list.slice(0, lim);
    grid.innerHTML = list.map(projCard).join("");
    var empty = $("#projects-empty"); if (empty) empty.innerHTML = list.length ? "" : '<div class="empty"><strong>No projects to show yet.</strong><br>Published projects will appear here.</div>';
    loadImgs(grid);
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("#project-filters button"); if (!b) return;
    projectFilter = b.getAttribute("data-type"); renderProjects();
    var again = $('#project-filters button[aria-pressed="true"]'); if (again) again.focus();
  });

  function renderLists() {
    var grid = $("#services-grid");
    if (grid) { var n = parseInt(grid.getAttribute("data-limit"), 10); grid.innerHTML = (n ? D.services.slice(0, n) : D.services).map(svcCard).join(""); loadImgs(grid); }
    var mq = $("#marquee");
    if (mq) { var t = D.services.map(function (s) { return "<span>" + esc(s.name) + "</span>"; }).join(""); mq.innerHTML = '<div class="marquee-track" aria-hidden="true">' + t + t + '</div>'; }
    var sc = $("#svc-count"); if (sc) sc.textContent = D.services.length;
    renderProjects();
    var ins = $("#insights-grid");
    if (ins) {
      var lim = parseInt(ins.getAttribute("data-limit"), 10);
      ins.innerHTML = (lim ? D.articles.slice(0, lim) : D.articles).map(artCard).join(""); loadImgs(ins);
      var ib = $("#insights-banner"); if (ib) ib.style.display = D.articles.some(function (a) { return a.is_sample !== false; }) ? "" : "none";
    }
    var gf = $("#faq-list"); if (gf) gf.innerHTML = faqHtml(D.faqs);
    var prod = $("#products-list");
    if (prod) {
      if (!D.products.length) prod.innerHTML = '<div class="empty"><strong>No products are listed yet.</strong><br>Approved product entries will appear here, clearly labelled as Concept, In Development or Available.</div>';
      else prod.innerHTML = '<div class="grid g3">' + D.products.map(function (p) {
        var cta = safeUrl(p.cta_url);
        return '<article class="card card-photo"><div class="card-img">' + pic(p.image_url, "products", p.image_alt, 700, 440) + '</div><div class="card-body"><span class="tag o">' + esc(String(p.lifecycle_status || "concept").replace(/_/g, " ")) + '</span><h3>' + esc(p.name) + '</h3><p>' + esc(p.summary) + '</p>' +
          (p.disclosure ? '<p class="note">' + esc(p.disclosure) + '</p>' : "") + (cta ? '<a class="card-link" href="' + esc(cta) + '" target="_blank" rel="noopener noreferrer">' + esc(p.cta_label || "Learn more") + ' ' + IC.arrow + '</a>' : "") + '</div></article>';
      }).join("") + '</div>';
      loadImgs(prod);
    }
  }

  function renderStatic() {
    var proc = $("#process"); if (proc) proc.innerHTML = window.PROCESS.map(function (p) { return "<li><h3>" + esc(p[0]) + "</h3><p>" + esc(p[1]) + "</p></li>"; }).join("");
    var pr = $("#principles"); if (pr) pr.innerHTML = window.PRINCIPLES.map(function (p, i) { return '<div class="principle"><div class="n">0' + (i + 1) + '</div><div><h3>' + esc(p[0]) + '</h3><p>' + esc(p[1]) + '</p></div></div>'; }).join("");
    var sec = $("#sectors"); if (sec) sec.innerHTML = window.SECTORS.map(function (s) { return '<article class="card"><span class="tag o">Exploring</span><h3>' + esc(s[0]) + '</h3><p>' + esc(s[1]) + '</p></article>'; }).join("");
    var tech = $("#tech"); if (tech) tech.innerHTML = window.TECH.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("");
    var cl = $("#contact-list");
    if (cl) {
      var rows = [];
      if (S.phone) rows.push(["phone", "Call us", '<a href="tel:' + esc(S.phone.replace(/\s/g, "")) + '">' + esc(S.phone) + "</a>"]);
      if (S.email) rows.push(["mail", "Email us", '<a href="mailto:' + esc(S.email) + '">' + esc(S.email) + "</a>"]);
      if (S.address) rows.push(["pin", "Find us", esc(S.address)]);
      cl.innerHTML = rows.map(function (r) { return '<li><span class="icon">' + IC[r[0]] + '</span><div><small>' + r[1] + "</small><strong>" + r[2] + "</strong></div></li>"; }).join("");
    }
    loadImgs();
  }

  /* ---------- Detail pages ---------- */
  function renderService() {
    var sd = $("#service-detail"); if (!sd) return;
    var s = D.services.filter(function (x) { return x.slug === pathSlug; })[0];
    if (!s) { setMeta("Service not found"); sd.innerHTML = notFound("service", "/services", "See all services"); return; }
    setMeta(s.name, s.short);
    var list = function (a) { return '<ul class="checks">' + a.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>"; };
    var steps = s.process.map(function (p) { return "<li><h3>" + esc(p) + "</h3></li>"; }).join("");
    sd.innerHTML =
      '<section class="page-hero dark"><div class="container"><ul class="crumbs"><li><a href="/">Home</a></li><li><a href="/services">Services</a></li><li aria-current="page">' + esc(s.name) + '</li></ul><h1>' + esc(s.name) + '</h1><p class="lead">' + esc(s.short) + '</p></div></section>' +
      '<section class="section"><div class="container detail-grid"><div class="prose">' +
      '<div class="photo" style="margin-bottom:40px;aspect-ratio:16/8">' + pic(s.imageUrl, s.slug, s.imageAlt, 1200, 600) + '</div>' +
      '<h2>' + esc(s.headline) + '</h2>' + paras(s.body).map(function (p, i) { return i ? "<p>" + esc(p) + "</p>" : '<p class="lead" style="color:var(--text)">' + esc(p) + "</p>"; }).join("") +
      '<div class="cols" style="margin-top:36px"><div class="panel"><h3>Problems we address</h3>' + list(s.problems) + '</div><div class="panel"><h3>Typical deliverables</h3>' + list(s.deliverables) + '</div></div>' +
      '<p class="note">Not every deliverable applies to every engagement; scope is agreed with you up front.</p>' +
      '<h2>How we work</h2><ol class="steps">' + steps + '</ol><p class="note">An outline of our usual approach — not a contractual commitment.</p>' +
      (s.faqs.length ? '<h2>Frequently asked questions</h2><div class="faq" style="margin:0">' + faqHtml(s.faqs) + '</div>' : "") + '</div>' +
      '<aside class="aside"><h3>Other services</h3><ul>' + D.services.map(function (x) { return '<li><a href="' + svcUrl(x) + '"' + (x.slug === s.slug ? ' aria-current="page"' : '') + '>' + esc(x.name) + '</a></li>'; }).join("") + '</ul>' +
      '<h3>Interested in ' + esc(s.name) + '?</h3><p style="color:#a1a1aa">Tell us about your goal. It takes about two minutes.</p><a class="btn btn-primary" href="/contact?service=' + esc(s.slug) + '">' + esc(S.ctaLabel) + '</a></aside></div></section>';
    loadImgs(sd);
    jsonld({ "@context": "https://schema.org", "@type": "Service", name: s.name, description: s.short, provider: { "@type": "Organization", name: S.name } });
  }

  function renderProject() {
    var el = $("#project-detail"); if (!el) return;
    var p = D.projects.filter(function (x) { return x.slug === pathSlug; })[0];
    if (!p) { setMeta("Project not found"); el.innerHTML = notFound("project", "/projects", "See all projects"); return; }
    setMeta(p.title, p.summary);
    var imgs = (p.images || []).slice(0, 4), link = safeUrl(p.link_url);
    var gal = imgs.length ? '<div class="gallery n' + imgs.length + '">' + imgs.map(function (im, i) { return '<div class="photo">' + pic(im.url, p.service_slug || "code", im.alt, i ? 700 : 1200, i ? 440 : 600) + '</div>'; }).join("") + '</div>' : "";
    el.innerHTML =
      '<section class="page-hero dark"><div class="container"><ul class="crumbs"><li><a href="/">Home</a></li><li><a href="/projects">Projects</a></li><li aria-current="page">' + esc(p.title) + '</li></ul><h1>' + esc(p.title) + '</h1><p class="lead">' + esc(p.summary) + '</p></div></section>' +
      '<section class="section"><div class="container detail-grid"><div class="prose">' + gal +
      (p.is_sample ? '<div class="banner"><strong>Sample project:</strong> placeholder content for design review. Real projects are published from the admin panel.</div>' : "") +
      paras(p.description).map(function (t) { return "<p>" + esc(t) + "</p>"; }).join("") +
      ((p.tags || []).length ? '<div class="meta-row">' + p.tags.map(function (t) { return '<span class="tag">' + esc(t) + '</span>'; }).join("") + '</div>' : "") +
      '<p style="margin-top:28px"><a class="btn btn-dark" href="/projects">← All projects</a></p></div>' +
      '<aside class="aside"><h3>Project details</h3><ul><li><strong>Type:</strong> ' + esc(p.project_type) + '</li>' + (p.year ? '<li><strong>Year:</strong> ' + esc(p.year) + '</li>' : "") + '</ul>' +
      (link ? '<a class="btn btn-primary" href="' + esc(link) + '" target="_blank" rel="noopener noreferrer">' + esc(p.link_label || "Visit project") + ' ↗</a>' : "") +
      '<h3 style="margin-top:24px">Want something similar?</h3><p style="color:#a1a1aa">Tell us about your goal.</p><a class="btn btn-ghost" href="/contact' + (p.service_slug && p.service_slug !== "other" ? "?service=" + esc(p.service_slug) : "") + '">' + esc(S.ctaLabel) + '</a></aside></div></section>';
    loadImgs(el);
  }

  function renderArticle(full) {
    var art = $("#article"); if (!art) return;
    var a = D.articles.filter(function (x) { return x.slug === pathSlug; })[0];
    if (!a) { setMeta("Article not found"); art.innerHTML = notFound("article", "/insights", "Back to Insights"); return; }
    if (!a.body.length && !full) { art.innerHTML = '<section class="section"><div class="container"><p>Loading…</p></div></section>'; return; }
    setMeta(a.title, a.excerpt);
    art.innerHTML = '<section class="page-hero dark"><div class="container"><ul class="crumbs"><li><a href="/">Home</a></li><li><a href="/insights">Insights</a></li><li aria-current="page">' + esc(a.category) + '</li></ul><h1>' + esc(a.title) + '</h1><p class="lead">' + esc([a.date, a.author].filter(Boolean).join(" · ")) + '</p></div></section>' +
      '<section class="section"><div class="container legal"><div class="photo" style="margin-bottom:36px;aspect-ratio:16/8">' + pic(a.imageUrl, a.slug, a.imageAlt, 1200, 600) + '</div>' +
      (a.is_sample !== false ? '<div class="banner"><strong>Sample article:</strong> placeholder text for design review. Real articles are written and published from the admin panel.</div>' : "") +
      '<div class="prose">' + a.body.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") + '</div><a class="btn btn-dark" href="/insights" style="margin-top:24px">← All insights</a></div></section>';
    loadImgs(art);
  }

  /* ---------- Enquiry form ---------- */
  function initForm() {
    var form = $("#enquiry-form"); if (!form) return;
    var sel = $("#service", form), keep = sel.value;
    sel.innerHTML = '<option value="">Select a service…</option>' + D.services.map(function (s) { return '<option value="' + esc(s.slug) + '">' + esc(s.name) + '</option>'; }).join("") + '<option value="other">Other / Not sure</option>';
    sel.value = keep || new URLSearchParams(location.search).get("service") || "";
    if (!$("#budget", form).options.length) {
      $("#budget", form).innerHTML = '<option value="">Select…</option>' + S.budgetOptions.map(function (o) { return '<option value="' + o[0] + '">' + o[1] + '</option>'; }).join("");
      $("#timeline", form).innerHTML = '<option value="">Select…</option>' + S.timelineOptions.map(function (o) { return '<option value="' + o[0] + '">' + o[1] + '</option>'; }).join("");
    }
    if (form.getAttribute("data-bound")) return; form.setAttribute("data-bound", "1");

    var rules = {
      name: function (v) { return v.length >= 2 && v.length <= 100 || "Enter your full name (2–100 characters)."; },
      email: function (v) { return (v.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) || "Enter a valid email address."; },
      organization: function (v) { return v.length <= 120 || "Keep this under 120 characters."; },
      phone: function (v) { return !v || (/^[0-9+()\-.\s]{6,40}$/.test(v)) || "Enter a valid phone number or leave it blank."; },
      service: function (v) { return !!v || "Choose a service."; },
      summary: function (v) { return (v.length >= 20 && v.length <= 3000) || "Describe your project in 20–3,000 characters."; },
      privacy: function () { return $("#privacy", form).checked || "Please acknowledge the Privacy Policy to continue."; }
    };
    var labels = { name: "Full name", email: "Work email", organization: "Organization", phone: "Phone", service: "Service of interest", summary: "Project summary", privacy: "Privacy acknowledgement" };
    var map = { fullName: "name", email: "email", organization: "organization", phone: "phone", serviceSlug: "service", projectSummary: "summary", acknowledged: "privacy" };
    function val(id) { var el = $("#" + id, form); return el.type === "checkbox" ? el.checked : el.value.trim(); }
    function show(id, msg) {
      var box = $("#" + id, form).closest(".field,.check-field"), ok = !msg; box.classList.toggle("invalid", !ok);
      var e = $(".err", box); if (e) e.textContent = msg || "";
      $("#" + id, form).setAttribute("aria-invalid", !ok);
    }
    function check(id) { var r = rules[id](val(id)); show(id, r === true ? "" : r); return r === true ? null : r; }
    Object.keys(rules).forEach(function (id) {
      var el = $("#" + id, form);
      el.addEventListener("blur", function () { check(id); });
      var fix = function () { if (el.closest(".field,.check-field").classList.contains("invalid")) check(id); };
      el.addEventListener("input", fix); el.addEventListener("change", fix);
    });
    var started = false;
    form.addEventListener("input", function () { if (!started) { started = true; window.dispatchEvent(new CustomEvent("xb:enquiry_form_start")); } });

    var btn = $("#submit", form), summary = $("#error-summary"), fail = $("#fail");
    function busy(on) { btn.disabled = on; btn.classList.toggle("loading", on); $(".label", btn).textContent = on ? "Sending…" : "Send enquiry"; }
    function finish(ref) {
      $("#form-wrap").style.display = "none";
      var ok = $("#success"); $("#ref").textContent = ref; ok.classList.add("show"); ok.focus();
      ok.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    function failed(msg) {
      busy(false);
      fail.innerHTML = "<strong>" + esc(msg || "We couldn't send your enquiry.") + "</strong> Your details are still here — please try again" + (S.email ? " or email us at <a href=\"mailto:" + esc(S.email) + "\">" + esc(S.email) + "</a>" : "") + ".";
      fail.classList.add("show");
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (btn.disabled) return;
      fail.classList.remove("show");
      var errs = [];
      Object.keys(rules).forEach(function (id) { var r = check(id); if (r) errs.push([id, r]); });
      if (errs.length) {
        summary.innerHTML = "<strong>Please fix the following:</strong><ul>" + errs.map(function (x) { return '<li><a href="#' + x[0] + '">' + labels[x[0]] + "</a> — " + esc(x[1]) + "</li>"; }).join("") + "</ul>";
        summary.classList.add("show"); summary.focus();
        $("#" + errs[0][0], form).focus();
        return;
      }
      summary.classList.remove("show");
      var fakeRef = function () { return "XB-" + Math.random().toString(36).slice(2, 10).toUpperCase(); };
      if ($("#website", form).value) return finish(fakeRef()); // honeypot: pretend success
      var payload = {
        fullName: val("name"), email: val("email"), organization: val("organization") || undefined, phone: val("phone") || undefined,
        serviceSlug: val("service"), projectSummary: val("summary"), budgetRange: val("budget") || "not_sure",
        desiredTimeline: val("timeline") || undefined, preferredContactMethod: val("contact-method") || "email",
        privacyNoticeVersion: S.privacyNoticeVersion, sourcePath: location.pathname, acknowledged: true, website: ""
      };
      busy(true);
      if (!apiOk) { setTimeout(function () { busy(false); finish(fakeRef()); }, 900); return; } // static preview only
      fetch((S.apiBase || "/api/v1") + "/enquiries", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { r: r, j: j }; }); })
        .then(function (x) {
          if (x.r.ok && x.j.success) { busy(false); return finish(x.j.data.referenceCode); }
          if (x.r.status === 429) return failed("You've sent several enquiries recently. Please wait a little before trying again.");
          var fe = x.j.fieldErrors;
          if (fe) {
            var first = null;
            Object.keys(fe).forEach(function (k) { var id = map[k]; if (id) { show(id, fe[k]); first = first || id; } });
            if (first) { busy(false); $("#" + first, form).focus(); return; }
          }
          failed();
        }).catch(function () { failed(); });
    });
  }

  /* ---------- Render pass ---------- */
  function renderAll() {
    chrome();
    renderStatic();
    renderLists();
    renderService(); renderProject(); renderArticle(false);
    initForm();
    var hl = $(".hero .lead"); if (hl && S.heroLead) hl.textContent = S.heroLead;
    var ht = $(".hero h1"); if (ht && S.heroTitle) ht.textContent = S.heroTitle;
    loadImgs();
  }
  renderAll(); // instant, from built-in content

  /* ---------- Live content ---------- */
  function applySite(s) {
    if (!s) return;
    if (s.company_name) S.name = s.company_name;
    if (s.tagline) S.tagline = s.tagline;
    ["email", "phone", "address"].forEach(function (k) { if (k in s) S[k] = s[k] || ""; });
    if (s.cta_label) S.ctaLabel = s.cta_label;
    if (s.hero_title) S.heroTitle = s.hero_title;
    if (s.hero_lead) S.heroLead = s.hero_lead;
    if (s.socials) S.socials = s.socials;
  }
  var want = ["/site", "/services", "/projects", "/products", "/articles", "/faqs"];
  Promise.all(want.map(function (p) { return api(p); })).then(function (r) {
    apiOk = true;
    applySite(r[0]);
    if (r[1] && r[1].length) D.services = r[1].map(mapService);
    D.projects = r[2] || [];
    D.products = r[3] || [];
    if (r[4]) D.articles = r[4].map(mapArticle);
    if (r[5] && r[5].length) D.faqs = r[5].map(mapFaq);
    var needFullArticle = $("#article") && D.articles.some(function (a) { return a.slug === pathSlug; });
    renderAll();
    if (needFullArticle) api("/articles/" + encodeURIComponent(pathSlug)).then(function (row) {
      var i = D.articles.findIndex(function (x) { return x.slug === pathSlug; }); if (i >= 0) { D.articles[i] = mapArticle(row); renderArticle(true); }
    }).catch(function () { renderArticle(true); });
  }).catch(function () {
    // API unreachable: keep the built-in sample content and demo-mode form.
    apiOk = false;
    var a = $("#article"); if (a) renderArticle(true);
  });
})();
