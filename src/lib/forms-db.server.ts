import { createPool, type Pool, type PoolConnection, type ResultSetHeader, type RowDataPacket } from "mysql2/promise";
import { hashToken, BRAND } from "./forms-policy.server";
import { randomUUID } from "node:crypto";

let pool: Pool | undefined;

export function db() {
  if (pool) return pool;
  const host = process.env.IV_FORMS_DB_HOST;
  const user = process.env.IV_FORMS_DB_USER;
  const password = process.env.IV_FORMS_DB_PASSWORD;
  const database = process.env.IV_FORMS_DB_NAME;
  const port = Number(process.env.IV_FORMS_DB_PORT || 3306);
  if (!host || !user || !password || !database || !Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("Forms database is not configured");
  }
  // Prefer Hostinger's same-server MySQL. Any non-loopback DB must use verified TLS.
  const local = ["127.0.0.1", "localhost", "::1"].includes(host);
  const ca = process.env.IV_FORMS_DB_CA;
  // A local server can require caching_sha2_password's encrypted transport.
  // With a locally pinned CA, verify the certificate chain; for remote
  // endpoints also require hostname verification. Never retrieve a public key
  // over unauthenticated transport or disable certificate-chain checking.
  pool = createPool({
    host, user, password, database, port,
    ...((!local || ca) ? { ssl: { rejectUnauthorized: true, verifyIdentity: !local, ...(ca ? {ca} : {}) } } : {}),
    charset: "utf8mb4", timezone: "Z", connectionLimit: 3,
    waitForConnections: true, queueLimit: 20, connectTimeout: 5000,
    multipleStatements: false,
  });
  return pool;
}
type SqlParam = string | number | null | Date;
export type SqlClient = Pool | PoolConnection;

export async function rows<T extends object>(sql: string, values: SqlParam[] = [], client: SqlClient = db()) {
  const [results] = await client.execute<(T & RowDataPacket)[]>(sql, values);
  return results as T[];
}
export async function write(sql: string, values: SqlParam[] = [], client: SqlClient = db()) {
  const [result] = await client.execute<ResultSetHeader>(sql, values);
  return result;
}
export async function transaction<T>(callback: (connection: PoolConnection) => Promise<T>) {
  const connection = await db().getConnection();
  try {
    await connection.beginTransaction();
    const result = await callback(connection);
    await connection.commit();
    return result;
  } catch (error) {
    try { await connection.rollback(); } catch { /* preserve original failure */ }
    throw error;
  } finally { connection.release(); }
}

// A fixed-window database counter is shared across Hostinger worker processes.
// Record a hash rather than a raw email or IP. Fail closed if DB is unavailable.
export async function rateLimit(scope: string, key: string, cap: number, windowMs: number) {
  const bucket = Math.floor(Date.now() / windowMs);
  const digest = hashToken(BRAND + ":" + key);
  const admitted = await transaction(async (client) => {
    await write("INSERT INTO iv_form_rate_limits(scope,key_hash,bucket,attempts) VALUES (?,?,?,1) ON DUPLICATE KEY UPDATE attempts = attempts + 1", [scope,digest,bucket], client);
    const [row] = await rows<{attempts:number}>("SELECT attempts FROM iv_form_rate_limits WHERE scope=? AND key_hash=? AND bucket=?", [scope,digest,bucket], client);
    return !!row && row.attempts <= cap;
  });
  if (!admitted) throw new Error("Too many requests. Please try again later.");
}

// Must be called in the same transaction as the activity being recorded.
// This is a shared CRM address identity, never an assessment/health record.
export async function personForEmail(email:string, client:PoolConnection) {
  await write("INSERT INTO iv_crm_people(id,email,created_at) VALUES (?,?,UTC_TIMESTAMP(3)) ON DUPLICATE KEY UPDATE email=email",
    [randomUUID(),email],client);
  const [person]=await rows<{id:string}>("SELECT id FROM iv_crm_people WHERE email=?",[email],client);
  if (!person) throw new Error("Could not save your request");
  return person.id;
}
