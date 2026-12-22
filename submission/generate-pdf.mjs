#!/usr/bin/env node
/**
 * Generates ChefPro-Slides.pdf from slides.html using Playwright.
 * Run: node submission/generate-pdf.mjs
 */
import { chromium } from "playwright";
import { fileURLToPath } from "url";
import path from "path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const htmlPath = path.join(__dirname, "slides.html");
const pdfPath = path.join(__dirname, "ChefPro-Slides.pdf");

const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(`file://${htmlPath}`, { waitUntil: "networkidle" });
await page.waitForTimeout(500);
await page.pdf({
  path: pdfPath,
  width: "16in",
  height: "9in",
  printBackground: true,
  preferCSSPageSize: true,
});
await browser.close();
console.log(`Wrote ${pdfPath}`);
