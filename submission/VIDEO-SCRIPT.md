# Demo video script (~2–3 minutes)

**Automated (recommended):** add `ELEVENLABS_API_KEY` and `ELEVENLABS_VOICE_ID` to `.env`, then:

```bash
npm run demo:build
```

Narration text lives in [`narration-segments.mjs`](narration-segments.mjs). Output: `submission/demo.mp4`.

**Manual:** record with QuickTime or Loom using the script below.

| Time      | Say / Do                                                                                                      |
| --------- | ------------------------------------------------------------------------------------------------------------- |
| 0:00–0:20 | "I'm [your name]. ChefPro fixes fragmented food-service operations with AI-assisted compliance."              |
| 0:20–0:50 | Flash slides PDF (problem → solution → tech) — 3–4 slides only                                                |
| 0:50–1:30 | Open https://chefproai.vercel.app → login `chef@chefpro.demo` / `chefpro123` → show tastings / ratings        |
| 1:30–2:00 | Logout → `fte@chefpro.demo` → compliance closing photo or temp log flow                                       |
| 2:00–2:30 | Logout → `ops@chefpro.demo` → dashboard analytics → AI Assistant (ask: "Summarize recent tasting compliance") |
| 2:30–3:00 | "Code is public on GitHub, live on Vercel. Demo accounts in README. Thank you."                               |

**Avoid in recording:** Web Push, Lobster Trap (optional features).
