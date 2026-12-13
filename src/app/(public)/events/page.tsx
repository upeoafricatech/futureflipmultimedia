import { DottedPageHero } from "@/components/public/dotted-page-hero";
import { EventSchedule } from "@/components/public/event-schedule";
export const metadata = {
  title: "Events",
  description:
    "FutureFlip performances, auditions, workshops and live streams in Sierra Leone.",
  alternates: { canonical: "/events" },
};
export default function EventsPage() {
  return (
    <>
      <DottedPageHero
        title="Events"
        description="Find your next show, audition or workshop. All times are in Freetown time (GMT)."
      />
      <EventSchedule />
    </>
  );
}
