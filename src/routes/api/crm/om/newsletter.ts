import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const signup = z.object({
  email: z.string().trim().email().max(255),
  locale: z.enum(["en","fr","ar"]),
  consent: z.literal(true),
}).strict();

const OM_BRAND = "om";
const MAX_BODY_BYTES = 4096;

export const Route=createFileRoute("/api/crm/om/newsletter")({
  server:{handlers:{
    OPTIONS: async ({request})=>{
      const {omOptions}=await import("@/lib/om-crm-http.server");
      return omOptions(request);
    },
    POST:async ({request})=>{
      const {requestOrigin,crmJson:json,smallJson}=await import("@/lib/om-crm-http.server");
      const origin=await requestOrigin(request);
      // Public write only. Never accept cookies/authentication or brand from request.
      if(!origin) return json(null,{ok:false},403);
      let data:z.infer<typeof signup>;
      try {data=signup.parse(await smallJson(request,MAX_BODY_BYTES));}
      catch {return json(origin,{ok:false},400);}
      try {
        const { rateLimit,transaction,personForEmail,write }=await import("@/lib/forms-db.server");
        const { normalizeEmail,CONSENT_VERSION }=await import("@/lib/forms-policy.server");
        const {randomUUID}=await import("node:crypto");
        const email=normalizeEmail(data.email);
        try {
          await rateLimit("om-newsletter-global","*",200,60*60*1000);
          await rateLimit("om-newsletter-email",email,10,60*60*1000);
        } catch(error) {
          if(error instanceof Error && error.message==="Too many requests. Please try again later.") return json(origin,{ok:false},429);
          throw error;
        }
        await transaction(async (client)=>{
          const person=await personForEmail(email,client);
          // Keep the historical opt-out status; do not silently reactivate the member.
          await write("INSERT INTO iv_newsletter_subscribers (id,brand,person_id,email,source,locale,consent_version,consent_at,status) VALUES (?,?,?,?,?,?,?,UTC_TIMESTAMP(3),'subscribed') ON DUPLICATE KEY UPDATE email=email",
            [randomUUID(),OM_BRAND,person,email,"om-website",data.locale,CONSENT_VERSION],client);
          // A separate request row records each accepted consent without exposing subscription state.
          await write("INSERT INTO iv_newsletter_consent_requests (id,brand,person_id,source,locale,consent_version,requested_at) VALUES (?,?,?,?,?,?,UTC_TIMESTAMP(3))",
            [randomUUID(),OM_BRAND,person,"om-website",data.locale,CONSENT_VERSION],client);
        });
        return json(origin,{ok:true},200);
      } catch {
        // Do not leak credentials, address membership or database errors.
        return json(origin,{ok:false},503);
      }
    },
  }},
});
