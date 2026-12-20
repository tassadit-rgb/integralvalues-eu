import { useState } from "react";

const offers = [
  { title: "Practice Starter", price: "350 €", fr: "Une page responsive, vos prestations et un accès au contact.", en: "A responsive landing page introducing your practice and contact." },
  { title: "Professional Presence", price: "650 €", fr: "Un site vitrine de 3 à 5 pages avec lien de rendez-vous existant.", en: "A 3–5-page professional website with your existing booking link." },
  { title: "Health & Consulting Business", price: "1 150 €", fr: "Un site de 6 à 10 pages pour cabinets, équipes et structures.", en: "A 6–10-page website for practices, teams and organisations." },
  { title: "Integral Brand Strategy", price: "350 €", fr: "Un atelier de 90 minutes : mission, vision, credo, valeurs et positionnement.", en: "A 90-minute workshop: mission, vision, credo, values and positioning." },
  { title: "Brand Essential", price: "250 €", fr: "Logo, palette, typographies et mini-guide.", en: "Logo, colour palette, typography and a mini-guide." },
  { title: "Brand Signature", price: "550 €", fr: "Deux pistes créatives, identité complète et charte graphique PDF.", en: "Two creative directions, a complete identity and PDF brand guidelines." },
  { title: "Practice & Brand", price: "950 €", fr: "Site Professional Presence + Brand Essential + mini-charte enrichie.", en: "Professional Presence website + Brand Essential + expanded mini-guidelines." },
] as const;

export function IVsStudio() {
  const [language, setLanguage] = useState<"en" | "fr">("en");
  const isFr = language === "fr";
  const label = (fr: string, en: string) => isFr ? fr : en;
  const formLink = (name: string) => `/studio/${name}-brief.html?lang=${language}`;

  return (
    <section id="ivs-studio" lang={language} className="scroll-mt-24 border-y border-[#AEB5E8]/60 bg-[#FDFCFA]">
      <div className="mx-auto max-w-6xl px-6 py-20 lg:px-10 lg:py-24">
        <div className="grid gap-8 lg:grid-cols-[1.1fr_.9fr] lg:items-end">
          <div>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#A5199B]">Integral Values · IVs™ Studio</p>
              <div className="flex items-center rounded-full border border-[#AEB5E8] p-1 text-xs" aria-label="Language / Langue">
                {(["en", "fr"] as const).map((lang) => (
                  <button type="button" key={lang} aria-pressed={language === lang} onClick={() => setLanguage(lang)}
                    className={language === lang ? "rounded-full bg-[#100850] px-3 py-1.5 text-white" : "rounded-full px-3 py-1.5 text-[#100850] hover:bg-[#AEB5E8]/30"}>
                    {lang.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
            <h2 className="font-serif text-5xl leading-tight text-[#100850] sm:text-6xl">{label("Du sens à votre présence digitale.", "Bring your purpose to your digital presence.")}</h2>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground">{label("Studio de création web et d’identité visuelle pour les métiers de l’accompagnement : psychologie, santé, coaching, formation et conseil. Une présence professionnelle fidèle à votre pratique, en France comme à l’international.", "A web and brand identity studio for psychology, healthcare, coaching, training and consulting professionals. A professional presence built around your practice, wherever you work.")}</p>
          </div>
          <div className="rounded-[1.8rem] bg-[#100850] p-7 text-white sm:p-9">
            <h3 className="font-serif text-3xl">{label("Parlez-nous de votre projet", "Tell us about your project")}</h3>
            <p className="mt-3 text-sm leading-relaxed text-white/80">{label("Choisissez le brief adapté. Remplissez-le en ligne, exportez vos réponses, puis joignez-les à votre e-mail. Aucun envoi automatique.", "Choose your brief. Complete it online, export your answers and attach them to your email. Nothing is sent automatically.")}</p>
            <div className="mt-6 grid gap-3">
              <a href={formLink("web")} className="rounded-full bg-white px-5 py-3 text-center text-sm font-medium text-[#100850] transition hover:bg-[#75E8D5]">{label("Brief site web →", "Website brief →")}</a>
              <a href={formLink("brand")} className="rounded-full border border-white/50 px-5 py-3 text-center text-sm font-medium text-white transition hover:bg-white/10">{label("Brief identité visuelle →", "Brand identity brief →")}</a>
            </div>
          </div>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {offers.map((offer, i) => (
            <article key={offer.title} className={i === 6 ? "rounded-[1.5rem] border border-[#A5199B]/35 bg-[#9C78D5]/10 p-6 sm:col-span-2 lg:col-span-3" : "rounded-[1.5rem] border border-[#AEB5E8]/70 bg-white p-6"}>
              <h3 className="font-serif text-2xl leading-tight text-[#100850]">{offer.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{isFr ? offer.fr : offer.en}</p>
              <p className="mt-4 text-sm font-semibold text-[#A5199B]">{label("À partir de", "From")} {offer.price}</p>
            </article>
          ))}
        </div>
        <div className="mt-6 flex flex-col gap-3 rounded-[1.5rem] border border-[#75E8D5] bg-[#75E8D5]/15 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div><h3 className="font-serif text-2xl text-[#100850]">Digital Care</h3><p className="mt-1 text-sm text-muted-foreground">{label("Suivi, maintenance et petites modifications (jusqu’à 30 minutes par mois).", "Ongoing support, maintenance and small changes (up to 30 minutes each month).")}</p></div>
          <p className="shrink-0 font-semibold text-[#100850]">{label("Dès 49 € / mois", "From €49 / month")}</p>
        </div>
        <p className="mt-5 text-xs leading-relaxed text-muted-foreground">{label("Tarifs indicatifs de lancement. Devis, fiscalité applicable et frais externes précisés selon le projet. Options et intégrations avancées sur devis. Aucun renseignement clinique ni donnée de patient ne doit être saisi.", "Indicative launch prices. Scope, applicable tax and external costs confirmed in the quote. Options and advanced integrations quoted separately. Do not enter clinical or identifiable patient information.")}</p>
        <div className="mt-9 border-t border-[#AEB5E8]/60 pt-7">
          <h3 className="font-serif text-2xl text-[#100850]">{label("Integral Brand Method", "Integral Brand Method")}</h3>
          <ol className="mt-4 flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-[#A5199B]">
            {["Discover", "Define", "Design", "Develop", "Grow"].map((stage) => <li key={stage}>{stage}</li>)}
          </ol>
          <a className="mt-7 inline-flex text-sm font-medium text-[#100850] underline underline-offset-4" href="mailto:hello@integralvalues.eu?subject=IVs%20Studio">{label("Une question ? Contactez le Studio", "Questions? Contact the Studio")}</a>
        </div>
      </div>
    </section>
  );
}
