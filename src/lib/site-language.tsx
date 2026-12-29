import { createContext, useContext, useState, useEffect, useMemo, type ReactNode } from "react";
export type SiteLocale = "en" | "fr" | "ar";
export function isSiteLocale(value: unknown): value is SiteLocale {
  return value==="en"||value==="fr"||value==="ar";
}
const COPY: Record<string, [string,string]> = {
  "Home":["Accueil","الرئيسية"],"About":["À propos","من نحن"],"Our Method":["Notre méthode","منهجنا"],
  "Works":["Nos travaux","أعمالنا"],"Psyché":["Psyché","Psyché"],"For You":["Pour vous","من أجلك"],
  "Editions":["Éditions","الإصدارات"],"Circle":["Cercle","الدائرة"],"Contact":["Contact","اتصل بنا"],
  "Associate Network":["Réseau d’associés","شبكة الشركاء"],
  "Book a Consultation":["Réserver une consultation","حجز استشارة"],"Integral Values home":["Accueil Integral Values","الصفحة الرئيسية لـ Integral Values"],
  "Close navigation":["Fermer la navigation","إغلاق قائمة التنقل"],"Open navigation":["Ouvrir la navigation","فتح قائمة التنقل"],
  "Close":["Fermer","إغلاق"],"Menu":["Menu","القائمة"],"Language":["Langue","اللغة"],
  "Helping Humanity Flourish.":["Aider l’humanité à s’épanouir.","مساعدة الإنسانية على الازدهار."],
  "Because trust begins long before the first conversation.":["Parce que la confiance commence bien avant le premier échange.","لأن الثقة تبدأ قبل المحادثة الأولى بوقت طويل."],
  "Explore":["Explorer","استكشف"],"Resources":["Ressources","الموارد"],"Editions & Books™":["Éditions & Livres™","الإصدارات والكتب™"],
  "Integral Circle™":["Integral Circle™","Integral Circle™"],"Trust":["Confiance","الثقة"],
  "Security":["Sécurité","الأمان"],"Code of Conduct":["Code de conduite","مدونة السلوك"],"Privacy":["Confidentialité","الخصوصية"],
  "Human First. Purpose Driven. Transformation Inspired.":["L’humain d’abord. Guidés par le sens. Inspirés par la transformation.","الإنسان أولاً. يقودنا الهدف. ويلهمنا التحول."],
  "This page is currently available in English.":["Cette page est pour le moment disponible en anglais.","هذه الصفحة متاحة حالياً باللغة الإنجليزية."],
  "Newsletter":["Newsletter","النشرة الإخبارية"],"Reflections, practical tools and news from Integral Values.":["Réflexions, outils pratiques et actualités d’Integral Values.","تأملات وأدوات عملية وأخبار من Integral Values."],
  "Email address":["Adresse e-mail","البريد الإلكتروني"],"Subscribe":["S’inscrire","اشترك"],
  "I agree to receive the Integral Values newsletter. I can unsubscribe at any time. See our":["J’accepte de recevoir la newsletter d’Integral Values. Je peux me désinscrire à tout moment. Voir notre","أوافق على تلقي النشرة الإخبارية لـ Integral Values. يمكنني إلغاء الاشتراك في أي وقت. يرجى الاطلاع على"],
  "Privacy notice":["Notice de confidentialité","إشعار الخصوصية"],
  "Please confirm your consent before subscribing.":["Veuillez confirmer votre consentement avant de vous inscrire.","يرجى تأكيد موافقتك قبل الاشتراك."],
  "Thank you. Your request has been processed. If you previously unsubscribed, contact us to renew your consent.":["Merci. Votre demande a été traitée. Si vous vous êtes déjà désinscrit, contactez-nous pour renouveler votre consentement.","شكراً لك. تمت معالجة طلبك. إذا ألغيت اشتراكك سابقاً، يُرجى التواصل معنا لتجديد موافقتك."],
  "Subscription could not be completed. Please try again.":["L’inscription n’a pas pu être effectuée. Veuillez réessayer.","تعذر إكمال الاشتراك. يرجى المحاولة مرة أخرى."],
};
export function translateSite(locale:SiteLocale,english:string):string {
  return locale==="en"?english:COPY[english]?.[locale==="fr"?0:1]??english;
}
type SiteLanguage = {locale:SiteLocale;setLocale:(locale:SiteLocale)=>void;tr:(english:string)=>string};
const LanguageContext=createContext<SiteLanguage>({locale:"en",setLocale:()=>{},tr:s=>s});
export function SiteLanguageProvider({children}:{children:ReactNode}) {
  const [locale,setState]=useState<SiteLocale>("en");
  useEffect(()=>{
    const requested=new URL(window.location.href).searchParams.get("lang");
    if(isSiteLocale(requested))setState(requested);
  },[]);
  const value=useMemo<SiteLanguage>(()=>({
    locale,tr:english=>translateSite(locale,english),
    setLocale:next=>{
      if(!isSiteLocale(next))return;
      setState(next);
      // The URL contains language only; no form answers, passwords or Wheel values.
      // Preserve the existing query parameters (including ref/network/one-time link).
      const url=new URL(window.location.href);
      url.searchParams.set("lang",next);
      window.history.replaceState(window.history.state,"",url);
    },
  }),[locale]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
export function useSiteLanguage(){return useContext(LanguageContext);}
export function SiteLanguageSelector({className=""}:{className?:string}){
  const {locale,setLocale,tr}=useSiteLanguage();
  return <div dir="ltr" role="group" aria-label={tr("Language")} className={"flex items-center gap-1 "+className}>
    {([["en","EN"],["fr","FR"],["ar","العربية"]] as const).map(([code,label])=><button type="button" key={code} lang={code} aria-pressed={locale===code} data-testid={"site-lang-"+code} onClick={()=>setLocale(code)} className={"rounded-full border px-2.5 py-1.5 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#100850] "+(locale===code?"bg-[#100850] text-white border-[#100850]":"text-ink border-border bg-card")}>{label}</button>)}
  </div>;
}
