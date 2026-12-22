#!/usr/bin/env node
/**
 * Push required env vars from .env to Vercel Production (non-interactive).
 * Usage: node scripts/sync-vercel-env.mjs
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

function parseEnvFile(path) {
  const out = {};
  for (const line of readFileSync(path, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    out[key] = val;
  }
  return out;
}

const env = parseEnvFile(resolve(process.cwd(), ".env"));
const productionUrl = process.argv[2] ?? "https://chefproai.vercel.app";

const vars = {
  DATABASE_URL: env.DATABASE_URL,
  AUTH_SECRET: env.AUTH_SECRET,
  NEXTAUTH_URL: productionUrl,
  SUPABASE_URL: env.SUPABASE_URL,
  SUPABASE_SERVICE_ROLE_KEY: env.SUPABASE_SERVICE_ROLE_KEY,
  GOOGLE_AI_API_KEY: env.GOOGLE_AI_API_KEY,
  GEMINI_API_KEY: env.GEMINI_API_KEY || env.GOOGLE_AI_API_KEY,
  VAPID_SUBJECT: env.VAPID_SUBJECT || "mailto:admin@chefpro.app",
};

for (const [name, value] of Object.entries(vars)) {
  if (!value) {
    console.warn(`skip ${name} (empty in .env)`);
    continue;
  }
  console.log(`sync ${name} → production`);
  execFileSync(
    "vercel",
    ["env", "add", name, "production", "--value", value, "--force", "--yes", "--sensitive"],
    { stdio: "inherit", cwd: process.cwd() }
  );
}

console.log("Done. Redeploy production: vercel --prod");
