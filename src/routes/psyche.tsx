import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout, PageHero, Section, CardTile } from "@/components/site/site-layout";
import { IntegralCapsules } from "@/components/site/integral-capsules";
import { EmotiveImage } from "@/components/site/emotive-image";
import humanPsyche from "@/assets/human-psyche.jpg";
import {
  VALUES_LEVELS,
  VALUES_RANKING_GROUPS,
  VALUES_RANKING_NOTE,
} from "@/lib/values-ranking";

export const Route = createFileRoute("/psyche")({
  head: () => ({
    meta: [
      { title: "Psyché™ — Care, Learning & Assessment" },
      {
        name: "description",
        content:
          "Psyché™ connects integral care and education through reflective capsules, self-checks and structured psychological and leadership assessment.",
      },
      { property: "og:title", content: "Psyché™ — a bridge between care and learning" },
      {
        property: "og:description",
        content:
          "Integral resources and psychological and leadership assessment interpreted in context.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PsychePage,
});

const LAB = [
  { title: "Cognitive (IQ)", body: "Standardised cognitive assessment for adults and adolescents, with a written report and a restitution session." },
  { title: "ADHD", body: "Structured attention-deficit evaluation combining clinical interview, validated scales and collateral history." },
  { title: "HPI / Giftedness", body: "High potential identification, and the emotional life that often accompanies it." },
  { title: "Personality", body: "Trait and dynamic personality inventories used to understand patterns rather than to classify people." },
  { title: "Burnout", body: "Exhaustion, depersonalisation and efficacy measured precisely, with a return-to-balance plan." },
  { title: "Values Ranking", body: "A structured reflective ranking of personal, relational, cultural and professional values to clarify priorities, tensions and direction." },
  { title: "Career Assessment", body: "Interests, values and drivers mapped against realistic professional pathways." },
  { title: "Couple Assessment", body: "Attachment, communication and satisfaction read together, with both partners present." },
  { title: "Leadership Assessment", body: "Executive profiling for selection, succession and development — used inside CORE and Executive C-Level." },
] as const;

function PsychePage() {
  return (
    <SiteLayout>
      <PageHero
        eyebrow="Psyché™"
        title="Discover yourself, with evidence and meaning."
        lead="A bridge between personalised care at Integral Values and structured education at Om.academy: explore, reflect and understand yourself in context. Psyché™ Lab provides assessment; Integral Capsules™ offers space to learn and reflect."
        quote="Self-awareness is the first step toward meaningful change."
      />

      <EmotiveImage
        src={humanPsyche}
        alt="A person in profile with eyes closed, soft light tracing the face"
        caption="The inner life, measured with respect."
      />

      <div className="mx-auto flex max-w-6xl flex-wrap gap-3 px-6 pt-10 lg:px-10">
        <a href="#psyche-lab" className="rounded-full border border-[#AEB5E8] px-5 py-3 text-sm text-[#100850] hover:bg-[#AEB5E8]/20">Psyché™ Lab & assessment</a>
        <a href="#capsules" className="rounded-full bg-[#100850] px-5 py-3 text-sm text-white hover:opacity-90">Explore Integral Capsules™</a>
      </div>
      <div id="psyche-lab" className="scroll-mt-24">
      <Section eyebrow="Psyché™ Lab" title="What we assess">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {LAB.map((l) => (
            <CardTile key={l.title} title={l.title} body={l.body} />
          ))}
        </div>
      </Section>
      </div>

      <Section muted eyebrow="Values Ranking" title="What matters most — and how deeply?">
        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          Values are rarely isolated. They interact with relationships, family, culture,
          work, migration and life stage. Psyché™ uses a cross-context values palette and
          then organises the person’s own ranking into three levels of centrality.
        </p>

        <div className="mt-10 grid gap-5 lg:grid-cols-3">
          {VALUES_LEVELS.map((level, index) => (
            <div
              key={level.label}
              className="rounded-[1.7rem] border bg-card p-6 shadow-[0_12px_30px_rgba(16,8,80,0.04)]"
              style={{
                borderColor:
                  index === 0
                    ? "rgba(229,39,154,0.28)"
                    : index === 1
                      ? "rgba(156,120,213,0.28)"
                      : "rgba(0,206,229,0.28)",
              }}
            >
              <p className="eyebrow">{level.level}</p>
              <h3 className="mt-3 font-serif text-2xl text-ink">{level.label}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {level.description}
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {level.values.map((value) => (
                  <span
                    key={value}
                    className="rounded-full border border-border bg-background px-3 py-1.5 text-xs text-ink/75"
                  >
                    {value}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 rounded-[1.6rem] border border-border bg-background/70 p-6 sm:p-8">
          <p className="text-[0.64rem] uppercase tracking-[0.22em] text-[#A5199B]">
            Crossed values palette
          </p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {VALUES_RANKING_GROUPS.map((group) => (
              <div key={group.label}>
                <p className="text-xs font-medium text-ink">{group.label}</p>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  {group.values.join(" · ")}
                </p>
              </div>
            ))}
          </div>
        </div>

        <p className="mt-6 max-w-3xl text-xs leading-relaxed text-muted-foreground">
          {VALUES_RANKING_NOTE}
        </p>
        <p className="mt-3 max-w-3xl text-xs leading-relaxed text-muted-foreground">
          Research-informed framework. Detailed methodology and references are documented separately for academic and research communication.
        </p>

        <Link
          to="/values-map"
          className="mt-7 inline-flex items-center rounded-full bg-[#100850] px-6 py-3 text-[0.68rem] uppercase tracking-[0.18em] text-white transition hover:opacity-90"
        >
          Try the Values Map
        </Link>
      </Section>

      <Section muted eyebrow="Free self-checks" title="Begin quietly, on your own">
        <div className="grid gap-8 md:grid-cols-2">
          <Link
            to="/asrs"
            className="border border-border bg-card p-8 transition-colors hover:bg-accent/40 md:col-span-2"
          >
            <h3 className="text-xl text-ink">ASRS-v1.1 — Adult ADHD Self-Report Scale</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              La grille d'autoévaluation du TDAH chez l'adulte validée par
              l'OMS : 18 questions sur les six derniers mois, avec le résultat
              de dépistage de la partie A immédiatement lisible et prêt à être
              discuté en consultation.
            </p>
          </Link>
          <Link
            to="/who5"
            className="border border-border bg-card p-8 transition-colors hover:bg-accent/40"
          >
            <h3 className="text-xl text-ink">WHO-5 Well-Being Index</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Five statements, two minutes. A validated first reading of how the
              last fortnight has actually felt.
            </p>
          </Link>
          <Link
            to="/wheel"
            className="border border-border bg-card p-8 transition-colors hover:bg-accent/40"
          >
            <h3 className="text-xl text-ink">Wheel of Life</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Eight areas of life, scored and drawn as one figure. See where
              things feel full, and where they ask for attention.
            </p>
          </Link>
        </div>
        <p className="mt-8 max-w-2xl text-xs leading-relaxed text-muted-foreground">
          Self-checks are informational and do not constitute a diagnosis. If you
          are in distress or at risk, contact your local emergency service or a
          crisis line immediately.
        </p>
      </Section>
      <IntegralCapsules />
    </SiteLayout>
  );
}
