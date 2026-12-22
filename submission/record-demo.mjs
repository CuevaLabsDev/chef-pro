#!/usr/bin/env node
/**
 * Records silent demo video timed to narration segment durations.
 * Output: submission/demo-silent.mp4
 */
import { chromium } from "playwright";
import fs from "fs";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";
import { execSync } from "child_process";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, "demo-video-tmp");
const silentPath = path.join(__dirname, "demo-silent.mp4");
const slidesPath = `file://${path.join(__dirname, "slides.html")}`;

const CANDIDATE_BASES = [
  process.env.DEMO_BASE_URL,
  "https://chefproai.vercel.app",
  "http://localhost:3002",
  "http://localhost:3000",
].filter(Boolean);

const MIN_PAUSE_MS = 1200;
const VISUAL_PAD_MS = 500;

function pauseFor(id, manifest) {
  const seg = manifest?.segments?.find((s) => s.id === id);
  if (!seg) return 4500;
  return Math.max(MIN_PAUSE_MS, seg.durationMs + VISUAL_PAD_MS);
}

async function pause(ms) {
  await new Promise((r) => setTimeout(r, ms));
}

async function pickBaseUrl(page, loginFn) {
  for (const base of CANDIDATE_BASES) {
    const normalized = base.replace(/\/$/, "");
    try {
      const res = await page.goto(`${normalized}/login`, {
        waitUntil: "domcontentloaded",
        timeout: 12000,
      });
      if (!res || res.status() >= 500) continue;
      if (await loginFn(page, normalized, "ops@chefpro.demo")) {
        console.log(`Using base URL: ${normalized}`);
        return normalized;
      }
      console.warn(`Login failed on ${normalized}, trying next…`);
    } catch {
      /* try next */
    }
  }
  throw new Error("No app URL with working demo login (ops@chefpro.demo / chefpro123)");
}

async function slowScroll(page) {
  await page.evaluate(async () => {
    const step = Math.max(200, window.innerHeight * 0.35);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    for (let y = 0; y < max; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 280));
    }
    window.scrollTo(0, 0);
  });
}

async function login(page, baseUrl, email) {
  await page.goto(`${baseUrl}/login`, { waitUntil: "networkidle" });
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill("chefpro123");
  await page.getByRole("button", { name: /Sign In/i }).click();
  try {
    await page.waitForURL((url) => !url.pathname.includes("/login"), { timeout: 25000 });
    return true;
  } catch {
    console.warn(`Login failed for ${email}`);
    return false;
  }
}

async function visit(page, url, manifest, segmentId, scroll = true) {
  await page.goto(url, { waitUntil: "networkidle", timeout: 30000 });
  if (scroll) await slowScroll(page);
  await pause(pauseFor(segmentId, manifest));
}

async function showSlide(page, index, manifest, segmentId) {
  const slides = page.locator(".slide");
  await slides.nth(index).scrollIntoViewIfNeeded();
  await pause(pauseFor(segmentId, manifest));
}

export async function recordDemo(manifest) {
  if (fs.existsSync(outDir)) fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    recordVideo: { dir: outDir, size: { width: 1920, height: 1080 } },
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();

  try {
    // Intro on login branding
    await page.goto(slidesPath, { waitUntil: "networkidle" });
    await page.locator(".slide").nth(1).scrollIntoViewIfNeeded();
    await pause(pauseFor("intro", manifest));

    await page.goto(slidesPath, { waitUntil: "networkidle" });
    await showSlide(page, 0, manifest, "slide-problem");
    await showSlide(page, 1, manifest, "slide-solution");
    await showSlide(page, 2, manifest, "slide-how");
    await showSlide(page, 4, manifest, "slide-tech");

    const baseUrl = await pickBaseUrl(page, login);

    await visit(page, `${baseUrl}/login`, manifest, "login", false);

    if (await login(page, baseUrl, "chef@chefpro.demo")) {
      await visit(page, `${baseUrl}/chef/dashboard`, manifest, "chef-dashboard");
      const tastingLink = page.getByRole("link").filter({ hasText: /tasting|session|today/i }).first();
      if (await tastingLink.isVisible().catch(() => false)) {
        await tastingLink.click();
        await page.waitForLoadState("networkidle");
        await pause(MIN_PAUSE_MS);
      }
      await visit(page, `${baseUrl}/chef/tastings/history`, manifest, "chef-history");
    }

    if (await login(page, baseUrl, "fte@chefpro.demo")) {
      await visit(page, `${baseUrl}/compliance`, manifest, "compliance");
    }

    if (await login(page, baseUrl, "ops@chefpro.demo")) {
      await visit(page, `${baseUrl}/ops/dashboard`, manifest, "ops-dashboard");
      await page.goto(`${baseUrl}/ops/ai-assistant`, { waitUntil: "networkidle" });
      const input = page.getByRole("textbox").last();
      if (await input.isVisible().catch(() => false)) {
        await input.fill("Summarize tasting compliance across locations this week");
        await pause(600);
        const send = page.getByRole("button", { name: /send|submit|ask/i }).first();
        if (await send.isVisible().catch(() => false)) {
          await send.click();
        }
      }
      await pause(pauseFor("ops-ai", manifest));
    }

    await page.goto(slidesPath, { waitUntil: "networkidle" });
    await showSlide(page, 5, manifest, "outro");
  } catch (err) {
    console.error("Recording error:", err.message);
  }

  await context.close();
  await browser.close();

  const webmFiles = fs.readdirSync(outDir).filter((f) => f.endsWith(".webm"));
  if (webmFiles.length === 0) throw new Error("No video recorded");

  const webmPath = path.join(outDir, webmFiles[0]);
  execSync(
    `ffmpeg -y -i "${webmPath}" -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p -movflags +faststart -an "${silentPath}"`,
    { stdio: "inherit" },
  );
  fs.rmSync(outDir, { recursive: true, force: true });

  const duration = execSync(
    `ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${silentPath}"`,
    { encoding: "utf8" },
  ).trim();
  console.log(`Wrote ${silentPath} (${Number(duration).toFixed(0)}s)`);
  return silentPath;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const manifestPath = path.join(__dirname, "narration/manifest.json");
  if (!fs.existsSync(manifestPath)) {
    console.error("Run generate-narration.mjs first, or use build-demo.mjs");
    process.exit(1);
  }
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  recordDemo(manifest).catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
}
