'use strict';
/* Local stand-in for Vercel: serves this folder with the same clean URLs and rewrites as vercel.json,
   and proxies /api, /uploads and /sitemap.xml to your API.  Usage: API_URL=http://localhost:3000 node scripts/dev-server.js */
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), PORT = Number(process.env.PORT) || 5173;
const API = new URL(process.env.API_URL || 'http://localhost:3000');
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.txt': 'text/plain', '.xml': 'application/xml' };
const REWRITE = [[/^\/services\/[^/]+$/, '/service.html'], [/^\/projects\/[^/]+$/, '/project.html'], [/^\/insights\/[^/]+$/, '/article.html']];

function proxy(req, res) {
  const headers = Object.assign({}, req.headers, { host: API.host });
  const p = (API.protocol === 'https:' ? require('https') : http).request({ hostname: API.hostname, port: API.port, path: req.url, method: req.method, headers }, (r) => { res.writeHead(r.statusCode, r.headers); r.pipe(res); });
  p.on('error', () => { res.writeHead(502, { 'content-type': 'text/plain' }); res.end('API not reachable at ' + API.origin); });
  req.pipe(p);
}
function send(res, file, status) {
  fs.readFile(file, (e, buf) => {
    if (e) return fs.readFile(path.join(ROOT, '404.html'), (e2, b2) => { res.writeHead(404, { 'content-type': TYPES['.html'] }); res.end(b2 || 'Not found'); });
    res.writeHead(status || 200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-cache' }); res.end(buf);
  });
}
http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x'); let p = decodeURIComponent(u.pathname);
  if (/^\/(api|uploads)\//.test(p) || p === '/sitemap.xml') return proxy(req, res);
  if (p.length > 1 && p.endsWith('/')) { res.writeHead(308, { location: p.replace(/\/+$/, '') + u.search }); return res.end(); }
  if (/\.html$/.test(p) && p !== '/404.html') { res.writeHead(308, { location: p.replace(/(index)?\.html$/, '').replace(/^$/, '/') + u.search }); return res.end(); }
  for (const [re, f] of REWRITE) if (re.test(p)) return send(res, path.join(ROOT, f));
  let f = path.normalize(path.join(ROOT, p)); if (!f.startsWith(ROOT) || /(^|\/)(scripts|node_modules|vercel\.json|package\.json)/.test(path.relative(ROOT, f))) return send(res, path.join(ROOT, '404.html'), 404);
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  else if (!path.extname(f) && fs.existsSync(f + '.html')) f += '.html';
  if (!fs.existsSync(f)) { res.writeHead(404, { 'content-type': TYPES['.html'] }); return fs.createReadStream(path.join(ROOT, '404.html')).pipe(res); }
  send(res, f);
}).listen(PORT, () => console.log('Frontend on http://localhost:' + PORT + '  →  API ' + API.origin));
