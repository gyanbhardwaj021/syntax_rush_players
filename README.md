# SYNTAX RUSH

**SYNTAX RUSH** is a competitive syntax-typing trainer built for rookie and intermediate developers. Master coding muscle memory across **6 languages** and **180 progressive levels** while tracking real-time WPM, accuracy, keystroke streaks, rank tiers, and bilingual (English + Hinglish) coaching powered by Groq.

---

## Features

- **6 Language Tracks · 180 Progressive Levels (30 per language)**
  - Ordered progression: **Python → C → C++ → Java → JavaScript → HTML / CSS**
  - Each track scales across **Easy (30s)**, **Moderate (25s)**, and **Hard (20s)** rounds
  - Direct links to official documentation for every language (`docs.python.org`, `cppreference.com`, Oracle Java 21 Docs, MDN Web Docs)
- **Tactile Typing Arena & Live Telemetry**
  - Real-time **WPM**, **Accuracy (%)**, **Streak Multiplier (`1x`–`4x`)**, countdown timer, and character-by-character mistake tracking
  - Tab 2-space indentation matching, Enter newline matching, mobile input fallback, and Web Audio synthesizer sound effects
- **Topic Knowledge & Bilingual Groq AI Coach**
  - Per-level syntax rules and target pattern breakdown from Round 1
  - 5-round telemetry calibration unlocking personalized **Weak Keys**, **Speed vs Accuracy**, and **Micro-Drill** plans
  - Interactive **AI Syntax & Speed Mentor** powered by **Groq** (`llama-3.3-70b-versatile` with automatic available-model fallback) featuring **16 categorized preset questions**, custom Q&A input, formatted markdown/code responses, and **Both / English / Hinglish** language modes
- **7-Tier Competitive Ranking System (`S` to `C`)**
  - Tiers: **`S`** (Grandmaster), **`A+`** (Elite), **`A`** (Pro), **`B+`** (Senior), **`B`** (Builder), **`C+`** (Apprentice), **`C`** (Rookie)
  - Ranked via Rank Points (`RP`) combining total score, best WPM, best accuracy, and cleared levels
- **Dual Soft UI Themes & Cloud Sync**
  - Switch seamlessly between **Light Ceramic** and **Dark Obsidian** Neumorphic Soft UI
  - Local account sign-up/login + Guest mode with optional **Supabase** cloud save and global leaderboard sync

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons
- **Backend / Serverless**: Express (`server.ts` for local/container hosting) + Vercel Serverless Functions (`api/coach.ts`, `api/config.ts`)
- **AI**: Groq Chat Completions API (`GROQ_API_KEY` kept strictly server-side)
- **Database (Optional Cloud Sync)**: Supabase (`@supabase/supabase-js`)

---

## Project Structure

```text
├── api/
│   ├── coach.ts                # Vercel serverless endpoint for Groq AI Coach
│   └── config.ts               # Vercel serverless endpoint exposing public Supabase env config
├── src/
│   ├── components/
│   │   ├── modals/             # PlayerGate, LevelMap, RankRivals, Supabase, AiCoach modals
│   │   ├── ArenaCoachDock.tsx  # Topic Knowledge + 5-round AI Coach telemetry dock
│   │   ├── CodingArena.tsx     # Tactile typing well + mobile input fallback
│   │   ├── CountdownBar.tsx    # Round timer bar
│   │   ├── FormattedCoachText.tsx # Safe markdown/code formatter for AI Coach replies
│   │   ├── HudGrid.tsx         # Live WPM, Accuracy, Streak, and Score cards
│   │   ├── ModeBar.tsx         # 6-language track selector + docs shortcut
│   │   └── TopHeader.tsx       # Navigation header & theme/sound toggles
│   ├── context/
│   │   └── GameContext.tsx     # Game progression, accounts, leaderboard, and theme state
│   ├── data/
│   │   ├── campaigns.ts        # 180 code snippets across 6 languages
│   │   ├── languageMeta.ts     # Language ordering & official documentation links
│   │   └── topicKnowledge.ts   # Concept notes & syntax rules per level
│   ├── hooks/
│   │   ├── useAiCoach.ts       # Telemetry analysis, calibration, & Groq Q&A state
│   │   ├── useArcadeSynth.ts   # Web Audio sound effects
│   │   ├── useSupabaseSync.ts  # Cloud profile upsert & leaderboard queries
│   │   └── useTypingEngine.ts  # Core typing engine, WPM, accuracy, and timer loop
│   ├── styles/
│   │   └── neumorphism.css     # Light Ceramic & Dark Obsidian design tokens
│   ├── types/
│   │   └── game.ts             # TypeScript interfaces & RankTier definitions
│   └── utils/
│       ├── formulas.ts         # WPM, accuracy, streak multiplier, RP, and rank tier formulas
│       └── security.ts         # Callsign normalization & local credential hashing
├── .env.example                # Environment variable template
├── server.ts                   # Express + Vite dev/prod server
└── vercel.json                 # Vercel SPA rewrite & build configuration
```

---

## Local Development Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and fill in your credentials:

```env
# Server-side Groq API key for AI Coach
GROQ_API_KEY="your_groq_api_key"

# Optional: Public Supabase client keys for cloud sync & leaderboard
VITE_SUPABASE_URL="https://your-project.supabase.co"
VITE_SUPABASE_ANON_KEY="your_supabase_anon_key"
```

> Never expose `GROQ_API_KEY` with a `VITE_` prefix. It is read exclusively on the server in `server.ts` and `api/coach.ts`.

### 3. Run the App

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

### 4. Type-Check & Build

```bash
npm run lint
npm run build
```

---

## Supabase Table Setup (Optional Cloud Leaderboard)

Run the following SQL in your **Supabase SQL Editor** to create the `syntax_rush_players` table and policies:

```sql
create table if not exists public.syntax_rush_players (
  username_key text primary key,
  callsign text not null,
  password_hash text not null default '',
  total_score integer not null default 0,
  best_wpm numeric(6,1) not null default 0,
  best_accuracy numeric(5,1) not null default 100.0,
  best_streak integer not null default 0,
  cleared_count integer not null default 0,
  stars_total integer not null default 0,
  rank_rp integer not null default 0,
  progress_json jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.syntax_rush_players enable row level security;

create policy "Public read" on public.syntax_rush_players for select using (true);
create policy "Public insert" on public.syntax_rush_players for insert with check (true);
create policy "Public update" on public.syntax_rush_players for update using (true);
```

---

## Deploying to Vercel

1. Push this repository to GitHub and import it in **Vercel**.
2. Keep the default Vite settings from `vercel.json` (`npm run build`, output directory `dist`).
3. Add the following **Environment Variables** in **Vercel Project Settings**:
   - `GROQ_API_KEY`
   - `VITE_SUPABASE_URL` (optional)
   - `VITE_SUPABASE_ANON_KEY` (optional)
4. Deploy — `/api/coach` and `/api/config` are served automatically as serverless functions while SPA routes rewrite to `/index.html`.
