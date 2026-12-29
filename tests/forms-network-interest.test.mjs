import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { NETWORK_INTERESTS, NETWORK_LABELS, parseNetworkInterest, applicationNetwork, campaignSource, APPLICATION_CONSENT_VERSION } from "../src/lib/network-interest.ts";
test("strict network interest enum and bilingual labels",()=>{
  assert.deepEqual(NETWORK_INTERESTS,["iv","om","both"]);
  for(const value of NETWORK_INTERESTS){assert.equal(parseNetworkInterest(value),value);assert.ok(NETWORK_LABELS[value].en&&NETWORK_LABELS[value].fr);}
  for(const value of [null,undefined,123,"OM","all","",["iv"],"iv&ref=bad"]) assert.equal(parseNetworkInterest(value),null);
  assert.ok(APPLICATION_CONSENT_VERSION.length<=32);
});
test("historical rows and new rows separate preference from scoring answers",()=>{
  const answers={qualification:"licensed",experience:"3_plus",insurance:"yes",supervision:"yes",solidarity:"yes",ethics:"yes"};
  assert.deepEqual(applicationNetwork(answers),{networkInterest:null,networkSource:null,screeningTrack:null,screeningVersion:null,professionalTermsRaw:null,answers});
  for(const network_interest of NETWORK_INTERESTS) assert.deepEqual(applicationNetwork({...answers,network_interest}),{networkInterest:network_interest,networkSource:null,screeningTrack:null,screeningVersion:null,professionalTermsRaw:null,answers});
  assert.deepEqual(applicationNetwork({...answers,network_interest:"unrecognized"}),{networkInterest:null,networkSource:null,screeningTrack:null,screeningVersion:null,professionalTermsRaw:null,answers});
  assert.deepEqual(applicationNetwork({...answers,network_interest:"both",network_source:"iv"}),{networkInterest:"both",networkSource:"iv",screeningTrack:null,screeningVersion:null,professionalTermsRaw:null,answers});
  assert.equal(campaignSource(null,"om"),"om");assert.equal(campaignSource("iv","both"),"iv");assert.equal(campaignSource("direct","iv"),"direct");assert.equal(campaignSource(null,null),"direct");
});
test("server requires enum and stores metadata only after scoring six real answers",()=>{
  const c=readFileSync(new URL("../src/lib/apply.functions.ts",import.meta.url),"utf8");
  assert.match(c,/network_interest: z.enum\(NETWORK_INTERESTS\)/);
  assert.match(c,/validateApplicationScreening\(data.network_interest,data.screening_track,data.screening,data.screening_outcome,scoreAnswers\)/);
  assert.match(c,/JSON.stringify\(\{\.\.\.data.screening,\[NETWORK_INTEREST_KEY\]:data.network_interest,\[NETWORK_SOURCE_KEY\]:data.network_source,\[SCREENING_TRACK_KEY\]:track,\[SCREENING_VERSION_KEY\]:SCREENING_VERSIONS\[track\]/);
  assert.match(c,/APPLICATION_CONSENT_VERSION/);
});
