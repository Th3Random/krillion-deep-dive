# Krillion — The Deep Dive

A rarest-answer ocean-dive trivia game built for **Cloudflare Pages**, **Pages Functions**, **Cloudflare D1**, and **Workers AI** (with a zero-key Wikidata / Wiktionary fallback).

- **6 themed packs & 42 handcrafted prompts** (25+ tiered answers each)
- **Daily Dive**, **Classic Dive**, **Endless Descent**, and **Themed Pack** modes
- **Dynamic crowd rarity** powered by Bayesian smoothing over real D1 player submissions
- **Open-ended AI judging** via Cloudflare Workers AI (`@cf/google/gemma-4-26b-a4b-it` with Llama fallback) cached permanently in D1 so repeat answers cost **0 Neurons**
- **Animated bathymetry UI** across all 5 ocean zones (`Sunlight` → `Hadal Trench`) + procedural Web Audio effects

---

## Deploy in 4 Browser Clicks (Zero Downloads)

1. **Connect GitHub to Cloudflare Pages**
   - Open [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
   - Select **`Th3Random/krillion-deep-dive`**.
   - Build settings:
     - **Framework preset:** `None`
     - **Build command:** *(leave blank)*
     - **Build output directory:** `public`
   - Click **Save and Deploy**.

2. **Create the D1 Database**
   - In Cloudflare Dashboard → **Storage & Databases** → **D1 SQL Database** → **Create**.
   - Name it **`krillion-db`** and click **Create**.
   - *(Optional)* Open **Console** and run `migrations/0001_init.sql` — the app also auto-creates all tables on first request once bound!

3. **Attach Bindings**
   - Open your Pages project → **Settings** → **Bindings** → **Add**:
     1. **D1 database** — Variable name: `DB` → select **`krillion-db`**
     2. **Workers AI** — Variable name: `AI`
   - Save both for **Production** (and **Preview** if desired).

4. **Redeploy & Verify**
   - Open **Deployments** → click **`⋯`** on your latest deployment → **Retry deployment**.
   - Visit `https://<your-project>.pages.dev/api/health` and confirm:
     ```json
     { "ok": true, "dbBound": true, "dbReady": true, "aiBound": true }
     ```

*(The game also runs gracefully even before `DB` or `AI` are attached, using the curated answer bank and zero-key open web verification.)*

---

## Project Structure

```text
├── public/                 # Static frontend (Output directory in Pages)
│   ├── index.html          # Dive Deck, Packs, Active Dive, Summary, Leaderboard, Log
│   ├── styles.css          # Bathymetry design system & responsive layouts
│   ├── app.js              # Game loop, 25s timer, API calls, share grid, local log
│   ├── oceanCanvas.js      # Full-viewport animated ocean depth canvas
│   └── audio.js            # Procedural Web Audio sonar & tier chords
├── functions/api/          # Cloudflare Pages Functions (Workers runtime)
│   ├── health.js           # GET  /api/health
│   ├── meta.js             # GET  /api/meta
│   ├── dive.js             # POST /api/dive
│   ├── dive/next.js        # POST /api/dive/next
│   ├── judge.js            # POST /api/judge
│   └── leaderboard.js      # GET / POST /api/leaderboard
├── shared/                 # Pure ES modules shared across functions & tests
│   ├── prompts.js          # 6 packs, 42 prompts, Daily Dive generator
│   ├── matcher.js          # Normalization, typo tolerance, Bayesian rarity blender
│   ├── verifiers.js        # Workers AI + Wiktionary/Datamuse/Wikidata fallbacks
│   └── db.js               # D1 auto-schema & atomic batch helpers
├── migrations/0001_init.sql
├── tests/verify.mjs        # Automated test suite (Node 22, zero dependencies)
└── wrangler.toml
```

## Run Tests Locally

```bash
node tests/verify.mjs
```
