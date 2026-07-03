# Flaky Test Analyzer

A lightweight React app to compare multiple Playwright test runs and analyze flaky/failing tests using LangFlow AI.

## Features
- **Multi-file upload** — drag & drop as many `results.json` files as you want
- **Local insights** — parses all reports in-browser and builds a rich AI prompt
- **Cross-build flaky detection** — identifies tests that flip between pass/fail across builds
- **Secure credentials** — API URL and key are saved in your browser only (localStorage)

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:5173`

## Deploy to Vercel

### Option 1: One-click deploy (easiest)
Push this repo to GitHub, then click:

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/YOUR_USERNAME/YOUR_REPO_NAME)

> Replace `YOUR_USERNAME/YOUR_REPO_NAME` with your actual GitHub repo.

### Option 2: CLI deploy (30 seconds)
```bash
npx vercel@latest --prod
```
If it's your first time, a browser window will open for a one-click login.

### Option 3: Drag & drop
1. Run `npm run build`
2. Go to [vercel.com](https://vercel.com)
3. Drag the `dist/` folder onto the dashboard

## Configuration

After deploying, open the site and expand **CONNECTION**:
- Paste your **API Endpoint** (e.g., `http://localhost:7860/api/v1/run/...`)
- Paste your **API Key**

These are saved in your browser's localStorage — no one else can see them.

## Tech Stack
- React 19 + Vite
- No backend required — talks directly to your LangFlow API

---
Footer: **Flaky Test Analyzer**
