import { Link } from "@tanstack/react-router";

// Newsletter preferences are managed in the single Psyché resource hub.
export function NewsletterSignup() {
  return (
    <div className="mt-8 border-t border-background/15 pt-6">
      <Link to="/psyche" hash="capsules" className="text-sm font-medium text-background hover:underline">
        Integral Capsules™
      </Link>
      <p className="mt-3 text-xs leading-relaxed text-background/70">
        Read capsules without registering. Choose your topics, request an email or opt into the monthly newsletter.
      </p>
      <Link to="/psyche" hash="capsule-newsletter" className="mt-4 inline-block text-xs text-background underline underline-offset-4">
        Manage your email preferences
      </Link>
    </div>
  );
}
