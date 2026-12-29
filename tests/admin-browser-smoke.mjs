// CI-only synthetic fixtures, no real contacts, credentials or email send.
import assert from "node:assert/strict";
import { readFileSync, mkdirSync } from "node:fs";
import { spawn } from "node:child_process";
import { createServer } from "node:https";
import { request } from "node:http";
import { randomBytes, randomUUID, scryptSync } from "node:crypto";
import mysql from "mysql2/promise";
import { chromium } from "/tmp/iv-admin-ci/node_modules/playwright/index.mjs";

const host="127.0.0.1", localPort=3100, httpsPort=3443;
const origin="https://"+host+":"+httpsPort;
const dbConfig={
  host,port:Number(process.env.IV_FORMS_DB_PORT),
  user:process.env.IV_FORMS_DB_USER,password:process.env.IV_FORMS_DB_PASSWORD,database:process.env.IV_FORMS_DB_NAME,
  ssl:{ca:process.env.IV_FORMS_DB_CA,rejectUnauthorized:true,verifyIdentity:false}
};
assert.ok(dbConfig.user==="iv_test"&&dbConfig.database==="iv_test", "Refuse to test on a real database");
const adminEmail="ci-admin@example.test", password=randomBytes(24).toString("base64url");
const salt=randomBytes(16), adminHash="scrypt:"+salt.toString("hex")+":"+scryptSync(password,salt,64).toString("hex");
const id=randomUUID(), person=randomUUID(), applicantEmail="ci-applicant@example.test";
const conn=await mysql.createConnection(dbConfig);
await conn.execute("INSERT INTO iv_crm_people(id,email,created_at) VALUES (?,?,UTC_TIMESTAMP(3))",[person,applicantEmail]);
await conn.execute("INSERT INTO iv_affiliate_applications (id,brand,person_id,reference_code,email,full_name,country,profession,credentials,fields,screening,screening_outcome,referees,consent_version,consent_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,? ,?,?,UTC_TIMESTAMP(3))",
  [id,"integral-values",person,"IV-CI-ADMIN-FIXTURE",applicantEmail,"CI Applicant Fixture","France","Coach","Test credentials","Coaching","{}","eligible","[]","ci-fixture"]);
const child=spawn(process.execPath,[".output/server/index.mjs"],{
  env:{...process.env,PORT:String(localPort),HOST:host,NITRO_PORT:String(localPort),NITRO_HOST:host,NODE_ENV:"production",IV_FORMS_ORIGIN:origin,IV_FORMS_ADMIN_EMAIL:adminEmail,IV_FORMS_ADMIN_PASSWORD_HASH:adminHash},
  stdio:["ignore","pipe","pipe"]
});
const reasons=[];
let serverOutput="";
for(const stream of [child.stdout,child.stderr]) stream.on("data",chunk=>{
  serverOutput+=chunk.toString();
  for(const match of chunk.toString().matchAll(/\[iv-admin-auth\] sign_in_failed:(guard|rate|credentials_config|credential_mismatch|session_insert|cookie)/g)){
    reasons.push(match[1]); console.log("Admin reason:",match[1]);
  }
});
// An isolated loopback HTTPS reverse proxy emulates secure production login;
// certificate is ephemeral. Ignore certificate error only in this test browser.
const proxy=createServer({key:readFileSync("/tmp/iv-admin-proxy.key"),cert:readFileSync("/tmp/iv-admin-proxy.crt")},(req,res)=>{
  const upstream=request({hostname:host,port:localPort,path:req.url,method:req.method,
    headers:{...req.headers,"x-forwarded-proto":"https","x-forwarded-host":req.headers.host}}, remote=>{
    res.writeHead(remote.statusCode??502,remote.headers);remote.pipe(res);
  });
  upstream.on("error",()=>{res.writeHead(502);res.end("Fixture unavailable");});req.pipe(upstream);
});
await new Promise(resolve=>proxy.listen(httpsPort,host,resolve));
const browser=await chromium.launch({headless:true});
let stage="start";
try{
  for(let n=0;n<40;n++){
    try {const response=await fetch("http://"+host+":"+localPort+"/");if(response.ok)break;}catch{}
    await new Promise(resolve=>setTimeout(resolve,250));
  }
  const context=await browser.newContext({ignoreHTTPSErrors:true});
  const page=await context.newPage();
  stage="show unauthenticated login";
  await page.goto(origin+"/admin/applications");
  await page.getByRole("heading",{name:"Administrator sign in"}).waitFor();
  assert.equal(await page.getByText("CI Applicant Fixture",{exact:true}).count(),0);
  stage="wrong password rejected";
  await page.locator("#admin-email").fill(adminEmail);
  await page.locator("#admin-password").fill("invalid");
  await page.getByRole("button",{name:"Sign in",exact:true}).click();
  await page.getByText("Sign in failed. Check your credentials or try again later.",{exact:true}).waitFor();
  assert.equal((await context.cookies()).some(c=>c.name==="__Host-iv_forms_admin"),false);
  assert.ok(reasons.includes("credential_mismatch"), "Expected mismatch reason in server log");
  console.log("Incorrect password rejected; generic client message and fixed server reason");
  stage="valid administrator sign in";
  await page.locator("#admin-password").fill(password);
  await page.getByRole("button",{name:"Sign in",exact:true}).click();
  await page.getByRole("button",{name:"Sign out",exact:true}).waitFor();
  const cookie=(await context.cookies()).find(c=>c.name==="__Host-iv_forms_admin");
  assert.ok(cookie&&cookie.httpOnly&&cookie.secure&&cookie.sameSite==="Strict"&&cookie.path==="/");
  const [active]=await conn.execute("SELECT COUNT(*) AS n FROM iv_admin_sessions WHERE expires_at>UTC_TIMESTAMP(3)");
  assert.equal(Number(active[0].n),1);
  stage="authenticated application list";
  await page.getByRole("heading",{name:"CI Applicant Fixture",exact:true}).waitFor();
  stage="authenticated application update";
  const article=page.locator("article").filter({has:page.getByRole("heading",{name:"CI Applicant Fixture",exact:true})});
  await article.getByRole("combobox").selectOption("in_review");
  await article.getByRole("button",{name:"Save update",exact:true}).click();
  await page.getByText("Application updated.",{exact:true}).waitFor();
  const [updates]=await conn.execute("SELECT status FROM iv_affiliate_applications WHERE id=?",[id]);
  assert.equal(updates[0].status,"in_review");
  console.log("Secure HttpOnly SameSite Strict cookie; session, protected list and update all passed");
  stage="reload retains session";
  await page.reload();
  await page.getByRole("heading",{name:"CI Applicant Fixture",exact:true}).waitFor();
  stage="protected contact request before logout";
  const wait=page.waitForRequest(req=>req.method()==="POST");
  await page.getByRole("button",{name:"Contact inquiries",exact:true}).click();
  const listReq=await wait;
  await page.getByText("No inquiries.",{exact:true}).waitFor();
  stage="logout and session revocation";
  await page.getByRole("button",{name:"Sign out",exact:true}).click();
  await page.getByRole("heading",{name:"Administrator sign in"}).waitFor();
  const [after]=await conn.execute("SELECT COUNT(*) AS n FROM iv_admin_sessions");
  assert.equal(Number(after[0].n),0);
  assert.equal((await context.cookies()).some(c=>c.name==="__Host-iv_forms_admin"),false);
  stage="replay protected list after logout";
  const protectedResponse=await context.request.post(listReq.url(),{
    data:listReq.postData()??undefined,headers:{"origin":origin,"sec-fetch-site":"same-origin","content-type":listReq.headers()["content-type"]??"application/json","x-tsr-serverfn":"true"}
  });
  const denied=await protectedResponse.text();
  assert.ok(!protectedResponse.ok()||/Forbidden|error/i.test(denied));
  assert.equal(denied.includes("CI Applicant Fixture"),false);
  console.log("Logout revoked session; protected request cannot be reused");
  stage="Executive affiliate overview desktop";
  mkdirSync("/tmp/iv-executive-preview",{recursive:true});
  await page.setViewportSize({width:1440,height:1000});
  await page.goto(origin+"/affiliate");
  await page.getByRole("heading",{name:"The Give & Grow Model",exact:true}).waitFor();
  await page.getByText("Invest in yourself. Grow together. Give back.",{exact:true}).waitFor();
  const hero=page.getByTestId("give-grow-hero-image");
  await hero.waitFor({state:"visible"});
  assert.ok(await hero.evaluate(img=>img.complete&&img.naturalWidth>0));
  await page.getByText("01 · Invest in yourself",{exact:true}).waitFor();
  await page.getByText("02 · Grow together",{exact:true}).waitFor();
  await page.getByText("03 · Give back",{exact:true}).waitFor();
  assert.ok((await page.locator("main").innerText()).includes("development investment does not buy assignments or guarantee revenue"));
  await page.evaluate(()=>{document.documentElement.style.scrollBehavior="auto";window.scrollTo(0,0);});
  await page.waitForFunction(()=>window.scrollY===0);
  const cta=page.getByRole("link",{name:"Start my application",exact:true}).first();
  assert.ok((await cta.boundingBox()).y>=0 && (await cta.boundingBox()).y<780);
  await page.screenshot({path:"/tmp/iv-executive-preview/06-give-grow-hero-desktop.png",animations:"disabled"});
  await page.screenshot({path:"/tmp/iv-executive-preview/01-affiliate-desktop.png",animations:"disabled",fullPage:true});
  await page.setViewportSize({width:390,height:844});
  await page.goto(origin+"/affiliate");
  await page.evaluate(()=>{document.documentElement.style.scrollBehavior="auto";window.scrollTo(0,0);});
  await page.waitForFunction(()=>window.scrollY===0);
  await cta.waitFor();
  await hero.waitFor({state:"visible"});
  assert.ok(await hero.evaluate(img=>img.complete&&img.naturalWidth>0));
  const mobileHero=await hero.boundingBox(); assert.ok(mobileHero.width>250 && mobileHero.height>150);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1), "mobile page horizontal overflow");
  assert.ok((await cta.boundingBox()).y>=0 && (await cta.boundingBox()).y<780);
  await page.screenshot({path:"/tmp/iv-executive-preview/07-give-grow-hero-mobile.png",animations:"disabled"});
  await page.screenshot({path:"/tmp/iv-executive-preview/02-affiliate-mobile.png",animations:"disabled",fullPage:true});
  console.log("Give & Grow exact headline/signature, all three steps, responsive hero image and mobile CTA verified");
  await page.getByRole("button",{name:"What is required for certification?",exact:true}).click();
  assert.ok((await page.locator("main").innerText()).includes("Financial and investment terms"));
  assert.ok(!/€\s*(?:2[ ,.]?500|250|200)\b/.test(await page.locator("main").innerText()));
  await page.getByRole("button",{name:"How are financial terms agreed?",exact:true}).click();
  await page.getByText("Applying does not create a financial commitment or guarantee a paid mission or revenue.",{exact:false}).waitFor();
  assert.ok(!/€\s*(?:2[ ,.]?500|250|200)\b/.test(await page.locator("main").innerText()));
  await page.getByRole("button",{name:"How are financial terms agreed?",exact:true}).click();
  stage="Generate a registered synthetic referral";
  await page.locator("#ref_name").fill("CI Referrer Fixture");
  await page.locator("#ref_email").fill("ci-referrer@example.test");
  await page.locator('form').filter({has:page.locator("#ref_email")}).getByRole("checkbox").check();
  await page.getByRole("button",{name:"Get my referral code",exact:true}).click();
  await page.getByText("Your referral code",{exact:true}).waitFor();
  const [referrers]=await conn.execute("SELECT code FROM iv_affiliate_referrers WHERE email=? AND brand='integral-values'",["ci-referrer@example.test"]);
  assert.equal(referrers.length,1);
  const knownCode=referrers[0].code;
  const referralUrl=origin+"/affiliate?ref="+knownCode;
  await page.getByText(referralUrl,{exact:true}).waitFor();
  stage="Fresh referral navigation via both CTAs";
  const recipientContext=await browser.newContext({ignoreHTTPSErrors:true,viewport:{width:390,height:844}});
  const recipient=await recipientContext.newPage();
  await recipient.goto(origin+"/apply");
  await recipient.locator("#apply_email").fill("ci-required-network@example.test");
  await recipient.locator("#consent_start").click();
  await recipient.getByRole("button",{name:"Create my secure link",exact:true}).click();
  await recipient.getByText("Please choose a network.",{exact:true}).waitFor();
  await recipient.goto(referralUrl);
  const referredCtas=recipient.getByRole("link",{name:"Start my application",exact:true});
  assert.equal(await referredCtas.count(),2);
  for(const item of await referredCtas.all())assert.equal(await item.getAttribute("href"),"/apply?ref="+knownCode);
  const campaignUrl=referralUrl+"&network=iv";
  await recipient.goto(campaignUrl);
  for(const item of await referredCtas.all())assert.equal(await item.getAttribute("href"),"/apply?ref="+knownCode+"&network=iv");
  await referredCtas.last().click();
  await recipient.getByRole("heading",{name:"Your application",exact:true}).waitFor();
  assert.equal(new URL(recipient.url()).searchParams.get("ref"),knownCode);
  await recipient.goto(campaignUrl);
  await referredCtas.first().click();
  await recipient.getByRole("heading",{name:"Your application",exact:true}).waitFor();
  assert.equal(new URL(recipient.url()).searchParams.get("ref"),knownCode);
  assert.ok(await recipient.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1), "mobile form horizontal overflow");
  await recipient.screenshot({path:"/tmp/iv-executive-preview/03-apply-mobile.png",animations:"disabled",fullPage:true});
  await recipient.setViewportSize({width:1440,height:1000});
  await recipient.screenshot({path:"/tmp/iv-executive-preview/04-apply-desktop.png",animations:"disabled",fullPage:true});
  await recipient.locator("#apply_email").fill("ci-executive@example.test");
  await recipient.locator("#consent_start").click();
  await recipient.locator("#network-start-iv[data-state=checked]").waitFor();
  await recipient.locator("#network-start-both").click();
  await recipient.getByRole("button",{name:"Create my secure link",exact:true}).click();
  await recipient.getByRole("button",{name:"Open secure link",exact:true}).waitFor();
  const secureLink=await recipient.locator("p").filter({hasText:/\/apply\?token=/}).textContent();
  assert.equal(new URL(secureLink).searchParams.get("ref"),knownCode);
  assert.equal(new URL(secureLink).searchParams.get("network"),"both");
  assert.equal(new URL(secureLink).searchParams.get("source"),"iv");
  stage="Open copied private application link in fresh browser";
  const copiedContext=await browser.newContext({ignoreHTTPSErrors:true,viewport:{width:1440,height:1000}});
  const applicationPage=await copiedContext.newPage();
  await applicationPage.goto(secureLink);
  await applicationPage.getByText("What is your current professional qualification?",{exact:true}).first().waitFor();
  await recipientContext.close();
  console.log("Registered referral, both overview CTAs, and copied private link preserve attribution across fresh browsers");
  stage="Executive screening six answers";
  for(const key of ["qualification-licensed","experience-3_plus","insurance-yes","supervision-yes","solidarity-yes","ethics-yes"]){await applicationPage.locator("#"+key).click();}
  await applicationPage.getByRole("button",{name:"See my screening result",exact:true}).click();
  await applicationPage.getByText("You meet the self-reported preselection criteria.",{exact:true}).waitFor();
  await applicationPage.getByRole("button",{name:"Continue to the application",exact:true}).click();
  stage="Executive profile, referees and consent";
  assert.equal(await applicationPage.locator("#network-final-both").getAttribute("data-state"),"checked");
  for(const [key,value] of Object.entries({full_name:"CI Executive Fixture",country:"France",profession:"Coach",fields:"Leadership",credentials:"Certified coaching and practice experience"})){await applicationPage.locator("#"+key).fill(value);}
  for(let i=0;i<3;i++){for(const [key,value] of Object.entries({name:"Fictional Referee "+i,email:"referee"+i+"@example.test",relationship:"Colleague"})){await applicationPage.locator("#referee_"+i+"_"+key).fill(value);}}
  await applicationPage.locator("#current_turnover_band").selectOption("25k_50k");
  await applicationPage.locator("#target_turnover_band").selectOption("10k_25k");
  await applicationPage.locator("#investment_amount").fill("3700");
  await applicationPage.locator("#pro_bono_availability").selectOption("up_to_2");
  for(const id of ["consent_processing","consent_referees","consent_accuracy"])await applicationPage.locator("#"+id).click();
  await applicationPage.getByRole("button",{name:"Submit application",exact:true}).click();
  await applicationPage.getByText("Select a currency for the professional figures, or leave them blank.",{exact:true}).waitFor();
  await applicationPage.locator("#professional_currency").selectOption("EUR");
  await applicationPage.getByRole("button",{name:"Submit application",exact:true}).click();
  await applicationPage.getByRole("heading",{name:"Application submitted",exact:true}).waitFor();
  const [submitted]=await conn.execute("SELECT reference_code,status,referees,screening,referral_code,consent_version FROM iv_affiliate_applications WHERE email=? AND brand='integral-values'",["ci-executive@example.test"]);
  assert.equal(submitted.length,1);assert.equal(submitted[0].status,"new");assert.equal(submitted[0].referral_code,knownCode);
  assert.equal((typeof submitted[0].referees==="string"?JSON.parse(submitted[0].referees):submitted[0].referees).length,3);
  const storedScreening=typeof submitted[0].screening==="string"?JSON.parse(submitted[0].screening):submitted[0].screening;
  assert.equal(storedScreening.network_interest,"both");
  assert.equal(storedScreening.network_source,"iv");
  assert.equal(storedScreening.screening_track,"iv");assert.equal(storedScreening.screening_version,"iv-practice-v1");
  assert.deepEqual(JSON.parse(storedScreening.professional_terms),{version:"collaboration-intent-v1",current_turnover_band:"25k_50k",target_turnover_band:"10k_25k",investment_amount:"3700",currency:"EUR",pro_bono_availability:"up_to_2"});
  assert.equal(Object.keys(storedScreening).filter(key=>!["network_interest","network_source","screening_track","screening_version","professional_terms"].includes(key)).length,6);
  assert.equal(submitted[0].consent_version,"2026-12-29-collab-intent-v2");
  stage="Executive status lookup";
  await applicationPage.getByRole("link",{name:"Track my application",exact:true}).click();
  await applicationPage.getByRole("heading",{name:"Check your application status",exact:true}).waitFor();
  await applicationPage.evaluate(()=>window.scrollTo(0,0));
  await applicationPage.screenshot({path:"/tmp/iv-executive-preview/05-status-desktop.png",animations:"disabled",fullPage:true});
  await applicationPage.locator("#reference_code").fill(submitted[0].reference_code);
  await applicationPage.locator("#email").fill("ci-executive@example.test");
  await applicationPage.getByRole("button",{name:"Check status",exact:true}).click();
  await applicationPage.getByText("CI Executive Fixture",{exact:true}).waitFor();
  await applicationPage.getByText("Application received",{exact:true}).waitFor();
  assert.equal(await applicationPage.locator('li[aria-current="step"]').count(),1);
  console.log("Executive affiliate desktop/mobile, all six questions, profile, three referees, consent, real MySQL submission with verified referral and status lookup passed");
  stage="Accepted status semantic";
  await conn.execute("UPDATE iv_affiliate_applications SET status='accepted' WHERE reference_code=?",[submitted[0].reference_code]);
  await applicationPage.getByRole("button",{name:"Check status",exact:true}).click();
  await applicationPage.getByText("Affiliation confirmed",{exact:true}).waitFor();
  assert.ok((await applicationPage.locator('li[aria-current="step"]').textContent()).includes("Completed"));
  stage="Reject unregistered but well-formed attribution";
  const forgedContext=await browser.newContext({ignoreHTTPSErrors:true,viewport:{width:1440,height:1000}});
  const forged=await forgedContext.newPage();
  const fakeCode="REF-"+randomBytes(8).toString("hex").toUpperCase();
  assert.notEqual(fakeCode,knownCode);
  await forged.goto(origin+"/apply?network=om&ref="+fakeCode);
  await forged.locator("#network-start-om[data-state=checked]").waitFor();
  await forged.locator("#apply_email").fill("ci-unregistered-ref@example.test");
  await forged.locator("#consent_start").click();
  await forged.getByRole("button",{name:"Create my secure link",exact:true}).click();
  await forged.getByRole("button",{name:"Open secure link",exact:true}).click();
  await forged.getByText("Which area best describes your professional expertise?",{exact:true}).first().waitFor();
  assert.equal(await forged.locator("#insurance-no").count(),0);
  assert.equal(await forged.locator("#supervision-no").count(),0);
  const omAnswers=["om_expertise-education","om_training-practice","om_experience-under_1","om_delivery-teach","om_quality-developing","om_ethics-yes"];
  for(const key of omAnswers)await forged.locator("#"+key).click();
  await forged.getByRole("button",{name:"See my screening result",exact:true}).click();
  await forged.getByText("Ready for individual review.",{exact:true}).waitFor();
  await forged.getByRole("button",{name:"Continue to the application",exact:true}).click();
  await forged.locator("#network-final-om[data-state=checked]").waitFor();
  stage="Switch OM to both: IV must re-screen, then switch to OM-only";
  await forged.locator("#network-final-both").click();
  await forged.getByText("What is your current professional qualification?",{exact:true}).first().waitFor();
  assert.equal(await forged.locator("#om_expertise-education").count(),0);
  for(const key of ["qualification-none","experience-under_1","insurance-no","supervision-no","solidarity-no","ethics-yes"])await forged.locator("#"+key).click();
  await forged.getByRole("button",{name:"See my screening result",exact:true}).click();
  await forged.getByText("Affiliation is not open to you yet.",{exact:true}).waitFor();
  assert.equal(await forged.getByRole("button",{name:"Continue to the application",exact:true}).count(),0);
  await forged.locator("#network-screening-om").click();
  await forged.getByText("Which area best describes your professional expertise?",{exact:true}).first().waitFor();
  assert.equal(await forged.locator("#om_expertise-education").getAttribute("data-state"),"unchecked");
  for(const key of omAnswers)await forged.locator("#"+key).click();
  await forged.getByRole("button",{name:"See my screening result",exact:true}).click();
  await forged.getByRole("button",{name:"Continue to the application",exact:true}).click();
  await forged.locator("#network-final-om[data-state=checked]").waitFor();
  for(const [key,value] of Object.entries({full_name:"CI Unregistered Referral",country:"France",profession:"Educator",fields:"Curriculum design",credentials:"Experience designing professional learning resources"}))await forged.locator("#"+key).fill(value);
  for(let i=0;i<3;i++){for(const [key,value] of Object.entries({name:"Fictional Referee "+i,email:"referee"+i+"@example.test",relationship:"Colleague"}))await forged.locator("#referee_"+i+"_"+key).fill(value);}
  for(const id of ["consent_processing","consent_referees","consent_accuracy"])await forged.locator("#"+id).click();
  await forged.getByRole("button",{name:"Submit application",exact:true}).click();
  await forged.getByRole("heading",{name:"Application submitted",exact:true}).waitFor();
  const [unregistered]=await conn.execute("SELECT referral_code,screening,screening_outcome,reference_code FROM iv_affiliate_applications WHERE email=? AND brand='integral-values'",["ci-unregistered-ref@example.test"]);
  assert.equal(unregistered.length,1);assert.equal(unregistered[0].referral_code,null);
  const omScreening=typeof unregistered[0].screening==="string"?JSON.parse(unregistered[0].screening):unregistered[0].screening;
  assert.equal(omScreening.network_interest,"om");assert.equal(omScreening.network_source,"om");
  assert.equal(omScreening.screening_track,"om");assert.equal(omScreening.screening_version,"om-education-v1");
  assert.deepEqual(JSON.parse(omScreening.professional_terms),{version:"collaboration-intent-v1"});
  assert.equal(unregistered[0].screening_outcome,"conditional");assert.equal(omScreening.om_expertise,"education");assert.equal(omScreening.om_experience,"under_1");assert.equal(omScreening.insurance,undefined);
  await forged.getByRole("link",{name:"Track my application",exact:true}).click();
  await forged.locator("#reference_code").fill(unregistered[0].reference_code);
  await forged.locator("#email").fill("ci-unregistered-ref@example.test");
  await forged.getByRole("button",{name:"Check status",exact:true}).click();
  await forged.getByText("Your OM Academy application is registered for individual review.",{exact:true}).waitFor();
  assert.equal(await forged.getByText("Your qualifications, insurance and practice history are being verified.",{exact:true}).count(),0);
  console.log("OM educator without IV clinical gates reaches individual review; changing track clears previous answers; OM-specific status confirmed");
  await forgedContext.close();
  console.log("Unregistered code cannot claim attribution; valid application still saved");
  stage="Shared intake interest labels visible only in authenticated dashboard";
  await page.setViewportSize({width:1440,height:1000});
  await page.goto(origin+"/admin/applications");
  await page.getByRole("heading",{name:"Administrator sign in"}).waitFor();
  await page.locator("#admin-email").fill(adminEmail);
  await page.locator("#admin-password").fill(password);
  await page.getByRole("button",{name:"Sign in",exact:true}).click();
  for(const [name,label,source] of [["CI Applicant Fixture","Not specified (earlier application)","Not recorded (earlier application)"],["CI Executive Fixture","Both networks","Integral Values campaign"],["CI Unregistered Referral","OM Academy","OM Academy campaign"]]){
    const card=page.locator("article").filter({has:page.getByRole("heading",{name,exact:true})});
    await card.getByTestId("network-interest").waitFor();
    assert.equal((await card.getByTestId("network-interest").textContent()).trim(),label);
    assert.equal((await card.getByTestId("network-source").textContent()).trim(),source);
    assert.equal(await card.getByText("network_interest",{exact:true}).count(),0);
    assert.equal(await card.getByText("screening_track",{exact:true}).count(),0);
    assert.equal(await card.getByText("professional_terms",{exact:true}).count(),0);
    if(name==="CI Executive Fixture"){
      assert.equal((await card.getByTestId("current-turnover").textContent()).trim(),"25,000–49,999 EUR");
      assert.equal((await card.getByTestId("target-turnover").textContent()).trim(),"10,000–24,999 EUR");
      assert.equal((await card.getByTestId("investment-budget").textContent()).trim(),"3700 EUR");
      assert.equal((await card.getByTestId("pro-bono").textContent()).trim(),"Up to 2% of professional time");
    }else{
      assert.equal((await card.getByTestId("current-turnover").textContent()).trim(),"Not provided");
      assert.equal((await card.getByTestId("investment-budget").textContent()).trim(),"Not provided / discuss");
    }
    if(name==="CI Unregistered Referral")assert.ok((await card.getByTestId("screening-track").textContent()).includes("OM Academy education / mentoring"));
  }
  await page.getByRole("button",{name:"Sign out",exact:true}).click();
  await page.getByRole("heading",{name:"Administrator sign in"}).waitFor();
  console.log("Shared intake: campaign attribution, optional professional current/target turnover, investment and pro bono estimates persisted and displayed only in admin; blank OM and legacy records passed");
  stage="Contact validation short inquiry";
  await applicationPage.goto(origin+"/contact");
  await applicationPage.locator("#first").fill("CI");await applicationPage.locator("#last").fill("Contact");
  await applicationPage.locator("#email").fill("ci-short@example.test");await applicationPage.locator("#message").fill("   x  ");
  await applicationPage.locator('[name="notice"]').check();
  await applicationPage.getByRole("button",{name:"Send",exact:true}).click();
  await applicationPage.getByText("Please enter an inquiry of at least five characters.",{exact:true}).waitFor();
  const [short]=await conn.execute("SELECT COUNT(*) AS n FROM iv_contact_requests WHERE email=?",["ci-short@example.test"]);assert.equal(Number(short[0].n),0);
  console.log("Short contact inquiry gets specific validation; no database write");
  await copiedContext.close();
  stage="Local-only Wheel: no account, no network, immediate chart/download";
  const wheelContext=await browser.newContext({ignoreHTTPSErrors:true,acceptDownloads:true,viewport:{width:390,height:844}});
  const wheelPage=await wheelContext.newPage();
  await wheelPage.goto(origin+"/wheel");
  await wheelPage.getByRole("heading",{name:"Your answers stay on this device.",exact:true}).waitFor();
  await wheelPage.waitForLoadState("networkidle");
  assert.equal(await wheelPage.locator('input[type="range"]').count(),8);
  assert.equal(await wheelPage.locator('input[type="email"],input[type="password"],textarea').count(),0);
  assert.equal(await wheelPage.getByRole("button",{name:/save|sign in|sign up/i}).count(),0);
  assert.equal(await wheelPage.getByTestId("wheel-average").textContent(),"5.0");
  assert.ok(await wheelPage.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await wheelPage.screenshot({path:"/tmp/iv-executive-preview/08-wheel-mobile.png",animations:"disabled",fullPage:true});
  const before=await wheelPage.evaluate(()=>({local:localStorage.length,session:sessionStorage.length}));
  const requests=[];
  wheelPage.on("request",r=>requests.push(r.method()));
  await wheelContext.setOffline(true);
  await wheelPage.locator("#wheel-career").focus();
  await wheelPage.locator("#wheel-career").press("End");
  await wheelPage.locator("#wheel-health").focus();
  await wheelPage.locator("#wheel-health").press("Home");
  assert.equal(await wheelPage.getByTestId("wheel-average").textContent(),"5.1");
  assert.equal(await wheelPage.getByTestId("petal-career").getAttribute("data-score"),"10");
  assert.equal(await wheelPage.getByTestId("petal-health").getAttribute("data-score"),"1");
  await wheelPage.locator("main").screenshot({path:"/tmp/iv-executive-preview/09-wheel-color-mobile.png",animations:"disabled"});
  for(const [lang,title,downloadLabel,avg] of [
    ["en","Wheel of Life","Download PDF","5.1"],
    ["fr","Roue de la vie","Télécharger le PDF","5,1"],
    ["ar","عجلة الحياة","تنزيل ملف PDF","5.1"],
  ]){
    await wheelPage.getByTestId("wheel-lang-"+lang).click();
    await wheelPage.getByRole("heading",{name:title,exact:true}).waitFor();
    assert.equal(await wheelPage.locator("main").getAttribute("lang"),lang);
    assert.equal(await wheelPage.locator("main").getAttribute("dir"),lang==="ar"?"rtl":"ltr");
    assert.equal(await wheelPage.getByTestId("wheel-average").textContent(),avg);
    assert.equal(await wheelPage.locator("#wheel-career").inputValue(),"10");
    assert.equal(await wheelPage.locator("#wheel-health").inputValue(),"1");
    assert.equal(await wheelPage.getByTestId("petal-career").getAttribute("data-score"),"10");
    assert.ok(await wheelPage.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    await wheelPage.locator("main").screenshot({path:"/tmp/iv-executive-preview/wheel-"+lang+"-mobile.png",animations:"disabled"});
    const downloadWait=wheelPage.waitForEvent("download");
    await wheelPage.getByRole("button",{name:downloadLabel,exact:true}).click();
    const download=await downloadWait;
    assert.ok(download.suggestedFilename().startsWith("integral-values-wheel-"+lang+"-")&&download.suggestedFilename().endsWith(".pdf"));
    const bytes=readFileSync(await download.path());
    const body=bytes.toString("latin1");
    assert.ok(body.startsWith("%PDF-1.4\n")&&body.endsWith("%%EOF\n"));
    assert.ok(body.includes("/Lang ("+lang+")")&&body.includes("/DCTDecode")&&body.includes("/Count 1"));
    await download.saveAs("/tmp/iv-executive-preview/wheel-"+lang+".pdf");
  }
  await wheelPage.getByTestId("wheel-lang-en").click();
  assert.equal(requests.length,0);
  assert.deepEqual(await wheelPage.evaluate(()=>({local:localStorage.length,session:sessionStorage.length})),before);
  await wheelPage.getByRole("button",{name:"Reset values",exact:true}).click();
  assert.equal(await wheelPage.getByTestId("wheel-average").textContent(),"5.0");
  await wheelPage.locator("#wheel-career").focus();await wheelPage.locator("#wheel-career").press("End");
  await wheelContext.setOffline(false);
  await wheelPage.reload();
  await wheelPage.getByRole("heading",{name:"Your answers stay on this device.",exact:true}).waitFor();
  assert.equal(await wheelPage.locator("#wheel-career").inputValue(),"5");
  assert.equal(await wheelPage.getByTestId("wheel-average").textContent(),"5.0");
  await wheelContext.close();
  console.log("Wheel 8 domains, correct average, offline three-language PDF downloads with retained scores, zero interaction requests/storage and refresh reset verified");
  await context.close();
  assert.ok(!serverOutput.includes(password)&&!serverOutput.includes(adminHash)&&!serverOutput.includes(adminEmail), "No input or confidential values in server logs");
  console.log("Admin browser smoke passed; no credentials or user values in server output");
}catch{
  // Do not dump Playwright call logs, response contents, hashes or captured server logs.
  console.error("Admin smoke failed at stage:",stage,"; safe failure reason codes:",reasons.join(",")||"(none)");
  process.exitCode=1;
}finally{
  await browser.close();child.kill();proxy.close();await conn.end();
}
