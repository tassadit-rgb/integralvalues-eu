import { Link, useRouterState } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { useSiteLanguage, SiteLanguageSelector } from "@/lib/site-language";
import { NewsletterSignup } from "@/components/site/newsletter-signup";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/method", label: "Our Method" },
  { to: "/works", label: "Works" },
  { to: "/psyche", label: "Psyché" },
  { to: "/for-you", label: "For You" },
  { to: "/books", label: "Editions" },
  { to: "/circle", label: "Circle" },
  { to: "/affiliate", label: "Associate Network" },
  { to: "/contact", label: "Contact" },
] as const;

export function BookButton({
  className = "",
  label = "Book a Consultation",
}: {
  className?: string;
  label?: string;
}) {
  const {tr}=useSiteLanguage();
  return (
    <Link
      to="/booking"
      className={`inline-flex items-center justify-center rounded-full bg-primary px-6 py-3 text-[0.7rem] uppercase tracking-[0.18em] text-primary-foreground transition-opacity hover:opacity-90 ${className}`}
    >
      {tr(label)}
    </Link>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const {locale,tr}=useSiteLanguage();

  return (
    <header lang={locale} dir={locale==="ar"?"rtl":"ltr"} className="sticky top-0 z-40 border-b border-border/50 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:gap-5 sm:px-6 lg:px-10 lg:py-4">
        <Link
          to="/"
          className="flex shrink-0 items-center"
          aria-label={tr("Integral Values home")}
        >
          <img
            src="/Logo-icon.png"
            alt="Integral Values"
            className="h-14 w-14 shrink-0 object-contain sm:h-16 sm:w-16 lg:h-[4.5rem] lg:w-[4.5rem]"
          />
        </Link>

        <nav className="hidden flex-1 flex-wrap items-center justify-center gap-x-3 gap-y-2 xl:flex">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className="text-[0.68rem] uppercase tracking-[0.10em] text-muted-foreground transition-colors hover:text-ink xl:text-[0.72rem] xl:tracking-[0.12em]"
              activeProps={{ className: "text-ink" }}
            >
              {tr(n.label)}
            </Link>
          ))}
          <BookButton />
        </nav>

        <SiteLanguageSelector className="shrink-0"/>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="text-[0.72rem] uppercase tracking-[0.2em] text-muted-foreground xl:hidden"
          aria-expanded={open}
          aria-label={tr(open ? "Close navigation" : "Open navigation")}
        >
          {tr(open ? "Close" : "Menu")}
        </button>
      </div>

      {open && (
        <nav className="border-t border-border/50 px-6 py-5 xl:hidden">
          <ul className="space-y-4">
            {NAV.map((n) => (
              <li key={n.to}>
                <Link
                  to={n.to}
                  onClick={() => setOpen(false)}
                  className="block text-base text-muted-foreground hover:text-ink"
                >
                  {tr(n.label)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}

export function SiteFooter() {
  const {locale,tr}=useSiteLanguage();
  return (
    <footer lang={locale} dir={locale==="ar"?"rtl":"ltr"} className="mt-28 bg-navy text-background/80">
      <div className="mx-auto grid max-w-6xl gap-12 px-6 py-20 md:grid-cols-[1.4fr_1fr_1fr] lg:px-10">
        <div>
          <Link to="/" className="inline-flex items-center gap-4" aria-label={tr("Integral Values home")}>
            <img
              src="/Logo-icon.png"
              alt=""
              aria-hidden="true"
              className="h-16 w-16 shrink-0 object-contain sm:h-20 sm:w-20"
            />
            <span className="font-serif text-2xl leading-tight text-background sm:text-3xl">
              Integral Values Psy &amp; Co
            </span>
          </Link>
          <p className="mt-6 font-serif text-2xl leading-snug text-background">
            {tr("Helping Humanity Flourish.")}
          </p>
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-background/70">
            {tr("Because trust begins long before the first conversation.")}
          </p>
          <p className="mt-6 text-sm text-background/70">hello@integralvalues.eu</p>
        </div>

        <div>
          <p className="text-[0.68rem] uppercase tracking-[0.28em] text-background/50">
            {tr("Explore")}
          </p>
          <ul className="mt-5 space-y-3 text-sm text-background/75">
            {[
              { to: "/about", label: "About" },
              { to: "/works", label: "Works" },
              { to: "/psyche", label: "Psyché" },
              { to: "/for-you", label: "Resources" },
              { to: "/books", label: "Editions & Books™" },
              { to: "/circle", label: "Integral Circle™" },
              { to: "/affiliate", label: "Associate Network" },
              { to: "/contact", label: "Contact" },
            ].map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="hover:text-background">
                  {tr(l.label)}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-[0.68rem] uppercase tracking-[0.28em] text-background/50">
            {tr("Trust")}
          </p>
          <ul className="mt-5 space-y-3 text-sm text-background/75">
            <li>
              <Link to="/security" className="hover:text-background">
                {tr("Security")}
              </Link>
            </li>
            <li>
              <Link to="/code-of-conduct" className="hover:text-background">
                {tr("Code of Conduct")}
              </Link>
            </li>
            <li>
              <Link to="/privacy" className="hover:text-background">
                {tr("Privacy")}
              </Link>
            </li>
          </ul>

          <NewsletterSignup />
        </div>
      </div>

      <div className="border-t border-background/12">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-6 text-xs text-background/55 lg:px-10">
          <span>© {new Date().getFullYear()} Integral Values</span>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link to="/security" className="hover:text-background">
              {tr("Security")}
            </Link>
            <Link to="/code-of-conduct" className="hover:text-background">
              {tr("Code of Conduct")}
            </Link>
            <Link to="/privacy" className="hover:text-background">
              {tr("Privacy")}
            </Link>
          </div>
          <span>{tr("Human First. Purpose Driven. Transformation Inspired.")}</span>
        </div>
      </div>
    </footer>
  );
}

export function SiteLayout({ children, focused = false }: { children: ReactNode; focused?: boolean }) {
  const {locale,tr}=useSiteLanguage();
  const path=useRouterState({select:s=>s.location.pathname});
  const localized=path==="/"||path==="/affiliate"||path==="/apply"||path==="/affiliate/status"||path==="/wheel";
  const contentLocale=localized?locale:"en";
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      {!localized&&locale!=="en"&&<p role="status" lang={locale} dir={locale==="ar"?"rtl":"ltr"} className="mx-auto max-w-6xl px-6 py-3 text-sm text-muted-foreground">{tr("This page is currently available in English.")}</p>}
      <main lang={contentLocale} dir={contentLocale==="ar"?"rtl":"ltr"} className={focused ? "" : "pb-20 lg:pb-0"}>{children}</main>
      <SiteFooter />
      {!focused && <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border/60 bg-background/95 px-4 py-3 backdrop-blur-md lg:hidden">
        <BookButton className="w-full py-3.5" />
      </div>}
    </div>
  );
}

export function PageHero({
  eyebrow,
  title,
  lead,
  quote,
}: {
  eyebrow: string;
  title: string;
  lead: string;
  quote?: string;
}) {
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden
        className="halo pointer-events-none absolute -right-40 -top-40 h-[34rem] w-[34rem]"
      />
      <div className="relative mx-auto max-w-6xl px-6 py-24 lg:px-10 lg:py-32">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-6 max-w-3xl text-4xl leading-[1.08] text-ink sm:text-5xl lg:text-6xl">
          {title}
        </h1>
        <p className="mt-8 max-w-2xl text-base leading-relaxed text-muted-foreground">
          {lead}
        </p>
        {quote && (
          <p className="mt-10 max-w-xl font-serif text-xl italic text-ink/70">
            {quote}
          </p>
        )}
      </div>
    </section>
  );
}

export function Section({
  eyebrow,
  title,
  children,
  muted,
}: {
  eyebrow?: string;
  title?: string;
  children: ReactNode;
  muted?: boolean;
}) {
  return (
    <section className={muted ? "bg-secondary/40" : ""}>
      <div className="mx-auto max-w-6xl px-6 py-24 lg:px-10 lg:py-28">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        {title && (
          <h2 className="mt-5 max-w-2xl text-3xl leading-tight text-ink sm:text-4xl">
            {title}
          </h2>
        )}
        <div className={eyebrow || title ? "mt-12" : ""}>{children}</div>
      </div>
    </section>
  );
}

export function CardTile({
  title,
  body,
  meta,
}: {
  title: string;
  body: string;
  meta?: string;
}) {
  return (
    <div className="soft-card p-8">
      {meta && <p className="eyebrow">{meta}</p>}
      <h3 className="mt-3 text-xl text-ink">{title}</h3>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{body}</p>
    </div>
  );
}
