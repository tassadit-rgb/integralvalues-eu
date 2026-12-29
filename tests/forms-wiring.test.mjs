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
test("Wheel is an anonymous local-only reflection, not a stored clinical record",()=>{
  const wheel=read("src/routes/wheel.tsx");
  assert.match(read("src/lib/wheel-local.ts"),/Your answers stay on this device/);
  assert.match(wheel,/URL.createObjectURL\(blob\)/);
  assert.match(read("src/lib/wheel-local.ts"),/Reset values/);
  assert.doesNotMatch(wheel,/supabase|localStorage|sessionStorage|indexedDB|fetch\(|XMLHttpRequest|sendBeacon|createServerFn|<form|<Textarea|useEffect\(/i);
  const pdf=read("src/lib/wheel-local.ts");
  assert.match(pdf,/application\/pdf/);
  assert.match(pdf,/%PDF-1\.4/);
  assert.doesNotMatch(pdf,/supabase|localStorage|sessionStorage|indexedDB|fetch\(|XMLHttpRequest|sendBeacon|createServerFn|useEffect\(/i);
  assert.doesNotMatch(read("sql/hostinger-forms.sql"),/wheel_of_life/);
});

test("OM newsletter is brand-fixed, write-only, rate-limited with durable consent request",()=>{
  const c=read("src/routes/api/crm/om/newsletter.ts");
  assert.match(c,/OM_BRAND = "om"/);
  assert.match(c,/consent: z\.literal\(true\)/);
  assert.match(c,/locale: z\.enum\(\["en","fr","ar"\]\)/);
  assert.match(read("src/lib/om-crm-http.server.ts"),/allowedOmOrigin\(origin,process\.env\.IV_OM_CRM_ORIGIN\)/);
  assert.match(c,/OPTIONS:/);
  assert.match(c,/transaction\(async/);
  assert.match(c,/iv_newsletter_consent_requests/);
  assert.match(c,/return json\(origin,\{ok:true\},200\)/);
  assert.match(c,/return json\(origin,\{ok:false\},503\)/);
  assert.doesNotMatch(c,/Access-Control-Allow-Credentials|SELECT |supabase|sendEmail\(/);
});

test("OM demo requests are separate brand-fixed correspondence, not newsletter consent",()=>{
  const c=read("src/routes/api/crm/om/demo.ts");
  assert.match(c,/OM_BRAND="om"/);
  assert.match(c,/iv_om_demo_requests/);
  assert.match(c,/transaction\(async/);
  assert.match(c,/personForEmail\(email,client\)/);
  assert.match(c,/omOptions\(request\)/);
  assert.match(c,/requestOrigin\(request\)/);
  assert.match(c,/return json\(origin,\{ok:true\},200\)/);
  assert.doesNotMatch(c,/iv_newsletter|sendEmail|SELECT /);
});

test("affiliate status nested route renders its own component, not landing page",()=>{
  const parent=read("src/routes/affiliate.tsx");
  assert.match(parent,/match\.routeId === "\/affiliate\/status"/);
  assert.match(parent,/if \(showingStatus\) return <Outlet \/>/);
});
