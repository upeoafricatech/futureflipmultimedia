"use client";
export default function MemberError({ reset }: { reset: () => void }) {
  return (
    <section
      role="alert"
      className="rounded-media border border-line bg-paper p-6"
    >
      <h1 className="text-2xl">This page could not load</h1>
      <p className="my-3 text-body">Check your connection and try again.</p>
      <button
        className="min-h-11 cursor-pointer rounded-full bg-studio px-5 font-semibold text-paper"
        onClick={reset}
      >
        Try again
      </button>
    </section>
  );
}
