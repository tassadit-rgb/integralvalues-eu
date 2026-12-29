import { useSiteLanguage } from "@/lib/site-language";
import { translateAffiliate } from "@/lib/affiliate-copy";
import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { SiteLayout } from "@/components/site/site-layout";
import { ArrowLeft, ArrowRight, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  lookupApplicationStatus,
  type ApplicationStatus,
} from "@/lib/affiliate-status.functions";

export const Route = createFileRoute("/affiliate/status")({
  head: () => ({
    meta: [
      { title: "Application Status — Integral Values Affiliates" },
      {
        name: "description",
        content:
          "Track your Integral Values affiliate application: review progress, current stage and the next steps expected from you.",
      },
      {
        property: "og:title",
        content: "Application Status — Integral Values Affiliates",
      },
      {
        property: "og:description",
        content:
          "Enter your reference code and email to follow the progress of your affiliate application.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: StatusPage,
});

const STAGES = [
  {
    key: "new",
    title: "Application received",
    body: "Your file is registered and queued for review by the clinical committee.",
    next: "Nothing to do — we reply within ten working days.",
  },
  {
    key: "in_review",
    title: "Under review",
    body: "Your qualifications, insurance and practice history are being verified.",
    next: "Keep an eye on your inbox: we may request a certificate or a reference.",
  },
  {
    key: "interview",
    title: "Intake interview",
    body: "A 45-minute conversation on your practice, ethics and the integrative charter.",
    next: "Confirm a slot in the invitation email and prepare a short case example.",
  },
  {
    key: "accepted",
    title: "Affiliation confirmed",
    body: "You have signed the charter and entered the supervision cycle.",
    next: "Book your first supervision session and complete your practitioner profile.",
  },
] as const;

const OM_STAGES = [
  {key:"new",title:"Application received",body:"Your OM Academy application is registered for individual review.",next:"Keep your reference code. No action is required unless the review team requests information."},
  {key:"in_review",title:"Under review",body:"Your professional expertise, experience and potential contribution are being reviewed.",next:"The team may request further professional information or references if needed."},
  {key:"interview",title:"Intake interview",body:"A discussion of your expertise, education or mentoring contribution and professional standards.",next:"Follow the review team’s instructions and prepare a professional example without personal or health data."},
  {key:"accepted",title:"Affiliation confirmed",body:"Your OM Academy application has been marked accepted following review.",next:"Wait for the team to confirm your role, onboarding steps and terms before beginning."},
] as const;
const OM_DECLINED={title:"Not retained for now",body:"The review team could not confirm your OM Academy application at this stage.",next:"Contact the team if you have questions about future opportunities."};

const DECLINED = {
  title: "Not retained for now",
  body: "The committee could not confirm your affiliation at this stage.",
  next: "You may reapply after twelve months, or join the supervision path first.",
};

const lookupSchema = z.object({
  reference_code: z.string().trim().min(4, "Enter your reference code").max(40),
  email: z.string().trim().email("Enter a valid email address").max(255),
});

function stageIndex(status: string) {
  const i = STAGES.findIndex((s) => s.key === status);
  return i === -1 ? 0 : i;
}

function StatusPage() {
  const { locale } = useSiteLanguage();
  const t = (text: string) => translateAffiliate(locale, text);
  const lookup = useServerFn(lookupApplicationStatus);
  const [reference, setReference] = useState("");
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<ApplicationStatus | null>(null);
  const [notFound, setNotFound] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = lookupSchema.safeParse({ reference_code: reference, email });
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0]);
        if (!next[key]) next[key] = issue.message;
      }
      setErrors(next);
      return;
    }
    setErrors({});
    setBusy(true);
    setNotFound(false);
    setResult(null);
    try {
      const row = await lookup({ data: parsed.data });
      setResult(row);
      setNotFound(!row);
    } catch {
      setResult(null);
      setErrors({ reference_code: "We could not check your status. Please try again." });
    } finally {
      setBusy(false);
    }
  }

  const declined = result?.status === "declined";
  const current = result ? stageIndex(result.status) : 0;
  const stages=result?.network_interest==="om"?OM_STAGES:STAGES;
  const declinedDetails=result?.network_interest==="om"?OM_DECLINED:DECLINED;

  return (
    <SiteLayout focused>
      <div className="iv-executive iv-journey">
        <div className="iv-executive-shell iv-journey-shell py-7 sm:py-10">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <Link to="/affiliate" className="iv-text-link inline-flex items-center gap-2"><ArrowLeft size={16} aria-hidden="true" className={locale === "ar" ? "rotate-180" : undefined}/> {t("Associate Network")}</Link>
            <Link to="/apply" className="iv-text-link">{t("Start an application")}</Link>
          </div>
          <div className="mb-6">
            <p className="iv-kicker iv-kicker-dark">{t("Associate Network · Application status")}</p>
            <h1 className="iv-display iv-display-small mt-2">{t("Check your application status")}</h1>
            <p className="mt-2 text-sm iv-subtle">{t("Your current stage, next action and latest update. Use the reference and email from your application.")}</p>
          </div>
          <section aria-label={t("Status lookup")} className="iv-panel p-5 sm:p-8">
            <div className="mb-5 flex items-center justify-between"><h2 className="iv-section-title">{t("Find your application")}</h2><ShieldCheck size={23} className="iv-icon" aria-hidden="true"/></div>
        <form
          method="post"
          onSubmit={onSubmit}
          noValidate
          className="grid gap-4 sm:grid-cols-2"
        >
          <div className="space-y-2">
            <Label
              htmlFor="reference_code"
              className="text-sm font-medium"
            >
              {t("Reference code")}
            </Label>
            <Input
              id="reference_code"
              dir="ltr"
              placeholder="IV-XXXXXXXX"
              value={reference}
              maxLength={40}
              onChange={(e) => setReference(e.target.value)}
            />
            {errors["reference_code"] && (
              <p role="alert" className="text-xs text-primary">{t(errors["reference_code"])}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="email" className="text-xs uppercase tracking-[0.14em]">
              {t("Email used to apply")}
            </Label>
            <Input
              id="email"
              dir="ltr"
              type="email"
              value={email}
              maxLength={255}
              onChange={(e) => setEmail(e.target.value)}
            />
            {errors["email"] && (
              <p role="alert" className="text-xs text-primary">{t(errors["email"])}</p>
            )}
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" size="lg" disabled={busy} className="iv-action">
              {busy ? t("Checking…") : t("Check status")} <ArrowRight size={17} aria-hidden="true" className={locale === "ar" ? "rotate-180" : undefined}/>
            </Button>
          </div>
        </form>

        {notFound && (
          <p role="status" className="mt-5 iv-subpanel p-4 text-sm leading-relaxed iv-subtle">
            {t("No application matches that reference code and email. Check both entries, or")}{" "}
            <Link to="/apply" className="iv-text-link">
              {t("submit a new application")}
            </Link>
            .
          </p>
        )}

        {result && (
          <div className="mt-6 space-y-4" aria-live="polite">
            <div className="iv-subpanel p-5 sm:p-6">
              <p className="text-xs uppercase tracking-[0.14em] text-muted-foreground">
                {t("Reference")} <bdi dir="ltr">{result.reference_code}</bdi>
              </p>
              <h3 className="mt-2 iv-section-title">
                {result.full_name}
              </h3>
              <p className="mt-3 text-sm text-muted-foreground">
                {t("Submitted")}{" "}
                {new Date(result.created_at).toLocaleDateString(locale === "en" ? undefined : locale, {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}{" "}
                {t("· last update")}{" "}
                {new Date(result.updated_at).toLocaleDateString(locale === "en" ? undefined : locale, {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
              {result.status_note && (
                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink">
                  {result.status_note}
                </p>
              )}
            </div>

            {declined ? (
              <div className="border border-border bg-card p-8">
                <h4 className="text-base font-semibold">{t(declinedDetails.title)}</h4>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {t(declinedDetails.body)}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-ink">
                  {t("Next step —")} {t(declinedDetails.next)}
                </p>
              </div>
            ) : (
              <ol className="space-y-2">
                {stages.map((stage, i) => {
                  const done = i < current;
                  const active = i === current;
                  return (
                    <li
                      key={stage.key}
                      aria-current={active?"step":undefined}
                      className={`iv-timeline-item p-4 ${active?"iv-timeline-active":""}`}
                    >
                      <div className="flex flex-wrap items-baseline gap-3">
                        <span
                          className={`text-xs uppercase tracking-[0.14em] ${
                            done || active
                              ? "text-primary"
                              : "text-muted-foreground"
                          }`}
                        >
                          {done || (active && stage.key==="accepted") ? t("Completed") : active ? t("In progress") : t("Upcoming")}
                        </span>
                        <h4 className="font-serif text-xl text-ink">
                          {t(stage.title)}
                        </h4>
                      </div>
                      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                        {t(stage.body)}
                      </p>
                      {active && (
                        <p className="mt-3 iv-next-action p-3 text-sm leading-relaxed">
                          <strong>{t("Next step")}</strong> · {t(stage.next)}
                        </p>
                      )}
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
        )}
          </section>
        </div>
      </div>
    </SiteLayout>
  );
}
