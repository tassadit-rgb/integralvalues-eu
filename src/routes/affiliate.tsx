import { useSiteLanguage } from "@/lib/site-language";
import { translateAffiliate } from "@/lib/affiliate-copy";
import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/site-layout";
import { ArrowRight, HandHeart, Globe2, GraduationCap } from "lucide-react";
import { ReferralCapture } from "@/components/site/affiliate-form";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import giveGrowHero from "@/assets/give-grow-roots.jpg";
import { normalizeReferralCode, referralApplyHref } from "@/lib/referral-code";
import { parseNetworkInterest } from "@/lib/network-interest";

export const Route = createFileRoute("/affiliate")({
  head: () => ({
    meta: [
      {
        title: "The Give & Grow Model — Integral Values Associate Network",
      },
      {
        name: "description",
        content:
          "Discover the Give & Grow Model: professional development, real collaborative work and a meaningful contribution to emerging leaders and young talent. Individual review before commitment.",
      },
      { property: "og:title", content: "The Give & Grow Model — Integral Values" },
      {
        property: "og:description",
        content:
          "Practitioner affiliation: clinical sovereignty, supervision, certification path and a structured solidarity clause. Individual review before commitment.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AffiliatePage,
});

const FAQ = [
  {
    q: "Who is eligible to become an affiliate?",
    a: "Licensed clinical psychologists, psychotherapists, certified coaches (ICF or equivalent), supervisors and intercultural specialists with recognised qualifications, professional liability insurance and at least three years of independent practice. Practitioners in training may join the supervision path first and apply for affiliation once certified.",
  },
  {
    q: "How long does the supervision timeline take?",
    a: "Affiliation begins with an intake interview and a charter review, followed by a supervision cycle of ten 1:1 sessions (ICF standard) spread over six to nine months. Sessions are booked at your rhythm, with a minimum of one per month to keep continuity.",
  },
  {
    q: "What is required for certification?",
    a: "Completion of the supervision cycle, two recorded sessions submitted for review, a written case reflection, and a final certification review with the founder. The path leads to an individual certification decision and possible entry to the Integral Values Associate Network. Financial and investment terms are discussed during individual review; full terms are provided before enrolment, and applying is not a commitment.",
  },
  {
    q: "How are financial terms agreed?",
    a: "Financial and investment terms are discussed during individual review. You receive the full terms before deciding whether to enrol. Applying does not create a financial commitment or guarantee a paid mission or revenue.",
  },
  {
    q: "What does the solidarity clause commit me to?",
    a: "An indicative 5 to 10 % of your declared annual time, spread across supervision, transmission and supervised solidarity sessions. It never reduces your standard remuneration and may open access to B2B and institutional opportunities, subject to availability and suitability.",
  },
  {
    q: "Do I keep my own clients and methods?",
    a: "Yes. You retain full clinical sovereignty, your own practice and your own clients. The charter frames ethics, confidentiality and quality standards — not your therapeutic or coaching method.",
  },
];

function AffiliatePage() {
  const { locale } = useSiteLanguage();
  const t = (text: string) => translateAffiliate(locale, text);
  // `/affiliate/status` is a filesystem-nested child; render it instead of
  // the public landing page, otherwise only the child's head is applied.
  const showingStatus = useRouterState({select: state => state.matches.some(match => match.routeId === "/affiliate/status")});
  const referral = useRouterState({select: state => normalizeReferralCode((state.location.search as {ref?:unknown}).ref)});
  const network = useRouterState({select: state => parseNetworkInterest((state.location.search as {network?:unknown}).network)});
  const initialApplyHref = referralApplyHref(referral,network);
  const applyHref = locale === "en" ? initialApplyHref : `${initialApplyHref}${initialApplyHref.includes("?") ? "&" : "?"}lang=${locale}`;
  if (showingStatus) return <Outlet />;
  return (
    <SiteLayout focused>
      <div className="iv-executive">
        <section className="iv-executive-hero">
          <div className="iv-executive-shell grid items-center gap-8 lg:grid-cols-[1.4fr_1fr]">
            <div>
              <p className="iv-kicker">{t("Integral Values · Associate Network")}</p>
              <h1 className="iv-display mt-3">{t("The Give & Grow Model")}</h1>
              <p className="mt-3 max-w-xl font-serif text-2xl leading-snug text-white sm:text-3xl">{t("Invest in yourself. Grow together. Give back.")}</p>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-white/85">{t("An associate network for psychologists, coaches, supervisors, intercultural specialists, educators and mentors. Professional independence, shared standards and purposeful collaboration.")}</p>
              <div className="mt-7 flex flex-wrap items-center gap-4">
                <a href={applyHref} className="iv-action iv-action-light">{t("Start my application")} <ArrowRight size={18} aria-hidden="true" className={locale === "ar" ? "rotate-180" : undefined}/></a>
                <Link to="/affiliate/status" className="iv-text-link-light">{t("Track your application status")}</Link>
              </div>
              <p className="mt-5 text-sm text-white/70">{t("One application for Integral Values, OM Academy or both · Four steps")}</p>
            </div>
            <figure className="overflow-hidden rounded-2xl border border-white/15">
              <img src={giveGrowHero} alt={t("Symbolic illustration of hands of different ages and skin tones holding a young lavender plant together in a sunlit lavender field")} className="aspect-[3/2] w-full object-cover object-center" width={1536} height={1024} fetchPriority="high" data-testid="give-grow-hero-image"/>
            </figure>
          </div>
        </section>

        <section className="iv-executive-shell py-9">
          <h2 className="iv-section-title">{t("How Give & Grow works")}</h2>
          <div className="mt-5 grid gap-3 md:grid-cols-3">
            {[
              {Icon:GraduationCap, title:"01 · Invest in yourself", body:"Develop your skills and professional confidence through relevant learning, supervision and the certification path applicable to your network. Full terms are discussed before enrolment."},
              {Icon:Globe2, title:"02 · Grow together", body:"Keep your professional independence and clinical sovereignty where applicable. Explore collaborative opportunities through CORE, OM Academy and partners. Earnings come from actual agreed professional work; development investment does not buy assignments or guarantee revenue."},
              {Icon:HandHeart,title:"03 · Give back",body:"Share time and expertise through separately agreed pro bono activities across disciplines, supporting emerging leaders and young talents. Applying creates no pro bono commitment; the IV solidarity clause is distinct."},
            ].map(({Icon,title,body})=><article key={title} className="iv-panel p-5"><Icon aria-hidden="true" size={23} className="iv-icon"/><h3 className="mt-3 font-semibold">{t(title)}</h3><p className="mt-2 text-sm leading-relaxed iv-subtle">{t(body)}</p></article>)}
          </div>
        </section>

        <section className="iv-executive-shell pb-9">
          <div className="iv-panel grid gap-6 p-6 md:grid-cols-2 md:p-8">
            <div>
              <p className="iv-kicker iv-kicker-dark">{t("The commitment")}</p>
              <h2 className="iv-section-title mt-2">{t("A protected contribution")}</h2>
              <p className="mt-3 text-sm leading-relaxed iv-subtle">{t("An indicative 5–10% of declared annual time for supervision, teaching, transmission and supervised solidarity sessions. It does not reduce standard remuneration; potential mission opportunities depend on fit and availability, with internal statutory recognition.")}</p>
            </div>
            <div className={locale === "ar" ? "md:border-r md:pr-8" : "md:border-l md:pl-8"}>
              <p className="iv-kicker iv-kicker-dark">{t("Supervision & certification")}</p>
              <h2 className="iv-section-title mt-2">{t("An individual development path")}</h2>
              <p className="mt-3 text-sm leading-relaxed iv-subtle">{t("Supervision cycle, recorded session review, written reflection and final certification review.")}</p>
              <p className="mt-3 text-sm leading-relaxed iv-subtle">{t("Financial and investment terms are discussed during individual review. You receive full terms before enrolment. Applying creates no financial commitment.")}</p>
            </div>
          </div>
        </section>

        <section className="iv-executive-shell pb-9">
          <div className="iv-panel px-6 py-7 md:px-8">
            <div className="flex flex-wrap items-baseline justify-between gap-2"><h2 className="iv-section-title">{t("Your application")}</h2><p className="text-sm iv-subtle">{t("Individual review · IV practice and OM education tracks")}</p></div>
            <p className="mt-3 text-sm iv-subtle">{t("Before applying,")} <Link to="/works" className="iv-text-link">{t("explore Integral Values’ services and approach")}</Link> {t("to understand where your expertise may fit.")}</p>
            <ol className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {["Create a private link","Open your link","Answer six questions","Profile & three referees"].map((item,i)=><li className="flex min-w-0 items-center gap-3 text-sm font-medium" key={item}><span className="iv-step-number">{i+1}</span>{t(item)}</li>)}
            </ol>
            <div className="mt-6 flex flex-wrap items-center gap-4"><a href={applyHref} className="iv-action">{t("Start my application")} <ArrowRight size={17} aria-hidden="true" className={locale === "ar" ? "rotate-180" : undefined}/></a><Link to="/affiliate/status" className="iv-text-link">{t("Track your application status")}</Link></div>
          </div>
        </section>

        <section className="iv-executive-shell pb-10 grid gap-8 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <h2 className="iv-section-title">{t("Before you apply")}</h2>
            <Accordion type="single" collapsible className="mt-3">
              {FAQ.map(f=><AccordionItem key={f.q} value={f.q}><AccordionTrigger className="text-start text-sm font-semibold">{t(f.q)}</AccordionTrigger><AccordionContent className="text-sm leading-relaxed iv-subtle">{t(f.a)}</AccordionContent></AccordionItem>)}
            </Accordion>
          </div>
          <div className="iv-panel p-6">
            <h2 className="iv-section-title">{t("Refer a practitioner")}</h2>
            <p className="mt-2 mb-5 text-sm leading-relaxed iv-subtle">{t("Generate and share your referral link. Applications opened through it are attributed to your code.")}</p>
            <ReferralCapture/>
          </div>
        </section>
      </div>
    </SiteLayout>
  );
}
