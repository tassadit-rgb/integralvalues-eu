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
// Diagnostic branch only: fixed allowlisted reason codes, no input values,
// credentials, exception objects, SQL, tokens, cookies or request metadata.
type SignInFailure = "guard" | "rate" | "credentials_config" | "credential_mismatch" | "session_insert" | "cookie";
function signInFailure(reason: SignInFailure): never {
  console.warn("[iv-admin-auth] sign_in_failed:" + reason);
  throw new Error("Sign in failed");
}
export async function adminSignIn(email: string, password: string) {
  try { guardFormsRequest(); } catch { signInFailure("guard"); }
  try { await rateLimit("admin-login-global", "*", 10, 15*60*1000); } catch { signInFailure("rate"); }
  let conf: ReturnType<typeof credentials>;
  try { conf = credentials(); } catch { signInFailure("credentials_config"); }
  let matches: boolean;
  try { matches = validPassword(password, conf.passwordHash); } catch { signInFailure("credentials_config"); }
  if (!matches || normalizeEmail(email) !== conf.email) signInFailure("credential_mismatch");
  let old: string | undefined;
  let cookie: ReturnType<typeof cookieOptions>;
  try { cookie = cookieOptions(); old = getCookie(cookie.name); } catch { signInFailure("cookie"); }
  const value = token();
  try {
    if (old) await write("DELETE FROM iv_admin_sessions WHERE token_hash=?", [hashToken(old)]);
    await write("INSERT INTO iv_admin_sessions (token_hash,expires_at,credential_version) VALUES (?,?,?)",
      [hashToken(value),new Date(Date.now()+ADMIN_TTL_SECONDS*1000),conf.version]);
  } catch { signInFailure("session_insert"); }
  try { setCookie(cookie.name,value,cookie.options); } catch { signInFailure("cookie"); }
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
