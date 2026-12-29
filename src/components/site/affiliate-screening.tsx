import { useState } from "react";
import { useApplicationCopy } from "@/lib/apply-copy";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { OM_SCREENING_QUESTIONS, scoreOmAnswers, type ScreeningTrack } from "@/lib/associate-screening";

export type ScreeningAnswers = Record<string, string>;
export type ScreeningOutcome = "eligible" | "conditional" | "not_eligible";

type Option = { value: string; label: string; weight: 2 | 1 | 0 };

type Question = {
  id: string;
  question: string;
  help?: string;
  options: Option[];
};

export const SCREENING_QUESTIONS: Question[] = [
  {
    id: "qualification",
    question: "What is your current professional qualification?",
    help: "Clinical psychologist, psychotherapist, certified coach (ICF or equivalent), supervisor or intercultural specialist.",
    options: [
      { value: "licensed", label: "Licensed / certified and practising", weight: 2 },
      { value: "in_certification", label: "Currently completing certification", weight: 1 },
      { value: "none", label: "No recognised qualification yet", weight: 0 },
    ],
  },
  {
    id: "experience",
    question: "How many years of independent practice do you have?",
    options: [
      { value: "3_plus", label: "Three years or more", weight: 2 },
      { value: "1_3", label: "Between one and three years", weight: 1 },
      { value: "under_1", label: "Less than one year", weight: 0 },
    ],
  },
  {
    id: "insurance",
    question: "Do you hold professional liability insurance?",
    options: [
      { value: "yes", label: "Yes, currently active", weight: 2 },
      { value: "pending", label: "In progress / renewing", weight: 1 },
      { value: "no", label: "No", weight: 0 },
    ],
  },
  {
    id: "supervision",
    question:
      "Can you commit to the supervision cycle — at least one session per month over six to nine months?",
    options: [
      { value: "yes", label: "Yes, I can hold that rhythm", weight: 2 },
      { value: "unsure", label: "I would need to discuss the pace", weight: 1 },
      { value: "no", label: "No", weight: 0 },
    ],
  },
  {
    id: "solidarity",
    question:
      "Do you accept the solidarity clause — an indicative 5 to 10 % of your declared annual time?",
    help: "Spread across supervision, transmission and supervised solidarity sessions. It never reduces your standard remuneration.",
    options: [
      { value: "yes", label: "Yes, I accept the commitment", weight: 2 },
      { value: "discuss", label: "I would like to discuss the scope", weight: 1 },
      { value: "no", label: "No", weight: 0 },
    ],
  },
  {
    id: "ethics",
    question:
      "Do you agree to practise under the integrative charter of ethics, confidentiality and quality?",
    help: "The charter frames ethics and standards — never your therapeutic or coaching method.",
    options: [
      { value: "yes", label: "Yes, I agree", weight: 2 },
      { value: "read_first", label: "I would like to read it in full first", weight: 1 },
      { value: "no", label: "No", weight: 0 },
    ],
  },
];

export function scoreScreening(answers: ScreeningAnswers): {
  outcome: ScreeningOutcome;
  score: number;
  max: number;
} {
  let score = 0;
  let blocking = false;
  for (const q of SCREENING_QUESTIONS) {
    const chosen = q.options.find((o) => o.value === answers[q.id]);
    if (!chosen) continue;
    score += chosen.weight;
    if (chosen.weight === 0) blocking = true;
  }
  const max = SCREENING_QUESTIONS.length * 2;
  const outcome: ScreeningOutcome = blocking
    ? "not_eligible"
    : score === max
      ? "eligible"
      : "conditional";
  return { outcome, score, max };
}

export function AffiliateScreening({
  onComplete, track="iv",
}: {
  track?: ScreeningTrack;
  onComplete: (answers: ScreeningAnswers, outcome: ScreeningOutcome) => void;
}) {
  const { t, locale } = useApplicationCopy();
  const [answers, setAnswers] = useState<ScreeningAnswers>({});
  const [showError, setShowError] = useState(false);
  const [result, setResult] = useState<ScreeningOutcome | null>(null);

  const questions=track==="om"?OM_SCREENING_QUESTIONS:SCREENING_QUESTIONS;
  const complete = questions.every((q) => answers[q.id]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!complete) {
      setShowError(true);
      return;
    }
    setShowError(false);
    setResult(track==="om"?scoreOmAnswers(answers):scoreScreening(answers).outcome);
  }

  if (result === "not_eligible") {
    return (
      <div className="iv-subpanel p-5 sm:p-6">
        <h3 className="font-serif text-2xl text-ink">
          {t("Affiliation is not open to you yet.")}
        </h3>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          {t("Based on your answers, one or more core conditions — recognised qualification, independent practice, insurance, supervision rhythm, solidarity clause or the ethics charter — are not met at this stage. You are welcome to begin with the supervision path and apply for affiliation once those conditions are in place.")}
        </p>
        <Button variant="outline" className="mt-6" onClick={() => setResult(null)}>
          {t("Review my answers")}
        </Button>
      </div>
    );
  }

  if (result) {
    return (
      <div className="iv-subpanel p-5 sm:p-6">
        <p className="iv-kicker iv-kicker-dark">
          {t("Screening complete")}
        </p>
        <h3 className="mt-2 font-serif text-2xl text-ink">
          {t(track==="om" ? "Ready for individual review." : result === "eligible"
            ? "You meet the self-reported preselection criteria."
            : "You may apply — a few points need discussion.")}
        </h3>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          {t(track==="om" ? "Complete your professional profile and referees. Your expertise and fit will be reviewed individually; this is not acceptance or verification." : result === "eligible"
            ? "You can now complete the application form. Your screening answers are attached to your file for review; your qualifications are not yet verified."
            : "Your profile is ready for review. The team can discuss the points you flagged.")}
        </p>
        <div className="mt-6 flex flex-wrap gap-4">
          <Button className="iv-action" onClick={() => onComplete(answers, result)}>
            {t("Continue to the application")}
          </Button>
          <Button variant="outline" onClick={() => setResult(null)}>
            {t("Review my answers")}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
        {t(track==="om"?"Six short questions about your expertise and contribution to OM Academy. No clinical-practice requirements apply to this education track.":"Six short questions, about two minutes. Choose the answer that best reflects your practice.")}
      </p>

      <p className="iv-kicker iv-kicker-dark" role="status">{t("{n} of {total} answered",{n:Object.keys(answers).length,total:questions.length})}</p>
      {questions.map((q, i) => (
        <fieldset key={q.id} className="iv-subpanel p-4 sm:p-5">
          <legend className="sr-only">{t(q.question)}</legend>
          <p className="text-xs uppercase tracking-[0.14em] text-muted-foreground">
            {t("Question {n} of {total}",{n:i+1,total:questions.length})}
          </p>
          <p className="mt-2 text-base font-semibold">{t(q.question)}</p>
          {q.help && (
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              {t(q.help)}
            </p>
          )}
          <RadioGroup
            dir={locale==="ar"?"rtl":"ltr"}
            className="mt-3 grid gap-2"
            value={answers[q.id] ?? ""}
            onValueChange={(v) => setAnswers((prev) => ({ ...prev, [q.id]: v }))}
          >
            {q.options.map((o) => (
              <div key={o.value} className={`iv-answer ${answers[q.id]===o.value?"iv-answer-selected":""}`}>
                <RadioGroupItem id={`${q.id}-${o.value}`} value={o.value} />
                <Label
                  htmlFor={`${q.id}-${o.value}`}
                  className="flex flex-1 cursor-pointer items-center py-3 text-sm font-medium"
                >
                  {t(o.label)}
                </Label>
              </div>
            ))}
          </RadioGroup>
        </fieldset>
      ))}

      {showError && (
        <p className="text-xs text-primary">
          {t("Please answer every question before continuing.")}
        </p>
      )}

      <Button type="submit" size="lg" className="iv-action">
        {t("See my screening result")}
      </Button>
    </form>
  );
}
