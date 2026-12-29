import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { parseNetworkInterest, type NetworkInterest } from "./network-interest";

const lookupSchema = z.object({
  reference_code: z.string().trim().min(4).max(40),
  email: z.string().trim().email().max(255),
});

export type ApplicationStatus = {
  reference_code: string;
  full_name: string;
  status: string;
  network_interest:NetworkInterest|null;
  status_note: string | null;
  created_at: string;
  updated_at: string;
};

export const lookupApplicationStatus = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => lookupSchema.parse(input))
  .handler(async ({ data }): Promise<ApplicationStatus | null> => {
    const { guardFormsRequest } = await import("./forms-request.server");
    const { rows, rateLimit } = await import("./forms-db.server");
    const { normalizeEmail, BRAND } = await import("./forms-policy.server");
    guardFormsRequest();
    const email = normalizeEmail(data.email);
    await rateLimit("status-global", "*", 240, 60*60*1000);
    await rateLimit("status-email", email, 20, 60*60*1000);
    const [row] = await rows<Omit<ApplicationStatus,"created_at"|"updated_at"> & {created_at:Date;updated_at:Date}>(
      "SELECT reference_code,full_name,status,status_note,created_at,updated_at,JSON_UNQUOTE(JSON_EXTRACT(screening,'$.network_interest')) AS network_interest FROM iv_affiliate_applications WHERE reference_code=? AND email=? AND brand=? LIMIT 1",
      [data.reference_code.toUpperCase(),email,BRAND]);
    return row ? {...row,network_interest:parseNetworkInterest(row.network_interest),created_at:row.created_at.toISOString(),updated_at:row.updated_at.toISOString()} : null;
  });
