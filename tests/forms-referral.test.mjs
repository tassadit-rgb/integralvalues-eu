import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { normalizeReferralCode, referralApplyHref } from "../src/lib/referral-code.ts";
test("referral codes are opaque normalized public references",()=>{
  assert.equal(normalizeReferralCode("ref-aabbccddeeff0011"),"REF-AABBCCDDEEFF0011");
  assert.equal(referralApplyHref("REF-AABBCCDDEEFF0011"),"/apply?ref=REF-AABBCCDDEEFF0011");
  for(const invalid of [null,undefined,123,"bad","REF-AABBCCDD&other=1",["REF-AABBCCDDEEFF0011"]]){
    assert.equal(normalizeReferralCode(invalid),null);
    assert.equal(referralApplyHref(invalid),"/apply");
  }
});
test("attribution is validated against registered same-brand code in final transaction",()=>{
  const source=readFileSync(new URL("../src/lib/apply.functions.ts",import.meta.url),"utf8");
  assert.match(source,/SELECT code FROM iv_affiliate_referrers WHERE code=\? AND brand=\? LIMIT 1/);
  assert.match(source,/registered\?\.code\|\|null/);
  assert.doesNotMatch(source,/data\.referral_code\|\|null/);
});
