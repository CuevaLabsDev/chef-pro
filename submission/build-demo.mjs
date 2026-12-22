#!/usr/bin/env node
/**
 * Full demo build: ElevenLabs narration → timed screen recording → mux.
 *
 * Add to .env:
 *   ELEVENLABS_API_KEY=...
 *   ELEVENLABS_VOICE_ID=...
 * Optional: ELEVENLABS_MODEL_ID=eleven_multilingual_v2
 *
 * Run: node submission/build-demo.mjs
 *      node submission/build-demo.mjs --skip-record  (reuse silent video)
 *      node submission/build-demo.mjs --force        (regenerate all TTS)
 */
import fs from "fs";
import path from "path";
import { execSync } from "child_process";
import { fileURLToPath, pathToFileURL } from "url";
import { generateNarration } from "./generate-narration.mjs";
import { recordDemo } from "./record-demo.mjs";
import { buildNarrationTrack, muxVideoAudio } from "./mux-demo.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const silentPath = path.join(__dirname, "demo-silent.mp4");
const audioPath = path.join(__dirname, "demo-narration.mp3");
const finalPath = path.join(__dirname, "demo.mp4");

const skipRecord = process.argv.includes("--skip-record");
const force = process.argv.includes("--force");

async function main() {
  console.log("Step 1/3: ElevenLabs narration…");
  const manifest = await generateNarration({ force });

  if (!skipRecord || !fs.existsSync(silentPath)) {
    console.log("\nStep 2/3: Screen recording (timed to narration)…");
    console.log("Ensure dev server is running if using localhost.\n");
    await recordDemo(manifest);
  } else {
    console.log("\nStep 2/3: Skipped (--skip-record, using demo-silent.mp4)\n");
  }

  console.log("Step 3/3: Muxing audio + video…");
  buildNarrationTrack(manifest, audioPath);
  muxVideoAudio(silentPath, audioPath, finalPath);

  const stat = fs.statSync(finalPath);
  const duration = execSync(
    `ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${finalPath}"`,
    { encoding: "utf8" },
  ).trim();
  console.log(
    `\nDone: ${finalPath}\n  ${(stat.size / 1024 / 1024).toFixed(1)} MB · ${Number(duration).toFixed(0)}s with voiceover`,
  );
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
