import { isIP } from "node:net";

type Env = Record<string, string | undefined>;
const keys = ["IV_FORMS_DB_HOST", "IV_FORMS_DB_PORT", "IV_FORMS_DB_USER", "IV_FORMS_DB_PASSWORD", "IV_FORMS_DB_NAME"] as const;
const fail = (): never => { throw new Error("Forms database is not configured"); };

function validValue(value: string) {
  return value.length > 0 && !/[\x00-\x1f\x7f]/.test(value);
}
function decode(value: string) {
  try { return decodeURIComponent(value); } catch { return fail(); }
}
function hostName(raw: string) {
  const host = raw.replace(/^\[([^\]]+)\]$/, "$1").toLowerCase();
  if (isIP(host)) return host;
  if (host.length > 253 || !host.split(".").every(part => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(part))) return fail();
  return host;
}
function portNumber(raw: string | undefined) {
  if (raw === undefined) return 3306;
  if (!/^\d{1,5}$/.test(raw)) return fail();
  const port = Number(raw);
  if (!Number.isInteger(port) || port < 1 || port > 65535) return fail();
  return port;
}

export function formsDbConfig(env: Env = process.env) {
  let host: string, user: string, password: string, database: string, port: number;
  // Do not silently fall back if even one explicit connection field is present.
  if (keys.some(key => env[key] !== undefined)) {
    host = hostName(env.IV_FORMS_DB_HOST ?? "");
    user = env.IV_FORMS_DB_USER ?? "";
    password = env.IV_FORMS_DB_PASSWORD ?? "";
    database = env.IV_FORMS_DB_NAME ?? "";
    port = portNumber(env.IV_FORMS_DB_PORT);
  } else {
    const raw = env.DATABASE_URL;
    // Only mysql://user:password@host[:port]/database. No query options, fragment,
    // implicit local socket, raw whitespace, or protocol other than MySQL.
    if (!raw || /[\s\x00-\x1f\x7f?#\\]/.test(raw)) return fail();
    const parts = /^mysql:\/\/([^:@/]+):([^@/]+)@(\[[^\]]+\]|[^:/@]+)(?::(\d{1,5}))?\/([^/]+)$/.exec(raw);
    if (!parts) return fail();
    const [, encodedUser, encodedPassword, encodedHost, encodedPort, encodedDatabase] = parts;
    // URL syntax is parsed independently, then each component is decoded exactly
    // once (including percent-encoded credentials), without accepting options.
    try {
      const url = new URL(raw);
      if (url.protocol !== "mysql:" || !url.hostname || url.search || url.hash) return fail();
    } catch { return fail(); }
    host = hostName(encodedHost);
    user = decode(encodedUser);
    password = decode(encodedPassword);
    database = decode(encodedDatabase);
    port = portNumber(encodedPort);
  }
  if (![user, password, database].every(validValue) || !/^[a-zA-Z0-9_$-]+$/.test(database)) return fail();
  // Local MySQL can still require encrypted transport and a pinned CA.
  // Non-loopback endpoints always use verified TLS and hostname validation.
  const local = ["127.0.0.1", "localhost", "::1"].includes(host);
  const ca = env.IV_FORMS_DB_CA;
  const ssl = (!local || ca) ? { rejectUnauthorized: true, verifyIdentity: !local, ...(ca ? {ca} : {}) } : undefined;
  return {host, user, password, database, port, ...(ssl ? {ssl} : {})};
}
