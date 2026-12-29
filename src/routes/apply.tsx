import { useEffect, useMemo, useState } from "react";
import { isSiteLocale } from "@/lib/site-language";
import { useApplicationCopy, applicationText } from "@/lib/apply-copy";
import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { SiteLayout } from "@/components/site/site-layout";
import { ArrowLeft, ArrowRight, ShieldCheck, CheckCircle2 } from "lucide-react";
import { normalizeReferralCode } from "@/lib/referral-code";
import { professionalTermsSchema, TURNOVER_BANDS, TURNOVER_LABELS, PROFESSIONAL_CURRENCIES, PRO_BONO_OPTIONS, PRO_BONO_LABELS, type ProfessionalTerms } from "@/lib/professional-terms";
import { trackForInterest, type ScreeningTrack } from "@/lib/associate-screening";
import { NETWORK_INTERESTS, NETWORK_LABELS, parseNetworkInterest, campaignSource, type NetworkInterest, type NetworkSource } from "@/lib/network-interest";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  AffiliateScreening,
  type ScreeningAnswers,
  type ScreeningOutcome,
} from "@/components/site/affiliate-screening";
import {
  startApplication,
  confirmApplication,
  submitApplication,
} from "@/lib/apply.functions";

export const Route = createFileRoute("/apply")({
  head: () => ({
    meta: [
      { name: "referrer", content: "no-referrer" },
      { title: "Apply — Integral Values Associate Network" },
      {
        name: "description",
        content:
          "Apply to the Integral Values Associate Network: create a secure application link, answer the screening questions and submit your application with three referees.",
      },
      { property: "og:title", content: "Apply — Integral Values" },
      {
        property: "og:description",
        content:
          "Create a secure application link, answer the screening questions and submit your application with three referees.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ApplyPage,
});

const detailsSchema = z.object({
  full_name: z.string().trim().min(2, "Please enter your full name").max(100),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  country: z.string().trim().min(2, "Please enter your country").max(80),
  profession: z.string().trim().min(2, "Please enter your profession").max(120),
  credentials: z
    .string()
    .trim()
    .min(10, "Please describe your qualifications (at least 10 characters)")
    .max(1000),
  fields: z
    .string()
    .trim()
    .min(3, "Please list the fields you practise in")
    .max(300),
  message: z.string().trim().max(1500).optional().or(z.literal("")),
});

const refereeSchema = z.object({
  name: z.string().trim().min(2, "Referee name is required").max(100),
  email: z.string().trim().email("Enter a valid referee email").max(255),
  relationship: z
    .string()
    .trim()
    .min(2, "Describe how they know your practice")
    .max(120),
});

type Details = z.infer<typeof detailsSchema>;
type Referee = z.infer<typeof refereeSchema>;

const EMPTY_DETAILS: Details = {
  full_name: "",
  phone: "",
  country: "",
  profession: "",
  credentials: "",
  fields: "",
  message: "",
};

const EMPTY_REFEREES: Referee[] = [
  { name: "", email: "", relationship: "" },
  { name: "", email: "", relationship: "" },
  { name: "", email: "", relationship: "" },
];

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  const { t, errorText } = useApplicationCopy();
  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="text-sm font-medium">
        {t(label)}
      </Label>
      {children}
      {error && <p role="alert" className="text-xs text-primary">{errorText(error)}</p>}
    </div>
  );
}

function Steps({ current }: { current: number }) {
  const { t } = useApplicationCopy();
  const labels = ["Email", "Secure link", "Screening", "Profile & referees"];
  return (
    <nav aria-label={t("Application progress")} className="mb-6">
      <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {labels.map((label,i)=><li key={label} aria-current={i===current?"step":undefined} className={`iv-progress ${i===current?"iv-progress-active":i<current?"iv-progress-complete":""}`}>
          <span className="iv-step-number">{i<current?<CheckCircle2 size={16} aria-hidden="true"/>:i+1}</span><span>{t(label)}</span>
        </li>)}
      </ol>
    </nav>
  );
}

function PrivacyNotice() {
  const { t } = useApplicationCopy();
  return (
    <details className="iv-panel iv-privacy p-4 text-sm leading-relaxed iv-subtle">
      <summary className="cursor-pointer font-semibold">{t("How we handle your information")}</summary>
      <ul className="mt-4 space-y-2">
        <li>
          <span className="text-ink">{t("Controller.")}</span>{" "}{t("Integral Values Psy & Co is the data controller for this application.")}
        </li>
        <li>
          <span className="text-ink">{t("Purpose.")}</span>{" "}{t("Your details, screening answers, network preference, campaign entry (if specified) and referee contacts are used only to assess and route your application to the selected associate network(s) through the shared Integral Values intake. Optional professional turnover, investment and pro bono estimates help tailor a possible collaboration proposal; they are not screening or exclusion criteria. This is not consent to marketing.")}
        </li>
        <li>
          <span className="text-ink">{t("Referees.")}</span>{" "}{t("We contact your referees only if your application moves to review — please make sure they agree to be named.")}
        </li>
        <li>
          <span className="text-ink">{t("Retention.")}</span>{" "}{t("Application data is kept only as long as necessary for review, follow-up and applicable legal or accountability requirements. We do not sell it for marketing.")}
        </li>
        <li>
          <span className="text-ink">{t("Your rights.")}</span>{" "}{t("Depending on applicable law, you may request access, correction, deletion or restriction of your personal data by writing to us via the")}{" "}
          <Link to="/contact" className="text-primary underline">
            {t("contact page")}
          </Link>
          .
        </li>
      </ul>
    </details>
  );
}

function ConsentBox({
  id,
  checked,
  onChange,
  error,
  children,
}: {
  id: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  error?: string;
  children: React.ReactNode;
}) {
  const { errorText } = useApplicationCopy();
  return (
    <div className="space-y-1">
      <div className="flex items-start gap-3">
        <Checkbox
          id={id}
          checked={checked}
          onCheckedChange={(v) => onChange(v === true)}
          className="mt-1"
        />
        <Label
          htmlFor={id}
          className="text-sm font-normal leading-relaxed text-muted-foreground"
        >
          {children}
        </Label>
      </div>
      {error && <p className="ps-7 text-xs text-primary">{errorText(error)}</p>}
    </div>
  );
}

function NetworkChoice({value,onChange,error,id}:{value:NetworkInterest|null;onChange:(interest:NetworkInterest)=>void;error?:string;id:string}) {
  const { t, locale, errorText } = useApplicationCopy();
  return <fieldset className="space-y-2">
    <legend className="text-sm font-semibold">{t("Which associate network interests you? / Quel réseau vous intéresse ?")}</legend>
    <p className="text-xs iv-subtle">{t("One application, one review. Choose the network or networks you would like to join.")}</p>
    <RadioGroup dir={locale==="ar"?"rtl":"ltr"} value={value??""} onValueChange={v=>{const interest=parseNetworkInterest(v);if(interest)onChange(interest);}} aria-label={t("Network interest")} aria-invalid={Boolean(error)} aria-describedby={error?id+"-error":undefined} className="grid gap-2 sm:grid-cols-3">
      {NETWORK_INTERESTS.map(interest=><div key={interest} className={`iv-answer ${value===interest?"iv-answer-selected":""}`}>
        <RadioGroupItem id={id+"-"+interest} value={interest}/>
        <Label className="flex-1 cursor-pointer py-3 text-sm font-medium" htmlFor={id+"-"+interest}>{t(NETWORK_LABELS[interest].en)}{locale==="en"&&interest==="both"&& <span className="block text-xs iv-subtle">{NETWORK_LABELS[interest].fr}</span>}</Label>
      </div>)}
    </RadioGroup>
    {error&&<p id={id+"-error"} role="alert" className="text-xs text-primary">{errorText(error)}</p>}
  </fieldset>;
}

function ProfessionalPreferences({value,onChange,error}:{value:ProfessionalTerms;onChange:(value:ProfessionalTerms)=>void;error?:string}) {
  const { t, errorText } = useApplicationCopy();
  const update=<K extends keyof ProfessionalTerms>(key:K,v:ProfessionalTerms[K])=>onChange({...value,[key]:v});
  return <section className="iv-subpanel p-4 sm:p-5 space-y-4" aria-labelledby="professional-preferences-heading">
    <div>
      <h3 id="professional-preferences-heading" className="iv-section-title">{t("Your collaboration preferences")}</h3>
      <p className="mt-2 text-sm iv-subtle">{t("Optional and nonbinding. These professional figures help tailor a potential collaboration proposal during individual review. They are not eligibility criteria, do not affect screening, and imply no commitment, guaranteed missions or revenue. Do not share personal income.")}</p>
    </div>
    <div className="grid gap-4 sm:grid-cols-2">
      <Field id="current_turnover_band" label="Current annual professional turnover (approximate)">
        <select id="current_turnover_band" value={value.current_turnover_band??""} onChange={e=>update("current_turnover_band",(e.target.value||undefined) as ProfessionalTerms["current_turnover_band"])} className="h-11 w-full rounded-lg border border-input bg-white px-3 text-sm">
          <option value="">{t("Not provided")}</option>{TURNOVER_BANDS.map(b=><option key={b} value={b}>{t(TURNOVER_LABELS[b])}</option>)}
        </select>
      </Field>
      <Field id="target_turnover_band" label="Annual turnover targeted through the network (estimate)">
        <select id="target_turnover_band" value={value.target_turnover_band??""} onChange={e=>update("target_turnover_band",(e.target.value||undefined) as ProfessionalTerms["target_turnover_band"])} className="h-11 w-full rounded-lg border border-input bg-white px-3 text-sm">
          <option value="">{t("Not provided")}</option>{TURNOVER_BANDS.map(b=><option key={b} value={b}>{t(b==="none"?"No turnover target":TURNOVER_LABELS[b])}</option>)}
        </select>
      </Field>
      <Field id="investment_amount" label="Annual professional investment budget (if agreed)">
        <Input id="investment_amount" inputMode="numeric" placeholder={t("Optional whole amount")} value={value.investment_amount??""} maxLength={9} onChange={e=>update("investment_amount",e.target.value||undefined)} />
      </Field>
      <Field id="professional_currency" label="Currency for these approximate figures">
        <select id="professional_currency" value={value.currency??""} onChange={e=>update("currency",(e.target.value||undefined) as ProfessionalTerms["currency"])} className="h-11 w-full rounded-lg border border-input bg-white px-3 text-sm">
          <option value="">{t("Not provided / discuss another currency")}</option>{PROFESSIONAL_CURRENCIES.map(c=><option key={c} value={c}>{c}</option>)}
        </select>
      </Field>
    </div>
    <div className="space-y-2">
      <Label htmlFor="pro_bono_availability" className="text-sm font-medium">{t("Pro bono availability (optional)")}</Label>
      <select id="pro_bono_availability" value={value.pro_bono_availability??""} onChange={e=>update("pro_bono_availability",(e.target.value||undefined) as ProfessionalTerms["pro_bono_availability"])} className="h-11 w-full rounded-lg border border-input bg-white px-3 text-sm">
        <option value="">{t("Not provided")}</option>{PRO_BONO_OPTIONS.map(b=><option key={b} value={b}>{t(PRO_BONO_LABELS[b])}</option>)}
      </select>
      <p className="text-xs iv-subtle">{t("Availability for separately agreed unpaid activities; distinct from any applicable IV solidarity clause or supervision. No pro bono commitment is created by applying.")}</p>
    </div>
    {error&&<p role="alert" className="text-xs text-primary">{errorText(error)}</p>}
  </section>;
}

function ApplyPage() {
  const { t, locale } = useApplicationCopy();
  const start = useServerFn(startApplication);
  const confirm = useServerFn(confirmApplication);
  const submit = useServerFn(submitApplication);

  const [step, setStep] = useState(0);
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [referral, setReferral] = useState<string | null>(null);
  const [networkInterest,setNetworkInterest]=useState<NetworkInterest|null>(null);
  const [networkSource,setNetworkSource]=useState<NetworkSource>("direct");
  const [networkError,setNetworkError]=useState<string|undefined>();
  const [screening, setScreening] = useState<{
    track: ScreeningTrack;
    answers: ScreeningAnswers;
    outcome: ScreeningOutcome;
  } | null>(null);
  const [details, setDetails] = useState<Details>(EMPTY_DETAILS);
  const [professionalTerms,setProfessionalTerms]=useState<ProfessionalTerms>({});
  const [referees, setReferees] = useState<Referee[]>(EMPTY_REFEREES);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [reference, setReference] = useState<string | null>(null);
  const [startConsent, setStartConsent] = useState(false);
  const [startConsentError, setStartConsentError] = useState<string | null>(
    null,
  );
  const [consent, setConsent] = useState({
    processing: false,
    referees: false,
    accuracy: false,
  });

  const confirmLink = useMemo(
    () =>
      token && typeof window !== "undefined"
        ? `${window.location.origin}/apply?${new URLSearchParams({token,...(referral?{ref:referral}:{}),...(networkInterest?{network:networkInterest}:{}),source:networkSource,lang:locale})}`
        : null,
    [token,referral,networkInterest,networkSource,locale],
  );

  useEffect(() => {
    const url = new URL(window.location.href);
    const requestedLanguage=url.searchParams.get("lang");
    const initialText=(message:string)=>applicationText(isSiteLocale(requestedLanguage)?requestedLanguage:locale,message);
    // Referral belongs to this explicit URL, not a stale browser-wide value.
    // The private bearer link carries it forward if opened on another browser.
    setReferral(normalizeReferralCode(url.searchParams.get("ref")));
    setNetworkInterest(parseNetworkInterest(url.searchParams.get("network")));
    setNetworkSource(campaignSource(url.searchParams.get("source"),url.searchParams.get("network")));

    const urlToken = url.searchParams.get("token");
    if (!urlToken) return;
    setBusy(true);
    confirm({ data: { token: urlToken } })
      .then((res) => {
        if (!res) {
          toast.error(initialText("This secure link is invalid or has expired."));
          return;
        }
        if (res.submitted) {
          toast.error(initialText("This application has already been submitted."));
          return;
        }
        setEmail(res.email);
        setToken(urlToken);
        url.searchParams.delete("token");
        window.history.replaceState(window.history.state, "", url);
        setStep(2);
        toast.success(initialText("Private link opened — you can answer the questions now."));
      })
      .catch(() => toast.error(initialText("We could not open this private link.")))
      .finally(() => setBusy(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function onStart(e: React.FormEvent) {
    e.preventDefault();
    const parsed = z.string().trim().email().max(255).safeParse(email);
    setEmailError(parsed.success ? null : "Enter a valid email address");
    setStartConsentError(
      startConsent
        ? null
        : "Please confirm you have read the privacy notice to continue",
    );
    setNetworkError(networkInterest?undefined:"Please choose a network.");
    if (!parsed.success || !startConsent || !networkInterest) return;
    setBusy(true);
    try {
      const res = await start({ data: { email: parsed.data, consent: true } });
      setToken(res.token);
      setStep(1);
    } catch {
      toast.error(t("We could not start your application. Please try again."));
    } finally {
      setBusy(false);
    }
  }

  const track=trackForInterest(networkInterest);
  function changeNetwork(interest:NetworkInterest) {
    if(trackForInterest(interest)!==track) {
      setScreening(null);
      setErrors({});
      if(step===3) {
        setStep(2);
        toast.info(t("Please answer the questions for your newly selected network."));
      }
    }
    setNetworkInterest(interest);
  }
  async function onSubmitAll(e: React.FormEvent) {
    e.preventDefault();
    const next: Record<string, string> = {};
    if(!networkInterest) next.network_interest="Please choose a network.";
    const parsedTerms=professionalTermsSchema.safeParse(professionalTerms);
    if(!parsedTerms.success)next.professional_terms=parsedTerms.error.issues[0]?.message??"Check the optional professional figures.";
    const parsedDetails = detailsSchema.safeParse(details);
    if (!parsedDetails.success) {
      for (const issue of parsedDetails.error.issues) {
        const key = String(issue.path[0]);
        if (!next[key]) next[key] = issue.message;
      }
    }
    referees.forEach((r, i) => {
      const parsed = refereeSchema.safeParse(r);
      if (!parsed.success) {
        for (const issue of parsed.error.issues) {
          const key = `referee_${i}_${String(issue.path[0])}`;
          if (!next[key]) next[key] = issue.message;
        }
      }
    });
    if (!consent.processing)
      next["consent_processing"] =
        "Please consent to the processing of your application data";
    if (!consent.referees)
      next["consent_referees"] =
        "Please confirm your referees agreed to be contacted";
    if (!consent.accuracy)
      next["consent_accuracy"] =
        "Please confirm the information you provided is accurate";
    setErrors(next);
    if (Object.keys(next).length > 0 || !parsedDetails.success || !parsedTerms.success) {
      toast.error(t("Please correct the highlighted fields."));
      return;
    }
    if (!token || !screening || !networkInterest || !track || screening.track!==track) {
      setScreening(null);setStep(2);return;
    }

    setBusy(true);
    try {
      const res = await submit({
        data: {
          token,
          ...parsedDetails.data,
          phone: parsedDetails.data.phone || null,
          message: parsedDetails.data.message || null,
          referral_code: referral,
          network_interest:networkInterest,
          network_source:networkSource,
          professional_terms:parsedTerms.data,
          screening: screening.answers,
          screening_track:screening.track,
          consent: { processing: true, referees: true, accuracy: true },
          screening_outcome: screening.outcome,
          referees: referees.map((r) => ({
            name: r.name.trim(),
            email: r.email.trim(),
            relationship: r.relationship.trim(),
          })),
        },
      });
      setReference(res.reference_code);
      setStep(4);
      toast.success(t("Application received — our team will review it individually."));
    } catch {
      toast.error(t("We could not send your application. Please try again."));
    } finally {
      setBusy(false);
    }
  }

  const setDetail = (k: keyof Details) => (v: string) =>
    setDetails((prev) => ({ ...prev, [k]: v }));

  const setReferee = (i: number, k: keyof Referee) => (v: string) =>
    setReferees((prev) =>
      prev.map((r, idx) => (idx === i ? { ...r, [k]: v } : r)),
    );

  return (
    <SiteLayout focused>
      <div className="iv-executive iv-journey">
        <div className="iv-executive-shell iv-journey-shell py-7 sm:py-10">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <Link to="/affiliate" className="iv-text-link inline-flex items-center gap-2"><ArrowLeft size={16} className={locale==="ar"?"rotate-180":undefined}/> {t("Associate Network")}</Link>
            <Link to="/affiliate/status" className="iv-text-link">{t("Track an existing application")}</Link>
          </div>
          <div className="mb-6">
            <p className="iv-kicker iv-kicker-dark">{t("Associate Network")} · {step < 4 ? t("Step {n} of 4",{n:step+1}) : t("Complete")}</p>
            <h1 className="iv-display iv-display-small mt-2">{t("Your application")}</h1>
            <p className="mt-2 text-sm iv-subtle">{t("One private application for Integral Values and OM Academy. Choose your network, answer its six questions, then complete your professional profile and three referees.")}</p>
          </div>
          {step < 4 && <Steps current={Math.min(step, 3)} />}
          <section aria-label={t("Application form")} className="iv-panel iv-form-panel p-5 sm:p-8">
            <div className="mb-5 flex items-center justify-between gap-3">
              <h2 className="iv-section-title" tabIndex={-1}>{t(["Start with your email","Your private link","Check your eligibility","Complete your profile","Application submitted"][Math.min(step,4)])}</h2>
              <ShieldCheck className="iv-icon shrink-0" size={23} aria-hidden="true"/>
            </div>

        {step === 0 && (
          <form method="post" onSubmit={onStart} noValidate className="space-y-5">
            <p className="text-sm leading-relaxed text-muted-foreground">
              {t("Enter the email address we can use if your application moves forward. Your private link expires after seven days.")}
            </p>
            <Field id="apply_email" label="Email address" error={emailError ?? undefined}>
              <Input
                id="apply_email"
                autoComplete="email"
                type="email"
                    dir="ltr"
                value={email}
                maxLength={255}
                onChange={(e) => setEmail(e.target.value)}
              />
            </Field>
            <NetworkChoice id="network-start" value={networkInterest} onChange={v=>{setNetworkInterest(v);setNetworkError(undefined);}} error={networkError}/>
            <PrivacyNotice />
            <ConsentBox
              id="consent_start"
              checked={startConsent}
              onChange={(v) => {
                setStartConsent(v);
                if (v) setStartConsentError(null);
              }}
              error={startConsentError ?? undefined}
            >
              {t("I have read the privacy notice and agree that Integral Values Psy & Co may store my email address to create and manage this application.")}
            </ConsentBox>
            <Button type="submit" size="lg" disabled={busy} className="iv-action">
              {t(busy ? "Preparing…" : "Create my secure link")}<ArrowRight size={17} aria-hidden="true" className={locale==="ar"?"rotate-180":undefined}/>
            </Button>
          </form>
        )}

        {step === 1 && confirmLink && (
          <div className="iv-subpanel p-5 sm:p-6">
            <h3 className="font-serif text-2xl text-ink">
              {t("Open your secure application link")}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {t("A private link has been created for")}{" "}
              <bdi className="text-primary" dir="ltr">{email}</bdi>.{" "}{t("Open it to unlock the questionnaire. Keep it private; it expires after seven days.")}
            </p>
            <p dir="ltr" className="mt-4 break-all rounded-xl border bg-white p-3 text-xs iv-subtle">
              {confirmLink}
            </p>
            <div className="mt-6 flex flex-wrap gap-4">
              <Button
                variant="outline"
                onClick={async () => {
                  try { await navigator.clipboard.writeText(confirmLink); toast.success(t("Secure link copied.")); }
                  catch { toast.error(t("Copy the private link manually.")); }
                }}
              >
                {t("Copy link")}
              </Button>
              <Button
                className="iv-action"
                onClick={() => {
                  window.location.href = confirmLink;
                }}
              >
                {t("Open secure link")}
              </Button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-8">
            <p className="text-sm text-muted-foreground">
              {t("Applying as")} <bdi className="text-primary" dir="ltr">{email}</bdi>
            </p>
            <NetworkChoice id="network-screening" value={networkInterest} onChange={changeNetwork}/>
            {networkInterest==="both" && <p className="iv-next-action p-3 text-sm">{t("Both networks use the Integral Values professional-practice preselection first. If those criteria do not apply to you, select OM Academy only for its education and mentoring questions.")}</p>}
            {track && (screening ? (
              <div className="flex flex-wrap items-center justify-between gap-4 border border-border bg-card px-5 py-4">
                <p className="text-xs uppercase tracking-[0.14em] text-muted-foreground">
                  {t("Screening")}{" "}
                  <span className="text-primary">
                    {t(screening.outcome === "eligible"
                      ? "passed"
                      : track==="om"?"ready for individual review":"passed with notes")}
                  </span>
                </p>
                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => setScreening(null)}
                    className="text-xs text-primary underline"
                  >
                    {t("Retake screening")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="text-xs text-primary underline"
                  >
                    {t("Continue")}
                  </button>
                </div>
              </div>
            ) : (
              <AffiliateScreening key={track} track={track}
                onComplete={(answers, outcome) => {
                  setScreening({ answers, outcome, track });
                  setStep(3);
                }}
              />
            ))}
          </div>
        )}

        {step === 3 && (
          <form method="post" onSubmit={onSubmitAll} noValidate className="space-y-7">
            <div className="space-y-6">
              <p className="text-sm text-muted-foreground">
                {t("Applying as")} <bdi className="text-primary" dir="ltr">{email}</bdi>
                {referral && (
                  <>
                    {" "}
                    {t("· referral code provided")}{" "}
                    <bdi className="text-primary" dir="ltr">{referral}</bdi>
                  </>
                )}
              </p>

              <NetworkChoice id="network-final" value={networkInterest} onChange={changeNetwork} error={errors.network_interest}/>
              <p className="text-xs iv-subtle">{t("Professional information only. Do not include patient details, clinical cases, personal health information, CVs or diplomas at this stage.")}</p>
              <div className="grid gap-6 sm:grid-cols-2">
                <Field id="full_name" label="Full name" error={errors["full_name"]}>
                  <Input
                    id="full_name"
                    value={details.full_name}
                    maxLength={100}
                    onChange={(e) => setDetail("full_name")(e.target.value)}
                  />
                </Field>
                <Field id="phone" label="Phone (optional)" error={errors["phone"]}>
                  <Input
                    id="phone"
                    value={details.phone}
                    maxLength={40}
                    onChange={(e) => setDetail("phone")(e.target.value)}
                  />
                </Field>
                <Field id="country" label="Country" error={errors["country"]}>
                  <Input
                    id="country"
                    value={details.country}
                    maxLength={80}
                    onChange={(e) => setDetail("country")(e.target.value)}
                  />
                </Field>
                <Field
                  id="profession"
                  label="Profession"
                  error={errors["profession"]}
                >
                  <Input
                    id="profession"
                    placeholder={t(track==="om"?"Educator, mentor, trainer, subject expert…":"Clinical psychologist, coach, supervisor…")}
                    value={details.profession}
                    maxLength={120}
                    onChange={(e) => setDetail("profession")(e.target.value)}
                  />
                </Field>
              </div>

              <Field id="fields" label="Fields of practice" error={errors["fields"]}>
                <Input
                  id="fields"
                  placeholder={t(track==="om"?"Education, leadership, research, professional expertise":"Counselling, coaching, cross-culture, CORE")}
                  value={details.fields}
                  maxLength={300}
                  onChange={(e) => setDetail("fields")(e.target.value)}
                />
              </Field>

              <Field
                id="credentials"
                label="Qualifications & experience"
                error={errors["credentials"]}
              >
                <Textarea
                  id="credentials"
                  rows={4}
                  maxLength={1000}
                  value={details.credentials}
                  onChange={(e) => setDetail("credentials")(e.target.value)}
                />
              </Field>

              <Field
                id="message"
                label="Anything else (optional)"
                error={errors["message"]}
              >
                <Textarea
                  id="message"
                  rows={3}
                  maxLength={1500}
                  value={details.message}
                  onChange={(e) => setDetail("message")(e.target.value)}
                />
              </Field>
            </div>

            <ProfessionalPreferences value={professionalTerms} onChange={setProfessionalTerms} error={errors.professional_terms}/>

            <div className="space-y-6">
              <div>
                <h3 className="iv-section-title">
                  {t("Three referees for review")}
                </h3>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                  {t(track==="om"?"Name three professional referees who can speak to your relevant expertise, education, mentoring or professional practice and ethics.":"Name three professional referees who can speak to your relevant practice, ethics and supervision history.")}{" "}{t("We contact them only if your application moves to review.")}
                </p>
              </div>
              {referees.map((r, i) => (
                <div
                  key={i}
                  className="iv-subpanel grid gap-4 p-4 sm:grid-cols-3"
                >
                  <Field
                    id={`referee_${i}_name`}
                    label={t("Referee {n} — name",{n:i+1})}
                    error={errors[`referee_${i}_name`]}
                  >
                    <Input
                      id={`referee_${i}_name`}
                      value={r.name}
                      maxLength={100}
                      onChange={(e) => setReferee(i, "name")(e.target.value)}
                    />
                  </Field>
                  <Field
                    id={`referee_${i}_email`}
                    label="Email"
                    error={errors[`referee_${i}_email`]}
                  >
                    <Input
                      id={`referee_${i}_email`}
                      type="email"
                    dir="ltr"
                      value={r.email}
                      maxLength={255}
                      onChange={(e) => setReferee(i, "email")(e.target.value)}
                    />
                  </Field>
                  <Field
                    id={`referee_${i}_relationship`}
                    label="Relationship"
                    error={errors[`referee_${i}_relationship`]}
                  >
                    <Input
                      id={`referee_${i}_relationship`}
                      placeholder={t(track==="om"?"Colleague, programme lead, employer…":"Supervisor, colleague, training director…")}
                      value={r.relationship}
                      maxLength={120}
                      onChange={(e) =>
                        setReferee(i, "relationship")(e.target.value)
                      }
                    />
                  </Field>
                </div>
              ))}
            </div>

            <div className="space-y-5 border-t border-border pt-8">
              <ConsentBox
                id="consent_processing"
                checked={consent.processing}
                onChange={(v) =>
                  setConsent((prev) => ({ ...prev, processing: v }))
                }
                error={errors["consent_processing"]}
              >
                {t("I agree that Integral Values Psy & Co may process the information in this application for the purpose of assessing my eligibility for the selected associate network(s) and, if I choose to provide optional professional estimates, to tailor a potential collaboration proposal. These estimates are not screening criteria.")}
              </ConsentBox>
              <ConsentBox
                id="consent_referees"
                checked={consent.referees}
                onChange={(v) =>
                  setConsent((prev) => ({ ...prev, referees: v }))
                }
                error={errors["consent_referees"]}
              >
                {t("I confirm that the three referees named above have agreed to be listed and may be contacted by Integral Values if my application moves to review.")}
              </ConsentBox>
              <ConsentBox
                id="consent_accuracy"
                checked={consent.accuracy}
                onChange={(v) =>
                  setConsent((prev) => ({ ...prev, accuracy: v }))
                }
                error={errors["consent_accuracy"]}
              >
                {t("I confirm that the information I have provided is accurate to the best of my knowledge.")}
              </ConsentBox>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <Button type="submit" size="lg" disabled={busy} className="iv-action">
                {t(busy ? "Sending…" : "Submit application")}<ArrowRight size={17} aria-hidden="true" className={locale==="ar"?"rotate-180":undefined}/>
              </Button>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {t("Your data is processed solely to review your application and manage the affiliation process.")}
              </p>
            </div>
          </form>
        )}

        {step === 4 && (
          <div className="max-w-2xl border border-border bg-card p-8">
            <h3 className="font-serif text-2xl text-ink">{t("Thank you.")}</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {t("Your application and three referees have been received. Each profile is reviewed individually and our team will contact you with the next step.")}
            </p>
            {reference && (
              <div className="mt-5 iv-panel p-5">
                <p className="text-xs uppercase tracking-[0.14em] text-muted-foreground">
                  {t("Your reference code")}
                </p>
                <p dir="ltr" className="mt-2 break-all text-xl font-semibold text-ink">
                  {reference}
                </p>
                <Link
                  to="/affiliate/status"
                  className="iv-action mt-4 inline-flex"
                >
                  {t("Track my application")} <ArrowRight size={17} className={locale==="ar"?"rotate-180":undefined}/>
                </Link>
              </div>
            )}
          </div>
        )}
          </section>
        </div>
      </div>
    </SiteLayout>
  );
}
