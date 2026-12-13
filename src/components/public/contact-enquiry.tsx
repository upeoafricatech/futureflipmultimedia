"use client";

import { useState } from "react";
import { ContactForm } from "@/components/public/contact-form";
import { ContactReasons } from "@/components/public/contact-reasons";
import { isEnquiryTopic, type EnquiryTopic } from "@/features/content/schema";
import {
  bodyClass,
  sectionTitleClass,
  subsectionTitleClass,
} from "@/lib/typography";
import { cn } from "@/lib/utils";

export function ContactEnquiry({
  initialTopic,
}: {
  initialTopic?: string | null;
}) {
  const [topic, setTopic] = useState<EnquiryTopic | null>(() =>
    isEnquiryTopic(initialTopic) ? initialTopic : null,
  );

  function selectTopic(next: EnquiryTopic) {
    setTopic(next);
    window.requestAnimationFrame(() => {
      document.getElementById("contact-form")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  }

  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-16 xl:gap-20">
      <div>
        <h2 id="reasons-heading" className={sectionTitleClass}>
          Reason for contact
        </h2>
        <p className={cn("mt-4 max-w-md", bodyClass)}>
          Select one option so we can route your message to the right team.
        </p>
        <div className="mt-8">
          <ContactReasons value={topic} onChange={selectTopic} />
        </div>
      </div>

      <div
        id="contact-form"
        className="scroll-mt-28 rounded-2xl bg-pl-purple/40 p-6 ring-1 ring-paper/10 md:p-8 lg:sticky lg:top-28 lg:self-start"
      >
        <h2 className={subsectionTitleClass}>Send a message</h2>
        <div className="mt-6">
          <ContactForm
            key={topic}
            topic={topic}
            onClearReason={() => setTopic(null)}
          />
        </div>
      </div>
    </div>
  );
}
