import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { applicationNetwork, type NetworkInterest, type NetworkSource } from "./network-interest";
import { decodeProfessionalTerms, type ProfessionalTerms } from "./professional-terms";

export const APPLICATION_STAGES = [
  "new",
  "in_review",
  "interview",
  "accepted",
  "declined",
] as const;

export type ApplicationStage = (typeof APPLICATION_STAGES)[number];

export type AdminApplication = {
  id: string;
  reference_code: string;
  full_name: string;
  email: string;
  phone: string | null;
  country: string;
  profession: string;
  credentials: string;
  fields: string;
  message: string | null;
  referral_code: string | null;
  status: string;
  status_note: string | null;
  created_at: string;
  updated_at: string;
  screening_outcome: string;
  screening: Record<string,string>;
  network_interest: NetworkInterest|null;
  network_source: NetworkSource|null;
  screening_track: "iv"|"om"|null;
  screening_version: string|null;
  professional_terms:ProfessionalTerms|null;
  referees: Array<{name:string;email:string;relationship:string}>;
};

const listSchema = z.object({
  status: z.enum(["all", ...APPLICATION_STAGES]).default("all"),
});

const updateSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(APPLICATION_STAGES),
  status_note: z.string().trim().max(1000).nullable(),
});

type ApplicationDbRow = Omit<AdminApplication,"created_at"|"updated_at"|"screening"|"referees"|"network_interest"|"network_source"|"screening_track"|"screening_version"|"professional_terms"> &
  {created_at:Date;updated_at:Date;screening:unknown;referees:unknown};
const appColumns = "id,reference_code,full_name,email,phone,country,profession,credentials,fields,message,referral_code,status,status_note,created_at,updated_at,screening_outcome,screening,referees";
function serialize(row: ApplicationDbRow): AdminApplication {
  const decode=(value:unknown):unknown=>typeof value==="string" ? JSON.parse(value) : value;
  const stored=z.record(z.string(),z.string()).parse(decode(row.screening));
  const {networkInterest,networkSource,screeningTrack,screeningVersion,professionalTermsRaw,answers:screening}=applicationNetwork(stored);
  const referees=z.array(z.object({name:z.string(),email:z.string(),relationship:z.string()})).parse(decode(row.referees));
  return {...row,screening,network_interest:networkInterest,network_source:networkSource,screening_track:screeningTrack,screening_version:screeningVersion,professional_terms:decodeProfessionalTerms(professionalTermsRaw),referees,created_at:row.created_at.toISOString(),updated_at:row.updated_at.toISOString()};
}

export const signInFormsAdmin = createServerFn({method:"POST"})
  .validator((input:unknown) => z.object({
    email:z.string().trim().email().max(255),password:z.string().min(1).max(256)
  }).parse(input))
  .handler(async ({data}) => {
    const {adminSignIn} = await import("./admin-auth.server");
    await adminSignIn(data.email,data.password);
    return {ok:true as const};
  });
export const signOutFormsAdmin = createServerFn({method:"POST"})
  .handler(async () => {
    const {adminSignOut} = await import("./admin-auth.server");
    await adminSignOut();
    return {ok:true as const};
  });
export const isCurrentUserAdmin = createServerFn({method:"POST"}).handler(async () => {
  const {isAdmin} = await import("./admin-auth.server");
  return isAdmin();
});

export const listApplications = createServerFn({method:"POST"})
  .validator((input:unknown) => listSchema.parse(input))
  .handler(async ({data}):Promise<AdminApplication[]> => {
    const {requireAdmin}=await import("./admin-auth.server");
    const {rows}=await import("./forms-db.server");
    await requireAdmin();
    const {BRAND}=await import("./forms-policy.server");
    const result = await rows<ApplicationDbRow>("SELECT " + appColumns + " FROM iv_affiliate_applications WHERE brand=?" +
      (data.status==="all" ? "" : " AND status=?") + " ORDER BY created_at DESC LIMIT 200",
      data.status==="all" ? [BRAND] : [BRAND,data.status]);
    return result.map(serialize);
  });
export const updateApplication = createServerFn({method:"POST"})
  .validator((input:unknown) => updateSchema.parse(input))
  .handler(async ({data}):Promise<AdminApplication> => {
    const {requireAdmin}=await import("./admin-auth.server");
    const {rows,write,transaction}=await import("./forms-db.server");
    await requireAdmin();
    const {BRAND}=await import("./forms-policy.server");
    return transaction(async (connection) => {
      await write("UPDATE iv_affiliate_applications SET status=?,status_note=?,updated_at=UTC_TIMESTAMP(3) WHERE id=? AND brand=?",
        [data.status,data.status_note,data.id,BRAND],connection);
      const [row]=await rows<ApplicationDbRow>("SELECT "+appColumns+" FROM iv_affiliate_applications WHERE id=? AND brand=?",[data.id,BRAND],connection);
      if (!row) throw new Error("Application not found");
      return serialize(row);
    });
  });
export type ContactRequest = {id:string;first_name:string;last_name:string;email:string;phone:string|null;country:string|null;role:string|null;interest:string;message:string;created_at:string};
export type NewsletterMember = {id:string;email:string;source:string;consent_version:string;consent_at:string;status:"subscribed"|"unsubscribed"};
export const listContactRequests = createServerFn({method:"POST"}).handler(async ():Promise<ContactRequest[]> => {
  const {requireAdmin}=await import("./admin-auth.server");
  const {rows}=await import("./forms-db.server");
  await requireAdmin();
    const {BRAND}=await import("./forms-policy.server");
  const result=await rows<Omit<ContactRequest,"created_at">&{created_at:Date}>("SELECT id,first_name,last_name,email,phone,country,role,interest,message,created_at FROM iv_contact_requests WHERE brand=? ORDER BY created_at DESC LIMIT 200",[BRAND]);
  return result.map((r)=>({...r,created_at:r.created_at.toISOString()}));
});
export const listNewsletterMembers = createServerFn({method:"POST"}).handler(async ():Promise<NewsletterMember[]> => {
  const {requireAdmin}=await import("./admin-auth.server");
  const {rows}=await import("./forms-db.server");
  await requireAdmin();
    const {BRAND}=await import("./forms-policy.server");
  const result=await rows<Omit<NewsletterMember,"consent_at">&{consent_at:Date}>("SELECT id,email,source,consent_version,consent_at,status FROM iv_newsletter_subscribers WHERE brand=? ORDER BY consent_at DESC LIMIT 200",[BRAND]);
  return result.map((r)=>({...r,consent_at:r.consent_at.toISOString()}));
});
export const unsubscribeNewsletterMember = createServerFn({method:"POST"})
  .validator((input:unknown) => z.object({id:z.string().uuid()}).parse(input))
  .handler(async ({data}) => {
    const {requireAdmin}=await import("./admin-auth.server");
    const {write}=await import("./forms-db.server");
    await requireAdmin();
    const {BRAND}=await import("./forms-policy.server");
    await write("UPDATE iv_newsletter_subscribers SET status='unsubscribed',unsubscribed_at=UTC_TIMESTAMP(3) WHERE id=? AND brand=? AND status='subscribed'",[data.id,BRAND]);
    return {ok:true as const};
  });
