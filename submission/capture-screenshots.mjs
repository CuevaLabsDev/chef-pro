#!/usr/bin/env node
/**
 * Capture app screenshots for slide deck.
 * Run: node submission/capture-screenshots.mjs
 */
import { chromium } from "playwright";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const shotsDir = path.join(__dirname, "screenshots");

const CANDIDATE_BASES = [
  process.env.DEMO_BASE_URL,
  "http://localhost:3002",
  "http://localhost:3000",
  "https://chefproai.vercel.app",
].filter(Boolean);

const CAPTURES = [
  { file: "01-login.png", path: "/login", auth: null },
  { file: "02-chef-dashboard.png", path: "/chef/dashboard", auth: "chef@chefpro.demo" },
  { file: "03-chef-tasting.png", path: "/chef/tastings/history", auth: "chef@chefpro.demo" },
  { file: "04-compliance.png", path: "/compliance", auth: "fte@chefpro.demo" },
  { file: "05-ops-dashboard.png", path: "/ops/dashboard", auth: "ops@chefpro.demo" },
  { file: "06-ops-ai.png", path: "/ops/ai-assistant", auth: "ops@chefpro.demo" },
];

async function login(page, baseUrl, email) {
  await page.goto(`${baseUrl}/login`, { waitUntil: "networkidle" });
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill("chefpro123");
  await page.getByRole("button", { name: /Sign In/i }).click();
  await page.waitForURL((url) => !url.pathname.includes("/login"), { timeout: 25000 });
  await page.waitForTimeout(1500);
}

async function pickBaseUrl(page) {
  for (const base of CANDIDATE_BASES) {
    const normalized = base.replace(/\/$/, "");
    try {
      const res = await page.goto(`${normalized}/login`, {
        waitUntil: "domcontentloaded",
        timeout: 12000,
      });
      if (!res || res.status() >= 500) continue;
      if (await login(page, normalized, "ops@chefpro.demo")) {
        return normalized;
      }
    } catch {
      /* next */
    }
  }
  throw new Error("No reachable app with demo login. Start: npm run dev");
}

async function main() {
  fs.mkdirSync(shotsDir, { recursive: true });

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();

  const baseUrl = await pickBaseUrl(page);
  console.log(`Capturing from ${baseUrl}`);

  let lastAuth = null;

  for (const shot of CAPTURES) {
    const outPath = path.join(shotsDir, shot.file);
    try {
      if (shot.auth && shot.auth !== lastAuth) {
        await login(page, baseUrl, shot.auth);
        lastAuth = shot.auth;
      } else if (!shot.auth) {
        lastAuth = null;
      }

      await page.goto(`${baseUrl}${shot.path}`, {
        waitUntil: "networkidle",
        timeout: 30000,
      });
      await page.waitForTimeout(2000);

      // Hide toast overlays for cleaner shots
      await page.addStyleTag({
        content: `[data-sonner-toaster], [data-sonner-toast] { display: none !important; }`,
      });

      await page.screenshot({ path: outPath, fullPage: false });
      console.log(`  ✓ ${shot.file}`);
    } catch (err) {
      console.warn(`  ✗ ${shot.file}: ${err.message}`);
    }
  }

  await browser.close();
  console.log(`\nScreenshots saved to submission/screenshots/`);
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
