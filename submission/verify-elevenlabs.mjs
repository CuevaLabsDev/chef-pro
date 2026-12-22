#!/usr/bin/env node
/**
 * Verify ElevenLabs credentials without printing secrets.
 * Run from repo root: node submission/verify-elevenlabs.mjs
 */
import { requireEnv, sanitizeEnvValue } from "./lib/load-env.mjs";

const apiKey = requireEnv("ELEVENLABS_API_KEY");
const voiceId = requireEnv("ELEVENLABS_VOICE_ID");

console.log("Env check:");
console.log(`  ELEVENLABS_API_KEY: set, ${apiKey.length} chars`);
console.log(`  ELEVENLABS_VOICE_ID: ${voiceId.length} chars`);

if (apiKey === voiceId) {
  console.error("\nError: API key and voice ID are identical — use separate values.");
  process.exit(1);
}

if (voiceId.length < 10) {
  console.warn("\nWarning: voice ID looks too short. Copy the ID from the voice page URL or settings.");
}

const res = await fetch("https://api.elevenlabs.io/v1/user", {
  headers: { "xi-api-key": apiKey },
});

if (res.ok) {
  const user = await res.json();
  console.log(`\nAPI key valid (account: ${user.email ?? user.subscription?.tier ?? "ok"}).`);
  process.exit(0);
}

const body = await res.text();
console.error(`\nAPI key rejected (${res.status}): ${body}`);
console.error(`
Fix:
  1. Create a key at https://elevenlabs.io/app/settings/api-keys
  2. In .env at the repo root (not submission/), set:
       ELEVENLABS_API_KEY=your_key_here
     No quotes needed. Do not paste the voice ID here.
  3. Voice ID goes in ELEVENLABS_VOICE_ID (from voice settings / URL)
  4. Re-run: npm run demo:build
`);
process.exit(1);
