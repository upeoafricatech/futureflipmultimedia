import { ArrowLeft, Search } from "lucide-react";
import { StageArt } from "@/components/public/stage-art";
import { ActionLink } from "@/components/public/rap-rampage/action-link";
import { pageTitleClass, bodyLeadClass } from "@/lib/typography";

export const metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <main className="mx-auto grid min-h-dvh max-w-3xl content-center justify-items-center px-5 py-14 text-center">
      <div className="w-full max-w-sm">
        <StageArt missing />
      </div>
      <h1 className={pageTitleClass + " mt-6"}>
        <span className="sr-only">404. </span>Page not found
      </h1>
      <p className={bodyLeadClass + " mt-4 max-w-md"}>
        This link may be out of date. Search for a show, artist or event, or
        return to FutureFlip.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <ActionLink href="/">
          <ArrowLeft aria-hidden size={19} />
          Back home
        </ActionLink>
        <ActionLink href="/search" variant="secondary">
          <Search aria-hidden size={19} />
          Search
        </ActionLink>
      </div>
    </main>
  );
}
