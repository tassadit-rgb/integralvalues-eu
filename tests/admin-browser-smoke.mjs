// CI-only synthetic fixtures, no real contacts, credentials or email send.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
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
