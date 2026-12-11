export function EmptyPanel({
  title,
  description,
  status = "TBA",
}: {
  title: string;
  description: string;
  status?: string;
}) {
  return (
    <section className="rounded-[var(--radius-media)] border border-night/10 bg-white p-5">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="font-display text-[32px] leading-none text-night">
          {title}
        </h2>
        <p className="text-base font-semibold text-night/60">{status}</p>
      </div>
      <p className="mt-3 text-base text-night/70">{description}</p>
    </section>
  );
}
