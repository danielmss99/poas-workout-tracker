# POAS Prep

Web app for the 8-week Psychological Operations Assessment and Selection (POAS) preparation plan. Live at **[poasprep.com](https://poasprep.com)** once deployed.

## Features

- Full 8-week workout schedule transcribed from the POAS Preparation Handbook
- Warm-up and cool-down checklists (running vs lifting sessions)
- Active session flow with exercise completion and metric logging
- IndexedDB persistence via Dexie (works offline after first load)
- POAS standards tracking with min/goal comparison
- Session history with week and type filters
- Abbreviation tooltips (BW, ECC, ISO, RFE, etc.)

## Stack

- React 19 + TypeScript + Vite
- Tailwind CSS 4
- Dexie (IndexedDB)
- React Router
- vite-plugin-pwa

## Development

```bash
npm install
npm run dev
```

## Deploy to poasprep.com

The app is a static site (`npm run build` → `dist/`). To use **poasprep.com**:

### 1. Register the domain

`poasprep.com` is not registered yet. Buy it from [Cloudflare Registrar](https://www.cloudflare.com/products/registrar/), Namecheap, Porkbun, etc.

### 2. Push to GitHub

```bash
git add .
git commit -m "POAS Prep app"
gh repo create poas-prep --public --source=. --push
```

### 3. Deploy (Cloudflare Pages — free HTTPS)

1. Go to [Cloudflare Dashboard](https://dash.cloudflare.com) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**
2. Select your repo, build command: `npm run build`, output directory: `dist`
3. After deploy: **Custom domains** → add `poasprep.com` and `www.poasprep.com`
4. If the domain uses Cloudflare DNS, records are added automatically. Otherwise, point your registrar’s nameservers to Cloudflare or add the CNAME Cloudflare shows you.

### Alternatives

- **Vercel** or **Netlify**: import the GitHub repo, same build settings; add custom domain in project settings. SPA routing is configured via `vercel.json` and `public/_redirects`.

After DNS propagates (usually minutes to a few hours), open **https://poasprep.com** on any device — no local dev server needed.


## Usage

1. Open the app and set your program start date (Week 1 Day 1).
2. Use **Today** to see mapped sessions and start workouts.
3. Use **Week** to browse the 7-day grid with completion badges.
4. Log warm-up → exercises → metrics → cool-down for each session.
5. Track POAS benchmarks on **Standards**.
6. Review past sessions on **History**.
7. Install as a PWA from your browser for offline access on mobile.

## Data

All workout logs and standard attempts stay on your device. No backend or cloud sync in v1.
