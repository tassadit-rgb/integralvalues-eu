// Referral references are public, opaque codes — not identities or credentials.
export function normalizeReferralCode(value:unknown):string|null {
  if(typeof value!=="string") return null;
  const code=value.trim().toUpperCase();
  return /^REF-[A-F0-9]{16}$/.test(code)?code:null;
}
export function referralApplyHref(value:unknown):string {
  const code=normalizeReferralCode(value);
  return code ? "/apply?ref="+encodeURIComponent(code) : "/apply";
}
