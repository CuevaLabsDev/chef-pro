# lablab.ai Submission — Copy & Paste

**Live demo:** https://chefproai.vercel.app  
**GitHub:** https://github.com/CuevaLabsDev/chef-pro

> **Before judges open the app:** Production login failed in smoke test (demo users may be missing). Run `npx prisma migrate deploy && npm run db:seed` against your Vercel `DATABASE_URL` (use direct Postgres URL, not pooler, if seed fails). See [`SMOKE-TEST.md`](SMOKE-TEST.md).

---

## Project title

```
ChefPro — AI-Assisted Food Service Operations
```

## Short description (≤255 characters)

```
ChefPro digitizes campus food ops: tastings, menu signage, daily counts, and compliance. Gemini powers closing-photo review, temperature-log parsing, and an ops AI assistant—with full RBAC and audit trails.
```

## Long description

```
Campus and enterprise food service teams still run tastings, menu signage, counts, and closing checks across spreadsheets, photos, and paper logs. Compliance gaps are caught late, and leadership lacks a single source of truth across locations and meal periods.

ChefPro is a multi-role operations platform built on Next.js 16, PostgreSQL/Prisma, and Supabase Storage. Chefs capture tastings and photos on mobile-first flows; ops manages campuses, deadlines, and analytics; compliance staff upload closing photos and temperature logs. Gemini analyzes closing images for potential issues managers must review, parses temperature logs into structured data and PDF archives, and powers a scoped Ops AI Assistant with tool access to tastings, packets, and compliance data.

We target multi-location operators (corporate campuses, healthcare, universities) who need regulatory-grade audit trails without slowing kitchen speed. Differentiators: immutable field-level audit log, 3-tier RBAC, AI findings framed as "needs review" not auto-verdicts, and a modular monolith ready to scale.

Stack: Next.js App Router, NextAuth, Prisma 7, Supabase, Gemini API, Recharts. Demo accounts are seeded for every role (see README).

Demo login (password: chefpro123):
- Ops dashboard: ops@chefpro.demo
- Chef tastings: chef@chefpro.demo
- Compliance uploads: fte@chefpro.demo
- AI assistant: Ops → AI Assistant after login as ops@chefpro.demo
```

## Technology & category tags

```
Next.js, Gemini, Food Tech, Operations, Computer Vision, Enterprise SaaS, PostgreSQL, AI Agents
```

## Links

| Field             | Value                                    |
| ----------------- | ---------------------------------------- |
| GitHub Repository | https://github.com/CuevaLabsDev/chef-pro |
| Application URL   | https://chefproai.vercel.app             |

## Assets (upload from `submission/` folder)

| Asset                    | File                                                                      |
| ------------------------ | ------------------------------------------------------------------------- |
| Cover image (16:9)       | `submission/cover.png`                                                    |
| Slide presentation (PDF) | `submission/ChefPro-Slides.pdf`                                           |
| Video (MP4, ≤5 min)      | Record using `submission/VIDEO-SCRIPT.md` → save as `submission/demo.mp4` |
