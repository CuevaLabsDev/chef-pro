import fs from "fs";
import path from "path";
import { requireEnv } from "./lib/load-env.mjs";

const API_BASE = "https://api.elevenlabs.io/v1";

export async function synthesizeSpeech(text, outputPath) {
  const apiKey = requireEnv("ELEVENLABS_API_KEY");
  const voiceId = requireEnv("ELEVENLABS_VOICE_ID");
  const modelId = process.env.ELEVENLABS_MODEL_ID?.trim() || "eleven_multilingual_v2";

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });

  const res = await fetch(`${API_BASE}/text-to-speech/${voiceId}`, {
    method: "POST",
    headers: {
      "xi-api-key": apiKey,
      "Content-Type": "application/json",
      Accept: "audio/mpeg",
    },
    body: JSON.stringify({
      text,
      model_id: modelId,
      voice_settings: {
        stability: 0.45,
        similarity_boost: 0.8,
        style: 0.2,
        use_speaker_boost: true,
      },
    }),
  });

  if (!res.ok) {
    const errBody = await res.text();
    if (res.status === 401) {
      throw new Error(
        `ElevenLabs TTS failed (401 invalid API key). Run: node submission/verify-elevenlabs.mjs\n${errBody}`,
      );
    }
    throw new Error(`ElevenLabs TTS failed (${res.status}): ${errBody}`);
  }

  const buffer = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(outputPath, buffer);
  return outputPath;
}
