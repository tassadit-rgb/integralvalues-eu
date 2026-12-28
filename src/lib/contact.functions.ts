import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const ContactSchema = z.object({
  first: z.string().trim().min(1).max(80),
  last: z.string().trim().min(1).max(80),
  email: z.string().trim().email().max(160),
  phone: z.string().trim().max(40).optional().default(""),
  country: z.string().trim().max(80).optional().default(""),
  role: z.string().trim().max(120).optional().default(""),
  interest: z.string().trim().min(1).max(80),
  message: z.string().trim().min(5).max(4000),
});

export const submitContactRequest = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => ContactSchema.extend({ notice: z.literal(true) }).parse(data))
  .handler(async ({ data }) => {
    const { guardFormsRequest } = await import("./forms-request.server");
    const { rateLimit, write, transaction, personForEmail } = await import("./forms-db.server");
    const { normalizeEmail, CONSENT_VERSION, BRAND } = await import("./forms-policy.server");
    const { randomUUID } = await import("node:crypto");
    guardFormsRequest();
    const email = normalizeEmail(data.email);
    await rateLimit("contact-global", "*", 120, 60 * 60 * 1000);
    await rateLimit("contact-email", email, 8, 60 * 60 * 1000);
    try {
      await transaction(async (connection) => {
        const person = await personForEmail(email,connection);
        await write("INSERT INTO iv_contact_requests (id,brand,person_id,first_name,last_name,email,phone,country,role,interest,message,notice_version,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,UTC_TIMESTAMP(3))",
          [randomUUID(),BRAND,person,data.first,data.last,email,data.phone||null,data.country||null,data.role||null,data.interest,data.message,CONSENT_VERSION],connection);
      });
    } catch { throw new Error("Could not save your request. Please try again."); }
    // Success means the request was durably stored, not that an email was sent.
    return { ok: true as const };
  });
