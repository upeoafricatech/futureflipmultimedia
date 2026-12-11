import Link from "next/link";
import { PageHero } from "@/components/public/page-hero";
import { Reveal } from "@/components/motion/reveal";

const LEGAL_PAGES = [
  {
    href: "/privacy",
    label: "Privacy",
    description:
      "Information the platform is built to handle, and the decisions still open.",
  },
  {
    href: "/cookies",
    label: "Privacy and cookies",
    description: "Session cookies, and analytics that are not chosen yet.",
  },
  {
    href: "/terms",
    label: "Terms",
    description: "Draft rules for browsing, accounts, voting and classes.",
  },
  {
    href: "/payment-terms",
    label: "Payment terms",
    description: "How a class seat is confirmed, and why refunds are not set.",
  },
] as const;

type LegalHref = (typeof LEGAL_PAGES)[number]["href"];

type Section = {
  heading: string;
  body: string[];
};

type LegalDocumentProps = {
  title: string;
  description: string;
  lede: string;
  currentHref: LegalHref;
  updatedLabel?: string;
  sections: Section[];
};

function sectionId(heading: string) {
  return heading
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function LegalDocument({
  title,
  description,
  lede,
  currentHref,
  updatedLabel = "Draft pending client approval",
  sections,
}: LegalDocumentProps) {
  const related = LEGAL_PAGES.filter((page) => page.href !== currentHref);

  return (
    <div className="legal-page">
      <style>{legalPageCss}</style>
      <PageHero
        className="legal-hero"
        title={title}
        description={description}
        imageSrc="/images/heroes/legal.jpg"
        imageAlt="Abstract navy background"
        priority
      />

      <div className="legal-banner" role="note">
        <div className="legal-banner-inner">
          <p className="legal-kicker">{updatedLabel}</p>
          <p>
            This page is a working draft. FutureFlip will replace it after the
            client and a local adviser approve the wording. It is not final
            legal text, and it is not advice from counsel.
          </p>
        </div>
      </div>

      <article className="legal-article">
        <div className="legal-column">
          <Reveal>
            <p className="legal-lede">{lede}</p>
          </Reveal>

          <Reveal delay={0.06}>
            <nav className="legal-index" aria-label="On this page">
              <h2>On this page</h2>
              <ol>
                {sections.map((section, index) => (
                  <li key={section.heading}>
                    <a href={`#${sectionId(section.heading)}`}>
                      <span>{String(index + 1).padStart(2, "0")}</span>
                      {section.heading}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </Reveal>

          <div className="legal-sections">
            {sections.map((section, index) => (
              <Reveal key={section.heading}>
                <section id={sectionId(section.heading)}>
                  <p className="legal-num">
                    {String(index + 1).padStart(2, "0")}
                  </p>
                  <h2>{section.heading}</h2>
                  {section.body.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </section>
              </Reveal>
            ))}
          </div>

          <Reveal>
            <footer className="legal-related">
              <h2>Also in this draft</h2>
              <p>
                These pages belong together. None of them is final until the
                client approves the wording.
              </p>
              <ul>
                {related.map((page) => (
                  <li key={page.href}>
                    <Link href={page.href}>
                      <span>{page.label}</span>
                      {page.description}
                    </Link>
                  </li>
                ))}
              </ul>
            </footer>
          </Reveal>
        </div>
      </article>
    </div>
  );
}

const legalPageCss = `
.legal-page {
  position: relative;
  z-index: 1;
}
.legal-hero {
  position: relative;
  isolation: isolate;
  display: flex;
  min-height: 70vh;
  align-items: flex-end;
  overflow: hidden;
}
.legal-hero img {
  object-fit: cover;
}
.legal-hero > div:nth-of-type(1),
.legal-hero > div:nth-of-type(2) {
  position: absolute;
  inset: 0;
}
.legal-hero > div:nth-of-type(1) {
  background: linear-gradient(
    to top,
    var(--night),
    color-mix(in srgb, var(--night) 75%, transparent),
    color-mix(in srgb, var(--night) 25%, transparent)
  );
}
.legal-hero > div:nth-of-type(2) {
  background: radial-gradient(
    circle at top right,
    rgba(245, 184, 46, 0.18),
    transparent 45%
  );
}
.legal-hero > div:nth-of-type(3) {
  position: relative;
  z-index: 1;
  box-sizing: border-box;
  width: 100%;
  max-width: var(--content-max);
  margin-inline: auto;
  padding: 7rem 1rem 4rem;
}
.legal-hero p {
  margin: 0;
  font-size: 1rem;
  line-height: 1.5;
}
.legal-hero > div:nth-of-type(3) > p:first-child {
  margin-bottom: 0.75rem;
  font-weight: 600;
  color: var(--mic-gold);
}
.legal-hero h1 {
  max-width: 18ch;
  margin: 0;
  font-size: 3rem;
  line-height: 0.92;
  color: var(--paper);
}
.legal-hero > div:nth-of-type(3) > p:last-child {
  max-width: 40rem;
  margin-top: 1.25rem;
  font-size: 1.25rem;
  line-height: 1.5;
  color: var(--muted);
}
.legal-banner {
  border-bottom: 1px solid color-mix(in srgb, var(--paper) 12%, transparent);
  background: color-mix(in srgb, var(--studio) 72%, var(--night));
}
.legal-banner-inner {
  box-sizing: border-box;
  max-width: var(--content-max);
  margin-inline: auto;
  padding: 2rem 1rem;
}
.legal-kicker {
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
  line-height: 1.5;
  color: var(--mic-gold);
}
.legal-banner-inner p:last-child {
  max-width: 65ch;
  margin: 0.75rem 0 0;
  font-size: 1rem;
  line-height: 1.6;
  color: var(--paper);
}
.legal-article {
  box-sizing: border-box;
  max-width: var(--content-max);
  margin-inline: auto;
  padding: 4rem 1rem 5rem;
}
.legal-column {
  max-width: 65ch;
  margin-inline: auto;
}
.legal-lede {
  margin: 0;
  font-size: 1.25rem;
  line-height: 1.6;
  color: var(--paper);
}
.legal-index {
  margin-top: 3.5rem;
}
.legal-index h2,
.legal-sections h2,
.legal-related h2 {
  margin: 0;
  color: var(--paper);
}
.legal-index h2 {
  font-size: 2rem;
  line-height: 1;
}
.legal-index ol {
  margin: 1.5rem 0 0;
  padding: 0;
  list-style: none;
}
.legal-index a {
  display: flex;
  align-items: center;
  gap: 1rem;
  min-height: 2.75rem;
  color: var(--muted);
  font-size: 1rem;
  line-height: 1.4;
  text-decoration: none;
}
.legal-index a span,
.legal-num {
  color: var(--mic-gold);
  font-family: var(--font-big-shoulders), Impact, sans-serif;
  font-weight: 800;
  letter-spacing: -0.02em;
}
.legal-index a span {
  width: 2.5rem;
  flex: none;
  font-size: 1.25rem;
  line-height: 1;
}
.legal-index a:hover {
  color: var(--paper);
}
.legal-sections {
  display: flex;
  flex-direction: column;
  gap: 4.5rem;
  margin-top: 4.5rem;
}
.legal-sections section {
  scroll-margin-top: 6rem;
}
.legal-num {
  margin: 0;
  font-size: 2rem;
  line-height: 1;
}
.legal-sections h2 {
  margin-top: 0.75rem;
  font-size: 2.5rem;
  line-height: 0.95;
}
.legal-sections section > p:not(.legal-num) {
  margin: 1.25rem 0 0;
  font-size: 1.25rem;
  line-height: 1.6;
  color: var(--muted);
}
.legal-related {
  margin-top: 5rem;
  padding-top: 3rem;
  border-top: 1px solid color-mix(in srgb, var(--paper) 16%, transparent);
}
.legal-related h2 {
  font-size: 2.5rem;
  line-height: 0.95;
}
.legal-related > p {
  margin: 1rem 0 0;
  font-size: 1rem;
  line-height: 1.6;
  color: var(--muted);
}
.legal-related ul {
  margin: 2rem 0 0;
  padding: 0;
  list-style: none;
}
.legal-related li + li {
  border-top: 1px solid color-mix(in srgb, var(--paper) 12%, transparent);
}
.legal-related a {
  display: block;
  padding: 1.25rem 0;
  color: var(--muted);
  font-size: 1rem;
  line-height: 1.5;
  text-decoration: none;
}
.legal-related a span {
  display: block;
  margin-bottom: 0.35rem;
  color: var(--paper);
  font-family: var(--font-big-shoulders), Impact, sans-serif;
  font-size: 2rem;
  font-weight: 800;
  letter-spacing: -0.02em;
  line-height: 1;
}
.legal-related a:hover span {
  color: var(--mic-gold);
}
@media (min-width: 768px) {
  .legal-hero > div:nth-of-type(3) {
    padding: 7rem 1.5rem 5rem;
  }
  .legal-hero h1 {
    font-size: 4.5rem;
  }
  .legal-banner-inner,
  .legal-article {
    padding-left: 1.5rem;
    padding-right: 1.5rem;
  }
  .legal-article {
    padding-top: 6rem;
    padding-bottom: 6rem;
  }
  .legal-sections h2 {
    font-size: 3.5rem;
  }
}
`;
