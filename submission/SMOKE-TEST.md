# Production smoke test — https://chefproai.vercel.app

**Date:** 2026-05-18

| Check                    | Result           | Notes                                             |
| ------------------------ | ---------------- | ------------------------------------------------- |
| Site loads               | Pass             | Login page returns 200                            |
| Login `ops@chefpro.demo` | **Fail**         | Stays on `/login` after submit; session empty     |
| `/ops/dashboard`         | N/A without auth | Direct visit → 404 when unauthenticated           |
| Auth API                 | Partial          | `POST /api/auth/callback/credentials` returns 200 |

**Likely cause:** Production database not seeded with demo users, or `DATABASE_URL` / `AUTH_SECRET` mismatch on Vercel.

**Fix before judges test (2 min on Vercel):**

```bash
# With production DATABASE_URL in env:
npx prisma migrate deploy
npm run db:seed
```

Ensure Vercel env includes: `DATABASE_URL`, `AUTH_SECRET`, `NEXTAUTH_URL=https://chefproai.vercel.app`, `GEMINI_API_KEY`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`.

**Submission assets still valid:** slides PDF, cover, demo video (login + attempted flows), README demo section.
