import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const demo = z.object({
  name: z.string().trim().min(1).max(200),
  email: z.string().trim().email().max(200),
  organization: z.string().trim().min(1).max(200),
  sector: z.enum(["corporate","government","university","individual"]),
  message: z.string().trim().max(5000).optional(),
}).strict();
const OM_BRAND="om";
const MAX_BODY_BYTES=32768;

export const Route=createFileRoute("/api/crm/om/demo")({
  server:{handlers:{
    OPTIONS:async ({request})=>{
      const {omOptions}=await import("@/lib/om-crm-http.server");
      return omOptions(request);
    },
    POST:async ({request})=>{
      const {requestOrigin,crmJson:json,smallJson}=await import("@/lib/om-crm-http.server");
      const origin=await requestOrigin(request);
      if(!origin) return json(null,{ok:false},403);
      let data:z.infer<typeof demo>;
      try {data=demo.parse(await smallJson(request,MAX_BODY_BYTES));}
      catch {return json(origin,{ok:false},400);}
      try {
        const {rateLimit,transaction,personForEmail,write}=await import("@/lib/forms-db.server");
        const {normalizeEmail,CONSENT_VERSION}=await import("@/lib/forms-policy.server");
        const {randomUUID}=await import("node:crypto");
        const email=normalizeEmail(data.email);
        try {
          await rateLimit("om-demo-global","*",120,60*60*1000);
          await rateLimit("om-demo-email",email,8,60*60*1000);
        } catch(error) {
          if(error instanceof Error && error.message==="Too many requests. Please try again later.") return json(origin,{ok:false},429);
          throw error;
        }
        await transaction(async (client)=>{
          const person=await personForEmail(email,client);
          await write("INSERT INTO iv_om_demo_requests (id,brand,person_id,name,email,organization,sector,message,notice_version,source,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,UTC_TIMESTAMP(3))",
            [randomUUID(),OM_BRAND,person,data.name,email,data.organization,data.sector,data.message||null,CONSENT_VERSION,"om-demo"],client);
        });
        // A demo request is correspondence, never marketing consent.
        return json(origin,{ok:true},200);
      } catch {
        return json(origin,{ok:false},503);
      }
    },
  }},
});
