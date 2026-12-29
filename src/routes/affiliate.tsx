import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/site-layout";
import { ArrowRight, ShieldCheck, Globe2, GraduationCap } from "lucide-react";
import { ReferralCapture } from "@/components/site/affiliate-form";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import humanAffiliate from "@/assets/human-affiliate.jpg";
import { normalizeReferralCode, referralApplyHref } from "@/lib/referral-code";
import { parseNetworkInterest } from "@/lib/network-interest";

export const Route = createFileRoute("/affiliate")({
  head: () => ({
    meta: [
      {
        title: "Affiliate Network — Join Integral Values Psy & Co",
      },
      {
        name: "description",
        content:
          "Join the Integral Values affiliate network: psychologists, coaches and supervisors working under a shared integrative charter, with a solidarity commitment and potential B2B opportunities.",
      },
      { property: "og:title", content: "Affiliate Network — Integral Values Psy & Co" },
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
  // `/affiliate/status` is a filesystem-nested child; render it instead of
  // the public landing page, otherwise only the child's head is applied.
  const showingStatus = useRouterState({select: state => state.matches.some(match => match.routeId === "/affiliate/status")});
  const referral = useRouterState({select: state => normalizeReferralCode((state.location.search as {ref?:unknown}).ref)});
  const network = useRouterState({select: state => parseNetworkInterest((state.location.search as {network?:unknown}).network)});
  const applyHref = referralApplyHref(referral,network);
  if (showingStatus) return <Outlet />;
  return (
    <SiteLayout focused>
      <div className="iv-executive">
        <section className="iv-executive-hero">
          <div className="iv-executive-shell grid items-center gap-8 lg:grid-cols-[1.4fr_1fr]">
            <div>
              <p className="iv-kicker">Integral Values · Associate Network</p>
              <h1 className="iv-display mt-3">Practise independently.<br/>Grow together.</h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-white/85">A network of psychologists, coaches, supervisors and intercultural specialists. Shared standards. Full clinical sovereignty.</p>
              <div className="mt-7 flex flex-wrap items-center gap-4">
                <a href={applyHref} className="iv-action iv-action-light">Start my application <ArrowRight size={18}/></a>
                <Link to="/affiliate/status" className="iv-text-link-light">Track your application status</Link>
              </div>
              <p className="mt-5 text-sm text-white/70">One application for Integral Values, OM Academy or both · Four steps</p>
            </div>
            <div className="hidden overflow-hidden rounded-2xl border border-white/15 lg:block">
              <img src={humanAffiliate} alt="Practitioners together in a bright modern atrium" className="h-64 w-full object-cover"/>
            </div>
          </div>
        </section>

        <section className="iv-executive-shell py-9">
          <h2 className="iv-section-title">What affiliation offers</h2>
          <div className="mt-5 grid gap-3 md:grid-cols-3">
            {[
              {Icon:ShieldCheck, title:"Clinical sovereignty", body:"Keep your clients, methods and professional responsibility. The charter frames ethics and quality."},
              {Icon:Globe2, title:"B2B & institutional access", body:"Explore corporate, institutional and intercultural opportunities through CORE and partners, subject to fit and availability. No mission or revenue is guaranteed."},
              {Icon:GraduationCap,title:"Supervision & certification",body:"ICF-standard supervision, recorded session review and a structured certification path."},
            ].map(({Icon,title,body})=><article key={title} className="iv-panel p-5"><Icon aria-hidden="true" size={23} className="iv-icon"/><h3 className="mt-3 font-semibold">{title}</h3><p className="mt-2 text-sm leading-relaxed iv-subtle">{body}</p></article>)}
          </div>
        </section>

        <section className="iv-executive-shell pb-9">
          <div className="iv-panel grid gap-6 p-6 md:grid-cols-2 md:p-8">
            <div>
              <p className="iv-kicker iv-kicker-dark">The commitment</p>
              <h2 className="iv-section-title mt-2">A protected contribution</h2>
              <p className="mt-3 text-sm leading-relaxed iv-subtle">An indicative 5–10% of declared annual time for supervision, teaching, transmission and supervised solidarity sessions. It does not reduce standard remuneration; potential mission opportunities depend on fit and availability, with internal statutory recognition.</p>
            </div>
            <div className="md:border-l md:pl-8">
              <p className="iv-kicker iv-kicker-dark">Supervision & certification</p>
              <h2 className="iv-section-title mt-2">An individual development path</h2>
              <p className="mt-3 text-sm leading-relaxed iv-subtle">Supervision cycle, recorded session review, written reflection and final certification review.</p>
              <p className="mt-3 text-sm leading-relaxed iv-subtle">Financial and investment terms are discussed during individual review. You receive full terms before enrolment. Applying creates no financial commitment.</p>
            </div>
          </div>
        </section>

        <section className="iv-executive-shell pb-9">
          <div className="iv-panel px-6 py-7 md:px-8">
            <div className="flex flex-wrap items-baseline justify-between gap-2"><h2 className="iv-section-title">Your application</h2><p className="text-sm iv-subtle">Individual review · IV practice and OM education tracks</p></div>
            <p className="mt-3 text-sm iv-subtle">Before applying, <Link to="/works" className="iv-text-link">explore Integral Values’ services and approach</Link> to understand where your expertise may fit.</p>
            <ol className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {["Create a private link","Open your link","Answer six questions","Profile & three referees"].map((item,i)=><li className="flex min-w-0 items-center gap-3 text-sm font-medium" key={item}><span className="iv-step-number">{i+1}</span>{item}</li>)}
            </ol>
            <div className="mt-6 flex flex-wrap items-center gap-4"><a href={applyHref} className="iv-action">Start my application <ArrowRight size={17}/></a><Link to="/affiliate/status" className="iv-text-link">Track your application status</Link></div>
          </div>
        </section>

        <section className="iv-executive-shell pb-10 grid gap-8 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <h2 className="iv-section-title">Before you apply</h2>
            <Accordion type="single" collapsible className="mt-3">
              {FAQ.map(f=><AccordionItem key={f.q} value={f.q}><AccordionTrigger className="text-left text-sm font-semibold">{f.q}</AccordionTrigger><AccordionContent className="text-sm leading-relaxed iv-subtle">{f.a}</AccordionContent></AccordionItem>)}
            </Accordion>
          </div>
          <div className="iv-panel p-6">
            <h2 className="iv-section-title">Refer a practitioner</h2>
            <p className="mt-2 mb-5 text-sm leading-relaxed iv-subtle">Generate and share your referral link. Applications opened through it are attributed to your code.</p>
            <ReferralCapture/>
          </div>
        </section>
      </div>
    </SiteLayout>
  );
}
