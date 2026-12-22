"use server";

import { redirect } from "next/navigation";
import { signIn } from "@/lib/auth";
import { isOpenAccessEnabled, OPEN_ACCESS_EMAIL } from "@/lib/open-access";

/** Seeded demo password, already published for the public demo accounts. */
const DEMO_PASSWORD = "chefpro123";

export async function enterOpenDemo(): Promise<{ ok: false; error: string } | void> {
  if (!isOpenAccessEnabled()) {
    redirect("/login");
  }

  const destination = await signIn("credentials", {
    email: OPEN_ACCESS_EMAIL,
    password: DEMO_PASSWORD,
    redirect: false,
    redirectTo: "/ops/dashboard",
  });

  if (typeof destination !== "string" || destination.includes("error=")) {
    return {
      ok: false,
      error: "ChefPro couldn't open the demo yet. Give it a moment and try again.",
    };
  }

  redirect("/ops/dashboard");
}
