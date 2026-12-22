import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
dotenv.config({ path: path.join(root, ".env") });

/** Strip quotes and accidental "Bearer " prefix from .env values */
export function sanitizeEnvValue(raw) {
  if (!raw) return "";
  let value = raw.trim();
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    value = value.slice(1, -1).trim();
  }
  if (value.toLowerCase().startsWith("bearer ")) {
    value = value.slice(7).trim();
  }
  return value;
}

export function requireEnv(name) {
  const value = sanitizeEnvValue(process.env[name]);
  if (!value) {
    throw new Error(
      `Missing ${name} in .env — add your ElevenLabs API key and voice ID, then re-run.`,
    );
  }
  return value;
}
