import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { professionalTermsSchema,encodeProfessionalTerms,decodeProfessionalTerms } from "../src/lib/professional-terms.ts";
import { applicationNetwork } from "../src/lib/network-interest.ts";
test("optional collaboration preferences, blank or discuss allowed, nonbinding and strict",()=>{
  assert.equal(professionalTermsSchema.safeParse({}).success,true);
  assert.equal(professionalTermsSchema.safeParse({current_turnover_band:"discuss",target_turnover_band:"none",pro_bono_availability:"not_now"}).success,true);
  const values={current_turnover_band:"25k_50k",target_turnover_band:"10k_25k",investment_amount:"3700",currency:"EUR",pro_bono_availability:"up_to_2"};
  assert.deepEqual(decodeProfessionalTerms(encodeProfessionalTerms(values)),values);
  assert.deepEqual(decodeProfessionalTerms(encodeProfessionalTerms({})),{});
  assert.equal(decodeProfessionalTerms(null),null);
  assert.equal(decodeProfessionalTerms("incorrect"),null);
  assert.equal(decodeProfessionalTerms('{"version":"future","investment_amount":"1","currency":"EUR"}'),null);
});
test("reject malformed fields, missing currencies, direct turnover or unknown extra input",()=>{
  for(const invalid of [{investment_amount:"-1",currency:"EUR"},{investment_amount:"250.50",currency:"EUR"},{investment_amount:"1e6",currency:"USD"},{investment_amount:"1000000000",currency:"EUR"},{investment_amount:"1"},{current_turnover_band:"25k_50k"},{target_turnover_band:"10k_25k"},{currency:"XXX"},{current_turnover_band:"50000",currency:"EUR"},{personal_salary:"3000",currency:"EUR"},{pro_bono_availability:"forced"},{health_data:"private"}]){
    assert.equal(professionalTermsSchema.safeParse(invalid).success,false);
  }
  const screening={qualification:"licensed",professional_terms:encodeProfessionalTerms({investment_amount:"0",currency:"EUR"})};
  const {answers,professionalTermsRaw}=applicationNetwork(screening);
  assert.deepEqual(answers,{qualification:"licensed"});
  assert.equal(decodeProfessionalTerms(professionalTermsRaw)?.investment_amount,"0");
});
test("professional estimates never feed eligibility scoring or public status",()=>{
  const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
  const c=read("src/lib/apply.functions.ts");
  assert.match(c,/professional_terms: professionalTermsSchema.optional\(\)/);
  assert.match(c,/validateApplicationScreening\(data.network_interest,data.screening_track,data.screening,data.screening_outcome,scoreAnswers\)/);
  assert.match(c,/encodeProfessionalTerms\(data.professional_terms\)/);
  assert.doesNotMatch(read("src/lib/affiliate-status.functions.ts"),/professional_terms/);
});
test("affiliate source and metadata omit historic enrolment and supervision fees",()=>{
  const text=readFileSync(new URL("../src/routes/affiliate.tsx",import.meta.url),"utf8");
  assert.doesNotMatch(text,/€\s*(?:2[ ,.]?500|250|200)\b/);
  assert.match(text,/Financial and investment terms are discussed during individual review/);
  assert.match(text,/Applying creates no financial commitment/);
});
