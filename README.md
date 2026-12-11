# SYNTAX RUSH

**SYNTAX RUSH** is a competitive syntax-typing trainer built for rookie, intermediate, and pro developers. Build coding muscle memory across **6 languages**, **180 Syntax Topic drills**, **180 LeetCode Skeleton challenges**, and a **Question Bank** with a live compiler output console, skill-tiered timers, and bilingual (English + Hinglish) AI coaching.

---

## Key Features

- **3 Practice Tracks Across 6 Languages (`Python → C → C++ → Java → JavaScript → HTML / CSS`)**
  - **Topics**: 180 progressive syntax drills (30 per language) with curated topic notes
  - **LeetCode**: 180 complete algorithmic skeletons with verified execution output
  - **Q-Bank**: Fresh curated challenge bank with full skeletons and live compiler support
- **3-Stage Skill Onboarding (`Rookie` · `Intermediate` · `Pro`)**
  - **Rookie**: No countdown timer in any track (stress-free syntax practice)
  - **Intermediate**: Countdown timer active in **Topics**; untimed in **LeetCode** and **Q-Bank**
  - **Pro**: Countdown timer active across all practice tracks
- **Live Telemetry & Code Output Panel**
  - Real-time **WPM**, **Accuracy (%)**, **Streak Multiplier (`1x`–`4x`)**, character-level mistake tracking, and Web Audio synthesizer effects
  - Interactive **Code Output Panel** with `/api/run` execution support for Python, C, C++, Java, and browser JS/HTML
- **AI Syntax & Speed Mentor (`/api/coach`)**
  - 5-round telemetry calibration + categorized presets & custom Q&A in **English**, **Hinglish**, or **Both**
- **Soft UI Themes, Maps, Rank Tiers & Cloud Sync**
  - **Light Ceramic** and **Dark Obsidian** Neumorphic Soft UI themes
  - Account sign-up/login, profile switcher, Guest mode, separated track stars, 7-tier ranking (`C` to `S`), and optional **Supabase** cloud leaderboard

---

## Project Structure

```text
├── api/
│   ├── coach.ts                # Serverless Groq AI Coach endpoint
│   ├── config.ts               # Public Supabase client configuration endpoint
│   └── run.ts                  # Serverless code execution fallback endpoint
├── public/
│   └── assets/                 # Static branding & media assets
├── src/
│   ├── components/
│   │   ├── modals/             # AccountProfile, SkillOnboarding, PlayerGate, LevelMap, QuestionBank, RankRivals, Supabase, AiCoach, Notes
│   │   ├── ArenaCoachDock.tsx  # Topic notes & AI Coach telemetry dock
│   │   ├── CodeOutputPanel.tsx # Live runner & output console
│   │   ├── CodingArena.tsx     # Tactile typing arena & mobile fallback
│   │   ├── CountdownBar.tsx    # Skill-aware round timer bar
│   │   ├── MapRankBar.tsx      # Maps & Rank quick dock
│   │   ├── ModeBar.tsx         # Topics / LeetCode / Q-Bank switcher & track controls
│   │   └── TopHeader.tsx       # Branding, account profile button, sound & theme toggles
│   ├── context/
│   │   └── GameContext.tsx     # Global state, accounts, skill stage, progression & cloud sync
│   ├── data/                   # Topic drills, LeetCode skeletons, Question Bank & docs metadata
│   ├── hooks/                  # Typing engine, AI Coach, Web Audio synth, Supabase sync
│   ├── styles/                 # Neumorphic CSS design tokens
│   ├── types/                  # TypeScript types & skill-stage definitions
│   └── utils/                  # Scoring formulas & credential helpers
├── .env.example                # Environment variable template
├── index.html                  # App entry HTML & SEO metadata
├── metadata.json               # Application manifest
├── package.json                # Dependencies & npm scripts
├── server.ts                   # Express + Vite dev/prod server
├── tsconfig.json               # TypeScript compiler configuration
└── vercel.json                 # Vercel deployment & SPA routing rules
```

---

## Local Development

```bash
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:3000` in your browser.

### Verification

```bash
npm run lint
npm run build
```
