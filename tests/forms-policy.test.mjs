import test from "node:test";
import assert from "node:assert/strict";
import { scryptSync } from "node:crypto";
import { normalizeEmail, token, hashToken, referralCode, referenceCode, expired, APPLICATION_TTL_MS, sameOrigin, validPassword, scoreAnswers, BRAND, allowedOmOrigin } from "../src/lib/forms-policy.server.ts";

test("normalizes mail addresses but preserves brand-specific consent",()=>{
  assert.equal(normalizeEmail(" USER@Example.TEST "), "user@example.test");
  assert.equal(BRAND,"integral-values");
});
test("private tokens, references, and referrals are random, URL-safe and do not encode an email",()=>{
  const values=Array.from({length:64},()=>token());
  assert.equal(new Set(values).size,64);
  assert.match(values[0],/^[a-f0-9]{64}$/);
  assert.match(hashToken(values[0]),/^[a-f0-9]{64}$/);
  assert.notEqual(hashToken(values[0]),values[0]);
  assert.match(referenceCode(),/^IV-[A-F0-9]{24}$/);
  assert.match(referralCode(),/^REF-[A-F0-9]{16}$/);
});
test("reject token at exact expiration or invalid timestamps",()=>{
  const start=Date.UTC(2026,0,1);
  assert.equal(expired(new Date(start).toISOString(),start+APPLICATION_TTL_MS-1),false);
  assert.equal(expired(new Date(start).toISOString(),start+APPLICATION_TTL_MS),true);
  assert.equal(expired("not a date",start),true);
  assert.equal(expired(new Date(start+1000).toISOString(),start),true);
});
test("same-origin browser POST only, fail closed for absent/forged metadata",()=>{
  const origin="https://example.test";
  assert.equal(sameOrigin(new Headers({origin,"sec-fetch-site":"same-origin"}),origin),true);
  assert.equal(sameOrigin(new Headers({origin:"https://other.test"}),origin),false);
  assert.equal(sameOrigin(new Headers({origin,"sec-fetch-site":"cross-site"}),origin),false);
  assert.equal(sameOrigin(new Headers({referer:origin+"/contact"}),origin),true);
  assert.equal(sameOrigin(new Headers({referer:"https://example.test.evil.test/contact"}),origin),false);
  assert.equal(sameOrigin(new Headers(),origin),false);
});
test("administrator credentials use salted scrypt and fail closed for malformed hashes",()=>{
  const salt=Buffer.alloc(16,3); const password="example-test-only-credential";
  const hash="scrypt:"+salt.toString("hex")+":"+scryptSync(password,salt,64).toString("hex");
  assert.equal(validPassword(password,hash),true);
  assert.equal(validPassword("incorrect",hash),false);
  assert.equal(validPassword(password,""),false);
  assert.equal(validPassword(password,"plaintext:"+password),false);
  assert.equal(validPassword(password,"scrypt:ab:cd"),false);
});
test("server recomputes screening, cannot bypass by incomplete or invalid answers",()=>{
  const input={qualification:"licensed",experience:"3_plus",insurance:"yes",supervision:"yes",solidarity:"yes",ethics:"yes"};
  assert.equal(scoreAnswers(input),"eligible");
  assert.equal(scoreAnswers({...input,insurance:"pending"}),"conditional");
  assert.equal(scoreAnswers({...input,insurance:"no"}),"not_eligible");
  assert.throws(()=>scoreAnswers({...input,qualification:"fake"}));
  assert.throws(()=>scoreAnswers({qualification:"licensed"}));
});

test("allows only exact configured HTTPS OM origin",()=>{
  assert.equal(allowedOmOrigin("https://om.academy","https://om.academy"),true);
  assert.equal(allowedOmOrigin("https://www.om.academy","https://om.academy"),false);
  assert.equal(allowedOmOrigin("https://om.academy.evil.test","https://om.academy"),false);
  assert.equal(allowedOmOrigin("https://om.academy/path","https://om.academy/path"),false);
  assert.equal(allowedOmOrigin("http://om.academy","http://om.academy"),false);
  assert.equal(allowedOmOrigin(null,"https://om.academy"),false);
  assert.equal(allowedOmOrigin("https://om.academy",undefined),false);
});
