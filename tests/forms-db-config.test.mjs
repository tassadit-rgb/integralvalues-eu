import test from "node:test";
import assert from "node:assert/strict";
import { formsDbConfig } from "../src/lib/forms-db-config.server.ts";

const explicit={IV_FORMS_DB_HOST:"127.0.0.1",IV_FORMS_DB_USER:"iv_test",IV_FORMS_DB_PASSWORD:"explicit",IV_FORMS_DB_NAME:"iv_test"};
const fallback="mysql://iv_test:p%40ss%3Aword%2B%25@localhost:3307/iv_test";
test("MySQL URL fallback decodes credentials once, with default or explicit port",()=>{
  assert.deepEqual(formsDbConfig({DATABASE_URL:fallback}),{host:"localhost",user:"iv_test",password:"p@ss:word+%",database:"iv_test",port:3307});
  assert.equal(formsDbConfig({DATABASE_URL:"mysql://u:p@localhost/db"}).port,3306);
  assert.equal(formsDbConfig({DATABASE_URL:"mysql://u:p@[::1]:3306/db"}).host,"::1");
});
test("explicit fields take priority; partial or blank fields never fall back",()=>{
  assert.equal(formsDbConfig({...explicit,DATABASE_URL:fallback}).password,"explicit");
  for(const partial of [{IV_FORMS_DB_PORT:"3306"},{IV_FORMS_DB_NAME:""},{IV_FORMS_DB_HOST:"localhost"},{...explicit,IV_FORMS_DB_PORT:""}]){
    assert.throws(()=>formsDbConfig({...partial,DATABASE_URL:fallback}),/^Error: Forms database is not configured$/);
  }
});
test("reject non-MySQL, credentials absent, unsafe URL options, malformed components",()=>{
  for(const url of [
    "postgres://u:p@db.example.test/db", "mysqls://u:p@localhost/db",
    "mysql://u@localhost/db", "mysql://u:@localhost/db", "mysql://:p@localhost/db",
    "mysql://u:secret@localhost/db?ssl=false","mysql://u:secret@localhost/db?",
    "mysql://u:secret@localhost/db#fragment","mysql://u:secret@localhost/db#",
    "mysql://u:p@localhost:0/db","mysql://u:p@localhost:65536/db",
    "mysql://u:%ZZ@localhost/db","mysql://u:%00@localhost/db",
    "mysql://u:p@localhost/db%2Fother","mysql://u:p@localhost/",
    "mysql://u:p@localhost/db/another","mysql://u:p@%6cocalhost/db",
    "mysql://u:p@localhost/db ", "mysql://u:p@localhost/db\\escape",
  ]){
    assert.throws(()=>formsDbConfig({DATABASE_URL:url}),/^Error: Forms database is not configured$/);
  }
});
test("remote MySQL requires verified TLS and hostname; optional local CA still verifies chain",()=>{
  assert.deepEqual(formsDbConfig({DATABASE_URL:"mysql://u:p@mysql.example.test/db"}).ssl,{rejectUnauthorized:true,verifyIdentity:true});
  assert.deepEqual(formsDbConfig({DATABASE_URL:fallback,IV_FORMS_DB_CA:"fixture-ca"}).ssl,{rejectUnauthorized:true,verifyIdentity:false,ca:"fixture-ca"});
  assert.deepEqual(formsDbConfig({...explicit,IV_FORMS_DB_HOST:"mysql.example.test",IV_FORMS_DB_CA:"fixture-ca"}).ssl,{rejectUnauthorized:true,verifyIdentity:true,ca:"fixture-ca"});
});
