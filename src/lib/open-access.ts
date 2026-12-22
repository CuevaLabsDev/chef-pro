/**
 * Temporary public demo.
 * Set CHEFPRO_OPEN_ACCESS=false to require the login form again.
 */
export const OPEN_ACCESS_EMAIL = "fte@chefpro.demo";

export function isOpenAccessEnabled() {
  return process.env.CHEFPRO_OPEN_ACCESS !== "false";
}

/** Where an unauthenticated visitor should land. */
export function authEntryPath() {
  return isOpenAccessEnabled() ? "/" : "/login";
}
