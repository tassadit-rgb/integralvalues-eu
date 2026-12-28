export async function requestOrigin(request: Request) {
  const { allowedOmOrigin } = await import("@/lib/forms-policy.server");
  const origin = request.headers.get("origin");
  return allowedOmOrigin(origin,process.env.IV_OM_CRM_ORIGIN) ? origin : null;
}
export function cors(origin: string) {
  return {
    "Access-Control-Allow-Origin": origin,
    "Vary": "Origin",
    "Cache-Control": "no-store",
  };
}
export function crmJson(origin:string|null, body:object, status:number) {
  return Response.json(body,{status,headers:origin ? cors(origin) : {"Cache-Control":"no-store","Vary":"Origin"}});
}
export async function smallJson(request: Request, maxBodyBytes: number) {
  if ((request.headers.get("content-type")||"").split(";")[0].trim().toLowerCase()!=="application/json") throw new Error("JSON required");
  const length = request.headers.get("content-length");
  if (length && (!/^\d+$/.test(length) || Number(length)>maxBodyBytes)) throw new Error("Invalid body size");
  const reader=request.body?.getReader();
  if (!reader) throw new Error("Body required");
  const parts:Uint8Array[]=[];
  let size=0;
  try {
    for (;;) {
      const {value,done}=await reader.read();
      if(done) break;
      size+=value.byteLength;
      if(size>maxBodyBytes) { await reader.cancel(); throw new Error("Body too large"); }
      parts.push(value);
    }
  } finally {reader.releaseLock();}
  const all=new Uint8Array(size);
  let offset=0;
  for(const part of parts){all.set(part,offset);offset+=part.byteLength;}
  return JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(all));
}

export async function omOptions(request:Request) {
  const origin=await requestOrigin(request);
  if(!origin || request.headers.get("access-control-request-method")!=="POST") return crmJson(null,{ok:false},403);
  const requested=(request.headers.get("access-control-request-headers")||"").split(",").map(x=>x.trim().toLowerCase()).filter(Boolean);
  if(requested.some(x=>x!=="content-type")) return crmJson(null,{ok:false},403);
  return new Response(null,{status:204,headers:{...cors(origin),"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"Content-Type","Access-Control-Max-Age":"600"}});
}
