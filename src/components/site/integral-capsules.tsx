import { useState } from "react";
import { Link } from "@tanstack/react-router";

type Language = "en" | "fr";
type Topic = "CARE" | "EDUCATE" | "LEAD";
type Dimension = "body" | "mind" | "heart" | "spirit";
type Localized = Record<Language, string>;
type Capsule = { id: string; topic: Topic; dimension: Dimension; title: Localized; practice: Localized };

const TOPICS: Topic[] = ["CARE", "EDUCATE", "LEAD"];
const DIMENSIONS: Record<Dimension, { label: Localized; color: string }> = {
  body: { label: { en: "Body · Action", fr: "Corps · Action" }, color: "#00CEE5" },
  mind: { label: { en: "Mind · Thought", fr: "Cerveau · Pensée" }, color: "#AEB5E8" },
  heart: { label: { en: "Heart · Emotions", fr: "Cœur · Émotions" }, color: "#E5279A" },
  spirit: { label: { en: "Spirit · Meaning", fr: "Esprit · Sens" }, color: "#9C78D5" },
};

const CAPSULES: Capsule[] = [
  { id: "pause", topic: "CARE", dimension: "body",
    title: { en: "Make room for a pause", fr: "Faire place à une pause" },
    practice: { en: "Take a moment away from your tasks. Notice the contact between your feet and the ground. Ask: what small action would make this moment easier to navigate? Choose one without judging yourself.", fr: "Éloignez-vous un instant de vos tâches. Remarquez le contact de vos pieds avec le sol. Demandez-vous : quelle petite action rendrait ce moment plus facile à traverser ? Choisissez-en une sans vous juger." } },
  { id: "emotion", topic: "CARE", dimension: "heart",
    title: { en: "Give an emotion a name", fr: "Donner un nom à une émotion" },
    practice: { en: "Write down an emotion you notice today. What situation brought it forward? What need might it express? You do not need to solve anything immediately. You may simply acknowledge what is present.", fr: "Notez une émotion que vous remarquez aujourd’hui. Dans quelle situation est-elle apparue ? Quel besoin pourrait-elle exprimer ? Vous n’avez rien à résoudre immédiatement. Vous pouvez simplement reconnaître ce qui est là." } },
  { id: "perspective", topic: "EDUCATE", dimension: "mind",
    title: { en: "Change the angle", fr: "Changer de perspective" },
    practice: { en: "Choose an everyday disagreement. Describe the facts, then your interpretation. Imagine one other explanation without assuming that it is true. What question would help you understand the other person more fairly?", fr: "Choisissez un désaccord du quotidien. Décrivez les faits, puis votre interprétation. Imaginez une autre explication sans la tenir pour vraie. Quelle question vous aiderait à mieux comprendre l’autre ?" } },
  { id: "culture", topic: "EDUCATE", dimension: "heart",
    title: { en: "Listen across cultures", fr: "Écouter à travers les cultures" },
    practice: { en: "Recall an interaction that surprised you. Which of your expectations came from your own cultural experience? Instead of assigning an intention, formulate a respectful question about the other person's frame of reference.", fr: "Repensez à une interaction qui vous a surpris. Lesquelles de vos attentes viennent de votre propre expérience culturelle ? Plutôt que d’attribuer une intention, formulez une question respectueuse sur le cadre de référence de l’autre." } },
  { id: "values", topic: "LEAD", dimension: "spirit",
    title: { en: "Let values guide a decision", fr: "Laisser les valeurs guider une décision" },
    practice: { en: "Name a decision you face and one value you want it to reflect. Who else is affected? What tensions between your values and their needs deserve attention? Choose a next step that you can explain honestly.", fr: "Nommez une décision à prendre et une valeur que vous souhaitez y incarner. Qui d’autre est concerné ? Quelles tensions entre vos valeurs et les besoins des autres méritent attention ? Choisissez une prochaine étape que vous pourrez expliquer honnêtement." } },
  { id: "commitment", topic: "LEAD", dimension: "body",
    title: { en: "Turn intention into action", fr: "Transformer l’intention en action" },
    practice: { en: "Choose a commitment that matters to you. Identify one concrete, realistic action, a time to revisit it and a person who may support you. Progress need not be dramatic to be meaningful.", fr: "Choisissez un engagement qui vous tient à cœur. Identifiez une action concrète et réaliste, un moment pour en faire le point et une personne susceptible de vous soutenir. Un progrès n’a pas besoin d’être spectaculaire pour avoir du sens." } },
];

const MAIL = "hello@integralvalues.eu";

function mailLink(subject: string, body: string) {
  return `mailto:${MAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function IntegralCapsules() {
  const [language, setLanguage] = useState<Language>("en");
  const [filter, setFilter] = useState<Topic | "all">("all");
  const [selected, setSelected] = useState<Topic[]>([]);
  const [cadence, setCadence] = useState<"request" | "monthly">("request");
  const [consent, setConsent] = useState(false);
  const fr = language === "fr";
  const visible = CAPSULES.filter((c) => filter === "all" || c.topic === filter);
  const canRequest = selected.length > 0 && consent;
  const subscriptionLink = mailLink(
    "Integral Capsules — " + (cadence === "monthly" ? "Monthly newsletter request" : "One-time capsule request"),
    (fr ? "Bonjour Integral Values," : "Hello Integral Values,") + "\n\n" +
    (fr ? "Je souhaite recevoir des capsules sur : " : "I would like to receive capsules about: ") + selected.join(", ") + "\n" +
    (fr ? "Langue : français\n" : "Language: English\n") +
    (cadence === "monthly"
      ? (fr ? "Je consens à recevoir la newsletter mensuelle pour ces thèmes uniquement. Je peux retirer mon consentement à tout moment." : "I consent to receive the monthly newsletter for these topics only. I may withdraw consent at any time.")
      : (fr ? "Je demande uniquement un envoi ponctuel, sans abonnement." : "I request a one-time email only, without subscription.")),
  );

  return (
    <section id="capsules" lang={language} className="scroll-mt-24 bg-[#FDFCFA]">
      <div className="mx-auto max-w-6xl px-6 py-20 lg:px-10 lg:py-24">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div className="max-w-3xl">
            <p className="eyebrow">Psyché™ · Integral Capsules™</p>
            <h2 className="mt-4 font-serif text-4xl leading-tight text-[#100850] sm:text-5xl">
              {fr ? "Comprendre. Expérimenter. Grandir." : "Understand. Explore. Grow."}
            </h2>
            <p className="mt-5 text-base leading-relaxed text-muted-foreground">
              {fr ? "Psyché est le point de rencontre entre le soin, l’éducation et le leadership. Découvrez des réflexions et pratiques courtes, à votre rythme, sans inscription obligatoire." : "Psyché connects care, education and leadership. Explore short reflections and practices at your own pace, with no registration required."}
            </p>
          </div>
          <div role="group" aria-label="Language / Langue" className="flex rounded-full border border-[#AEB5E8] p-1">
            {(["en", "fr"] as const).map((lang) => (
              <button type="button" key={lang} aria-pressed={language === lang} onClick={() => setLanguage(lang)}
                className={`rounded-full px-4 py-2 text-sm ${language === lang ? "bg-[#100850] text-white" : "text-[#100850]"}`}>
                {lang.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-wrap gap-2" role="group" aria-label={fr ? "Filtrer par thème" : "Filter by topic"}>
          {(["all", ...TOPICS] as const).map((topic) => (
            <button type="button" key={topic} aria-pressed={filter === topic} onClick={() => setFilter(topic)}
              className={`rounded-full border border-[#AEB5E8] px-5 py-2.5 text-sm transition-colors ${filter === topic ? "bg-[#100850] text-white" : "bg-white text-[#100850] hover:bg-[#AEB5E8]/20"}`}>
              {topic === "all" ? (fr ? "Toutes" : "All") : topic}
            </button>
          ))}
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((capsule) => (
            <article key={capsule.id} className="rounded-3xl border border-[#AEB5E8]/55 bg-white p-6">
              <p className="flex items-center gap-2 text-xs font-medium text-[#100850]">
                <span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: DIMENSIONS[capsule.dimension].color }} />
                {capsule.topic} · {DIMENSIONS[capsule.dimension].label[language]}
              </p>
              <h3 className="mt-4 font-serif text-2xl text-[#100850]">{capsule.title[language]}</h3>
              <details className="mt-4">
                <summary className="cursor-pointer text-sm font-medium text-[#A5199B]">{fr ? "Lire la capsule" : "Read capsule"}</summary>
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{capsule.practice[language]}</p>
              </details>
            </article>
          ))}
        </div>
        <p className="mt-5 max-w-3xl text-xs leading-relaxed text-muted-foreground">
          {fr ? "Ces ressources sont éducatives et réflexives. Elles ne constituent ni un diagnostic, ni un traitement et ne remplacent pas un accompagnement professionnel." : "These resources are educational and reflective. They are not a diagnosis or treatment and do not replace professional support."}
        </p>

        <div className="mt-12 grid gap-5 md:grid-cols-2">
          <article className="rounded-3xl border border-[#AEB5E8]/55 bg-white p-7">
            <h3 className="font-serif text-2xl text-[#100850]">Integral Values Psy&Co</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{fr ? "Pour un accompagnement personnalisé, une consultation ou un bilan individuel." : "For personalised support, a consultation or an individual assessment."}</p>
            <Link to="/booking" className="mt-5 inline-flex rounded-full bg-[#100850] px-5 py-3 text-sm text-white hover:opacity-90">{fr ? "Réserver une consultation" : "Book a consultation"}</Link>
          </article>
          <article className="rounded-3xl border border-[#AEB5E8]/55 bg-white p-7">
            <h3 className="font-serif text-2xl text-[#100850]">Om.academy</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{fr ? "Les parcours structurés de formation CARE, EDUCATE et LEAD sont en préparation. Psyché propose les ressources d’exploration ; la formation complète sera accessible sur l’académie." : "Structured CARE, EDUCATE and LEAD learning pathways are in preparation. Psyché offers exploratory resources; full learning programmes will be available through the academy."}</p>
          </article>
        </div>

        <div id="capsule-newsletter" className="mt-12 scroll-mt-24 rounded-[2rem] bg-[#100850] p-7 text-white sm:p-10">
          <h3 className="font-serif text-3xl">{fr ? "Recevoir uniquement ce qui vous intéresse." : "Receive only what interests you."}</h3>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/85">{fr ? "Choisissez vos thèmes et votre rythme. Aucun abonnement automatique. Vous pouvez aussi consulter toutes les capsules sans donner votre adresse." : "Choose your topics and rhythm. No automatic subscription. You can also read every capsule without sharing your email address."}</p>
          <form onSubmit={(event) => {
            event.preventDefault();
            if (canRequest) window.location.href = subscriptionLink;
          }} className="mt-7 space-y-6">
            <fieldset>
              <legend className="text-sm font-medium">{fr ? "Mes thèmes" : "My topics"}</legend>
              <div className="mt-3 flex flex-wrap gap-3">
                {TOPICS.map((topic) => (
                  <label key={topic} className="flex cursor-pointer items-center gap-2 rounded-full border border-white/40 px-4 py-2 text-sm">
                    <input type="checkbox" checked={selected.includes(topic)} onChange={(e) => { const checked = e.target.checked; setSelected((previous) => checked ? [...previous, topic] : previous.filter((item) => item !== topic)); }} className="h-4 w-4 accent-[#75E8D5]" />
                    {topic}
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="text-sm font-medium">{fr ? "Mon rythme" : "My rhythm"}</legend>
              <div className="mt-3 grid gap-3 text-sm">
                <label className="flex items-center gap-2"><input type="radio" name="capsule-cadence" checked={cadence === "request"} onChange={() => { setCadence("request"); setConsent(false); }} className="accent-[#75E8D5]" />{fr ? "Un envoi sur demande, sans abonnement" : "One email on request, no subscription"}</label>
                <label className="flex items-center gap-2"><input type="radio" name="capsule-cadence" checked={cadence === "monthly"} onChange={() => { setCadence("monthly"); setConsent(false); }} className="accent-[#75E8D5]" />{fr ? "Newsletter mensuelle facultative" : "Optional monthly newsletter"}</label>
              </div>
            </fieldset>
            <label className="flex items-start gap-3 text-sm leading-relaxed text-white/90">
              <input type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-[#75E8D5]" />
              {cadence === "monthly" ? (fr ? "Je consens à recevoir la newsletter mensuelle selon mes choix. Je peux me désabonner à tout moment." : "I consent to receive the monthly newsletter according to my choices. I can unsubscribe at any time.") : (fr ? "Je demande un envoi ponctuel des thèmes sélectionnés, sans abonnement." : "I request a one-time email about the selected topics, without subscribing.")}
            </label>
            <button type="submit" disabled={!canRequest} className="rounded-full bg-white px-6 py-3 text-sm font-medium text-[#100850] transition-opacity hover:opacity-90 disabled:opacity-40">{fr ? "Préparer ma demande par e-mail" : "Prepare my email request"}</button>
            <p className="text-xs leading-relaxed text-white/80">{fr ? "Votre messagerie va ouvrir un brouillon à envoyer vous-même. Les demandes sont traitées manuellement : aucun e-mail n’est envoyé automatiquement depuis ce site. Ne transmettez aucune information de santé." : "Your email app will open a draft for you to send. Requests are handled manually: this site does not send emails automatically. Do not include health information."}</p>
          </form>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 border-t border-white/25 pt-5 text-xs">
            <a className="underline underline-offset-4" href={mailLink("Integral Capsules — Unsubscribe", fr ? "Bonjour, merci de retirer cette adresse de vos envois Integral Capsules." : "Hello, please remove this email address from your Integral Capsules mailings.")}>{fr ? "Se désabonner par e-mail" : "Unsubscribe by email"}</a>
            <Link to="/privacy" className="underline underline-offset-4">{fr ? "Confidentialité" : "Privacy notice"}</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
