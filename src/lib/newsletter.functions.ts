import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const subscribeNewsletter = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => z.object({
    email: z.string().trim().email().max(255),
    consent: z.literal(true),
  }).parse(input))
  .handler(async ({ data }) => {
    const { guardFormsRequest } = await import("./forms-request.server");
    const { rateLimit, write, transaction, personForEmail } = await import("./forms-db.server");
    const { normalizeEmail, CONSENT_VERSION, BRAND } = await import("./forms-policy.server");
    const { randomUUID } = await import("node:crypto");
    guardFormsRequest();
    const email = normalizeEmail(data.email);
    await rateLimit("newsletter-global", "*", 200, 60*60*1000);
    await rateLimit("newsletter-email", email, 10, 60*60*1000);
    // Duplicate addresses get the same response, protecting membership privacy.
    // Never silently re-subscribe an opted-out address; administrator must
    // verify renewed consent before changing its status.
    try {
      await transaction(async (connection) => {
        const person = await personForEmail(email,connection);
        await write("INSERT INTO iv_newsletter_subscribers (id,brand,person_id,email,source,consent_version,consent_at,status) VALUES (?,?,?,?,?,?,UTC_TIMESTAMP(3),'subscribed') ON DUPLICATE KEY UPDATE email=email",
          [randomUUID(), BRAND, person, email, "website_footer", CONSENT_VERSION],connection);
      });
    } catch { throw new Error("Subscription could not be completed. Please try again."); }
    return { ok: true as const };
  });
