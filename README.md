# XIX BASE — Website + Admin screen (deploy on Vercel)

Static HTML/CSS/vanilla JS. No build step and no dependencies. Content comes from the API project (**xix-base-api**, on Render); the admin screen is at `/admin`.

## Deploy on Vercel
1. Deploy the **API first** on Render and note its URL, e.g. `https://xix-base-api.onrender.com`.
2. Open `vercel.json` and replace `https://xixbase-backend.onrender.com` in the three rewrites (`/api`, `/uploads`, `/sitemap.xml`) with your Render URL. Also set your real site URL in `robots.txt`.
3. Push this folder to Git → Vercel → Add New Project → import it. Framework preset: **Other**. No build command, output directory = project root (leave blank).
4. Go back to Render and set `SITE_URL` to your Vercel URL (e.g. `https://www.xixbase.com`). Add any extra preview URLs to `ALLOWED_ORIGINS`.
5. Open `https://<your-site>/admin` and sign in with the admin you seeded.

## How the two projects connect
Vercel **rewrites** `/api/*`, `/uploads/*` and `/sitemap.xml` to the Render API. The browser only talks to your Vercel domain, so there is no CORS and the login cookie stays first-party (it also works in Safari). Don't point the site at the `onrender.com` URL directly.

## Local development
```bash
# terminal 1: the API project
cd ../xix-base-api && npm install && npm run seed && npm run dev      # needs SITE_URL=http://localhost:5173 in its .env
# terminal 2: this project
API_URL=http://localhost:3000 node scripts/dev-server.js               # http://localhost:5173  (admin: /admin)
```

## Files
- `*.html`, `assets/` — public pages (service/project/article pages are one template each, filled from the API by `assets/js/app.js`; `vercel.json` rewrites `/services/:slug`, `/projects/:slug`, `/insights/:slug` to them).
- `admin.html` + `admin/` — the admin screen at `/admin` (page + its css/js; talks only to `/api/v1/admin/*`).
- `assets/js/config.js` — fallback contact details/labels; real values come from Admin → Settings.
- `scripts/build-pages.py` regenerates the HTML pages (or edit them directly); `scripts/fetch-images.js` downloads Unsplash photos locally (`npm run fetch-images`, optional).

## Good to know
- Page titles/descriptions for project, service and article pages are set in the browser, so link previews (WhatsApp, LinkedIn) show the generic page text, not each item's. If you need per-item previews, add a small Vercel Edge function later.
- Unknown `/services/xyz` shows a friendly "not found" message inside the page (HTTP 200); unknown top-level URLs get the real 404 page.
