/**
 * Narration segments — order must match recording phases in record-demo.mjs
 */
export const NARRATION_SEGMENTS = [
  {
    id: "intro",
    text: "ChefPro is an AI-assisted food service operations platform for multi-location campuses. It unifies tastings, menu signage, daily counts, and compliance in one place.",
  },
  {
    id: "slide-problem",
    text: "Today, teams juggle spreadsheets, photos, and paper logs. Compliance gaps surface late, and leadership lacks a single view across locations and meal periods.",
  },
  {
    id: "slide-solution",
    text: "ChefPro brings tastings, signage, counts, compliance, and audit trails into one platform—with role-based portals for chefs, operations, and compliance staff.",
  },
  {
    id: "slide-how",
    text: "Chefs capture tastings on mobile. Compliance uploads closing photos and temperature logs. Gemini flags potential issues for manager review, and an Ops AI assistant answers scoped operational questions.",
  },
  {
    id: "slide-tech",
    text: "Built on Next.js, PostgreSQL, and Supabase, with Gemini for vision, log parsing, and tool-calling agents—plus immutable audit logs and three-tier role-based access control.",
  },
  {
    id: "login",
    text: "Judges can try the live demo with seeded accounts. Here is the secure login experience every role uses.",
  },
  {
    id: "chef-dashboard",
    text: "Executive chefs and sous chefs start on a mobile-first dashboard to run daily tasting sessions and track ratings against configurable standards.",
  },
  {
    id: "chef-history",
    text: "Historical tastings show trends by location and meal period, so kitchens can spot patterns before service starts.",
  },
  {
    id: "compliance",
    text: "Compliance staff upload closing photos and temperature logs. AI highlights potential issues that managers review—never auto-rulings.",
  },
  {
    id: "ops-dashboard",
    text: "Operations leadership gets analytics across campuses—compliance summaries, deadlines, and location performance in one dashboard.",
  },
  {
    id: "ops-ai",
    text: "The Ops AI assistant uses Gemini with scoped tools to answer questions about tastings, menu packets, and compliance data—like summarizing weekly tasting compliance.",
  },
  {
    id: "outro",
    text: "ChefPro is open on GitHub, deployed on Vercel, with demo accounts in the readme. Thank you for watching.",
  },
];
