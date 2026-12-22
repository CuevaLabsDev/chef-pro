import { handleSchedule } from "@vercel/schedules";
import { metric } from "@vercel/functions";
import pg from "pg";

export const POST = handleSchedule(async (metadata) => {
  const startedAt = performance.now();
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    metric("supabase.keep_alive", 1, { outcome: "error" });
    metric("supabase.keep_alive.duration_ms", performance.now() - startedAt);
    throw new Error("DATABASE_URL is not set");
  }

  const client = new pg.Client({
    connectionString,
    connectionTimeoutMillis: 10_000,
  });

  try {
    await client.connect();
    await client.query("SELECT 1");
    metric("supabase.keep_alive", 1, { outcome: "success" });
    console.log(
      `supabase-keep-alive ${metadata.executionId} queried Postgres at ${metadata.scheduledAt.toISOString()}`
    );
  } catch (error) {
    metric("supabase.keep_alive", 1, { outcome: "error" });
    throw error;
  } finally {
    await client.end().catch(() => undefined);
    metric("supabase.keep_alive.duration_ms", performance.now() - startedAt);
  }
});
