import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const createReferral = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => z.object({
    name: z.string().trim().max(100).optional(),
    email: z.string().trim().email().max(255),
    notice: z.literal(true),
  }).parse(input))
  .handler(async ({ data }) => {
    const { guardFormsRequest } = await import("./forms-request.server");
    const { rateLimit, write, transaction, personForEmail } = await import("./forms-db.server");
    const { normalizeEmail, referralCode, CONSENT_VERSION, BRAND } = await import("./forms-policy.server");
    const { randomUUID } = await import("node:crypto");
    guardFormsRequest();
    const email = normalizeEmail(data.email);
    await rateLimit("referral-global", "*", 60, 60*60*1000);
    await rateLimit("referral-email", email, 5, 60*60*1000);
    const code = referralCode();
    await transaction(async (connection) => {
      const person = await personForEmail(email,connection);
      await write("INSERT INTO iv_affiliate_referrers (id,brand,person_id,name,email,code,notice_version,created_at) VALUES (?,?,?,?,?,?,?,UTC_TIMESTAMP(3))",
        [randomUUID(),BRAND,person,data.name||null,email,code,CONSENT_VERSION],connection);
    });
    return { code };
  });
