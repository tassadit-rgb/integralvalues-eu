import { createFileRoute, Link } from "@tanstack/react-router";
import { useSiteLanguage } from "@/lib/site-language";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";

import { AREAS, emptyScores, averageScore, petalPoints, ringPoints, labelPoint, buildWheelPdf, type Scores, WHEEL_COPY } from "@/lib/wheel-local";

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


function WheelPage() {
  const {locale,setLocale} = useSiteLanguage();
  const t=WHEEL_COPY[locale],rtl=locale==="ar";
  const [scores, setScores] = useState<Scores>(emptyScores);
  const [error, setError] = useState<string | null>(null);
  const average = locale==='fr'?averageScore(scores).replace('.',','):averageScore(scores);

  function downloadChart() {
    setError(null);
    try {
      const blob = buildWheelPdf(scores,locale);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `integral-values-wheel-${locale}-${new Date().toISOString().slice(0, 10)}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setError(t.error);
    }
  }

  return (
    <main lang={locale} dir={rtl?"rtl":"ltr"} className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-12 space-y-6">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex gap-2 flex-wrap" role="group" aria-label={t.language} dir="ltr">
            {([["en","EN"],["fr","FR"],["ar","العربية"]] as const).map(([code,label])=><button type="button" key={code} lang={code} aria-pressed={locale===code} data-testid={"wheel-lang-"+code} onClick={()=>{setLocale(code);setError(null);}} className={"rounded-full border px-3 py-1.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#100850] "+(locale===code?"bg-[#100850] text-white border-[#100850]":"text-ink border-border bg-card")}>{label}</button>)}
          </div>
          <Link to="/" className="shrink-0 text-xs text-muted-foreground hover:text-ink">{t.home}</Link>
        </div>
        <header className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#A5199B]">{t.kicker}</p>
            <h1 className="mt-2 text-4xl font-semibold tracking-tight text-ink sm:text-5xl">{t.title}</h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">{t.intro}</p>
          </div>
        </header>

        <p className="text-sm text-muted-foreground">{t.discreet}</p>
        <Card className="overflow-hidden border-border bg-card">
          <div className="h-2 flex" aria-hidden="true">{AREAS.map(a=><div key={a.key} className="flex-1" style={{background:a.color}} />)}</div>
          <div className="grid gap-3 p-4 sm:p-6 md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] md:gap-7">
            <section className="min-w-0 flex flex-col items-center justify-center rounded-2xl bg-[#F7F5FB] p-2 sm:p-4 text-ink">
              <h2 className="mt-3 text-xl font-semibold">{t.today}</h2>
              <p className="mt-1 text-center text-xs text-muted-foreground">{t.petals}</p>
              <svg viewBox="-42 -42 524 524" className="w-full max-w-[440px]" role="img" aria-label={AREAS.map(a=>t.areas[a.key].label+": "+scores[a.key]+"/10").join("; ")+"; "+t.average+": "+average+"/10"} data-testid="wheel-petals" direction="ltr">
                {AREAS.map((a,i)=>{
                  const [x,y]=labelPoint(i,220,220,185);
                  const [lx,ly]=(i===2||i===6)?[x,y+27]:labelPoint(i,220,220,219);
                  const lightText=i===1||i===7;
                  return <g key={a.key}>
                    <polygon points={petalPoints(i,10,220,220,54,164).map(p=>p.join(",")).join(" ")} fill="#EDE8F6"/>
                    <polygon data-testid={"petal-"+a.key} data-score={scores[a.key]} points={petalPoints(i,scores[a.key],220,220,54,164).map(p=>p.join(",")).join(" ")} fill={a.color}/>
                    {[2,4,6,8,10].map(v=><polyline key={v} points={ringPoints(i,v,220,220,54,164).map(p=>p.join(",")).join(" ")} fill="none" stroke="#FFFFFF" strokeWidth="1.5"/>)}
                    <circle cx={x} cy={y} r={16} fill={a.color}/>
                    <text x={x} y={y+5} textAnchor="middle" fill={lightText?"#FFFFFF":"#100850"} fontSize="16" fontWeight="700">{scores[a.key]}</text>
                    <text x={lx} y={ly+4} textAnchor="middle" fill="#100850" fontSize="12" fontWeight="600" direction={rtl?"rtl":"ltr"}>{t.areas[a.key].short}</text>
                  </g>;
                })}
                <circle cx="220" cy="220" r="48" fill="#100850"/>
                <text x="220" y="214" textAnchor="middle" fill="#FFFFFF" fontSize="27" fontWeight="700" direction="ltr">{average}</text>
                <text x="220" y="233" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="600" direction={rtl?"rtl":"ltr"}>{t.avgLabel}</text>
              </svg>
              <p className="mb-1 text-sm font-medium">{t.average}: <span dir="ltr"><span data-testid="wheel-average" aria-live="polite" className="font-bold tabular-nums">{average}</span> / 10</span></p>
              <p className="mb-3 text-center text-xs text-muted-foreground">{t.judgment}</p>
            </section>
            <section className="space-y-2" aria-label={t.rate}>
              {AREAS.map(a=><div key={a.key} className="rounded-xl border border-border/70 bg-card p-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="h-3 w-3 shrink-0 rounded-full" aria-hidden="true" style={{background:a.color}} />
                    <div><Label htmlFor={"wheel-"+a.key} className="text-sm font-semibold text-ink">{t.areas[a.key].label}</Label><p className="text-[11px] text-muted-foreground">{t.areas[a.key].hint}</p></div>
                  </div>
                  <span dir="ltr" className="text-sm font-bold text-ink tabular-nums">{scores[a.key]}<span className="text-xs font-normal text-muted-foreground">/10</span></span>
                </div>
                <input id={"wheel-"+a.key} type="range" min={1} max={10} step={1} value={scores[a.key]} aria-valuetext={scores[a.key]+" "+t.outOf+" 10"} onChange={e=>setScores(s=>({...s,[a.key]:Number(e.target.value)}))} style={{accentColor:a.color}} className="mt-2 w-full min-h-5 rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#100850]"/>
              </div>)}
            </section>
          </div>
          <div className="flex flex-wrap items-center gap-3 px-4 pb-5 sm:px-6">
            <Button type="button" className="bg-[#100850] text-white hover:bg-[#A5199B]" onClick={downloadChart}>{t.download}</Button>
            <Button type="button" variant="outline" onClick={()=>{setScores(emptyScores());setError(null);}}>{t.reset}</Button>
            <p className="text-xs text-muted-foreground">{t.printable}</p>
          </div>
          {error && <p role="alert" className="px-5 pb-4 text-xs text-destructive">{error}</p>}
        </Card>
        <Card className="border-border bg-card p-5 text-sm leading-relaxed text-muted-foreground">
          <h2 className="font-semibold text-ink">{t.privacyTitle}</h2>
          <p className="mt-2">{t.privacy}</p>
          <p className="mt-2">{t.disclaimer}</p>
        </Card>
      </div>
    </main>
  );
}
