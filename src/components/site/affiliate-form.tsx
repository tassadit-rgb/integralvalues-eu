import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createReferral } from "@/lib/referral.functions";

// The direct legacy submission bypassed the full application/consent/referee workflow.
// Keep the export for compatibility but route to the canonical four-step form.
export function AffiliateForm() {
  return <Link to="/apply" className="text-primary underline">Start an application</Link>;
}

const referrerSchema = z.object({
  name: z.string().trim().max(100).optional().or(z.literal("")),
  email: z.string().trim().email("Enter a valid email address").max(255),
});

export function ReferralCapture() {
  const create = useServerFn(createReferral);
  const [notice, setNotice] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [code, setCode] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const link = useMemo(
    () =>
      code && typeof window !== "undefined"
        ? `${window.location.origin}/affiliate?ref=${encodeURIComponent(code)}`
        : null,
    [code],
  );

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = referrerSchema.safeParse({ name, email });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Invalid input");
      return;
    }
    if (!notice) { setError("Please acknowledge the privacy notice."); return; }
    setError(null);
    setBusy(true);
    try {
      const result = await create({data:{...parsed.data,notice:true}});
      setCode(result.code);
      toast.success("Your referral code is ready.");
    } catch {
      toast.error("We could not create your referral code. Please try again.");
    } finally { setBusy(false); }

  }

  if (code && link) {
    return (
      <div className="border border-border bg-card p-8">
        <p className="text-xs uppercase tracking-[0.14em] text-muted-foreground">
          Your referral code
        </p>
        <p className="mt-2 font-serif text-3xl text-primary">{code}</p>
        <p className="mt-4 break-all text-sm text-muted-foreground">{link}</p>
        <Button
          className="mt-6"
          onClick={async () => {
            try { await navigator.clipboard.writeText(link); toast.success("Referral link copied."); }
            catch { toast.error("Copy the referral link manually."); }
          }}
        >
          Copy referral link
        </Button>
      </div>
    );
  }

  return (
    <form method="post" onSubmit={onSubmit} noValidate className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="ref_name" className="text-xs uppercase tracking-[0.14em]">
            Name (optional)
          </Label>
          <Input
            id="ref_name"
            value={name}
            maxLength={100}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="ref_email" className="text-xs uppercase tracking-[0.14em]">
            Email
          </Label>
          <Input
            id="ref_email"
            type="email"
            value={email}
            maxLength={255}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
      </div>
      <label className="flex gap-2 items-start text-xs text-muted-foreground">
        <input type="checkbox" checked={notice} onChange={(e)=>setNotice(e.target.checked)} required />
        <span>I have read the <Link to="/privacy" className="underline">privacy notice</Link> and understand how my email is used to create the referral code.</span>
      </label>
      {error && <p className="text-xs text-primary">{error}</p>}
      <Button type="submit" size="lg" disabled={busy}>
        {busy ? "Creating…" : "Get my referral code"}
      </Button>
    </form>
  );
}
