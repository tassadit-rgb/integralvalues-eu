import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

export const CONSENT_VERSION = "2026-12-28";
export const BRAND = "integral-values";
export const APPLICATION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
export const ADMIN_TTL_SECONDS = 30 * 60;

export function normalizeEmail(email: string) { return email.trim().toLowerCase(); }
export function token() { return randomBytes(32).toString("hex"); }
export function hashToken(value: string) { return createHash("sha256").update(value).digest("hex"); }
export function referenceCode() { return "IV-" + randomBytes(12).toString("hex").toUpperCase(); }
export function referralCode() { return "REF-" + randomBytes(8).toString("hex").toUpperCase(); }
export function expired(createdAt: string, now = Date.now()) {
  const time = Date.parse(createdAt);
  return !Number.isFinite(time) || time > now || now - time >= APPLICATION_TTL_MS;
}

export function sameOrigin(headers: Headers, expectedOrigin: string) {
  // A browser cross-origin POST must never be permitted even when cookies exist.
  const site = headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return false;
  const origin = headers.get("origin");
  if (origin) return origin === expectedOrigin;
  const referer = headers.get("referer");
  if (referer) {
    try { return new URL(referer).origin === expectedOrigin; } catch { return false; }
  }
  return site === "same-origin";
}

// Password hash format: scrypt:<16-byte salt hex>:<64-byte digest hex>.
// Verify with constant-time comparison. No default administrator credentials.
export function validPassword(password: string, formatted: string) {
  const parts = formatted.split(":");
  if (parts.length !== 3 || parts[0] !== "scrypt" || !/^[a-f0-9]{32}$/i.test(parts[1]) ||
      !/^[a-f0-9]{128}$/i.test(parts[2]) || password.length > 256) return false;
  const actual = scryptSync(password, Buffer.from(parts[1], "hex"), 64);
  return timingSafeEqual(actual, Buffer.from(parts[2], "hex"));
}

const weights = {
  qualification: { licensed: 2, in_certification: 1, none: 0 },
  experience: { "3_plus": 2, "1_3": 1, under_1: 0 },
  insurance: { yes: 2, pending: 1, no: 0 },
  supervision: { yes: 2, unsure: 1, no: 0 },
  solidarity: { yes: 2, discuss: 1, no: 0 },
  ethics: { yes: 2, read_first: 1, no: 0 },
} as const;

// Recompute the existing screening result server-side; never trust a claimed outcome.
export function scoreAnswers(answers: Record<string, string>) {
  if (Object.keys(answers).length !== Object.keys(weights).length) throw new Error("Complete the screening");
  let sum = 0;
  let blocking = false;
  for (const [key, choices] of Object.entries(weights)) {
    const value = answers[key];
    if (!Object.hasOwn(choices, value)) throw new Error("Invalid screening answer");
    const weight = (choices as Record<string, number>)[value];
    sum += weight;
    if (weight === 0) blocking = true;
  }
  return blocking ? "not_eligible" as const : sum === 12 ? "eligible" as const : "conditional" as const;
}

// Exact cross-site origin allowed by deployment configuration; no wildcard,
// path, userinfo, trailing slash or non-HTTPS production origin.
export function allowedOmOrigin(origin: string | null, configured: string | undefined) {
  if (!origin || !configured || origin !== configured) return false;
  try {
    const url = new URL(configured);
    return url.protocol === "https:" && url.origin === configured;
  } catch { return false; }
}
