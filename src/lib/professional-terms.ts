import { z } from "zod";

export const PROFESSIONAL_TERMS_KEY="professional_terms";
export const PROFESSIONAL_TERMS_VERSION="collaboration-intent-v1";
export const TURNOVER_BANDS=["none","under_10k","10k_25k","25k_50k","50k_100k","100k_250k","250k_plus","discuss"] as const;
export const TURNOVER_LABELS:Record<typeof TURNOVER_BANDS[number],string>={
  none:"No current turnover / zero",under_10k:"Under 10,000", "10k_25k":"10,000–24,999", "25k_50k":"25,000–49,999", "50k_100k":"50,000–99,999", "100k_250k":"100,000–249,999", "250k_plus":"250,000 or more",discuss:"Prefer to discuss / not yet known"
};
export const PROFESSIONAL_CURRENCIES=["EUR","USD","GBP","OMR","AED","CHF","CAD","AUD","DZD","QAR","KWD","SAR"] as const;
export const PRO_BONO_OPTIONS=["not_now","up_to_2","3_5","6_10","over_10","discuss"] as const;
export const PRO_BONO_LABELS:Record<typeof PRO_BONO_OPTIONS[number],string>={
  not_now:"Not available at present",up_to_2:"Up to 2% of professional time","3_5":"3–5% of professional time","6_10":"6–10% of professional time",over_10:"Over 10% of professional time",discuss:"Open to discussion"
};
const base=z.strictObject({
  current_turnover_band:z.enum(TURNOVER_BANDS).optional(),
  target_turnover_band:z.enum(TURNOVER_BANDS).optional(),
  investment_amount:z.string().regex(/^(0|[1-9]\d{0,8})$/,"Enter a whole amount without separators").optional(),
  currency:z.enum(PROFESSIONAL_CURRENCIES).optional(),
  pro_bono_availability:z.enum(PRO_BONO_OPTIONS).optional()
});
function needsCurrency(value:z.infer<typeof base>){
  return value.investment_amount!==undefined ||
    [value.current_turnover_band,value.target_turnover_band].some(b=>b!==undefined&&b!=="none"&&b!=="discuss");
}
export const professionalTermsSchema=base.refine(value=>!needsCurrency(value)||!!value.currency,{path:["currency"],message:"Select a currency for the professional figures, or leave them blank."});
export type ProfessionalTerms=z.infer<typeof professionalTermsSchema>;
export const storedProfessionalTermsSchema=base.extend({version:z.literal(PROFESSIONAL_TERMS_VERSION)}).refine(value=>!needsCurrency(value)||!!value.currency,{path:["currency"],message:"Missing currency"});
export function encodeProfessionalTerms(value:ProfessionalTerms){
  return JSON.stringify({version:PROFESSIONAL_TERMS_VERSION,...professionalTermsSchema.parse(value)});
}
export function decodeProfessionalTerms(value:unknown):ProfessionalTerms|null{
  if(typeof value!=="string"||value.length>512)return null;
  try{
    const parsed=storedProfessionalTermsSchema.safeParse(JSON.parse(value));
    if(!parsed.success)return null;
    const {version,...terms}=parsed.data;
    return terms;
  }catch{return null;}
}
