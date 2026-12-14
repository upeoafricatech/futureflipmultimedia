export default function Loading() {
  return (
    <section role="status" className="space-y-5">
      <p className="text-lg font-semibold">Loading masterclasses…</p>
      <div
        aria-hidden
        className="space-y-4 rounded-media border border-line bg-paper p-5 motion-safe:animate-pulse"
      >
        <div className="h-5 w-2/3 rounded-pill bg-surface-3" />
        <div className="h-3 w-1/2 rounded-pill bg-surface-3" />
        <div className="h-40 rounded-control bg-brand-50" />
      </div>
    </section>
  );
}
