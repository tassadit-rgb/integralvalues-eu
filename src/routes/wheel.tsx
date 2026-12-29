import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useRef, useState } from "react";
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from "recharts";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/wheel")({
  head: () => ({
    meta: [
      { title: "Wheel of Life — Balance check across 8 life areas" },
      {
        name: "description",
        content:
          "Rate eight life areas from 1 to 10 for private, on-device self-reflection. No account or saved history.",
      },
      { property: "og:title", content: "Wheel of Life — private self-reflection" },
      {
        property: "og:description",
        content: "Visualize your balance across eight life areas, without submitting your answers.",
      },
    ],
  }),
  component: WheelPage,
});

type AreaKey =
  | "career"
  | "finances"
  | "health"
  | "family_friends"
  | "romance"
  | "personal_growth"
  | "fun_recreation"
  | "physical_environment";

const AREAS: { key: AreaKey; label: string; hint: string }[] = [
  { key: "career", label: "Career", hint: "Work, purpose, contribution" },
  { key: "finances", label: "Finances", hint: "Income, savings, security" },
  { key: "health", label: "Health", hint: "Body, sleep, energy" },
  { key: "family_friends", label: "Family & Friends", hint: "Close relationships" },
  { key: "romance", label: "Romance", hint: "Love & intimacy" },
  { key: "personal_growth", label: "Personal Growth", hint: "Learning, self-awareness" },
  { key: "fun_recreation", label: "Fun & Recreation", hint: "Play, hobbies, rest" },
  { key: "physical_environment", label: "Environment", hint: "Home, space, surroundings" },
];

function emptyScores(): Record<AreaKey, number> {
  return AREAS.reduce(
    (acc, a) => ({ ...acc, [a.key]: 5 }),
    {} as Record<AreaKey, number>,
  );
}

function WheelPage() {
  const [scores, setScores] = useState<Record<AreaKey, number>>(emptyScores());
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const chartRef = useRef<HTMLDivElement | null>(null);
  const averageNumber = useMemo(() => {
    const sum = AREAS.reduce((s, a) => s + scores[a.key], 0);
    return sum / AREAS.length;
  }, [scores]);

  const average = averageNumber.toFixed(1);
  const averageColor =
    averageNumber <= 4 ? "#E5279A" : averageNumber <= 7 ? "#9C78D5" : "#75E8D5";

  const chartData = useMemo(
    () =>
      AREAS.map((a) => ({
        area: a.label,
        value: scores[a.key],
        outerBand: 10,
        middleBand: 7,
        innerBand: 4,
      })),
    [scores],
  );

  function downloadChart() {
    const svg = chartRef.current?.querySelector("svg");
    if (!svg) {
      setError("The chart is not available for download yet.");
      return;
    }

    setDownloading(true);
    setError(null);

    try {
      const clone = svg.cloneNode(true) as SVGSVGElement;
      clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
      clone.setAttribute("version", "1.1");
      const description=document.createElementNS("http://www.w3.org/2000/svg","desc");
      description.textContent=AREAS.map(a=>a.label+": "+scores[a.key]+"/10").join("; ")+"; Average: "+average+"/10. Personal reflection, not a diagnosis.";
      clone.insertBefore(description,clone.firstChild);

      const style = document.createElementNS("http://www.w3.org/2000/svg", "style");
      style.textContent = `text { font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }`;
      clone.insertBefore(style, clone.firstChild);

      const serializer = new XMLSerializer();
      const source = serializer
        .serializeToString(clone)
        .replaceAll("var(--border)", "#DDE1EC")
        .replaceAll("var(--muted-foreground)", "#6B6F82")
        .replaceAll("var(--chart-1)", "#100850");

      const blob = new Blob([source], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      const stamp = new Date().toISOString().slice(0, 10);
      link.href = url;
      link.download = `integral-values-wheel-${stamp}.svg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch {
      setError("Download failed. Please try again.");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-3xl px-5 py-10 sm:py-12 space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">Private self check-in</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Wheel of Life</h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">Rate how satisfied you feel in each of the eight areas from 1 to 10. Adjust the starting values of 5; your chart and average update immediately.</p>
          </div>
          <Link to="/" className="shrink-0 text-xs text-muted-foreground hover:text-ink">← Home</Link>
        </div>
        <Card className="border-border bg-card p-5 text-sm leading-relaxed text-muted-foreground">
          <h2 className="font-semibold text-ink">Your answers stay on this device.</h2>
          <p className="mt-2">No account, notes, saved history or submission. Your answers live only in this page's memory; use Reset values or refresh to clear them. Closing the tab discards them. Download the chart only if you want to keep a local copy. Standard website access is separate from your answers.</p>
          <p className="mt-2">This is an informational self-reflection tool, not a diagnosis or clinical assessment. Please do not send health information through general contact forms.</p>
        </Card>
      <Card className="border-border bg-card p-6 text-ink backdrop-blur-sm">
        <div className="grid gap-6 sm:grid-cols-[1fr_minmax(0,260px)]">
          <div>
            <h2 className="text-lg font-semibold">Today’s wheel</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Average{" "}
              <span data-testid="wheel-average" aria-live="polite" className="font-semibold" style={{ color: averageColor }}>
                {average}
              </span>{" "}
              / 10
            </p>
            <div className="mt-5 space-y-4">
              {AREAS.map((a) => (
                <div key={a.key}>
                  <div className="flex items-baseline justify-between gap-3">
                    <div>
                      <Label htmlFor={"wheel-"+a.key} className="text-sm text-ink">{a.label}</Label>
                      <p className="text-[11px] text-muted-foreground">{a.hint}</p>
                    </div>
                    <span className="bg-clip-border text-base font-semibold text-ink tabular-nums">
                      {scores[a.key]}
                    </span>
                  </div>
                  <input
                    id={"wheel-"+a.key}
                    type="range"
                    aria-valuetext={scores[a.key]+" out of 10"}
                    min={1}
                    max={10}
                    step={1}
                    value={scores[a.key]}
                    onChange={(e) =>
                      setScores((s) => ({ ...s, [a.key]: Number(e.target.value) }))
                    }
                    className="mt-1.5 w-full accent-primary"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col">
            <div ref={chartRef} className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={chartData} outerRadius="75%">
                  <PolarGrid stroke="var(--border)" />
                  <PolarAngleAxis
                    dataKey="area"
                    tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
                  />
                  <PolarRadiusAxis
                    angle={90}
                    domain={[0, 10]}
                    ticks={[2, 4, 6, 8, 10]}
                    tick={{ fill: "var(--muted-foreground)", fontSize: 9 }}
                    axisLine={false}
                  />
                  <Radar
                    dataKey="outerBand"
                    stroke="none"
                    fill="rgba(117, 232, 213, 0.10)"
                    fillOpacity={1}
                    isAnimationActive={false}
                  />
                  <Radar
                    dataKey="middleBand"
                    stroke="none"
                    fill="rgba(156, 120, 213, 0.13)"
                    fillOpacity={1}
                    isAnimationActive={false}
                  />
                  <Radar
                    dataKey="innerBand"
                    stroke="none"
                    fill="rgba(229, 39, 154, 0.12)"
                    fillOpacity={1}
                    isAnimationActive={false}
                  />
                  <Radar
                    dataKey="value"
                    stroke="var(--chart-1)"
                    fill="var(--chart-1)"
                    fillOpacity={0.42}
                    isAnimationActive={false}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2 text-[11px] text-muted-foreground">
              <div className="rounded-lg border border-border/70 bg-card px-2 py-2">
                <div className="mb-1 flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#E5279A]" />
                  <span className="font-medium text-ink">1–4</span>
                </div>
                <p>Foundation / attention</p>
              </div>
              <div className="rounded-lg border border-border/70 bg-card px-2 py-2">
                <div className="mb-1 flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#9C78D5]" />
                  <span className="font-medium text-ink">5–7</span>
                </div>
                <p>Growth / stabilising</p>
              </div>
              <div className="rounded-lg border border-border/70 bg-card px-2 py-2">
                <div className="mb-1 flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#75E8D5]" />
                  <span className="font-medium text-ink">8–10</span>
                </div>
                <p>Expansion / aligned</p>
              </div>
            </div>

          </div>
        </div>

        {error && <p className="mt-4 text-xs text-destructive">{error}</p>}

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Button type="button" className="bg-primary text-primary-foreground" onClick={downloadChart} disabled={downloading}>{downloading ? "Preparing…" : "Download chart"}</Button>
          <Button type="button" variant="outline" onClick={()=>{setScores(emptyScores());setError(null);}}>Reset values</Button>
        </div>
      </Card>
      </div>
    </main>
  );
}
