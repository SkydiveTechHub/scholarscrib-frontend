// Feature switches the frontend can see. The secrets behind billing and push
// (Paystack, VAPID private key, cron secret) live on the backend only; this
// app just needs to know whether to offer the UI. Both default to off.
//
// Each variable is read with a literal `process.env.NEXT_PUBLIC_…` so Next can
// inline it into client bundles too. Tests pass an env object instead.

type Env = Record<string, string | undefined>;

const publicEnv = (): Env => ({
  NEXT_PUBLIC_BILLING_ENABLED: process.env.NEXT_PUBLIC_BILLING_ENABLED,
  NEXT_PUBLIC_FREE_ACCESS: process.env.NEXT_PUBLIC_FREE_ACCESS,
  NEXT_PUBLIC_PUSH_ENABLED: process.env.NEXT_PUBLIC_PUSH_ENABLED,
  NEXT_PUBLIC_VAPID_PUBLIC_KEY: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY,
});

const on = (value: string | undefined) => value?.trim() === "true";

/**
 * Whether to offer checkout anywhere. The backend still answers 503 when it
 * isn't configured. This is a blunt, app-wide kill switch (e.g. pre-launch,
 * Paystack not wired up yet) — it is NOT the free-access switch, and centers
 * must keep paying even when students are comped. See `isFreeAccess`.
 */
export function isBillingEnabled(env: Env = publicEnv()): boolean {
  return on(env.NEXT_PUBLIC_BILLING_ENABLED);
}

/**
 * Mirrors the backend's `FREE_ACCESS`: every student is comped to Premium, so
 * nothing student-facing should show a price. Centers still pay for plans and
 * AI tokens — this never gates center billing, only student-facing pricing
 * and the center's referral wallet (no student payments means no commission).
 */
export function isFreeAccess(env: Env = publicEnv()): boolean {
  return on(env.NEXT_PUBLIC_FREE_ACCESS);
}

/** Whether to show prices or offer checkout to students: billing must be on and free access off. */
export function isPricingVisible(env: Env = publicEnv()): boolean {
  return isBillingEnabled(env) && !isFreeAccess(env);
}

/** Whether to offer push. Subscribing needs the backend's public VAPID key. */
export function isPushEnabled(env: Env = publicEnv()): boolean {
  return on(env.NEXT_PUBLIC_PUSH_ENABLED) && !!env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim();
}
