import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read=(path)=>readFileSync(new URL("../"+path,import.meta.url),"utf8");

test("public forms persist by server function, not Supabase directly",()=>{
  for(const name of ["contact","newsletter","referral","apply","affiliate-status"]){
    const c=read("src/lib/"+name+".functions.ts");
    assert.match(c,/guardFormsRequest\(\)/);
    assert.match(c,/rateLimit\(/);
    assert.doesNotMatch(c,/supabaseAdmin|\.from\(/);
  }
  assert.match(read("src/components/site/newsletter-signup.tsx"),/useServerFn\(subscribeNewsletter\)/);
  assert.match(read("src/routes/contact.tsx"),/useServerFn\(submitContactRequest\)/);
  assert.match(read("src/routes/apply.tsx"),/useServerFn\(submitApplication\)/);
});
test("consent and brands are separate; contact and application cannot set newsletter subscription",()=>{
  const schema=read("sql/hostinger-forms.sql");
  assert.match(schema,/iv_crm_people/);
  assert.match(schema,/UNIQUE KEY iv_newsletter_brand_email\(brand,email\)/);
  const newsletter=read("src/lib/newsletter.functions.ts");
  assert.match(newsletter,/consent: z\.literal\(true\)/);
  assert.match(newsletter,/ON DUPLICATE KEY UPDATE email=email/);
  assert.doesNotMatch(read("src/lib/contact.functions.ts"),/iv_newsletter_subscribers/);
  assert.doesNotMatch(read("src/lib/apply.functions.ts"),/iv_newsletter_subscribers/);
});
test("application uses hashed tokens, transactional submission and brand-specific lookup",()=>{
  const c=read("src/lib/apply.functions.ts");
  assert.match(c,/hashToken\(value\)/);
  assert.match(c,/FOR UPDATE/);
  assert.match(c,/transaction\(async/);
  assert.match(c,/SET submitted_at=UTC_TIMESTAMP\(3\) WHERE id=\? AND brand=\?/);
  assert.match(read("src/lib/affiliate-status.functions.ts"),/WHERE reference_code=\? AND email=\? AND brand=\?/);
});
test("server-side administrator auth is fail closed and scope brand",()=>{
  const auth=read("src/lib/admin-auth.server.ts");
  assert.match(auth,/httpOnly:true/);
  assert.match(auth,/sameSite:"strict"/);
  assert.match(auth,/expires_at>UTC_TIMESTAMP\(3\)/);
  assert.match(auth,/throw new Error\("Forbidden"\)/);
  const funcs=read("src/lib/admin-applications.functions.ts");
  assert.equal((funcs.match(/await requireAdmin\(\)/g)||[]).length,5);
  assert.match(funcs,/iv_contact_requests WHERE brand=\?/);
  assert.match(funcs,/iv_newsletter_subscribers WHERE brand=\?/);
  assert.doesNotMatch(read("src/routes/admin.applications.tsx"),/supabase\.auth/);
});
test("legacy clinical wheel is not silently copied into shared forms database",()=>{
  assert.match(read("src/routes/wheel.tsx"),/VITE_IV_LEGACY_WHEEL_ENABLED === "true"/);
  assert.doesNotMatch(read("sql/hostinger-forms.sql"),/wheel_of_life/);
});
