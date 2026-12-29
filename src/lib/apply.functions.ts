import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { normalizeReferralCode } from "./referral-code";
import { professionalTermsSchema, encodeProfessionalTerms, PROFESSIONAL_TERMS_KEY } from "./professional-terms";
import { NETWORK_INTERESTS, NETWORK_INTEREST_KEY, NETWORK_SOURCES, NETWORK_SOURCE_KEY, APPLICATION_CONSENT_VERSION } from "./network-interest";
import { SCREENING_TRACKS, SCREENING_TRACK_KEY, SCREENING_VERSION_KEY, SCREENING_VERSIONS, validateApplicationScreening } from "./associate-screening";

const emailSchema = z.object({
  email: z.string().trim().email().max(255),
  consent: z.literal(true),
});

const tokenSchema = z.object({
  token: z.string().trim().min(10).max(80),
});

const refereeSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(255),
  relationship: z.string().trim().min(2).max(120),
});

const submitSchema = z.object({
  token: z.string().trim().min(10).max(80),
  full_name: z.string().trim().min(2).max(100),
  phone: z.string().trim().max(40).optional().nullable(),
  country: z.string().trim().min(2).max(80),
  profession: z.string().trim().min(2).max(120),
  credentials: z.string().trim().min(10).max(1000),
  fields: z.string().trim().min(3).max(300),
  message: z.string().trim().max(1500).optional().nullable(),
  referral_code: z.string().trim().max(80).optional().nullable(),
  network_interest: z.enum(NETWORK_INTERESTS),
  network_source: z.enum(NETWORK_SOURCES),
  professional_terms: professionalTermsSchema.optional(),
  screening: z.record(z.string().max(40),z.string().max(40)).refine((value)=>Object.keys(value).length===6, "Invalid screening answers"),
  screening_track: z.enum(SCREENING_TRACKS),
  screening_outcome: z.enum(["eligible", "conditional", "not_eligible", "unknown"]),
  consent: z.object({ processing: z.literal(true), referees: z.literal(true), accuracy: z.literal(true) }),
  referees: z.array(refereeSchema).length(3),
});

type SessionRow = { id: string; person_id:string; email: string; confirmed_at: Date | null; submitted_at: Date | null; created_at: Date; };

export const startApplication = createServerFn({ method: "POST" })
  .validator((input: unknown) => emailSchema.parse(input))
  .handler(async ({ data }): Promise<{ token: string }> => {
    const { guardFormsRequest } = await import("./forms-request.server");
    const { rateLimit, write, transaction, personForEmail } = await import("./forms-db.server");
    const { normalizeEmail, token, hashToken, BRAND } = await import("./forms-policy.server");
    const { randomUUID } = await import("node:crypto");
    guardFormsRequest();
    const email = normalizeEmail(data.email);
    await rateLimit("apply-start-global", "*", 120, 60*60*1000);
    await rateLimit("apply-start-email", email, 8, 60*60*1000);
    const value = token();
    await transaction(async (connection) => {
      const person = await personForEmail(email,connection);
      await write("INSERT INTO iv_affiliate_apply_sessions (id,brand,person_id,email,token_hash,consent_version,created_at) VALUES (?,?,?,?,?,?,UTC_TIMESTAMP(3))",
        [randomUUID(),BRAND,person,email,hashToken(value),APPLICATION_CONSENT_VERSION],connection);
    });
    // This is a private bearer link, not proof of email ownership; no email is sent.
    return { token: value };
  });

export const confirmApplication = createServerFn({ method: "POST" })
  .validator((input: unknown) => tokenSchema.parse(input))
  .handler(async ({ data }): Promise<{ email: string; submitted: boolean } | null> => {
    const { guardFormsRequest } = await import("./forms-request.server");
    const { rows, write, transaction, rateLimit } = await import("./forms-db.server");
    const { hashToken, expired, BRAND } = await import("./forms-policy.server");
    guardFormsRequest();
    await rateLimit("apply-confirm-global", "*", 240, 60*60*1000);
    return transaction(async (connection) => {
      const [row] = await rows<SessionRow>("SELECT id,person_id,email,submitted_at,created_at,confirmed_at FROM iv_affiliate_apply_sessions WHERE token_hash=? AND brand=? FOR UPDATE", [hashToken(data.token),BRAND], connection);
      if (!row || expired(row.created_at.toISOString())) return null;
      if (!row.confirmed_at && !row.submitted_at) await write("UPDATE iv_affiliate_apply_sessions SET confirmed_at=UTC_TIMESTAMP(3) WHERE id=? AND brand=?", [row.id,BRAND], connection);
      return { email: row.email, submitted: Boolean(row.submitted_at) };
    });
  });

export const submitApplication = createServerFn({ method: "POST" })
  .validator((input: unknown) => submitSchema.parse(input))
  .handler(async ({ data }): Promise<{ reference_code: string }> => {
    const { guardFormsRequest } = await import("./forms-request.server");
    const { rows, write, transaction, rateLimit } = await import("./forms-db.server");
    const { hashToken, expired, referenceCode, scoreAnswers, BRAND } = await import("./forms-policy.server");
    const { randomUUID } = await import("node:crypto");
    guardFormsRequest();
    await rateLimit("apply-submit-global", "*", 120, 60*60*1000);
    const {track,outcome}=validateApplicationScreening(data.network_interest,data.screening_track,data.screening,data.screening_outcome,scoreAnswers);
    return transaction(async (connection) => {
      const [session] = await rows<SessionRow>("SELECT id,person_id,email,submitted_at,created_at,confirmed_at FROM iv_affiliate_apply_sessions WHERE token_hash=? AND brand=? FOR UPDATE", [hashToken(data.token),BRAND], connection);
      if (!session || expired(session.created_at.toISOString())) throw new Error("This application link has expired. Please start again.");
      if (!session.confirmed_at) throw new Error("Please open your secure application link first");
      if (session.submitted_at) throw new Error("This application has already been submitted");
      // A caller-supplied code must refer to a registered referrer in this brand.
      // An unknown or malformed code is ignored, without refusing the application.
      const candidate = normalizeReferralCode(data.referral_code);
      const [registered] = candidate ? await rows<{code:string}>("SELECT code FROM iv_affiliate_referrers WHERE code=? AND brand=? LIMIT 1",[candidate,BRAND],connection) : [];
      const reference_code = referenceCode();
      await write("INSERT INTO iv_affiliate_applications (id,brand,person_id,session_id,reference_code,email,full_name,phone,country,profession,credentials,fields,message,referral_code,screening,screening_outcome,referees,consent_version,consent_at,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,UTC_TIMESTAMP(3),UTC_TIMESTAMP(3),UTC_TIMESTAMP(3))",
        [randomUUID(),BRAND,session.person_id,session.id,reference_code,session.email,data.full_name,data.phone||null,data.country,data.profession,data.credentials,data.fields,data.message||null,registered?.code||null,JSON.stringify({...data.screening,[NETWORK_INTEREST_KEY]:data.network_interest,[NETWORK_SOURCE_KEY]:data.network_source,[SCREENING_TRACK_KEY]:track,[SCREENING_VERSION_KEY]:SCREENING_VERSIONS[track],...(data.professional_terms?{[PROFESSIONAL_TERMS_KEY]:encodeProfessionalTerms(data.professional_terms)}:{})}),outcome,JSON.stringify(data.referees),APPLICATION_CONSENT_VERSION], connection);
      await write("UPDATE iv_affiliate_apply_sessions SET submitted_at=UTC_TIMESTAMP(3) WHERE id=? AND brand=?", [session.id,BRAND], connection);
      // The transaction prevents the same link producing multiple applications.
      return { reference_code };
    });
  });
