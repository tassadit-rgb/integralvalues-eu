export const NETWORK_INTERESTS = ["iv","om","both"] as const;
export type NetworkInterest = typeof NETWORK_INTERESTS[number];
export const NETWORK_LABELS:Record<NetworkInterest,{en:string;fr:string}> = {
  iv:{en:"Integral Values",fr:"Integral Values"},
  om:{en:"OM Academy",fr:"OM Academy"},
  both:{en:"Both networks",fr:"Les deux réseaux"},
};
export const APPLICATION_CONSENT_VERSION = "2026-12-29-collab-intent-v2";
export const NETWORK_INTEREST_KEY = "network_interest";
export const NETWORK_SOURCES = ["iv","om","direct"] as const;
export type NetworkSource = typeof NETWORK_SOURCES[number];
export const NETWORK_SOURCE_KEY = "network_source";
export const SOURCE_LABELS:Record<NetworkSource,string> = {iv:"Integral Values campaign",om:"OM Academy campaign",direct:"Direct / unspecified entry"};
export function parseNetworkSource(value:unknown):NetworkSource|null {
  return typeof value==="string" && (NETWORK_SOURCES as readonly string[]).includes(value) ? value as NetworkSource : null;
}
export function campaignSource(source:unknown,network:unknown):NetworkSource {
  return parseNetworkSource(source) ?? (network==="iv" || network==="om" ? network : "direct");
}
export function parseNetworkInterest(value:unknown):NetworkInterest|null {
  return typeof value==="string" && (NETWORK_INTERESTS as readonly string[]).includes(value) ? value as NetworkInterest : null;
}
export function applicationNetwork(screening:Record<string,string>) {
  const { [NETWORK_INTEREST_KEY]:candidate, [NETWORK_SOURCE_KEY]:source, screening_track:track, screening_version:version, professional_terms:professionalTermsRaw, ...answers } = screening;
  return {networkInterest:parseNetworkInterest(candidate),networkSource:parseNetworkSource(source),screeningTrack:track==="iv"||track==="om"?track:null,screeningVersion:typeof version==="string"?version:null,professionalTermsRaw:typeof professionalTermsRaw==="string"?professionalTermsRaw:null,answers};
}
