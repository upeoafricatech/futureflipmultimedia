"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ChevronDown } from "lucide-react";
import Image from "next/image";
import { ActionLink } from "@/components/public/rap-rampage/action-link";
import {
  seasonContestants,
  showTabHref,
  type SeasonContestant,
} from "@/components/public/rap-rampage/content";
import { EmptyStage } from "@/components/public/empty-stage";
import {
  PersonPortraitCard,
  personCardGridClass,
} from "@/components/public/person-portrait-card";
import { JoinActionButton } from "@/components/ui/join-button";
import { roundPhase } from "@/lib/rap-rampage-round";
import { cn } from "@/lib/utils";

type Method = "orange" | "africell";

/** Lowest paid vote: 50 Kenyan shillings, rounded up to whole new leones. */
const MIN_LEONES = 9;

const methods: { id: Method; name: string; icon: string; plate: string }[] = [
  {
    id: "orange",
    name: "Orange Money",
    icon: "/icons/brands/orange-money.svg",
    plate: "bg-white",
  },
  {
    id: "africell",
    name: "Afrimoney",
    icon: "/icons/brands/afrimoney.png",
    plate: "bg-black",
  },
];

function localNumber(value: string) {
  const digits = value.replace(/\D/g, "");
  return digits.startsWith("232") ? digits.slice(3) : digits;
}

function leoneAmount(value: string) {
  const digits = value.replace(/\D/g, "");
  if (!digits) return null;
  return Number(digits);
}

export function VoteRoster() {
  const [choice, setChoice] = useState<string | null>(null);
  const [payOpen, setPayOpen] = useState(false);
  const [phone, setPhone] = useState("");
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState<Method>("orange");
  const [methodOpen, setMethodOpen] = useState(false);
  const [error, setError] = useState("");
  const selectedMethod = methods.find((item) => item.id === method) ?? methods[0];

  const total = choice ? 1 : 0;
  const paidPerson = seasonContestants.find((person) => person.paid);
  const [now, setNow] = useState(() => new Date());
  const phase = roundPhase(now).phase;
  const votingOpen = phase === "open";

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  function cast(person: SeasonContestant) {
    if (!votingOpen) return;
    if (person.paid && choice !== person.id) {
      setError("");
      setPayOpen(true);
      return;
    }
    setChoice(person.id);
  }

  function confirmPaid(event: FormEvent) {
    event.preventDefault();
    if (!paidPerson) return;
    const leones = leoneAmount(amount);
    if (leones === null || leones < MIN_LEONES) {
      setError(`Enter at least Le ${MIN_LEONES}.`);
      return;
    }
    if (localNumber(phone).length < 8) {
      setError("Enter a Sierra Leone mobile number.");
      return;
    }
    setError("");
    setPayOpen(false);
    setChoice(paidPerson.id);
  }

  if (seasonContestants.length === 0) {
    return (
      <div className="mt-10">
        <EmptyStage
          title="Season 4 lineup to be announced"
          body="Contestants appear here when this season’s list is published. Past champions and finalists stay on Rap Rampage. The buttons stay closed until the voting window starts."
          actions={
            <>
              <ActionLink href={showTabHref.champions}>
                See the champions
              </ActionLink>
              <ActionLink href={showTabHref.army} variant="secondary">
                See the ARMY
              </ActionLink>
            </>
          }
        />
      </div>
    );
  }

  return (
    <div className="mt-10">
      {votingOpen ? (
        <p className="mb-6 text-center text-sm text-muted" aria-live="polite">
          {choice
            ? "1 vote cast. Press Vote on another rapper to move it. Counts on this page are this vote only."
            : "Most votes are free. Results appear after you vote."}
        </p>
      ) : null}
      <ul className={personCardGridClass}>
        {seasonContestants.map((person) => {
          const mine = choice === person.id;
          const count = mine ? 1 : 0;
          const percent = total === 0 ? 0 : Math.round((count / total) * 100);
          return (
            <li key={person.id} className="min-w-0">
              <PersonPortraitCard person={person} active={mine}>
                <div className="mt-3 min-h-8 text-left">
                  {choice ? (
                    <>
                      <div className="flex items-baseline justify-between text-sm text-paper">
                        <span>
                          {count} {count === 1 ? "vote" : "votes"}
                        </span>
                        <span className="text-muted">{percent}%</span>
                      </div>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-paper/10">
                        <div
                          className="h-full rounded-full bg-mic-gold"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </>
                  ) : null}
                </div>
                <JoinActionButton
                  className="mt-3"
                  disabled={!votingOpen}
                  onClick={() => cast(person)}
                >
                  {votingOpen
                    ? mine
                      ? "Your vote"
                      : "Vote"
                    : phase === "closed"
                      ? "Voting closed"
                      : "Not open"}
                </JoinActionButton>
              </PersonPortraitCard>
            </li>
          );
        })}
      </ul>

      {payOpen && paidPerson ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-night/75 px-4">
          <form
            role="dialog"
            aria-labelledby="paid-vote-title"
            onSubmit={confirmPaid}
            className="w-full max-w-lg rounded-2xl border border-paper/15 bg-[#2a0633] p-6 shadow-[0_24px_50px_rgba(0,0,0,0.45)]"
          >
            <h3
              id="paid-vote-title"
              className="text-2xl font-medium tracking-tight text-paper"
            >
              Vote for {paidPerson.name}
            </h3>
            <p className="mt-2 text-sm text-muted">
              Enter any amount from Le {MIN_LEONES}. Nothing is charged on this
              preview.
            </p>

            <div className="relative mt-5">
              <p className="text-sm text-muted">Payment method</p>
              <button
                type="button"
                aria-expanded={methodOpen}
                aria-haspopup="listbox"
                onClick={() => setMethodOpen((open) => !open)}
                className="mt-1.5 flex min-h-12 w-full items-center gap-3 rounded-xl border border-paper/20 bg-night px-2 text-left"
              >
                <span
                  className={cn(
                    "inline-flex h-8 w-[5.25rem] shrink-0 items-center justify-center rounded-md px-1",
                    selectedMethod.plate,
                  )}
                >
                  {/* Official brand files, not redrawn marks. */}
                  <Image
                    src={selectedMethod.icon}
                    width={76}
                    height={20}
                    unoptimized
                    alt=""
                    className="h-5 w-full object-contain"
                  />
                </span>
                <span className="min-w-0 flex-1 truncate text-base text-paper">
                  {selectedMethod.name}
                </span>
                <ChevronDown className="size-4 shrink-0 text-muted" aria-hidden />
              </button>
              {methodOpen ? (
                <ul
                  role="listbox"
                  className="absolute z-10 mt-1 w-full overflow-hidden rounded-xl border border-paper/20 bg-night shadow-lg"
                >
                  {methods.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={item.id === method}
                        onClick={() => {
                          setMethod(item.id);
                          setMethodOpen(false);
                        }}
                        className="flex min-h-11 w-full items-center gap-2 px-2 text-left hover:bg-paper/5"
                      >
                        <span
                          className={cn(
                            "inline-flex h-8 w-[5.25rem] shrink-0 items-center justify-center rounded-md px-1",
                            item.plate,
                          )}
                        >
                          <Image
                            src={item.icon}
                            width={76}
                            height={20}
                            unoptimized
                            alt=""
                            className="h-5 w-full object-contain"
                          />
                        </span>
                        <span className="text-sm text-paper">{item.name}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>

            <label className="mt-4 block text-sm text-muted">
              Amount
              <span className="mt-1.5 flex overflow-hidden rounded-xl border border-paper/20 bg-night">
                <span className="inline-flex items-center border-r border-paper/15 px-3 text-sm text-paper">
                  Le
                </span>
                <input
                  inputMode="numeric"
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                  placeholder={`${MIN_LEONES} or more`}
                  className="min-h-12 w-full bg-transparent px-3 text-base text-paper outline-none placeholder:text-paper/35"
                />
              </span>
              <span className="mt-1.5 block text-xs text-muted">
                Any amount from Le {MIN_LEONES}.
              </span>
            </label>

            <label className="mt-4 block text-sm text-muted">
              Mobile number
              <span className="mt-1 flex overflow-hidden rounded-xl border border-paper/20 bg-night">
                <span className="inline-flex items-center border-r border-paper/15 px-3 text-sm text-paper">
                  +232
                </span>
                <input
                  inputMode="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder="79 000 000"
                  className="min-h-12 w-full bg-transparent px-3 text-base text-paper outline-none placeholder:text-paper/35"
                />
              </span>
            </label>

            {error ? (
              <p className="mt-2 text-sm text-mic-gold" role="alert">
                {error}
              </p>
            ) : null}

            <div className="mt-3">
              <JoinActionButton type="submit">
                {method === "orange" ? "Send STK prompt" : "Send Afrimoney prompt"}
              </JoinActionButton>
              <button
                type="button"
                onClick={() => {
                  setPayOpen(false);
                  setMethodOpen(false);
                }}
                className="mt-1 inline-flex min-h-9 w-full items-center justify-center text-sm text-muted hover:text-paper"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
