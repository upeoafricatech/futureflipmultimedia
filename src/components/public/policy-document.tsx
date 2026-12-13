import Link from "next/link";
import { SmallHero } from "@/components/public/small-hero";
import {
  addressLines,
  supportEmail,
  supportMailto,
} from "@/components/public/contact-details";
import { sectionTitleClass, subsectionTitleClass } from "@/lib/typography";

export type PolicyBlock =
  | { kind: "p"; text: string }
  | { kind: "list"; items: string[] }
  | { kind: "steps"; items: string[] }
  | { kind: "contact" };

export type PolicySubsection = {
  heading: string;
  blocks: PolicyBlock[];
};

export type PolicySection = {
  heading: string;
  blocks?: PolicyBlock[];
  subsections?: PolicySubsection[];
  after?: PolicyBlock[];
};

const LEGAL_PAGES = [
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/cookies", label: "Cookies" },
  { href: "/terms", label: "Terms and Conditions" },
  { href: "/payment-terms", label: "Payment terms" },
  { href: "/vote/rules", label: "Voting rules" },
] as const;

const TOKEN = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g;

function LegalNav({ currentHref }: { currentHref: string }) {
  return (
    <nav aria-label="Legal" className="lg:sticky lg:top-24">
      <p className="text-sm font-medium tracking-tight text-paper">Legal</p>
      <ul className="mt-4 space-y-1 border-l border-paper/15">
        {LEGAL_PAGES.map((page) => {
          const current = page.href === currentHref;
          const className = current
            ? "block border-l-2 border-mic-gold py-2 pl-3 text-sm text-paper"
            : "block border-l-2 border-transparent py-2 pl-3 text-sm text-muted hover:text-paper";

          return (
            <li key={page.href}>
              {current ? (
                <span aria-current="page" className={className}>
                  {page.label}
                </span>
              ) : (
                <Link href={page.href} className={className}>
                  {page.label}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function sectionId(heading: string) {
  return heading
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function RichText({ text }: { text: string }) {
  const parts = text.split(TOKEN).filter((part) => part.length > 0);

  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={index} className="font-medium text-paper">
          {part.slice(2, -2)}
        </strong>
      );
    }

    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (!link) return <span key={index}>{part}</span>;

    const [, label, href] = link;
    const className =
      "text-paper underline decoration-paper/40 underline-offset-4 hover:decoration-mic-gold";

    if (href.startsWith("/")) {
      return (
        <Link key={index} href={href} className={className}>
          {label}
        </Link>
      );
    }

    const external = href.startsWith("http");
    return (
      <a
        key={index}
        href={href}
        className={className}
        {...(external
          ? { target: "_blank", rel: "noopener noreferrer" }
          : {})}
      >
        {label}
        {external ? <span className="sr-only"> (opens in a new tab)</span> : null}
      </a>
    );
  });
}

function Blocks({ blocks }: { blocks: PolicyBlock[] }) {
  return blocks.map((block, index) => {
    if (block.kind === "list" || block.kind === "steps") {
      const ListTag = block.kind === "steps" ? "ol" : "ul";
      return (
        <ListTag
          key={index}
          className={`mt-5 space-y-2 pl-6 text-lg leading-8 text-muted marker:text-paper/35 ${block.kind === "steps" ? "list-decimal" : "list-disc"}`}
        >
          {block.items.map((item) => (
            <li key={item} className="leading-relaxed">
              <RichText text={item} />
            </li>
          ))}
        </ListTag>
      );
    }

    if (block.kind === "contact") {
      return <ContactLines key={index} />;
    }

    return (
      <p key={index} className="mt-5 text-lg leading-8 text-muted">
        <RichText text={block.text} />
      </p>
    );
  });
}

function ContactLines() {
  return (
    <div>
    <p className="mt-6 text-lg leading-8 font-medium text-paper">Future Flip Multimedia</p>
    <dl className="mt-5 space-y-4 text-lg leading-8 text-muted">
      <div>
        <dt className="font-medium text-paper">Website</dt>
        <dd>
          <a
            href="https://www.futureflipmultimedia.com"
            className="text-paper underline decoration-paper/40 underline-offset-4 hover:decoration-mic-gold"
            target="_blank"
            rel="noopener noreferrer"
          >
            https://www.futureflipmultimedia.com
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </dd>
      </div>
      <div>
        <dt className="font-medium text-paper">Privacy and Data Protection Enquiries</dt>
        <dd>
          <a
            href={supportMailto}
            className="text-paper underline decoration-paper/40 underline-offset-4 hover:decoration-mic-gold"
          >
            {supportEmail}
          </a>
        </dd>
      </div>
      <div>
        <dt className="font-medium text-paper">Registered Business Address</dt>
        <dd>{addressLines.join(", ")}</dd>
      </div>
      <div>
        <dt className="font-medium text-paper">Data Protection Officer or Representative</dt>
        <dd>To be announced</dd>
      </div>
    </dl>
    </div>
  );
}

export function PolicyDocument({
  title,
  description,
  sections,
  currentHref,
}: {
  title: string;
  description: string;
  sections: PolicySection[];
  currentHref: string;
}) {
  return (
    <div>
      <SmallHero title={title} description={description} animate={false} />

      <div className="border-t border-paper/10">
        <div className="mx-auto grid w-full max-w-[var(--content-max)] items-start gap-10 px-4 py-12 md:px-6 md:py-16 lg:grid-cols-[14rem_minmax(0,42rem)] lg:justify-start lg:gap-16 lg:py-20">
          <LegalNav currentHref={currentHref} />

          <article className="min-w-0">
            {sections.map((section, index) => (
              <section
                key={section.heading}
                id={sectionId(section.heading)}
                className="scroll-mt-28 border-t border-paper/10 py-12 first:border-t-0 first:pt-0"
              >
                <h2 className={sectionTitleClass}>
                  {index + 1}. {section.heading}
                </h2>
                {section.blocks ? <Blocks blocks={section.blocks} /> : null}
                {section.subsections?.map((subsection) => (
                  <div key={subsection.heading} className="mt-10">
                    <h3 className={subsectionTitleClass}>{subsection.heading}</h3>
                    <Blocks blocks={subsection.blocks} />
                  </div>
                ))}
                {section.after ? <Blocks blocks={section.after} /> : null}
              </section>
            ))}
          </article>
        </div>
      </div>
    </div>
  );
}
