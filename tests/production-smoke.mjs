import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { spawn } from "node:child_process";
import mysql from "mysql2/promise";
import {randomUUID} from "node:crypto";

const origin="https://om.example.test";
const host="127.0.0.1";
const dbConfig={
  host,
  port:Number(process.env.IV_FORMS_DB_PORT),
  user:process.env.IV_FORMS_DB_USER,
  password:process.env.IV_FORMS_DB_PASSWORD,
  database:process.env.IV_FORMS_DB_NAME,
  multipleStatements:true,
  ssl:{ca:process.env.IV_FORMS_DB_CA,rejectUnauthorized:true,verifyIdentity:false},
};
assert.ok(dbConfig.user==="iv_test" && dbConfig.database==="iv_test", "Refuse to run smoke tests on a real database");
const setup=await mysql.createConnection(dbConfig);
await setup.query(readFileSync("sql/hostinger-forms.sql","utf8"));
await setup.end();

async function start(port, extra={}) {
  const env={...process.env,...extra,PORT:String(port),HOST:host,NITRO_PORT:String(port),NITRO_HOST:host,IV_OM_CRM_ORIGIN:origin};
  for(const key of Object.keys(env)) if(env[key]===undefined) delete env[key];
  const child=spawn(process.execPath,[".output/server/index.mjs"],{env,stdio:["ignore","pipe","pipe"]});
  let log="";
  child.stdout.on("data",chunk=>log+=chunk);
  child.stderr.on("data",chunk=>log+=chunk);
  const base="http://"+host+":"+port;
  for(let i=0;i<30;i++){
    try {const response=await fetch(base+"/"); if(response.ok)return {child,base,log:()=>log};} catch {}
    if(child.exitCode!==null) break;
    await new Promise(resolve=>setTimeout(resolve,300));
  }
  child.kill();
  throw new Error("Server failed to start: "+log.slice(-3000));
}
function textOf(html) {
  return html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi," ").replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi," ")
    .replace(/<!--.*?-->/gs,"").replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim();
}
async function page(base,path,expected) {
  const res=await fetch(base+path);
  const html=await res.text();
  const text=textOf(html);
  console.log("Route",path,res.status,"title",html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1]||"(none)","text length",text.length);
  assert.equal(res.status,200,path);
  assert.ok(text.includes(expected),"Expected page "+path+" text '"+expected+"'; rendered snippet: "+text.slice(0,800));
}
async function post(base, body, requestOrigin=origin) {
  const res=await fetch(base+"/api/crm/om/newsletter",{
    method:"POST", headers:{Origin:requestOrigin,"Content-Type":"application/json"},
    body:JSON.stringify(body),
  });
  const result=await res.json();
  return {res,result};
}
async function postDemo(base, body, requestOrigin=origin) {
  const res=await fetch(base+"/api/crm/om/demo",{method:"POST",
    headers:{Origin:requestOrigin,"Content-Type":"application/json"},body:JSON.stringify(body)});
  return {res,result:await res.json()};
}
const running=await start(3000);
try{

  const routeFailures=[];
  for(const [path,expected] of [
    ["/contact","Tell us how we can help"],
    ["/apply","Your application"],
    ["/affiliate/status","Check your application status"],
    ["/wheel","Saved assessments are temporarily unavailable"],
  ]){
    try{await page(running.base,path,expected);}
    catch(error){routeFailures.push(path);console.error(String(error));}
  }
  if(!routeFailures.length) console.log("SSR public routes passed");

  const preflight=new Headers({Origin:origin,"Access-Control-Request-Method":"POST","Access-Control-Request-Headers":"content-type"});
  const pre=await fetch(running.base+"/api/crm/om/newsletter",{method:"OPTIONS",headers:preflight});
  assert.equal(pre.status,204);
  assert.equal(pre.headers.get("access-control-allow-origin"),origin);
  assert.equal(pre.headers.get("access-control-allow-credentials"),null);
  const badOrigin=await post(running.base,{email:"test@example.test",locale:"fr",consent:true},"https://other.example.test");
  assert.equal(badOrigin.res.status,403);
  assert.equal(badOrigin.res.headers.get("access-control-allow-origin"),null);
  const badConsent=await post(running.base,{email:"test@example.test",locale:"fr",consent:false});
  assert.equal(badConsent.res.status,400);
  const addr="om-crm-test@example.test";
  const accepted=await post(running.base,{email:addr.toUpperCase(),locale:"fr",consent:true});
  assert.equal(accepted.res.status,200);
  assert.equal(accepted.res.headers.get("access-control-allow-origin"),origin);
  assert.deepEqual(accepted.result,{ok:true});
  const conn=await mysql.createConnection(dbConfig);
  try{
    const [persons]=await conn.execute("SELECT id,email FROM iv_crm_people WHERE email=?",[addr]);
    assert.equal(persons.length,1);
    const person=persons[0].id;
    const [membership]=await conn.execute("SELECT brand,locale,status FROM iv_newsletter_subscribers WHERE person_id=?",[person]);
    assert.deepEqual(membership.map(x=>({brand:x.brand,locale:x.locale,status:x.status})),[{brand:"om",locale:"fr",status:"subscribed"}]);
    await conn.execute("INSERT INTO iv_newsletter_subscribers (id,brand,person_id,email,source,locale,consent_version,consent_at,status) VALUES (?,?,?,?,?,?,?,UTC_TIMESTAMP(3),'subscribed')",[randomUUID(),"integral-values",person,addr,"ci-fixture","en","fixture"]);
    await conn.execute("UPDATE iv_newsletter_subscribers SET status='unsubscribed',unsubscribed_at=UTC_TIMESTAMP(3) WHERE brand='om' AND person_id=?",[person]);
    const repeat=await post(running.base,{email:addr,locale:"ar",consent:true});
    assert.equal(repeat.res.status,200);
    assert.deepEqual(repeat.result,{ok:true});
    const [brands]=await conn.execute("SELECT brand,status FROM iv_newsletter_subscribers WHERE person_id=? ORDER BY brand",[person]);
    assert.deepEqual(brands.map(x=>({brand:x.brand,status:x.status})),[{brand:"integral-values",status:"subscribed"},{brand:"om",status:"unsubscribed"}]);
    const [events]=await conn.execute("SELECT brand,locale FROM iv_newsletter_consent_requests WHERE person_id=? ORDER BY requested_at,id",[person]);
    assert.equal(events.length,2);
    assert.deepEqual(events.map(x=>x.brand),["om","om"]);
    assert.deepEqual(new Set(events.map(x=>x.locale)),new Set(["fr","ar"]));
  } finally {await conn.end();}

  console.log("OM newsletter endpoint: valid/invalid consent, CORS, durable MySQL, independent brand, opt-out preserved, all passed");
  const demoBody={name:"CI Fictional",email:"demo-only@example.test",organization:"Example",sector:"university",message:"Demo information only"};
  const wrongSector=await postDemo(running.base,{...demoBody,sector:"wrong"});
  assert.equal(wrongSector.res.status,400);
  const wrongDemoOrigin=await postDemo(running.base,demoBody,"https://other.example.test");
  assert.equal(wrongDemoOrigin.res.status,403);
  const demoGood=await postDemo(running.base,demoBody);
  assert.equal(demoGood.res.status,200);
  assert.deepEqual(demoGood.result,{ok:true});
  const connDemo=await mysql.createConnection(dbConfig);
  try{
    const [persons]=await connDemo.execute("SELECT id FROM iv_crm_people WHERE email=?",[demoBody.email]);
    assert.equal(persons.length,1);
    const [requests]=await connDemo.execute("SELECT brand,sector,source FROM iv_om_demo_requests WHERE person_id=?",[persons[0].id]);
    assert.deepEqual(requests.map(x=>({brand:x.brand,sector:x.sector,source:x.source})),[{brand:"om",sector:"university",source:"om-demo"}]);
    const [members]=await connDemo.execute("SELECT id FROM iv_newsletter_subscribers WHERE person_id=?",[persons[0].id]);
    assert.equal(members.length,0);
  } finally {await connDemo.end();}
  console.log("OM demo: strict validation, CORS, durable CRM inquiry, zero newsletter subscriptions");
  const notConfigured=await start(3001,{IV_FORMS_DB_NAME:""});
  try {
    const failed=await post(notConfigured.base,{email:"no-db@example.test",locale:"en",consent:true});
    assert.equal(failed.res.status,503);
    assert.deepEqual(failed.result,{ok:false});
    const demoFailed=await postDemo(notConfigured.base,{name:"CI test",email:"demo-fail@example.test",organization:"Example",sector:"individual"});
    assert.equal(demoFailed.res.status,503);
    assert.deepEqual(demoFailed.result,{ok:false});
    console.log("No DB -> 503, no false success");
  } finally {notConfigured.child.kill();console.log(notConfigured.log().slice(-3000));}
  const fallback=await start(3002,{
    IV_FORMS_DB_HOST:undefined, IV_FORMS_DB_PORT:undefined,
    IV_FORMS_DB_NAME:undefined, IV_FORMS_DB_USER:undefined, IV_FORMS_DB_PASSWORD:undefined,
    DATABASE_URL:"mysql://"+encodeURIComponent(dbConfig.user)+":"+encodeURIComponent(dbConfig.password)+"@"+host+":"+dbConfig.port+"/"+encodeURIComponent(dbConfig.database),
  });
  try {
    const email="dsn-fixture@example.test";
    const accepted=await post(fallback.base,{email,locale:"en",consent:true});
    assert.equal(accepted.res.status,200);
    assert.deepEqual(accepted.result,{ok:true});
    const conn=await mysql.createConnection(dbConfig);
    try {
      const [stored]=await conn.execute("SELECT id FROM iv_newsletter_subscribers WHERE brand='om' AND email=?",[email]);
      assert.equal(stored.length,1);
    } finally {await conn.end();}
    console.log("Hostinger DATABASE_URL fallback -> durable MySQL write with verified fixture TLS");
  } finally {fallback.child.kill();console.log(fallback.log().slice(-3000));}
  assert.deepEqual(routeFailures, [], "SSR route regressions remain");
} finally {running.child.kill();console.log(running.log().slice(-5000));}
