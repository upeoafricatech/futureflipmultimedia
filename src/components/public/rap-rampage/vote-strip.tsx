import Link from "next/link";

type VoteStripProps = {
  href?: string;
  title?: string;
  detail?: string;
  action?: string;
};

/**
 * Bottom band on a season or contestant card when a voting round is open.
 * White action matches the sign-in tab, so it does not fight the gold hero button.
 */
export function VoteStrip({
  href = "/vote",
  title = "Voting is open",
  detail = "Back your rapper for this season.",
  action = "Vote",
}: VoteStripProps) {
  return (
    <div className="flex flex-col gap-3 border-t border-paper/10 bg-night/55 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
      <div className="min-w-0">
        <p className="text-sm font-semibold text-paper">{title}</p>
        <p className="mt-0.5 text-sm text-muted">{detail}</p>
      </div>
      <Link
        href={href}
        className="inline-flex h-9 shrink-0 items-center justify-center rounded-md bg-paper px-4 text-sm font-semibold text-pl-purple transition-transform duration-200 hover:-translate-y-0.5"
      >
        {action}
      </Link>
    </div>
  );
}
