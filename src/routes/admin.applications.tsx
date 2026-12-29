import { useCallback, useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { TURNOVER_LABELS, PRO_BONO_LABELS } from "@/lib/professional-terms";
import { NETWORK_LABELS, SOURCE_LABELS } from "@/lib/network-interest";
import { SiteLayout, PageHero, Section } from "@/components/site/site-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  APPLICATION_STAGES,
  listApplications,
  updateApplication,
  isCurrentUserAdmin,
  signInFormsAdmin, signOutFormsAdmin,
  listContactRequests, listNewsletterMembers, unsubscribeNewsletterMember,
  type ContactRequest, type NewsletterMember,
  type AdminApplication,
  type ApplicationStage,
} from "@/lib/admin-applications.functions";

export const Route = createFileRoute("/admin/applications")({
  head: () => ({
    meta: [
      { title: "Applications Dashboard — Integral Values Admin" },
      {
        name: "description",
        content:
          "Internal dashboard to review affiliate applications, filter them by stage and record next steps.",
      },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "Applications Dashboard — Integral Values" },
      {
        property: "og:description",
        content: "Internal review dashboard for affiliate applications.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminApplicationsPage,
});

const STAGE_LABEL: Record<ApplicationStage, string> = {
  new: "Application received",
  in_review: "Under review",
  interview: "Intake interview",
  accepted: "Affiliation confirmed",
  declined: "Not retained",
};

function AdminApplicationsPage() {
  const [admin, setAdmin] = useState<boolean | null>(null);
  const check = useServerFn(isCurrentUserAdmin);
  useEffect(() => {
    check({}).then(setAdmin).catch(() => setAdmin(false));
  }, [check]);

  return (
    <SiteLayout>
      <PageHero
        eyebrow="Internal"
        title="Applications dashboard."
        lead="Review affiliate applications, filter them by stage and record the next step for each applicant."
      />
      <Section eyebrow="Review" title="Affiliate applications">
        {admin === null ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : !admin ? (
          <SignInCard onSignedIn={() => setAdmin(true)} />
        ) : (
          <Dashboard onSignedOut={() => setAdmin(false)} />
        )}
      </Section>
    </SiteLayout>
  );
}

function SignInCard({onSignedIn}:{onSignedIn:()=>void}) {
  const login = useServerFn(signInFormsAdmin);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await login({data:{email,password}});
      setPassword("");
      onSignedIn();
    } catch { setError("Sign in failed. Check your credentials or try again later."); }
    finally { setBusy(false); }

  }

  return (
    <form
      method="post"
      onSubmit={submit}
      className="max-w-md space-y-5 border border-border bg-card p-8"
    >
      <h3 className="font-serif text-2xl text-ink">Administrator sign in</h3>
      <div className="space-y-2">
        <Label htmlFor="admin-email" className="text-xs uppercase tracking-[0.14em]">
          Email
        </Label>
        <Input
          id="admin-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label
          htmlFor="admin-password"
          className="text-xs uppercase tracking-[0.14em]"
        >
          Password
        </Label>
        <Input
          id="admin-password"
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>
      {error && <p className="text-xs text-primary">{error}</p>}
      <Button type="submit" disabled={busy}>
        {busy ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}

function Dashboard({onSignedOut}:{onSignedOut:()=>void}) {
  const logout = useServerFn(signOutFormsAdmin);
  async function signOut() { try { await logout({}); onSignedOut(); } catch { toast.error("Sign out could not be completed."); } }
  const load = useServerFn(listApplications);
  const [filter, setFilter] = useState<"all" | ApplicationStage>("all");
  const [rows, setRows] = useState<AdminApplication[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(
    async (status: "all" | ApplicationStage) => {
      setLoading(true);
      try {
        setRows(await load({ data: { status } }));
      } catch {
        toast.error("Could not load applications.");
      } finally {
        setLoading(false);
      }
    },
    [load],
  );

  useEffect(() => { void refresh(filter); }, [filter, refresh]);

  return (
    <div className="space-y-8">
      <FormsInbox />
      <h3 className="font-serif text-2xl text-ink">Affiliate applications</h3>
      <div className="flex flex-wrap items-center gap-3">
        {(["all", ...APPLICATION_STAGES] as const).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setFilter(s)}
            className={`border px-4 py-2 text-xs uppercase tracking-[0.14em] transition ${
              filter === s
                ? "border-primary text-primary"
                : "border-border text-muted-foreground hover:text-ink"
            }`}
          >
            {s === "all" ? "All" : STAGE_LABEL[s]}
          </button>
        ))}
        <Button
          variant="outline"
          className="ml-auto"
          onClick={signOut}
        >
          Sign out
        </Button>
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading applications…</p>
      ) : rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No applications at this stage.
        </p>
      ) : (
        <div className="space-y-6">
          {rows.map((row) => (
            <ApplicationCard
              key={row.id}
              row={row}
              onSaved={(next) =>
                setRows((prev) =>
                  prev.map((r) => (r.id === next.id ? next : r)),
                )
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}

function ApplicationCard({
  row,
  onSaved,
}: {
  row: AdminApplication;
  onSaved: (next: AdminApplication) => void;
}) {
  const save = useServerFn(updateApplication);
  const [status, setStatus] = useState<ApplicationStage>(
    (APPLICATION_STAGES as readonly string[]).includes(row.status)
      ? (row.status as ApplicationStage)
      : "new",
  );
  const [note, setNote] = useState(row.status_note ?? "");
  const [busy, setBusy] = useState(false);

  async function onSave() {
    setBusy(true);
    try {
      const next = await save({
        data: { id: row.id, status, status_note: note.trim() || null },
      });
      onSaved(next);
      toast.success("Application updated.");
    } catch {
      toast.error("Could not save the update.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="border border-border bg-card p-8">
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.14em] text-muted-foreground">
            {row.reference_code} · {row.country}
          </p>
          <h4 className="mt-1 font-serif text-2xl text-ink">{row.full_name}</h4>
          <p className="mt-1 text-sm text-muted-foreground">
            {row.email}
            {row.phone ? ` · ${row.phone}` : ""}
          </p>
        </div>
        <p className="text-xs uppercase tracking-[0.14em] text-primary">
          {STAGE_LABEL[status]}
        </p>
      </div>

      <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-xs uppercase tracking-[0.14em] text-muted-foreground">Network interest</dt>
            <dd className="text-ink" data-testid="network-interest">{row.network_interest?NETWORK_LABELS[row.network_interest].en:"Not specified (earlier application)"}</dd>
            <dt className="mt-2 text-xs uppercase tracking-[0.14em] text-muted-foreground">Campaign entry</dt>
            <dd className="text-ink" data-testid="network-source">{row.network_source?SOURCE_LABELS[row.network_source]:"Not recorded (earlier application)"}</dd>
          </div>
          <div>
          <dt className="text-xs uppercase tracking-[0.14em] text-muted-foreground">
            Profession
          </dt>
          <dd className="text-ink">{row.profession}</dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-[0.14em] text-muted-foreground">
            Fields
          </dt>
          <dd className="text-ink">{row.fields}</dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="text-xs uppercase tracking-[0.14em] text-muted-foreground">
            Qualifications
          </dt>
          <dd className="leading-relaxed text-muted-foreground">
            {row.credentials}
          </dd>
        </div>
        {row.message && (
          <div className="sm:col-span-2">
            <dt className="text-xs uppercase tracking-[0.14em] text-muted-foreground">
              Message
            </dt>
            <dd className="leading-relaxed text-muted-foreground">
              {row.message}
            </dd>
          </div>
        )}
        <div>
          <dt className="text-xs uppercase tracking-[0.14em] text-muted-foreground">
            Referral
          </dt>
          <dd className="text-ink">{row.referral_code ?? "—"}</dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-[0.14em] text-muted-foreground">
            Submitted
          </dt>
          <dd className="text-ink">
            {new Date(row.created_at).toLocaleDateString()}
          </dd>
        </div>
      </dl>

      <div className="mt-6 border-t border-border pt-6 text-sm" aria-label="Optional collaboration preferences">
        <p className="text-xs uppercase tracking-[0.14em] text-muted-foreground">Collaboration preferences (optional, self-reported · not screening criteria)</p>
        <dl className="mt-3 grid gap-3 sm:grid-cols-2">
          <div><dt className="text-muted-foreground">Current annual professional turnover</dt><dd data-testid="current-turnover">{row.professional_terms?.current_turnover_band?TURNOVER_LABELS[row.professional_terms.current_turnover_band]+(row.professional_terms.currency&&row.professional_terms.current_turnover_band!=="none"&&row.professional_terms.current_turnover_band!=="discuss"?" "+row.professional_terms.currency:""):"Not provided"}</dd></div>
          <div><dt className="text-muted-foreground">Annual target through the network</dt><dd data-testid="target-turnover">{row.professional_terms?.target_turnover_band?(row.professional_terms.target_turnover_band==="none"?"No turnover target":TURNOVER_LABELS[row.professional_terms.target_turnover_band])+(row.professional_terms.currency&&row.professional_terms.target_turnover_band!=="none"&&row.professional_terms.target_turnover_band!=="discuss"?" "+row.professional_terms.currency:""):"Not provided"}</dd></div>
          <div><dt className="text-muted-foreground">Annual professional investment estimate</dt><dd data-testid="investment-budget">{row.professional_terms?.investment_amount!==undefined?row.professional_terms.investment_amount+" "+row.professional_terms.currency:"Not provided / discuss"}</dd></div>
          <div><dt className="text-muted-foreground">Pro bono availability (nonbinding)</dt><dd data-testid="pro-bono">{row.professional_terms?.pro_bono_availability?PRO_BONO_LABELS[row.professional_terms.pro_bono_availability]:"Not provided"}</dd></div>
        </dl>
      </div>
      <div className="mt-6 border-t border-border pt-6 text-sm">
        <p className="text-xs uppercase tracking-[0.14em] text-muted-foreground">Screening (self-reported)</p>
        <p data-testid="screening-track">{row.screening_track==="om"?"OM Academy education / mentoring · individual review":row.screening_track==="iv"?"Integral Values professional-practice preselection":"Earlier screening record"}{row.screening_version?" ("+row.screening_version+")":""}</p>
        <p>{row.screening_track==="om"?"Individual review required":row.screening_outcome}</p>
        <dl className="mt-2 grid gap-2 sm:grid-cols-2">{Object.entries(row.screening).map(([key,value])=><div key={key}><dt className="text-muted-foreground">{key}</dt><dd>{value}</dd></div>)}</dl>
        <p className="mt-5 text-xs uppercase tracking-[0.14em] text-muted-foreground">Referees (private)</p>
        {row.referees.map((r,i)=><p key={i} className="mt-2">{r.name} · {r.email} · {r.relationship}</p>)}
      </div>
      <div className="mt-8 grid gap-5 border-t border-border pt-6 sm:grid-cols-[220px_1fr]">
        <div className="space-y-2">
          <Label
            htmlFor={`stage-${row.id}`}
            className="text-xs uppercase tracking-[0.14em]"
          >
            Stage
          </Label>
          <select
            id={`stage-${row.id}`}
            value={status}
            onChange={(e) => setStatus(e.target.value as ApplicationStage)}
            className="h-10 w-full border border-border bg-card px-3 text-sm text-ink"
          >
            {APPLICATION_STAGES.map((s) => (
              <option key={s} value={s}>
                {STAGE_LABEL[s]}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <Label
            htmlFor={`note-${row.id}`}
            className="text-xs uppercase tracking-[0.14em]"
          >
            Next step note (visible to the applicant)
          </Label>
          <Textarea
            id={`note-${row.id}`}
            rows={3}
            maxLength={1000}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>
        <div className="sm:col-span-2">
          <Button onClick={onSave} disabled={busy}>
            {busy ? "Saving…" : "Save update"}
          </Button>
        </div>
      </div>
    </article>
  );
}

function FormsInbox() {
  const contacts = useServerFn(listContactRequests);
  const newsletters = useServerFn(listNewsletterMembers);
  const unsubscribe = useServerFn(unsubscribeNewsletterMember);
  const [tab,setTab] = useState<"contact"|"newsletter"|null>(null);
  const [contactRows,setContactRows] = useState<ContactRequest[]>([]);
  const [members,setMembers] = useState<NewsletterMember[]>([]);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState(false);
  async function open(next:"contact"|"newsletter") {
    setTab(next);setBusy(true);setError(false);
    try {
      if(next==="contact") setContactRows(await contacts({}));
      else setMembers(await newsletters({}));
    } catch {setError(true);}
    finally {setBusy(false);}
  }
  async function optOut(id:string) {
    if(!window.confirm("Record this person's unsubscribe request?")) return;
    try {
      await unsubscribe({data:{id}});
      await open("newsletter");
    } catch {toast.error("Could not save the unsubscribe.");}
  }
  return <section className="space-y-4 border border-border bg-card p-6">
    <h3 className="font-serif text-2xl text-ink">Website inquiries & newsletter</h3>
    <p className="text-sm text-muted-foreground">Private records. New subscriptions are stored here; campaign delivery is not yet connected. Only send to a verified marketing audience and honor unsubscribe requests.</p>
    <div className="flex gap-2 flex-wrap">
      <Button variant="outline" disabled={busy} onClick={()=>open("contact")}>Contact inquiries</Button>
      <Button variant="outline" disabled={busy} onClick={()=>open("newsletter")}>Newsletter memberships</Button>
    </div>
    {busy ? <p>Loading…</p> : error ? <p className="text-primary">Could not load records. Try again.</p> : tab==="contact" ? (
      contactRows.length ? <div className="space-y-4">{contactRows.map(row=><article key={row.id} className="border p-4 text-sm">
        <h4 className="font-serif text-lg">{row.first_name} {row.last_name}</h4>
        <p>{row.email} {row.phone && " · "+row.phone}</p>
        <p>{row.interest} · {new Date(row.created_at).toLocaleDateString()}</p>
        <p className="whitespace-pre-wrap mt-2">{row.message}</p>
      </article>)}</div> : <p>No inquiries.</p>
    ) : tab==="newsletter" ? (
      members.length ? <div className="space-y-3">{members.map(row=><article key={row.id} className="border p-3 text-sm flex flex-wrap gap-3 justify-between items-center">
        <div><p>{row.email}</p><p>{row.status} · {new Date(row.consent_at).toLocaleDateString()} · consent {row.consent_version}</p></div>
        {row.status==="subscribed" && <Button variant="outline" onClick={()=>optOut(row.id)}>Record unsubscribe</Button>}
      </article>)}</div> : <p>No memberships.</p>
    ) : null}
  </section>;
}
