export const SERVICE_DOWN =
  "The site can't reach its database right now, so this isn't a problem with your details. Please try again in a few minutes.";

/**
 * True when the auth server couldn't be reached (including a paused
 * Supabase project), as opposed to it answering "no" to what the person typed.
 */
export function isServiceDown(error: { name?: string; status?: number } | null | undefined): boolean {
  if (!error) return false;
  if (error.name === "AuthRetryableFetchError" || error.name === "AuthUnknownError") return true;
  // 540 is Supabase's "project paused". A plain 500 is left out: the auth server also
  // sends it when an email fails, which only happens for accounts that exist.
  return error.status === 540;
}
