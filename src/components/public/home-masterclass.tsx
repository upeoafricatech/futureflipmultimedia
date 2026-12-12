import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { bodyLeadClass } from "@/lib/typography";
import { SectionHeading } from "./rap-rampage/section-heading";
import { ActionLink } from "./rap-rampage/action-link";

export function HomeMasterclass() {
  return (
    <section
      aria-labelledby="training-title"
      className="relative isolate overflow-hidden bg-studio"
    >
      <div className="relative aspect-video md:absolute md:inset-y-0 md:right-0 md:w-[54%] md:aspect-auto">
        <Image
          src="/images/founder/work-2.webp"
          fill
          sizes="(min-width:768px) 54vw, 100vw"
          alt="Mamud Jalloh operating sound equipment outdoors"
          className="object-cover object-top"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-studio via-transparent to-transparent md:bg-gradient-to-r"
        />
      </div>
      <div className="relative mx-auto max-w-[var(--content-max)] px-4 pt-4 pb-14 md:px-6 md:py-24 lg:py-28">
        <Reveal className="md:w-[46%]">
          <SectionHeading
            id="training-title"
            title="The Skills Advantage Masterclass"
            titleClassName="text-balance"
          />
          <p className={`mt-5 max-w-md ${bodyLeadClass}`}>
            Join Mamud Jalloh for hands-on training in camera work, photography
            and live streaming. Learn to frame a shot, edit a performance, set up
            a broadcast and use AI tools to speed up production.
          </p>
          <ActionLink href="/masterclass" className="mt-7">
            Explore the classes <ArrowRight aria-hidden className="size-5" />
          </ActionLink>
        </Reveal>
      </div>
    </section>
  );
}
