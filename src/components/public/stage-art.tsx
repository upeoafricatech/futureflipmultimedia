import { useId } from "react";

/** An empty stage with cross-lit spotlights. The graphic is decorative. */
export function StageArt({ missing = false }: { missing?: boolean }) {
  const id = useId();
  return (
    <svg aria-hidden="true" viewBox="0 0 420 240" className="w-full">
      <defs>
        <linearGradient id={id + "violet"} x2="0" y2="1">
          <stop stopColor="var(--dance-violet)" stopOpacity=".85" />
          <stop offset="1" stopColor="var(--dance-violet)" stopOpacity=".05" />
        </linearGradient>
        <linearGradient id={id + "gold"} x2="0" y2="1">
          <stop stopColor="var(--mic-gold)" stopOpacity=".85" />
          <stop offset="1" stopColor="var(--mic-gold)" stopOpacity=".04" />
        </linearGradient>
        <linearGradient id={id + "stage"}>
          <stop stopColor="var(--dance-violet)" />
          <stop offset=".55" stopColor="var(--pl-purple)" />
          <stop offset="1" stopColor="var(--mic-gold)" />
        </linearGradient>
      </defs>
      <ellipse cx="210" cy="200" rx="198" ry="34" fill="var(--studio)" />
      <path
        fill={"url(#" + id + "stage)"}
        d="M44 181a166 26 0 0 1 332 0v13a166 26 0 0 1-332 0z"
      />
      <ellipse
        cx="210"
        cy="181"
        rx="166"
        ry="26"
        fill="var(--night)"
        stroke="var(--dance-violet)"
      />
      <ellipse
        cx="210"
        cy="181"
        rx="116"
        ry="15"
        fill="var(--dance-violet)"
        opacity=".28"
      />
      <path d="M67 43L92 28 327 181H149Z" fill={"url(#" + id + "violet)"} />
      <path d="M353 43L328 28 93 181H271Z" fill={"url(#" + id + "gold)"} />
      <g stroke="var(--paper)" strokeWidth="2" fill="var(--pl-purple)">
        {[false, true].map((right) => (
          <g
            key={String(right)}
            transform={right ? "translate(420 0) scale(-1 1)" : undefined}
          >
            <path d="M45 18v14q0 8 8 8h11" fill="none" />
            <path d="M49 20L67 7 91 30 65 46Z" />
            <path d="M62 47L93 26" strokeWidth="5" strokeLinecap="round" />
          </g>
        ))}
      </g>
      <g fill="var(--mic-gold)">
        <path d="M126 46q1 13 13 14-12 1-13 14-1-13-13-14 12-1 13-14M363 108q1 13 13 14-12 1-13 14-1-13-13-14 12-1 13-14" />
        <circle cx="180" cy="19" r="3" />
        <circle cx="39" cy="97" r="4" />
      </g>
      <g stroke="var(--dance-violet)" strokeWidth="4" strokeLinecap="round">
        <path d="M312 66l8-8M80 123l-8-8M236 25l4-9M386 67l-5 1" />
      </g>
      {missing ? (
        <text
          x="210"
          y="154"
          textAnchor="middle"
          className="font-display font-medium"
          fontSize="100"
          fill="var(--paper)"
        >
          404
        </text>
      ) : (
        <g
          fill="var(--mic-gold)"
          stroke="var(--night)"
          strokeWidth="3"
          strokeLinejoin="round"
        >
          <path d="M184 84l65-16v64c0 15-32 21-32 4 0-10 12-16 22-14V91l-45 11v45c0 15-32 21-32 4 0-10 12-16 22-14Z" />
        </g>
      )}
    </svg>
  );
}
