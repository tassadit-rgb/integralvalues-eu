import test from "node:test";
import assert from "node:assert/strict";
import { scoreAnswers } from "../src/lib/forms-policy.server.ts";
import { OM_SCREENING_QUESTIONS, scoreOmAnswers, trackForInterest, validateApplicationScreening } from "../src/lib/associate-screening.ts";
const om={om_expertise:"education",om_training:"practice",om_experience:"under_1",om_delivery:"teach",om_quality:"developing",om_ethics:"yes"};
const iv={qualification:"licensed",experience:"3_plus",insurance:"yes",supervision:"yes",solidarity:"yes",ethics:"yes"};
test("OM educator answers are valid manual-review questions without clinical gates",()=>{
  assert.equal(OM_SCREENING_QUESTIONS.length,6);
  assert.equal(scoreOmAnswers(om),"conditional");
  assert.deepEqual(validateApplicationScreening("om","om",om,"conditional",scoreAnswers),{track:"om",outcome:"conditional"});
  for(const value of ["iv","both"])assert.equal(trackForInterest(value),"iv");
  assert.equal(trackForInterest("om"),"om");
});
test("forged, mixed-track, invalid or ineligible submissions fail closed",()=>{
  for(const args of [
    ["both","om",om,"conditional"],
    ["iv","iv",om,"conditional"],
    ["om","om",iv,"eligible"],
    ["om","om",{...om,om_ethics:"fake"},"conditional"],
    ["om","om",{...om,extra:"x"},"conditional"],
    ["om","om",om,"eligible"],
    ["iv","iv",{...iv,insurance:"no"},"not_eligible"],
    ["both","iv",{...iv,solidarity:"no"},"not_eligible"],
  ])assert.throws(()=>validateApplicationScreening(...args,scoreAnswers));
  assert.deepEqual(validateApplicationScreening("both","iv",iv,"eligible",scoreAnswers),{track:"iv",outcome:"eligible"});
});
