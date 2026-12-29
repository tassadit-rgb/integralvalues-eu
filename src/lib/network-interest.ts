export const NETWORK_INTERESTS = ["iv","om","both"] as const;
export type NetworkInterest = typeof NETWORK_INTERESTS[number];
export const NETWORK_LABELS:Record<NetworkInterest,{en:string;fr:string}> = {
  iv:{en:"Integral Values",fr:"Integral Values"},
  om:{en:"OM Academy",fr:"OM Academy"},
  both:{en:"Both networks",fr:"Les deux réseaux"},
};
export const APPLICATION_CONSENT_VERSION = "2026-12-29-network-intake-v1";
export const NETWORK_INTEREST_KEY = "network_interest";
export function parseNetworkInterest(value:unknown):NetworkInterest|null {
  return typeof value==="string" && (NETWORK_INTERESTS as readonly string[]).includes(value) ? value as NetworkInterest : null;
}
export function applicationNetwork(screening:Record<string,string>) {
  const { [NETWORK_INTEREST_KEY]:candidate, ...answers } = screening;
  return {networkInterest:parseNetworkInterest(candidate),answers};
}
