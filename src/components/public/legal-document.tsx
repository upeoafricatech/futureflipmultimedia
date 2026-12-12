import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";
import { SmallHero } from "@/components/public/small-hero";

const LEGAL_PAGES = [
  {
    href: "/privacy",
    label: "Privacy",
    description: "How FutureFlip Multimedia handles personal information.",
  },
  {
    href: "/cookies",
    label: "Privacy and cookies",
    description: "How Future Flip Multimedia uses cookies and similar technologies.",
  },
  {
    href: "/terms",
    label: "Terms",
    description: "The terms for using FutureFlip Multimedia.",
  },
  {
    href: "/payment-terms",
    label: "Payment terms",
    description: "How payments, cancellations and refunds work.",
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
      <SmallHero title={title} description={description} />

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
              <h2>Related pages</h2>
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
