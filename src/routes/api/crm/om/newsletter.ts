import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const signup = z.object({
  email: z.string().trim().email().max(255),
  locale: z.enum(["en","fr","ar"]),
  consent: z.literal(true),
}).strict();

const OM_BRAND = "om";
const MAX_BODY_BYTES = 4096;

async function requestOrigin(request: Request) {
  const { allowedOmOrigin } = await import("@/lib/forms-policy.server");
  const origin = request.headers.get("origin");
  return allowedOmOrigin(origin,process.env.IV_OM_CRM_ORIGIN) ? origin : null;
}
function cors(origin: string) {
  return {
    "Access-Control-Allow-Origin": origin,
    "Vary": "Origin",
    "Cache-Control": "no-store",
  };
}
function json(origin:string|null, body:object, status:number) {
  return Response.json(body,{status,headers:origin ? cors(origin) : {"Cache-Control":"no-store","Vary":"Origin"}});
}
async function smallJson(request: Request) {
  if (!(request.headers.get("content-type")||"").toLowerCase().startsWith("application/json")) throw new Error("JSON required");
  const length = request.headers.get("content-length");
  if (length && (!/^\d+$/.test(length) || Number(length)>MAX_BODY_BYTES)) throw new Error("Invalid body size");
  const reader=request.body?.getReader();
  if (!reader) throw new Error("Body required");
  const parts:Uint8Array[]=[];
  let size=0;
  try {
    for (;;) {
      const {value,done}=await reader.read();
      if(done) break;
      size+=value.byteLength;
      if(size>MAX_BODY_BYTES) { await reader.cancel(); throw new Error("Body too large"); }
      parts.push(value);
    }
  } finally {reader.releaseLock();}
  const all=new Uint8Array(size);
  let offset=0;
  for(const part of parts){all.set(part,offset);offset+=part.byteLength;}
  return JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(all));
}

export const Route=createFileRoute("/api/crm/om/newsletter")({
  server:{handlers:{
    OPTIONS: async ({request})=>{
      const origin=await requestOrigin(request);
      if(!origin || request.headers.get("access-control-request-method")!=="POST") return json(null,{ok:false},403);
      const requested=(request.headers.get("access-control-request-headers")||"").split(",").map(x=>x.trim().toLowerCase()).filter(Boolean);
      if(requested.some(x=>x!=="content-type")) return json(null,{ok:false},403);
      return new Response(null,{status:204,headers:{...cors(origin),"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"Content-Type","Access-Control-Max-Age":"600"}});
    },
    POST:async ({request})=>{
      const origin=await requestOrigin(request);
      // Public write only. Never accept cookies/authentication or brand from request.
      if(!origin) return json(null,{ok:false},403);
      let data:z.infer<typeof signup>;
      try {data=signup.parse(await smallJson(request));}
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
