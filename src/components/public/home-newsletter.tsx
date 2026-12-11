import { Reveal } from "@/components/motion/reveal";
import { NewsletterOptIn } from "@/components/public/newsletter-optin";

export function HomeNewsletter() {
  return (
    <section aria-label="Email updates">
      <div className="mx-auto max-w-[var(--content-max)] px-4 py-20 md:px-6 md:py-24">
        <Reveal className="lg:ml-auto lg:max-w-xl">
          <NewsletterOptIn
            id="home-email"
            title="Stay with the season."
            description="Opt in for voting rounds, live streams and masterclass registration openings."
            submitLabel="Notify me"
            className="max-w-none"
          />
        </Reveal>
      </div>
    </section>
  );
}
