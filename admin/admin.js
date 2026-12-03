/* XIX BASE admin panel — vanilla JS single-page app.
   All DOM is built with textContent/attributes (never innerHTML with data), so stored content can't inject script.
   Forms are generated from the server's schema (GET /api/v1/admin/meta), so adding a field server-side shows up here automatically. */
(function () {
  'use strict';
  var API = '/api/v1/admin';
  var S = { user: null, csrf: '', meta: null, dirty: false, hash: '', menuOpen: false };
  var app = document.getElementById('app');

  /* ---------- tiny DOM helper ---------- */
  function h(tag, props) {
    var el = document.createElement(tag);
    props = props || {};
    Object.keys(props).forEach(function (k) {
      var v = props[k];
      if (v === false || v === null || v === undefined) return;
      if (k === 'class') el.className = v;
      else if (k === 'value' || k === 'checked' || k === 'disabled' || k === 'selected') el[k] = v;
      else if (k.slice(0, 2) === 'on' && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    });
    for (var i = 2; i < arguments.length; i++) add(el, arguments[i]);
    return el;
  }
  function add(el, kid) {
    if (kid === null || kid === undefined || kid === false) return;
    if (Array.isArray(kid)) { kid.forEach(function (k) { add(el, k); }); return; }
    el.appendChild(kid.nodeType ? kid : document.createTextNode(String(kid)));
  }
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); return el; }
  var title = function (s) { return String(s).replace(/_/g, ' ').replace(/^./, function (c) { return c.toUpperCase(); }); };
  var fmtDate = function (s) { if (!s) return '—'; var d = new Date(s); return isNaN(d) ? '—' : d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }); };
  var fmtBytes = function (n) { return n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB'; };
  var debounce = function (fn, ms) { var t; return function () { var a = arguments; clearTimeout(t); t = setTimeout(function () { fn.apply(null, a); }, ms); }; };

  function toast(msg, kind) {
    var t = h('div', { class: 'toast ' + (kind || '') }, msg);
    $('#toasts').appendChild(t); setTimeout(function () { t.remove(); }, kind === 'bad' ? 7000 : 3500);
  }

  /* ---------- API ---------- */
  function api(method, path, opts) {
    opts = opts || {};
    var headers = {};
    if (S.csrf && method !== 'GET') headers['x-csrf-token'] = S.csrf;
    var body;
    if (opts.json !== undefined) { headers['content-type'] = 'application/json'; body = JSON.stringify(opts.json); }
    if (opts.file) { headers['content-type'] = opts.file.type || 'application/octet-stream'; body = opts.file; }
    return fetch(API + path, { method: method, headers: headers, body: body, credentials: 'same-origin' }).then(function (res) {
      if (opts.blob && res.ok) return res.blob();
      return res.json().catch(function () { return {}; }).then(function (j) {
        if (res.ok) return j;
        var e = new Error((j.error && j.error.message) || 'Request failed (' + res.status + ')');
        e.status = res.status; e.fields = j.fieldErrors || null; e.code = j.error && j.error.code;
        if (res.status === 401 && S.user) { S.user = null; S.csrf = ''; showLogin('Your session has ended. Please sign in again.'); }
        throw e;
      });
    });
  }
  var qs = function (o) { var p = []; Object.keys(o).forEach(function (k) { if (o[k] !== '' && o[k] !== null && o[k] !== undefined) p.push(encodeURIComponent(k) + '=' + encodeURIComponent(o[k])); }); return p.length ? '?' + p.join('&') : ''; };

  /* ---------- brand / icons ---------- */
  function logo() {
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('viewBox', '0 0 40 40');
    var r = document.createElementNS(svg.namespaceURI, 'rect'); r.setAttribute('width', 40); r.setAttribute('height', 40); r.setAttribute('rx', 9); r.setAttribute('fill', '#F47A20');
    var p = document.createElementNS(svg.namespaceURI, 'path'); p.setAttribute('d', 'M9 10h6l5 7 5-7h6L23 20l8 10h-6l-5-7-5 7H9l8-10z'); p.setAttribute('fill', '#111');
    svg.appendChild(r); svg.appendChild(p);
    return h('div', { class: 'brand' }, svg, h('span', null, 'XIX ', h('b', null, 'BASE'), ' Admin'));
  }

  /* ---------- login ---------- */
  function showLogin(message) {
    document.title = 'Sign in | XIX BASE Admin';
    var err = h('div', { class: 'banner err', role: 'alert', style: message ? '' : 'display:none' }, message || '');
    var email = h('input', { type: 'email', id: 'em', autocomplete: 'username', required: true });
    var pw = h('input', { type: 'password', id: 'pw', autocomplete: 'current-password', required: true });
    var toggle = h('button', { type: 'button', class: 'btn ghost sm', onclick: function () { pw.type = pw.type === 'password' ? 'text' : 'password'; toggle.textContent = pw.type === 'password' ? 'Show' : 'Hide'; } }, 'Show');
    var go = h('button', { type: 'submit', class: 'btn primary', style: 'width:100%;margin-top:6px' }, 'Sign in');
    var form = h('form', { novalidate: true, onsubmit: function (e) {
      e.preventDefault(); go.disabled = true; go.textContent = 'Signing in…';
      api('POST', '/auth/login', { json: { email: email.value, password: pw.value } }).then(function (r) {
        S.user = r.data.user; S.csrf = r.data.csrfToken; boot(true);
      }).catch(function (x) { err.textContent = x.status === 429 ? x.message : (x.message || 'Could not sign in.'); err.style.display = 'block'; go.disabled = false; go.textContent = 'Sign in'; pw.value = ''; pw.focus(); });
    } },
    err,
    h('div', { class: 'f' }, h('label', { for: 'em' }, 'Email'), email),
    h('div', { class: 'f', style: 'margin-top:12px' }, h('label', { for: 'pw' }, 'Password'), h('div', { style: 'display:flex;gap:8px' }, pw, toggle)), go);
    clear(app).appendChild(h('div', { class: 'login' }, h('div', { class: 'login-card' }, logo(), h('h1', { style: 'font-size:1.3rem' }, 'Sign in'), h('p', { class: 'help', style: 'margin-bottom:16px' }, 'Authorised staff only.'), form)));
    email.focus();
  }

  /* ---------- shell ---------- */
  var NAV = [
    ['dashboard', 'Dashboard', ['super_admin', 'content_editor', 'sales']],
    ['enquiries', 'Enquiries', ['super_admin', 'sales']],
    ['projects', 'Projects', ['super_admin', 'content_editor']],
    ['services', 'Services', ['super_admin', 'content_editor']],
    ['products', 'Products', ['super_admin', 'content_editor']],
    ['articles', 'Insights', ['super_admin', 'content_editor']],
    ['faqs', 'FAQs', ['super_admin', 'content_editor']],
    ['media', 'Media library', ['super_admin', 'content_editor']],
    ['users', 'Users', ['super_admin']],
    ['settings', 'Settings', ['super_admin']],
    ['audit', 'Audit log', ['super_admin']],
    ['account', 'My account', ['super_admin', 'content_editor', 'sales']],
  ];
  var main;
  function shell() {
    var route = (location.hash.replace(/^#\/?/, '').split('/')[0]) || 'dashboard';
    var nav = h('nav', { 'aria-label': 'Admin' }, NAV.filter(function (n) { return n[2].indexOf(S.user.role) > -1; }).map(function (n) {
      return h('a', { class: 'nav', href: '#/' + n[0], 'aria-current': route === n[0] ? 'page' : false, onclick: function () { S.menuOpen = false; side.classList.remove('open'); var s = $('.scrim'); if (s) s.remove(); } }, n[1]);
    }));
    var side = h('aside', { class: 'side' }, logo(), nav, h('div', { class: 'sp' }),
      h('a', { class: 'nav', href: '/', target: '_blank', rel: 'noopener' }, 'View website ↗'),
      h('div', { class: 'who' }, h('b', null, S.user.display_name), title(S.user.role)),
      h('button', { class: 'btn ghost sm', type: 'button', style: 'margin:8px 12px 0', onclick: function () { api('POST', '/auth/logout').finally(function () { S.user = null; S.csrf = ''; showLogin(); }); } }, 'Sign out'));
    main = h('main', { class: 'main', id: 'main', tabindex: '-1' });
    var menu = h('button', { class: 'btn ghost menu-btn', type: 'button', 'aria-label': 'Menu', onclick: function () { side.classList.toggle('open'); var sc = $('.scrim'); if (sc) sc.remove(); else document.body.appendChild(h('div', { class: 'scrim', onclick: function () { side.classList.remove('open'); this.remove(); } })); } }, '☰ Menu');
    clear(app).appendChild(h('div', { class: 'shell' }, side, h('div', null, h('div', { style: 'padding:12px 16px 0' }, menu), main)));
  }

  /* ---------- router ---------- */
  function guardDirty() { return !S.dirty || window.confirm('You have unsaved changes. Leave without saving?'); }
  window.addEventListener('beforeunload', function (e) { if (S.dirty) { e.preventDefault(); e.returnValue = ''; } });
  window.addEventListener('hashchange', function () {
    if (!S.user) return;
    if (S.dirty && S.hash !== location.hash) { if (!guardDirty()) { location.hash = S.hash; return; } }
    S.dirty = false; S.hash = location.hash; route();
  });
  function route() {
    var parts = location.hash.replace(/^#\/?/, '').split('/'); var r = parts[0] || 'dashboard';
    if (!$('.shell')) shell();
    else Array.prototype.forEach.call(document.querySelectorAll('.side a.nav'), function (a) { if (a.getAttribute('href') === '#/' + r) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    clear(main);
    var allowed = NAV.filter(function (n) { return n[0] === r && n[2].indexOf(S.user.role) > -1; }).length;
    if (!allowed) { main.appendChild(h('div', { class: 'card' }, h('h1', null, 'Not available'), h('p', null, 'You do not have access to this section.'))); return; }
    window.scrollTo(0, 0);
    var done = function (p) { p.catch(function (e) { main.appendChild(h('div', { class: 'banner err', role: 'alert' }, e.message)); }); };
    if (r === 'dashboard') done(viewDashboard());
    else if (r === 'enquiries') done(parts[1] ? viewEnquiry(parts[1]) : viewEnquiries());
    else if (S.meta.resources[r]) done(parts[1] ? viewForm(r, parts[1]) : viewList(r));
    else if (r === 'media') done(viewMedia());
    else if (r === 'users') done(viewUsers());
    else if (r === 'settings') done(viewSettings());
    else if (r === 'audit') done(viewAudit());
    else if (r === 'account') viewAccount();
    var n = NAV.filter(function (x) { return x[0] === r; })[0]; document.title = (n ? n[1] : 'Admin') + ' | XIX BASE Admin';
  }

  /* ---------- shared widgets ---------- */
  function chip(v) { return h('span', { class: 'chip ' + String(v).replace(/[^a-z_]/g, '') }, title(v)); }
  function pager(meta, go) {
    var pages = Math.max(1, Math.ceil(meta.total / meta.limit));
    return h('div', { class: 'pager' }, h('span', null, meta.total + ' total · page ' + meta.page + ' of ' + pages),
      h('div', { style: 'display:flex;gap:8px' }, h('button', { class: 'btn ghost sm', type: 'button', disabled: meta.page <= 1, onclick: function () { go(meta.page - 1); } }, '← Prev'), h('button', { class: 'btn ghost sm', type: 'button', disabled: meta.page >= pages, onclick: function () { go(meta.page + 1); } }, 'Next →')));
  }
  function heading(text, actions) { return h('div', { class: 'top' }, h('h1', null, text), h('div', { style: 'display:flex;gap:8px;flex-wrap:wrap' }, actions)); }

  /* ---------- dashboard ---------- */
  function viewDashboard() {
    return api('GET', '/dashboard').then(function (r) {
      var d = r.data; var kids = [heading('Welcome, ' + S.user.display_name.split(' ')[0])];
      if (d.enquiries) kids.push(h('div', { class: 'cards' },
        stat(d.enquiries.new, 'New enquiries', '#/enquiries', true), stat(d.enquiries.open, 'Open enquiries', '#/enquiries'), stat(d.enquiries.total, 'All enquiries', '#/enquiries')));
      if (d.content) kids.push(h('div', { class: 'cards' }, Object.keys(d.content).map(function (k) { return stat(d.content[k].published + ' / ' + d.content[k].total, S.meta.resources[k].plural + ' published', '#/' + k); })));
      if (d.recentEnquiries && d.recentEnquiries.length) kids.push(h('div', { class: 'card', style: 'margin-bottom:16px' }, h('h2', null, 'Latest enquiries'), h('div', { class: 'tablewrap', style: 'border:0' }, h('table', null, h('tbody', null, d.recentEnquiries.map(function (e) {
        return h('tr', null, h('td', null, h('a', { class: 'title', href: '#/enquiries/' + e.id }, e.full_name), h('div', { class: 'help' }, e.reference_code)), h('td', null, e.service_label), h('td', null, chip(e.status)), h('td', null, fmtDate(e.created_at)));
      }))))));
      if (d.recentActivity) kids.push(h('div', { class: 'card' }, h('h2', null, 'Recent activity'), h('ul', { class: 'tl' }, d.recentActivity.map(function (a) { return h('li', null, h('b', null, a.action), ' — ' + (a.actor || 'unknown') + ' ', h('small', null, fmtDate(a.created_at) + (a.outcome === 'failure' ? ' · failed' : ''))); }))));
      kids.forEach(function (k) { main.appendChild(k); });
      function stat(n, label, href, hot) { return h('a', { class: 'stat' + (hot && n > 0 ? ' hot' : ''), href: href, style: 'text-decoration:none' }, h('b', null, n), h('span', null, label)); }
    });
  }

  /* ---------- generic resource list ---------- */
  function viewList(name) {
    var def = S.meta.resources[name]; var st = { q: '', status: 'all', page: 1, sort: '', dir: 'asc' };
    var q = h('input', { type: 'search', placeholder: 'Search…', 'aria-label': 'Search', oninput: debounce(function () { st.q = q.value; st.page = 1; load(); }, 250) });
    var status = def.fields.status ? h('select', { 'aria-label': 'Filter by status', onchange: function () { st.status = status.value; st.page = 1; load(); } }, [h('option', { value: 'all' }, 'All statuses')].concat(def.fields.status.values.map(function (v) { return h('option', { value: v }, title(v)); }))) : null;
    var box = h('div');
    main.appendChild(heading(def.plural, h('a', { class: 'btn primary', href: '#/' + name + '/new' }, '+ New ' + def.singular.toLowerCase())));
    main.appendChild(h('div', { class: 'toolbar' }, h('div', { class: 'grow' }, h('label', null, 'Search'), q), status ? h('div', null, h('label', null, 'Status'), status) : null));
    main.appendChild(box);
    function load() {
      return api('GET', '/' + name + qs({ q: st.q, status: st.status, page: st.page, limit: 15, sort: st.sort, dir: st.dir })).then(function (r) {
        clear(box);
        if (!r.data.length) { box.appendChild(h('div', { class: 'tablewrap' }, h('div', { class: 'empty' }, st.q || st.status !== 'all' ? 'Nothing matches those filters.' : 'Nothing here yet. Create the first one.'))); return; }
        var cols = def.ui.columns;
        var head = h('tr', null, cols.map(function (c) { return h('th', { 'aria-sort': st.sort === c ? (st.dir === 'asc' ? 'ascending' : 'descending') : 'none' }, h('button', { type: 'button', onclick: function () { st.dir = st.sort === c && st.dir === 'asc' ? 'desc' : 'asc'; st.sort = c; load(); } }, (def.fields[c] ? def.fields[c].label : title(c)) + (st.sort === c ? (st.dir === 'asc' ? ' ▲' : ' ▼') : ''))); }).concat([h('th', null, 'Actions')]));
        var rows = r.data.map(function (row, idx) {
          var tds = cols.map(function (c, i) {
            var v = row[c], cell;
            if (i === 0) {
              var im = row.image_url || (row.images && row.images[0] && row.images[0].url);
              cell = h('td', null, im ? h('img', { class: 'thumb', src: im, alt: '', loading: 'lazy', onerror: function () { this.style.visibility = 'hidden'; } }) : null, h('a', { class: 'title', href: '#/' + name + '/' + row.id }, v || '(untitled)'), row.is_sample ? h('span', { class: 'chip', style: 'margin-left:8px' }, 'Sample') : null);
            } else if (c === 'status' || c === 'lifecycle_status') cell = h('td', null, chip(v));
            else if (/_at$/.test(c)) cell = h('td', null, fmtDate(v));
            else if (typeof v === 'boolean') cell = h('td', null, v ? '✓' : '—');
            else cell = h('td', null, v === null || v === undefined || v === '' ? '—' : String(v));
            return cell;
          });
          tds.push(h('td', null, h('div', { style: 'display:flex;gap:6px' },
            h('a', { class: 'btn ghost sm', href: '#/' + name + '/' + row.id }, 'Edit'),
            h('button', { class: 'btn danger sm', type: 'button', onclick: function () { remove(row); } }, 'Delete'))));
          return h('tr', null, tds);
        });
        box.appendChild(h('div', { class: 'tablewrap' }, h('table', null, h('thead', null, head), h('tbody', null, rows))));
        box.appendChild(pager(r.meta, function (p) { st.page = p; load(); }));
      });
    }
    function remove(row) {
      var label = row[def.ui.columns[0]] || 'this item';
      if (!window.confirm('Delete "' + label + '"? This cannot be undone.' + (row.status && row.status !== 'draft' ? '\n\nTip: choose Archived instead if you may need it again.' : ''))) return;
      api('DELETE', '/' + name + '/' + row.id).then(function () { toast('Deleted', 'good'); load(); }).catch(function (e) { toast(e.message, 'bad'); });
    }
    return load();
  }

  /* ---------- schema-driven field widgets ---------- */
  function uploadControl(onDone, alt) {
    var input = h('input', { type: 'file', accept: 'image/jpeg,image/png,image/webp,image/gif', class: 'sr', tabindex: '-1', onchange: function () {
      var f = input.files[0]; if (!f) return;
      if (f.size > S.meta.maxUploadBytes) { toast('That file is larger than ' + fmtBytes(S.meta.maxUploadBytes) + '.', 'bad'); input.value = ''; return; }
      btn.disabled = true; btn.textContent = 'Uploading…';
      api('POST', '/media' + qs({ filename: f.name, alt: alt ? alt() : '' }), { file: f }).then(function (r) { onDone(r.data); toast('Uploaded', 'good'); })
        .catch(function (e) { toast(e.fields && e.fields.file ? e.fields.file : e.message, 'bad'); })
        .finally(function () { btn.disabled = false; btn.textContent = 'Upload image'; input.value = ''; });
    } });
    var btn = h('button', { type: 'button', class: 'btn ghost sm', onclick: function () { input.click(); } }, 'Upload image');
    return h('span', null, input, btn);
  }

  function makeField(name, spec, widget, value, ctx) {
    var id = 'f_' + name.replace(/\W/g, '_');
    var wrap = h('div', { class: 'f' }); var errEl = h('div', { class: 'err', role: 'alert' });
    var label = (spec.label || name) + '';
    var lab = h('label', { for: id }, label, spec.required ? h('span', { class: 'req' }, ' *') : null, spec.publishRequired ? h('span', { class: 'pub' }, ' (required to publish)') : null);
    var helpText = ctx.help && ctx.help[name];
    var getter, node;
    var touch = function () { S.dirty = true; };
    var v = value;

    if (widget === 'textarea') {
      node = h('textarea', { id: id, rows: name === 'body' ? 12 : 4, maxlength: spec.max || false, oninput: touch }); node.value = v || ''; getter = function () { return node.value; };
    } else if (widget === 'number') {
      node = h('input', { id: id, type: 'number', min: spec.min, max: spec.max, oninput: touch }); node.value = v === null || v === undefined ? '' : v; getter = function () { return node.value === '' ? null : Number(node.value); };
    } else if (widget === 'select') {
      node = h('select', { id: id, onchange: touch }, (spec.values || []).map(function (o) { return h('option', { value: o }, title(o)); })); node.value = v || spec.default || (spec.values && spec.values[0]); getter = function () { return node.value; };
    } else if (widget === 'projectType') {
      node = h('select', { id: id, onchange: touch }, h('option', { value: '' }, 'Choose a type…')); node.value = v || '';
      ctx.options.services.forEach(function (o) { node.appendChild(h('option', { value: o.value }, o.label)); }); node.appendChild(h('option', { value: 'other' }, 'Other (custom label below)')); node.value = v || ''; getter = function () { return node.value; };
    } else if (widget === 'bool') {
      node = h('input', { id: id, type: 'checkbox', onchange: touch }); node.checked = !!v; getter = function () { return node.checked; };
      wrap.appendChild(h('div', { class: 'check' }, node, h('label', { for: id }, label))); if (helpText) wrap.appendChild(h('div', { class: 'help' }, helpText)); wrap.appendChild(errEl);
      return { el: wrap, get: getter, setError: function (m) { wrap.classList.toggle('invalid', !!m); errEl.textContent = m || ''; }, focus: function () { node.focus(); } };
    } else if (widget === 'lines') {
      node = h('textarea', { id: id, rows: 4, oninput: touch, placeholder: 'One item per line' }); node.value = (v || []).join('\n'); getter = function () { return node.value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean); };
      if (!helpText) helpText = 'One per line' + (spec.maxItems ? ' (max ' + spec.maxItems + ')' : '') + '.';
    } else if (widget === 'qa') {
      var list = h('div', { class: 'rep' }); var items = [];
      var addQA = function (q, a) {
        var qi = h('input', { type: 'text', placeholder: 'Question', 'aria-label': 'Question', maxlength: 200, oninput: touch }); qi.value = q || '';
        var ai = h('textarea', { rows: 3, placeholder: 'Answer', 'aria-label': 'Answer', maxlength: 1500, oninput: touch }); ai.value = a || '';
        var item = { qi: qi, ai: ai }; var row = h('div', { class: 'rep-item' }, qi, ai, h('div', { class: 'acts' }, h('button', { type: 'button', class: 'btn danger sm', onclick: function () { items.splice(items.indexOf(item), 1); row.remove(); touch(); sync(); } }, 'Remove')));
        item.row = row; items.push(item); list.appendChild(row);
      };
      (v || []).forEach(function (x) { addQA(x.q, x.a); });
      var addBtn = h('button', { type: 'button', class: 'btn ghost sm', onclick: function () { addQA('', ''); touch(); sync(); } }, '+ Add question');
      var sync = function () { addBtn.disabled = spec.maxItems && items.length >= spec.maxItems; }; sync();
      node = h('div', { id: id }, list, addBtn); getter = function () { return items.map(function (i) { return { q: i.qi.value.trim(), a: i.ai.value.trim() }; }).filter(function (x) { return x.q || x.a; }); };
    } else if (widget === 'image') {
      var pv = h('img', { class: 'pv', alt: '', onerror: function () { this.style.visibility = 'hidden'; }, onload: function () { this.style.visibility = 'visible'; } });
      var inp = h('input', { id: id, type: 'text', placeholder: 'https://… or upload', oninput: function () { touch(); pv.src = inp.value; } }); inp.value = v || ''; if (v) pv.src = v;
      var up = uploadControl(function (m) { inp.value = m.url; pv.src = m.url; touch(); });
      node = h('div', { class: 'imgrow' }, pv, h('div', { style: 'display:grid;gap:8px' }, inp, h('div', { style: 'display:flex;gap:8px;flex-wrap:wrap' }, up, h('button', { type: 'button', class: 'btn ghost sm', onclick: function () { inp.value = ''; pv.removeAttribute('src'); touch(); } }, 'Clear')))); getter = function () { return inp.value.trim(); };
      if (!helpText) helpText = 'Paste a secure (https) image link — for example from Unsplash — or upload a file.';
    } else if (widget === 'images') {
      var max = spec.maxItems || 4; var rows = []; var holder = h('div', { class: 'rep' });
      var addImg = function (u, alt) {
        var pv2 = h('img', { class: 'pv', alt: '', onerror: function () { this.style.visibility = 'hidden'; }, onload: function () { this.style.visibility = 'visible'; } });
        var ui = h('input', { type: 'text', placeholder: 'https://… or upload', 'aria-label': 'Image link', oninput: function () { touch(); pv2.src = ui.value; } }); ui.value = u || ''; if (u) pv2.src = u;
        var ai = h('input', { type: 'text', placeholder: 'Describe the image (alt text, for accessibility)', 'aria-label': 'Image description', maxlength: 200, oninput: touch }); ai.value = alt || '';
        var rec = { ui: ui, ai: ai };
        var move = function (d) { var i = rows.indexOf(rec), j = i + d; if (j < 0 || j >= rows.length) return; rows.splice(i, 1); rows.splice(j, 0, rec); rows.forEach(function (r) { holder.appendChild(r.row); }); touch(); };
        rec.row = h('div', { class: 'rep-item' }, h('div', { class: 'imgrow' }, pv2, h('div', { style: 'display:grid;gap:8px' }, ui, ai, h('div', { class: 'acts' },
          uploadControl(function (m) { ui.value = m.url; pv2.src = m.url; if (!ai.value && m.alt) ai.value = m.alt; touch(); }, function () { return ai.value; }),
          h('button', { type: 'button', class: 'btn ghost sm', onclick: function () { move(-1); }, 'aria-label': 'Move up' }, '↑'), h('button', { type: 'button', class: 'btn ghost sm', onclick: function () { move(1); }, 'aria-label': 'Move down' }, '↓'),
          h('button', { type: 'button', class: 'btn danger sm', onclick: function () { rows.splice(rows.indexOf(rec), 1); rec.row.remove(); touch(); sync2(); } }, 'Remove')))));
        rows.push(rec); holder.appendChild(rec.row);
      };
      (v || []).forEach(function (x) { addImg(x.url, x.alt); });
      var addB = h('button', { type: 'button', class: 'btn ghost sm', onclick: function () { addImg('', ''); touch(); sync2(); } }, '+ Add image');
      var sync2 = function () { addB.disabled = rows.length >= max; addB.textContent = rows.length >= max ? 'Maximum ' + max + ' images' : '+ Add image (' + rows.length + '/' + max + ')'; }; sync2();
      node = h('div', { id: id }, holder, addB);
      getter = function () { return rows.map(function (r) { return { url: r.ui.value.trim(), alt: r.ai.value.trim() }; }).filter(function (x) { return x.url; }); };
      if (!helpText) helpText = 'The first image is used as the cover.';
    } else if (spec.type === 'object') { // nested (settings.socials)
      var subs = {}; node = h('div', { class: 'group', style: 'padding:14px' });
      Object.keys(spec.fields).forEach(function (k) { var f = makeField(name + '.' + k, spec.fields[k], 'text', (v || {})[k], ctx); subs[k] = f; node.appendChild(f.el); });
      getter = function () { var o = {}; Object.keys(subs).forEach(function (k) { o[k] = subs[k].get(); }); return o; };
      var sf = { el: h('div', { class: 'f' }, h('div', { class: 'lab' }, label), node), get: getter, sub: subs, setError: function () {}, focus: function () {} };
      return sf;
    } else { // text-like
      var type = spec.type === 'email' ? 'email' : spec.type === 'url' ? 'url' : 'text';
      node = h('input', { id: id, type: type, maxlength: spec.max || false, oninput: touch, placeholder: spec.type === 'slug' ? 'auto-generated from the title' : false }); node.value = v || ''; getter = function () { return node.value; };
    }
    wrap.appendChild(lab); wrap.appendChild(node);
    if (helpText) wrap.appendChild(h('div', { class: 'help' }, helpText));
    wrap.appendChild(errEl);
    return { el: wrap, get: getter, setError: function (m) { wrap.classList.toggle('invalid', !!m); errEl.textContent = m || ''; }, focus: function () { (node.focus ? node : $('input,textarea,button', node)).focus(); } };
  }

  /* ---------- generic create/edit form ---------- */
  function viewForm(name, id) {
    var def = S.meta.resources[name]; var isNew = id === 'new';
    var ctx = { help: def.ui.help || {}, options: { services: [] } };
    return Promise.all([isNew ? Promise.resolve({ data: {} }) : api('GET', '/' + name + '/' + id), name === 'projects' ? api('GET', '/options/services') : Promise.resolve({ data: [] })]).then(function (rs) {
      var row = rs[0].data; ctx.options.services = rs[1].data;
      var fields = {}; var banner = h('div', { class: 'banner err', role: 'alert', style: 'display:none' });
      var saveBtn, pubBtn;
      var form = h('form', { class: 'form', novalidate: true, onsubmit: function (e) { e.preventDefault(); submit(false); } }, banner,
        row.is_sample ? h('div', { class: 'banner info' }, 'This is a sample/placeholder entry. Replace it with real content, then untick "Sample".') : null);
      def.ui.groups.forEach(function (g) {
        var box = h('section', { class: 'group' }, h('h3', null, g.title));
        var pairs = [];
        g.fields.forEach(function (fname) {
          var spec = def.fields[fname]; if (!spec) return;
          var widget = def.ui.widgets[fname] || (spec.type === 'enum' ? 'select' : spec.type === 'int' ? 'number' : spec.type === 'bool' ? 'bool' : 'text');
          var f = makeField(fname, spec, widget, isNew ? (spec.default !== undefined ? spec.default : null) : row[fname], ctx); fields[fname] = f; pairs.push(f.el);
        });
        pairs.forEach(function (p) { box.appendChild(p); });
        form.appendChild(box);
      });
      saveBtn = h('button', { type: 'submit', class: 'btn' }, isNew ? 'Create' : 'Save changes');
      var bar = h('div', { class: 'sticky' }, saveBtn);
      if (def.publishable && def.fields.status && def.fields.status.values.indexOf('published') > -1) {
        pubBtn = h('button', { type: 'button', class: 'btn primary', onclick: function () { submit(true); } }, row.status === 'published' ? 'Save & keep published' : 'Save & publish');
        bar.appendChild(pubBtn);
      }
      bar.appendChild(h('a', { class: 'btn ghost', href: '#/' + name }, 'Cancel'));
      if (!isNew) {
        bar.appendChild(h('span', { style: 'flex:1' }));
        if (row.slug && row.status === 'published') {
          var pubUrl = { services: '/services/', projects: '/projects/', articles: '/insights/' }[name];
          if (pubUrl) bar.appendChild(h('a', { class: 'btn ghost', href: pubUrl + row.slug, target: '_blank', rel: 'noopener' }, 'View live ↗'));
        }
        bar.appendChild(h('button', { type: 'button', class: 'btn danger', onclick: function () {
          if (!window.confirm('Delete this ' + def.singular.toLowerCase() + '? This cannot be undone.')) return;
          api('DELETE', '/' + name + '/' + row.id).then(function () { S.dirty = false; toast('Deleted', 'good'); location.hash = '#/' + name; }).catch(function (e) { toast(e.message, 'bad'); });
        } }, 'Delete'));
      }
      form.appendChild(bar);
      main.appendChild(heading((isNew ? 'New ' : 'Edit ') + def.singular.toLowerCase(), isNew ? null : chip(row.status || 'draft')));
      main.appendChild(form);

      function submit(publish) {
        banner.style.display = 'none'; Object.keys(fields).forEach(function (k) { fields[k].setError(''); });
        var payload = {}; Object.keys(fields).forEach(function (k) { payload[k] = fields[k].get(); });
        if (publish) payload.status = 'published';
        [saveBtn, pubBtn].forEach(function (b) { if (b) b.disabled = true; });
        api(isNew ? 'POST' : 'PATCH', '/' + name + (isNew ? '' : '/' + row.id), { json: payload }).then(function (r) {
          S.dirty = false; toast((publish ? 'Published' : 'Saved'), 'good'); if (isNew) location.hash = '#/' + name + '/' + r.data.id; else { S.hash = location.hash; route(); }
        }).catch(function (e) {
          [saveBtn, pubBtn].forEach(function (b) { if (b) b.disabled = false; });
          var fe = e.fields || {}; var keys = Object.keys(fe);
          banner.textContent = keys.length ? e.message + ' ' + keys.map(function (k) { return (def.fields[k] ? def.fields[k].label : k); }).join(', ') + '.' : e.message; banner.style.display = 'block';
          keys.forEach(function (k) { if (fields[k]) fields[k].setError(fe[k]); });
          if (keys.length && fields[keys[0]]) fields[keys[0]].focus(); else banner.scrollIntoView({ block: 'center' });
        });
      }
    });
  }

  /* ---------- enquiries ---------- */
  function viewEnquiries() {
    var st = { q: '', status: '', service: '', from: '', to: '', page: 1 };
    var q = h('input', { type: 'search', placeholder: 'Name, email, company, reference…', 'aria-label': 'Search', oninput: debounce(function () { st.q = q.value; st.page = 1; load(); }, 250) });
    var status = h('select', { 'aria-label': 'Status', onchange: function () { st.status = status.value; st.page = 1; load(); } }, [h('option', { value: '' }, 'All statuses'), h('option', { value: 'open' }, 'Open (not closed)')].concat(S.meta.enquiryStatuses.map(function (s) { return h('option', { value: s }, title(s)); })));
    var from = h('input', { type: 'date', 'aria-label': 'From date', onchange: function () { st.from = from.value; st.page = 1; load(); } });
    var to = h('input', { type: 'date', 'aria-label': 'To date', onchange: function () { st.to = to.value; st.page = 1; load(); } });
    var box = h('div');
    var exp = h('button', { class: 'btn ghost', type: 'button', onclick: function () {
      api('GET', '/enquiries-export' + qs({ q: st.q, status: st.status, from: st.from, to: st.to }), { blob: true }).then(function (b) { var a = h('a', { href: URL.createObjectURL(b), download: 'enquiries.csv' }); document.body.appendChild(a); a.click(); a.remove(); }).catch(function (e) { toast(e.message, 'bad'); });
    } }, 'Export CSV');
    main.appendChild(heading('Enquiries', exp));
    main.appendChild(h('div', { class: 'toolbar' }, h('div', { class: 'grow' }, h('label', null, 'Search'), q), h('div', null, h('label', null, 'Status'), status), h('div', null, h('label', null, 'From'), from), h('div', null, h('label', null, 'To'), to)));
    main.appendChild(box);
    function load() {
      return api('GET', '/enquiries' + qs({ q: st.q, status: st.status, from: st.from, to: st.to, page: st.page, limit: 20 })).then(function (r) {
        clear(box);
        if (!r.data.length) { box.appendChild(h('div', { class: 'tablewrap' }, h('div', { class: 'empty' }, 'No enquiries match.'))); return; }
        box.appendChild(h('div', { class: 'tablewrap' }, h('table', null, h('thead', null, h('tr', null, ['Received', 'From', 'Service', 'Status', 'Assigned', 'Email'].map(function (c) { return h('th', null, c); }))),
          h('tbody', null, r.data.map(function (e) {
            return h('tr', null, h('td', null, fmtDate(e.created_at)), h('td', null, h('a', { class: 'title', href: '#/enquiries/' + e.id }, e.full_name), h('div', { class: 'help' }, (e.organization ? e.organization + ' · ' : '') + e.reference_code)), h('td', null, e.service_label), h('td', null, chip(e.status)), h('td', null, e.assigned_name || '—'), h('td', null, chip(e.email_status || 'pending')));
          })))));
        box.appendChild(pager(r.meta, function (p) { st.page = p; load(); }));
      });
    }
    return load();
  }

  function viewEnquiry(id) {
    return Promise.all([api('GET', '/enquiries/' + id), api('GET', '/options/staff')]).then(function (rs) {
      var e = rs[0].data, staff = rs[1].data;
      var statusSel = h('select', { id: 'st' }, S.meta.enquiryStatuses.map(function (s) { return h('option', { value: s }, title(s)); })); statusSel.value = e.status;
      var assignSel = h('select', { id: 'as' }, [h('option', { value: '' }, 'Unassigned')].concat(staff.map(function (s) { return h('option', { value: s.value }, s.label); }))); assignSel.value = e.assigned_to || '';
      var noteBox = h('textarea', { rows: 3, placeholder: 'Internal note (never shown publicly)…', maxlength: 2000, 'aria-label': 'New note' });
      var notes = h('div'); var events = h('ul', { class: 'tl' });
      var drawNotes = function () { clear(notes); if (!e.notes.length) notes.appendChild(h('p', { class: 'help' }, 'No notes yet.')); e.notes.forEach(function (n) { notes.appendChild(h('div', { class: 'note' }, n.note, h('br'), h('small', null, n.author_name + ' · ' + fmtDate(n.created_at)))); }); };
      var drawEvents = function () { clear(events); e.events.forEach(function (x) { var d = x.event_type === 'status_change' ? 'Status: ' + title(x.old_value.status) + ' → ' + title(x.new_value.status) : 'Assignment changed'; events.appendChild(h('li', null, d, ' ', h('small', null, x.actor_name + ' · ' + fmtDate(x.created_at)))); }); if (!e.events.length) events.appendChild(h('li', null, h('small', null, 'No changes yet.'))); };
      drawNotes(); drawEvents();
      var kv = [['Reference', e.reference_code], ['Received', fmtDate(e.created_at)], ['Name', e.full_name], ['Email', e.email], ['Organization', e.organization], ['Phone', e.phone], ['Service', e.service_label], ['Budget', e.budget_range && title(e.budget_range)], ['Timeline', e.desired_timeline && title(e.desired_timeline)], ['Prefers', e.preferred_contact_method && title(e.preferred_contact_method)], ['Privacy notice', e.privacy_notice_version], ['Email alert', title(e.email_status || 'pending') + (e.email_attempts ? ' (' + e.email_attempts + ' tries)' : '')]];
      var dl = h('dl', { class: 'kv' }); kv.forEach(function (p) { dl.appendChild(h('dt', null, p[0])); dl.appendChild(h('dd', null, p[1] || '—')); });
      var mail = h('a', { class: 'btn ghost sm', href: 'mailto:' + e.email + '?subject=' + encodeURIComponent('Re: your enquiry ' + e.reference_code) }, 'Reply by email');
      main.appendChild(heading(e.full_name, [h('a', { class: 'btn ghost', href: '#/enquiries' }, '← All enquiries')]));
      main.appendChild(h('div', { class: 'split' },
        h('div', { style: 'display:grid;gap:16px' }, h('div', { class: 'card' }, h('h2', null, 'Details'), dl, h('h3', { style: 'margin-top:16px' }, 'Project summary'), h('p', { style: 'white-space:pre-wrap;margin:0' }, e.project_summary), h('div', { style: 'margin-top:14px;display:flex;gap:8px;flex-wrap:wrap' }, mail,
          h('button', { class: 'btn ghost sm', type: 'button', onclick: function () { api('POST', '/enquiries/' + e.id + '/resend').then(function (r) { toast('Notification email: ' + r.data.email_status, r.data.email_status === 'failed' ? 'bad' : 'good'); }).catch(function (x) { toast(x.message, 'bad'); }); } }, 'Resend team notification'))),
          h('div', { class: 'card' }, h('h2', null, 'Notes'), notes, noteBox, h('button', { class: 'btn', type: 'button', style: 'margin-top:8px', onclick: function () {
            api('POST', '/enquiries/' + e.id + '/notes', { json: { note: noteBox.value } }).then(function (r) { e.notes.unshift(r.data); noteBox.value = ''; drawNotes(); toast('Note added', 'good'); }).catch(function (x) { toast((x.fields && x.fields.note) || x.message, 'bad'); });
          } }, 'Add note'))),
        h('div', { style: 'display:grid;gap:16px' }, h('div', { class: 'card' }, h('h2', null, 'Handling'), h('div', { class: 'f' }, h('label', { for: 'st' }, 'Status'), statusSel), h('div', { class: 'f', style: 'margin-top:10px' }, h('label', { for: 'as' }, 'Assigned to'), assignSel),
          h('button', { class: 'btn primary', type: 'button', style: 'margin-top:12px;width:100%', onclick: function () {
            api('PATCH', '/enquiries/' + e.id, { json: { status: statusSel.value, assigned_to: assignSel.value || null } }).then(function () { toast('Updated', 'good'); route(); }).catch(function (x) { toast(x.message, 'bad'); });
          } }, 'Save'),
          S.user.role === 'super_admin' ? h('button', { class: 'btn danger', type: 'button', style: 'margin-top:8px;width:100%', onclick: function () {
            if (!window.confirm('Permanently delete this enquiry and its notes? Use this for data-deletion requests.')) return;
            api('DELETE', '/enquiries/' + e.id).then(function () { toast('Deleted', 'good'); location.hash = '#/enquiries'; }).catch(function (x) { toast(x.message, 'bad'); });
          } }, 'Delete enquiry') : null),
          h('div', { class: 'card' }, h('h2', null, 'History'), events))));
    });
  }

  /* ---------- media ---------- */
  function viewMedia() {
    var st = { page: 1 }; var grid = h('div'); var up = uploadControl(function () { load(); });
    up.firstChild.setAttribute('multiple', 'multiple');
    main.appendChild(heading('Media library', up));
    main.appendChild(h('p', { class: 'help', style: 'margin-bottom:12px' }, 'JPEG, PNG, WebP or GIF up to ' + fmtBytes(S.meta.maxUploadBytes) + '. After uploading, copy the link into any image field — or use the Upload button inside the field.'));
    main.appendChild(grid);
    function load() {
      return api('GET', '/media' + qs({ page: st.page, limit: 24 })).then(function (r) {
        clear(grid);
        if (!r.data.length) { grid.appendChild(h('div', { class: 'tablewrap' }, h('div', { class: 'empty' }, 'No uploads yet.'))); return; }
        grid.appendChild(h('div', { class: 'media-grid' }, r.data.map(function (m) {
          return h('div', { class: 'media-card' }, h('img', { src: m.url, alt: m.alt || '', loading: 'lazy' }), h('div', null, h('span', null, (m.original_name || 'image') + ' · ' + fmtBytes(m.size_bytes)),
            h('div', { style: 'display:flex;gap:6px' }, h('button', { class: 'btn ghost sm', type: 'button', onclick: function () { var full = location.origin + m.url; (navigator.clipboard ? navigator.clipboard.writeText(m.url.indexOf('http') === 0 ? m.url : full) : Promise.reject()).then(function () { toast('Link copied', 'good'); }).catch(function () { window.prompt('Copy this link:', m.url); }); } }, 'Copy link'),
              h('button', { class: 'btn danger sm', type: 'button', onclick: function () { if (!window.confirm('Delete this file? Pages using it will show a broken image.')) return; api('DELETE', '/media/' + m.id).then(function () { toast('Deleted', 'good'); load(); }).catch(function (e) { toast(e.message, 'bad'); }); } }, 'Delete'))));
        })));
        grid.appendChild(pager(r.meta, function (p) { st.page = p; load(); }));
      });
    }
    return load();
  }

  /* ---------- users ---------- */
  function viewUsers() {
    var box = h('div'); var ROLES = [['super_admin', 'Super admin (everything)'], ['content_editor', 'Content editor (website content)'], ['sales', 'Sales (enquiries only)']];
    main.appendChild(heading('Users', h('button', { class: 'btn primary', type: 'button', onclick: function () { form(null); } }, '+ Add user')));
    var formBox = h('div'); main.appendChild(formBox); main.appendChild(box);
    function load() {
      return api('GET', '/users').then(function (r) {
        clear(box);
        box.appendChild(h('div', { class: 'tablewrap' }, h('table', null, h('thead', null, h('tr', null, ['Name', 'Role', 'Status', 'Last sign-in', ''].map(function (c) { return h('th', null, c); }))),
          h('tbody', null, r.data.map(function (u) { return h('tr', null, h('td', null, h('b', null, u.display_name), h('div', { class: 'help' }, u.email)), h('td', null, title(u.role)), h('td', null, chip(u.is_active ? 'published' : 'archived'), u.is_active ? ' Active' : ' Deactivated'), h('td', null, fmtDate(u.last_login_at)), h('td', null, h('button', { class: 'btn ghost sm', type: 'button', onclick: function () { form(u); } }, 'Edit'))); })))));
      });
    }
    function form(u) {
      clear(formBox);
      var isNew = !u; var f = {};
      var mk = function (id, label, node) { f[id] = node; return h('div', { class: 'f' }, h('label', { for: 'u_' + id }, label), node); };
      var name = h('input', { id: 'u_name', type: 'text', value: u ? u.display_name : '' }); var email = h('input', { id: 'u_email', type: 'email', value: u ? u.email : '', disabled: !isNew });
      var role = h('select', { id: 'u_role' }, ROLES.map(function (r) { return h('option', { value: r[0] }, r[1]); })); role.value = u ? u.role : 'content_editor';
      var pw = h('input', { id: 'u_pw', type: 'password', autocomplete: 'new-password', placeholder: isNew ? 'At least 12 characters' : 'Leave blank to keep the current password' });
      var active = h('input', { id: 'u_active', type: 'checkbox', checked: u ? u.is_active : true }); var exp = h('input', { id: 'u_exp', type: 'checkbox', checked: u ? u.can_export : false });
      var err = h('div', { class: 'banner err', role: 'alert', style: 'display:none' });
      formBox.appendChild(h('div', { class: 'card', style: 'margin-bottom:16px;max-width:620px' }, h('h2', null, isNew ? 'Add user' : 'Edit ' + u.display_name), err,
        h('div', { style: 'display:grid;gap:12px' }, mk('name', 'Name', name), isNew ? mk('email', 'Email', email) : h('p', { class: 'help' }, u.email), mk('role', 'Role', role), mk('pw', isNew ? 'Temporary password' : 'Reset password', pw),
          h('div', { class: 'check' }, active, h('label', { for: 'u_active' }, 'Active (can sign in)')), h('div', { class: 'check' }, exp, h('label', { for: 'u_exp' }, 'Can export enquiries (sales role)'))),
        h('div', { style: 'display:flex;gap:8px;margin-top:14px' }, h('button', { class: 'btn primary', type: 'button', onclick: function () {
          var body = { display_name: name.value, role: role.value, is_active: active.checked, can_export: exp.checked }; if (isNew) body.email = email.value; if (pw.value) body.password = pw.value;
          api(isNew ? 'POST' : 'PATCH', '/users' + (isNew ? '' : '/' + u.id), { json: body }).then(function () { toast('Saved', 'good'); clear(formBox); load(); }).catch(function (e) { var fe = e.fields ? Object.keys(e.fields).map(function (k) { return e.fields[k]; }).join(' ') : ''; err.textContent = fe || e.message; err.style.display = 'block'; });
        } }, 'Save'), h('button', { class: 'btn ghost', type: 'button', onclick: function () { clear(formBox); } }, 'Cancel'))));
      name.focus();
    }
    return load();
  }

  /* ---------- settings ---------- */
  function viewSettings() {
    return api('GET', '/settings').then(function (r) {
      var spec = S.meta.settings, vals = r.data || {}; var fields = {}; var banner = h('div', { class: 'banner err', role: 'alert', style: 'display:none' });
      var widgets = { hero_lead: 'textarea', notify_emails: 'lines' };
      var box = h('section', { class: 'group' }, h('h3', null, 'Website details'));
      Object.keys(spec).forEach(function (k) { var f = makeField(k, spec[k], widgets[k] || 'text', vals[k], { help: { notify_emails: 'Staff who get an email for every new enquiry. One address per line.', email: 'Shown in the website footer and contact page. Use a verified address.', phone: 'Shown publicly. Leave blank to hide.', hero_title: 'Leave blank to use the default.' }, options: {} }); fields[k] = f; box.appendChild(f.el); });
      var save = h('button', { class: 'btn primary', type: 'submit' }, 'Save settings');
      var form = h('form', { class: 'form', novalidate: true, onsubmit: function (e) {
        e.preventDefault(); banner.style.display = 'none'; var body = {}; Object.keys(fields).forEach(function (k) { body[k] = fields[k].get(); fields[k].setError(''); if (fields[k].sub) Object.keys(fields[k].sub).forEach(function (s) { fields[k].sub[s].setError(''); }); });
        save.disabled = true;
        api('PUT', '/settings', { json: body }).then(function () { S.dirty = false; toast('Settings saved', 'good'); }).catch(function (x) {
          banner.textContent = x.message; banner.style.display = 'block';
          Object.keys(x.fields || {}).forEach(function (k) { var p = k.split('.'); if (p.length === 2 && fields[p[0]] && fields[p[0]].sub) fields[p[0]].sub[p[1]].setError(x.fields[k]); else if (fields[k]) fields[k].setError(x.fields[k]); });
        }).finally(function () { save.disabled = false; });
      } }, banner, box, h('div', { class: 'sticky' }, save));
      main.appendChild(heading('Settings')); main.appendChild(h('div', { class: 'banner info' }, S.meta.brevoConfigured ? 'Email: Brevo is connected on the server.' : 'Email: BREVO_API_KEY is not set on the server, so enquiry emails are skipped. Enquiries are still saved and appear in the inbox.'));
      main.appendChild(form);
    });
  }

  /* ---------- audit ---------- */
  function viewAudit() {
    var st = { page: 1 }; var box = h('div');
    main.appendChild(heading('Audit log')); main.appendChild(h('p', { class: 'help', style: 'margin-bottom:12px' }, 'Who did what, and when. Passwords, tokens and enquiry contents are never recorded here.')); main.appendChild(box);
    function load() {
      return api('GET', '/audit-logs' + qs({ page: st.page, limit: 25 })).then(function (r) {
        clear(box);
        box.appendChild(h('div', { class: 'tablewrap' }, h('table', null, h('thead', null, h('tr', null, ['When', 'Who', 'Action', 'Area', 'Result'].map(function (c) { return h('th', null, c); }))),
          h('tbody', null, r.data.map(function (a) { return h('tr', null, h('td', null, fmtDate(a.created_at)), h('td', null, a.actor), h('td', null, h('code', null, a.action)), h('td', null, a.resource_type), h('td', null, chip(a.outcome === 'failure' ? 'failed' : 'sent'))); })))));
        box.appendChild(pager(r.meta, function (p) { st.page = p; load(); }));
      });
    }
    return load();
  }

  /* ---------- account ---------- */
  function viewAccount() {
    var cur = h('input', { id: 'cp', type: 'password', autocomplete: 'current-password' }), nw = h('input', { id: 'np', type: 'password', autocomplete: 'new-password' }), err = h('div', { class: 'banner err', role: 'alert', style: 'display:none' });
    main.appendChild(heading('My account'));
    main.appendChild(h('div', { class: 'card', style: 'max-width:520px' }, h('p', null, h('b', null, S.user.display_name), ' · ', S.user.email, ' · ', title(S.user.role)), h('h2', { style: 'margin-top:16px' }, 'Change password'), err,
      h('div', { style: 'display:grid;gap:12px' }, h('div', { class: 'f' }, h('label', { for: 'cp' }, 'Current password'), cur), h('div', { class: 'f' }, h('label', { for: 'np' }, 'New password (12+ characters)'), nw)),
      h('button', { class: 'btn primary', type: 'button', style: 'margin-top:14px', onclick: function () {
        api('POST', '/auth/change-password', { json: { current: cur.value, next: nw.value } }).then(function () { toast('Password changed. Other devices were signed out.', 'good'); cur.value = ''; nw.value = ''; err.style.display = 'none'; })
          .catch(function (e) { err.textContent = e.fields ? Object.keys(e.fields).map(function (k) { return e.fields[k]; }).join(' ') : e.message; err.style.display = 'block'; });
      } }, 'Update password')));
  }

  /* ---------- boot ---------- */
  function boot(fresh) {
    api('GET', '/meta').then(function (r) {
      S.meta = r.data; S.user = r.data.user;
      return api('GET', '/auth/me');
    }).then(function (r) {
      S.csrf = r.data.csrfToken; S.hash = location.hash; if (fresh) location.hash = '#/dashboard'; clear(app); route();
    }).catch(function (e) { if (e.status === 401 || !S.user) showLogin(); else clear(app).appendChild(h('p', { class: 'boot' }, 'Could not load the admin: ' + e.message)); });
  }
  boot(false);
})();
