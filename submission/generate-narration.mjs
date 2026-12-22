#!/usr/bin/env node
/**
 * Generate per-segment MP3 narration via ElevenLabs.
 * Requires ELEVENLABS_API_KEY and ELEVENLABS_VOICE_ID in .env
 */
import fs from "fs";
import path from "path";
import { execSync } from "child_process";
import { fileURLToPath } from "url";
import { NARRATION_SEGMENTS } from "./narration-segments.mjs";
import { synthesizeSpeech } from "./elevenlabs.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, "narration");
const manifestPath = path.join(outDir, "manifest.json");

function probeDurationMs(filePath) {
  const sec = execSync(
    `ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${filePath}"`,
    { encoding: "utf8" },
  ).trim();
  return Math.ceil(Number(sec) * 1000);
}

export async function generateNarration({ force = false } = {}) {
  if (fs.existsSync(outDir) && !force) {
    fs.rmSync(outDir, { recursive: true, force: true });
  }
  fs.mkdirSync(outDir, { recursive: true });

  const segments = [];

  for (let i = 0; i < NARRATION_SEGMENTS.length; i++) {
    const { id, text } = NARRATION_SEGMENTS[i];
    const filePath = path.join(outDir, `${String(i + 1).padStart(2, "0")}-${id}.mp3`);
    console.log(`[${i + 1}/${NARRATION_SEGMENTS.length}] Synthesizing: ${id}`);

    if (!fs.existsSync(filePath) || force) {
      await synthesizeSpeech(text, filePath);
    }

    const durationMs = probeDurationMs(filePath);
    segments.push({ id, text, filePath, durationMs });
    console.log(`  → ${(durationMs / 1000).toFixed(1)}s`);
  }

  const manifest = { generatedAt: new Date().toISOString(), segments };
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
  console.log(`Wrote ${manifestPath}`);
  return manifest;
}

import { pathToFileURL } from "url";

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const force = process.argv.includes("--force");
  generateNarration({ force }).catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
}
