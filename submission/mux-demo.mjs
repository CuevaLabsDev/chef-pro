#!/usr/bin/env node
import fs from "fs";
import path from "path";
import { execSync } from "child_process";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const GAP_SEC = 0.35;

export function buildNarrationTrack(manifest, outputPath) {
  const listPath = path.join(__dirname, "narration-concat.txt");
  const silencePath = path.join(__dirname, "narration", "_silence.mp3");

  if (!fs.existsSync(silencePath)) {
    execSync(
      `ffmpeg -y -f lavfi -i anullsrc=r=44100:cl=stereo -t ${GAP_SEC} -q:a 9 "${silencePath}"`,
      { stdio: "pipe" },
    );
  }

  const lines = [];
  for (let i = 0; i < manifest.segments.length; i++) {
    lines.push(`file '${manifest.segments[i].filePath.replace(/'/g, "'\\''")}'`);
    if (i < manifest.segments.length - 1) {
      lines.push(`file '${silencePath.replace(/'/g, "'\\''")}'`);
    }
  }
  fs.writeFileSync(listPath, lines.join("\n"));

  execSync(
    `ffmpeg -y -f concat -safe 0 -i "${listPath}" -c:a libmp3lame -q:a 2 "${outputPath}"`,
    { stdio: "inherit" },
  );

  const durationMs = Math.ceil(
    Number(
      execSync(
        `ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${outputPath}"`,
        { encoding: "utf8" },
      ).trim(),
    ) * 1000,
  );

  return durationMs;
}

export function muxVideoAudio(videoPath, audioPath, outputPath) {
  execSync(
    [
      "ffmpeg -y",
      `-i "${videoPath}"`,
      `-i "${audioPath}"`,
      "-c:v copy",
      "-c:a aac -b:a 192k",
      "-map 0:v:0 -map 1:a:0",
      "-shortest",
      "-movflags +faststart",
      `"${outputPath}"`,
    ].join(" "),
    { stdio: "inherit" },
  );
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const manifest = JSON.parse(
    fs.readFileSync(path.join(__dirname, "narration/manifest.json"), "utf8"),
  );
  const audioPath = path.join(__dirname, "demo-narration.mp3");
  buildNarrationTrack(manifest, audioPath);
  muxVideoAudio(
    path.join(__dirname, "demo-silent.mp4"),
    audioPath,
    path.join(__dirname, "demo.mp4"),
  );
}
