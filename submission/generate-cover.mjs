#!/usr/bin/env node
import { chromium } from "playwright";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });

// Title slide from deck
await page.goto(`file://${path.join(__dirname, "slides.html")}`, { waitUntil: "networkidle" });
await page.locator(".slide-title").scrollIntoViewIfNeeded();
await page.waitForTimeout(500);

await page.screenshot({ path: path.join(__dirname, "cover.png"), type: "png" });
await browser.close();
console.log("Wrote submission/cover.png");
