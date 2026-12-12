"use client";

import Image from "next/image";
import { useState } from "react";
import { Section } from "@/components/public/rap-rampage/section";
import { StageTabs } from "@/components/public/stage-tabs";
import { ActionLink } from "@/components/public/rap-rampage/action-link";
import { sectionTitleClass, subsectionTitleClass } from "@/lib/typography";

const experience = [
  {
    period: "2022 to Present",
    role: "CEO and Creative Director",
    org: "FutureFlip Multimedia",
    note: "Rap Rampage and Dance Plus",
  },
  {
    period: "2023 to Present",
    role: "Head of Production and Technical",
    org: "Slik TV and Epic Radio",
  },
  {
    period: "2023 to Present",
    role: "Head of Technical Production",
    org: "House of Stars (Seasons 1 to 3)",
    note: "live reality TV",
  },
  {
    period: "2019-2025",
    role: "Head of Control Room Television",
    org: "SLBC Channels 27 and 31",
    note: "national broadcaster",
  },
  {
    period: "2020-2022",
    role: "Producer and Head of Technical",
    org: "Big Sister Reality Show (Seasons 2 and 3)",
  },
  {
    period: "2018-2019",
    role: "Head of Programs",
    org: "Freetown Television Network",
  },
  {
    period: "2016-2018",
    role: "Camera Operator, Editor, Producer, Director",
    org: "AYV TV",
    note: "AYV Cypher, AYV Hit the Street",
  },
  {
    period: "2012-2015",
    role: "Visual Editor",
    org: "TFM (Senegal), GRTS (The Gambia), AIT",
  },
] as const;

const managed = [
  "Slik TV",
  "Epic Radio",
  "SLBC",
  "House of Stars",
  "FTN News",
  "Rap Rampage",
  "Dance Plus",
] as const;

const tabs = [
  { slug: "profile", title: "Biography" },
  { slug: "experience", title: "Experience" },
  { slug: "training", title: "Training & skills" },
  { slug: "gallery", title: "At work" },
];
const photos = [
  [3, "Mamud at a broadcast console with a colleague"],
  [2, "Mamud operating sound equipment outdoors"],
  [4, "Mamud working on a laptop at his desk"],
  [5, "Mamud seated at a table with production equipment"],
  [7, "Mamud looking up at a broadcast tower"],
] as const;

export function MamudProfile() {
  const [active, setActive] = useState("profile");
  return (
    <Section id="mamud" labelledBy="founder-heading" className="scroll-mt-24">
      <h2 id="founder-heading" className={sectionTitleClass}>
        Meet our founder
      </h2>
      <div className="mt-8 grid min-w-0 items-start gap-5 lg:grid-cols-[12rem_minmax(0,1fr)] lg:gap-8">
        <div className="min-w-0 lg:sticky lg:top-28">
          <StageTabs
            label="Founder profile"
            tabs={tabs}
            active={active}
            onChange={setActive}
            panelId="founder-panel"
          />
        </div>
        <div
          role="tabpanel"
          id="founder-panel"
          aria-labelledby={`founder-panel-${active}`}
          tabIndex={0}
          className="min-w-0 overflow-hidden rounded-media border border-paper/10 bg-studio"
        >
          {active === "profile" && (
            <div className="grid sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
              <div className="relative aspect-[4/3] sm:aspect-auto sm:min-h-80">
                <Image
                  fill
                  sizes="(min-width: 1024px) 370px, (min-width: 640px) 40vw, 100vw"
                  src="/images/founder/portrait.webp"
                  alt="Portrait of Mamud Jalloh"
                  className="object-cover object-[center_25%]"
                />
              </div>
              <div className="self-center p-6 md:p-9">
                <h3 className={sectionTitleClass}>Mamud Jalloh</h3>
                <p className="mt-2 text-mic-gold">CEO and Creative Director</p>
                <p className="mt-5 leading-relaxed text-paper">
                  Mamud has worked in television, radio and digital media for
                  over 15 years across Sierra Leone, The Gambia and Senegal.
                </p>
                <p className="mt-3 leading-relaxed text-muted">
                  He leads FutureFlip’s productions and teaches The Skills
                  Advantage Masterclass, drawing on his work in camera crews,
                  editing suites and live control rooms. He speaks English and
                  Krio.
                </p>
              </div>
            </div>
          )}
          {active === "experience" && (
            <div className="p-5 md:p-8">
              <h3 className={subsectionTitleClass}>Broadcast experience</h3>
              <ol className="mt-4 divide-y divide-paper/15">
                {experience.map((item) => (
                  <li
                    key={item.role + item.org}
                    className="grid gap-1 py-4 sm:grid-cols-[9rem_1fr]"
                  >
                    <span className="text-sm text-mic-gold">{item.period}</span>
                    <div>
                      <p className="font-medium text-paper">{item.role}</p>
                      <p className="text-muted">{item.org}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          )}
          {active === "training" && (
            <div className="space-y-5 p-5 md:p-8">
              <h3 className={subsectionTitleClass}>Training &amp; skills</h3>
              <p className="max-w-2xl leading-relaxed text-muted">
                Mamud has trained technical teams at Slik TV, Epic Radio, SLBC,
                House of Stars, Big Sister and Karima TV, as well as journalism
                students at Fourah Bay College.
              </p>
              <p className="max-w-2xl leading-relaxed text-muted">
                His work covers camera operation, video switching, editing,
                audio mixing and live streaming. He uses tools including DaVinci
                Resolve, OBS Studio and vMix.
              </p>
              <h4 className="text-lg text-paper">Social media managed</h4>
              <p className="text-muted">{managed.join(", ")}.</p>
              <ActionLink href="/masterclass" variant="inline">
                Explore the masterclass
              </ActionLink>
            </div>
          )}
          {active === "gallery" && (
            <div className="p-4 md:p-6">
              <h3 className={subsectionTitleClass}>Mamud at work</h3>
              <div className="mt-4 grid grid-cols-2 gap-3">
                {photos.map(([id, alt], i) => (
                  <div
                    key={id}
                    className={
                      i === 0
                        ? "relative col-span-2 aspect-[2/1]"
                        : "relative aspect-[4/3]"
                    }
                  >
                    <Image
                      fill
                      src={`/images/founder/work-${id}.webp`}
                      alt={alt}
                      sizes={
                        i === 0
                          ? "(min-width: 1024px) 840px, 100vw"
                          : "(min-width: 1024px) 410px, 50vw"
                      }
                      className="rounded-media object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </Section>
  );
}
