// Referral references are public, opaque codes — not identities or credentials.
export function normalizeReferralCode(value:unknown):string|null {
  if(typeof value!=="string") return null;
  const code=value.trim().toUpperCase();
  return /^REF-[A-F0-9]{16}$/.test(code)?code:null;
}
export function referralApplyHref(value:unknown,networkValue?:unknown):string {
  const code=normalizeReferralCode(value),network=networkValue==="iv"||networkValue==="om"||networkValue==="both"?networkValue:null;
  const query=new URLSearchParams();
  if(code)query.set("ref",code);
  if(network)query.set("network",network);
  return query.size ? "/apply?"+query.toString() : "/apply";
}
