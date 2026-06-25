# Quadrivium — academia sales CRM

An AI-powered B2B CRM for selling into universities, research labs, and library systems. Built for a hackathon demo: pipeline board, contact directory, and an "AI deal brief" panel that scores leads, drafts outreach emails, and summarizes notes into next steps.

All "AI" logic runs as deterministic JavaScript in the browser — no API keys, no backend, no network calls. Fully offline and 100% reliable for a live demo.

## Stack

- Vite + React 19
- lucide-react for icons
- No backend, no database — state lives in React state, seeded with mock data

## Run locally

```bash
npm install
npm run dev
```

Open the printed local URL (usually `http://localhost:5173`).

## Build

```bash
npm run build
npm run preview
```

## Deploy on Vercel

1. Push this repo to GitHub (see below).
2. Go to [vercel.com/new](https://vercel.com/new) and import the repo.
3. Vercel auto-detects Vite. Leave defaults:
   - **Build command**: `npm run build`
   - **Output directory**: `dist`
4. Click **Deploy**. You'll get a live URL in about a minute.

## Push to GitHub from scratch

```bash
git init
git add .
git commit -m "Quadrivium CRM"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

## Project structure

```
quadrivium-crm/
├── index.html
├── package.json
├── vite.config.js
├── public/
│   ├── favicon.svg
│   └── icons.svg
└── src/
    ├── main.jsx     entry point
    ├── App.jsx      entire app — views, AI logic, components
    └── index.css    minimal global reset
```
