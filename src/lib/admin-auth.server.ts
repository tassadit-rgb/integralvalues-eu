import { getCookie, setCookie, deleteCookie } from "@tanstack/react-start/server";
import { rateLimit, rows, write } from "./forms-db.server";
import { ADMIN_TTL_SECONDS, normalizeEmail, token, hashToken, validPassword, BRAND } from "./forms-policy.server";
import { guardFormsRequest } from "./forms-request.server";

function credentials() {
  const email = process.env.IV_FORMS_ADMIN_EMAIL;
  const passwordHash = process.env.IV_FORMS_ADMIN_PASSWORD_HASH;
  if (!email || !passwordHash || !/^scrypt:[a-f0-9]{32}:[a-f0-9]{128}$/i.test(passwordHash)) {
    throw new Error("Administrator is not configured");
  }
  return { email: normalizeEmail(email), passwordHash, version: hashToken(BRAND + ":" + normalizeEmail(email) + ":" + passwordHash) };
}
function cookieOptions() {
  const secure = process.env.IV_FORMS_ORIGIN?.startsWith("https://") === true;
  if (!secure && process.env.NODE_ENV === "production") throw new Error("Secure origin is required");
  return {name: secure ? "__Host-iv_forms_admin" : "iv_forms_admin_dev",
    options: {httpOnly:true, secure, sameSite:"strict" as const, path:"/", maxAge:ADMIN_TTL_SECONDS}};
}
export async function adminSignIn(email: string, password: string) {
  guardFormsRequest();
  await rateLimit("admin-login-global", "*", 10, 15*60*1000);
  const conf = credentials();
  const matches = validPassword(password, conf.passwordHash);
  if (!matches || normalizeEmail(email) !== conf.email) throw new Error("Invalid sign-in credentials");
  const old = getCookie(cookieOptions().name);
  if (old) await write("DELETE FROM iv_admin_sessions WHERE token_hash=?", [hashToken(old)]);
  const value = token();
  await write("INSERT INTO iv_admin_sessions (token_hash,expires_at,credential_version) VALUES (?,?,?)",
    [hashToken(value),new Date(Date.now()+ADMIN_TTL_SECONDS*1000),conf.version]);
  const {name,options} = cookieOptions();
  setCookie(name,value,options);
}
export async function isAdmin() {
  guardFormsRequest();
  const value = getCookie(cookieOptions().name);
  if (!value || !/^[a-f0-9]{64}$/.test(value)) return false;
  const conf = credentials();
  const [row] = await rows<{token_hash:string}>("SELECT token_hash FROM iv_admin_sessions WHERE token_hash=? AND credential_version=? AND expires_at>UTC_TIMESTAMP(3) LIMIT 1", [hashToken(value),conf.version]);
  return !!row;
}
export async function requireAdmin() {
  if (!(await isAdmin())) throw new Error("Forbidden");
}
export async function adminSignOut() {
  guardFormsRequest();
  const {name,options} = cookieOptions();
  const value = getCookie(name);
  if (value) await write("DELETE FROM iv_admin_sessions WHERE token_hash=?", [hashToken(value)]);
  deleteCookie(name,{path:options.path,secure:options.secure,sameSite:options.sameSite,httpOnly:true});
}
