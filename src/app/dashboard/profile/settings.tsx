"use client";
import {
  useActionState,
  useState,
  useRef,
  useEffect,
  useTransition,
} from "react";
import { Field } from "@/components/auth/email-auth-forms";
import { PasswordStrength } from "@/components/auth/password-strength";
import { authPrimaryButtonClass } from "@/components/auth/auth-shell";
import Link from "next/link";
import {
  ArrowUpRight,
  Bell,
  Check,
  ChevronRight,
  KeyRound,
  LogOut,
  Mail,
  MonitorSmartphone,
  ShieldCheck,
  Trash2,
  UserRound,
} from "lucide-react";
import { FormChallenge } from "@/components/security/TurnstileField";
import { ProfilePhoto } from "./photo";
import {
  changeEmail,
  changePassword,
  revokeSession,
  changeUpdates,
  requestClosure,
  saveInterests,
  saveProfile,
  signOutOthers,
} from "./actions";
import { interests, type ProfileData, type Result } from "./schema";

const idle: Result = { ok: false, message: "" };
const panel = "min-w-0 rounded-media border border-line bg-paper p-5 sm:p-7";
const field =
  "mt-2 block min-h-12 w-full rounded-control border border-line bg-paper px-4 font-normal text-stage focus:border-brand-500 focus:outline-brand-500";
const primary =
  "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-studio px-6 py-3 font-semibold text-paper hover:bg-brand-700 disabled:cursor-wait disabled:opacity-60";
const secondary =
  "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full border border-line px-5 font-semibold hover:bg-surface-2 disabled:opacity-60";
const heading = "text-xl font-semibold";
const tabs = [
  { label: "Profile", icon: UserRound },
  { label: "Preferences", icon: Bell },
  { label: "Account", icon: ShieldCheck },
];

function Feedback({ state }: { state: Result }) {
  if (!state.message) return null;
  return (
    <p
      role={state.ok ? "status" : "alert"}
      className="mt-4 flex items-start gap-2 rounded-control bg-brand-50 p-3 text-sm font-medium text-brand-700"
    >
      {state.ok && <Check size={18} className="shrink-0" />}
      {state.message}
    </p>
  );
}

function Details({
  profile,
  onAccount,
}: {
  profile: ProfileData;
  onAccount: () => void;
}) {
  const [reset, setReset] = useState(0);
  const [state, submit, pending] = useActionState(
    async (previous: Result, form: FormData) => {
      const result = await saveProfile(previous, form);
      if (result.ok) setReset((n) => n + 1);
      return result;
    },
    idle,
  );
  const [name, setName] = useState(profile.name);
  const [phone, setPhone] = useState(profile.phone);
  const [district, setDistrict] = useState(profile.district);
  const [photo, setPhoto] = useState(profile.photo);
  const [processing, setProcessing] = useState(false);
  const dirty =
    name !== profile.name ||
    phone !== profile.phone ||
    district !== profile.district ||
    photo !== profile.photo;
  const busy = pending || processing;
  function discard() {
    setName(profile.name);
    setPhone(profile.phone);
    setDistrict(profile.district);
    setPhoto(profile.photo);
    setReset((n) => n + 1);
  }
  return (
    <form
      action={submit}
      onSubmit={() => {
        setName(name.trim().replace(/\s+/g, " "));
        setPhone(phone.trim());
        setDistrict(district.trim());
      }}
      className="grid items-start gap-5 xl:grid-cols-[minmax(16rem,0.8fr)_2fr]"
    >
      <ProfilePhoto
        key={reset}
        name={name}
        photo={photo}
        busy={busy}
        onChange={setPhoto}
        onProcessing={setProcessing}
      />
      {photo !== profile.photo && (
        <input type="hidden" name="photo" value={photo ?? ""} />
      )}
      <section className={panel}>
        <h2 className={heading}>Personal details</h2>
        <div className="mt-5 space-y-5">
          <label className="block font-medium">
            Full name
            <input
              className={field}
              name="full_name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              minLength={2}
              maxLength={80}
              required
              readOnly={pending}
            />
          </label>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="font-medium">
              Phone number
              <input
                type="tel"
                className={field}
                name="phone"
                autoComplete="tel"
                value={phone}
                placeholder="Optional"
                maxLength={28}
                onChange={(e) => setPhone(e.target.value)}
                readOnly={pending}
              />
            </label>
            <label className="font-medium">
              District
              <input
                className={field}
                name="district"
                autoComplete="address-level2"
                placeholder="Optional"
                maxLength={80}
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                readOnly={pending}
              />
            </label>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-x-4 rounded-control bg-surface-2 px-4 py-3">
            <div className="min-w-0">
              <p className="text-sm text-body">Sign-in email</p>
              <p className="wrap-anywhere">{profile.email}</p>
            </div>
            <button
              type="button"
              onClick={onAccount}
              className="min-h-11 cursor-pointer font-semibold text-brand-600 hover:underline"
            >
              Manage email
            </button>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button className={primary} disabled={busy || !dirty}>
            {processing
              ? "Preparing photo…"
              : pending
                ? "Saving…"
                : "Save changes"}
          </button>
          {dirty && (
            <button
              type="button"
              className={secondary}
              disabled={busy}
              onClick={discard}
            >
              Cancel
            </button>
          )}
        </div>
        {!pending && (!state.ok || !dirty) && <Feedback state={state} />}
      </section>
    </form>
  );
}

function Switch({
  label,
  description,
  checked,
  disabled,
  toggle,
}: {
  label: string;
  description: string;
  checked: boolean;
  disabled: boolean;
  toggle: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-label={label}
      aria-checked={checked}
      disabled={disabled}
      onClick={toggle}
      className="group flex w-full cursor-pointer items-center justify-between gap-5 py-5 text-left disabled:cursor-wait disabled:opacity-70"
    >
      <span>
        <span className="block font-semibold">{label}</span>
        <span className="mt-1 block text-sm text-body">{description}</span>
      </span>
      <span
        aria-hidden
        className="flex h-7 w-12 shrink-0 items-center rounded-full bg-body p-1 group-aria-checked:bg-brand-600"
      >
        <span className="size-5 rounded-full bg-paper shadow-sm motion-safe:transition-transform group-aria-checked:translate-x-5" />
      </span>
    </button>
  );
}

function Preferences({ profile }: { profile: ProfileData }) {
  const [busy, start] = useTransition();
  const [message, setMessage] = useState(idle);
  const [selected, setSelected] = useState(profile.interests);
  const [subscribed, setSubscribed] = useState(profile.subscribed);
  function toggle(topic?: string) {
    const next = topic
      ? selected.includes(topic)
        ? selected.filter((t) => t !== topic)
        : [...selected, topic]
      : selected;
    const data = new FormData();
    if (topic) {
      next.forEach((t) => data.append("interest", t));
      setSelected(next);
    } else {
      data.set("updates", subscribed ? "off" : "on");
      setSubscribed(!subscribed);
    }
    setMessage(idle);
    start(async () => {
      const result = await (topic ? saveInterests : changeUpdates)(
        idle,
        data,
      ).catch(() => ({
        ok: false,
        message: "Could not save your preference. Try again.",
      }));
      if (!result.ok) {
        setSelected(selected);
        setSubscribed(subscribed);
      }
      setMessage(result);
    });
  }
  return (
    <section className={panel}>
      <h2 className={heading}>My interests</h2>
      <p className="mt-1 text-sm text-body">
        Choose what appears first in Explore FutureFlip. Changes save
        automatically.
      </p>
      <div className="mt-3 divide-y divide-line">
        {interests.map((topic, i) => (
          <Switch
            key={topic}
            label={topic}
            description={
              [
                "Rap battles and performances",
                "Dance performances and competitions",
                "Classes and workshops",
                "Upcoming shows and events",
              ][i]
            }
            disabled={busy}
            checked={selected.includes(topic)}
            toggle={() => toggle(topic)}
          />
        ))}
        {subscribed === null ? (
          <p role="alert" className="py-4">
            Email preference unavailable. Refresh to try again.
          </p>
        ) : (
          <Switch
            label="Email updates"
            description="Get news about voting rounds, shows and masterclasses by email."
            disabled={busy}
            checked={subscribed}
            toggle={() => toggle()}
          />
        )}
      </div>
      <div className="min-h-6 text-sm text-body" role="status">
        {busy ? "Saving…" : message.message}
      </div>
    </section>
  );
}

function Warning({
  title,
  children,
  dismiss,
  busy = false,
}: {
  title: string;
  children: React.ReactNode;
  dismiss: () => void;
  busy?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby="warning-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) dismiss();
      }}
      className="m-auto max-h-[90dvh] w-[min(28rem,92vw)] overflow-auto rounded-media border border-line bg-paper p-6 text-stage shadow-xl backdrop:bg-night/70"
    >
      <h2 className="mb-3 text-2xl font-semibold" id="warning-title">
        {title}
      </h2>
      {children}
      <button
        type="button"
        className={secondary + " mt-3 w-full"}
        disabled={busy}
        onClick={dismiss}
      >
        Cancel
      </button>
    </dialog>
  );
}

function PasswordPanel({ cancel }: { cancel: () => void }) {
  const [result, submit, busy] = useActionState(changePassword, idle);
  const [password, setPassword] = useState("");
  if (result.ok) return <Feedback state={result} />;
  return (
    <form
      className="my-4 space-y-4 rounded-media bg-night p-5 text-paper"
      action={submit}
    >
      <Field
        variant="pl"
        label="Current password"
        name="current"
        type="password"
        autoComplete="current-password"
        required
      />
      <Link
        href="/forgot-password"
        className="inline-block text-sm font-semibold text-mic-gold"
      >
        Forgot password?
      </Link>
      <Field
        variant="pl"
        label="New password"
        name="password"
        type="password"
        autoComplete="new-password"
        value={password}
        onChange={setPassword}
        required
      />
      <PasswordStrength password={password} />
      <Field
        variant="pl"
        label="Confirm new password"
        name="confirmPassword"
        type="password"
        autoComplete="new-password"
        required
      />
      <FormChallenge action="login" theme="dark" />
      <Feedback state={result} />
      <button className={authPrimaryButtonClass} disabled={busy}>
        {busy ? "Updating…" : "Update password"}
      </button>
      <button
        type="button"
        className="min-h-11 w-full font-medium"
        disabled={busy}
        onClick={cancel}
      >
        Cancel
      </button>
    </form>
  );
}

function Sessions({ sessions }: { sessions: ProfileData["sessions"] }) {
  const [devices, end, ending] = useActionState(signOutOthers, idle);
  const [result, revoke, busy] = useActionState(revokeSession, idle);
  return (
    <section className={panel}>
      <h2 className={heading}>Active sessions</h2>
      <p className="mt-2 text-sm text-body">
        Where you’re signed in to FutureFlip.
      </p>
      {!sessions?.length ? (
        <p className="mt-4 text-sm" role="status">
          Session details are unavailable. You can still sign out other devices.
        </p>
      ) : (
        <ul className="mt-2 divide-y divide-line">
          {sessions.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center gap-3 py-4">
              <MonitorSmartphone size={20} className="text-brand-600" />
              <div className="min-w-0 flex-1">
                <p className="font-medium">{s.label}</p>
                <p className="text-sm text-body">
                  Last active{" "}
                  {new Date(s.last).toLocaleString("en-GB", {
                    dateStyle: "medium",
                    timeStyle: "short",
                    timeZone: "UTC",
                  })}{" "}
                  UTC
                </p>
                {s.current && (
                  <strong className="text-sm text-brand-600">
                    This device
                  </strong>
                )}
              </div>
              {!s.current && (
                <form action={revoke}>
                  <input type="hidden" name="session" value={s.id} />
                  <button className={secondary} disabled={busy || ending}>
                    Revoke
                  </button>
                </form>
              )}
            </li>
          ))}
        </ul>
      )}
      <Feedback state={result} />
      {(!sessions?.length || sessions.some((s) => !s.current)) && (
        <form action={end} className="mt-4">
          <button className={secondary} disabled={ending || busy}>
            {ending ? "Signing out…" : "Sign out other devices"}
          </button>
          <Feedback state={devices} />
        </form>
      )}
    </section>
  );
}

function Account({ profile }: { profile: ProfileData }) {
  const { email } = profile;
  const [mode, setMode] = useState<
    "email" | "warn" | "password" | "close" | null
  >(null);
  const [address, change, changing] = useActionState(changeEmail, idle);

  const [closure, close, closing] = useActionState(requestClosure, idle);
  return (
    <div className="grid items-start gap-5 xl:grid-cols-[1.4fr_1fr]">
      <section className={panel}>
        <h2 className={heading}>Sign-in and security</h2>
        <div className="mt-4 divide-y divide-line">
          <div className="py-4">
            <button
              type="button"
              onClick={() => setMode(mode === "email" ? null : "email")}
              aria-expanded={mode === "email"}
              className="flex min-h-11 w-full cursor-pointer items-center gap-3 text-left"
            >
              <Mail className="shrink-0 text-brand-600" size={20} />
              <span className="min-w-0 flex-1 font-medium">
                Change email
                <span className="block text-sm font-normal text-body wrap-anywhere">
                  {email}
                </span>
              </span>
              <ChevronRight size={18} />
            </button>
            {mode === "email" && (
              <form action={change} className="mt-4 space-y-4">
                <label className="block font-medium">
                  New email address
                  <input
                    className={field}
                    type="email"
                    name="email"
                    required
                    autoComplete="email"
                    maxLength={254}
                  />
                </label>
                <FormChallenge action="preferences" />
                <button className={primary} disabled={changing}>
                  {changing ? "Sending…" : "Send confirmation"}
                </button>
                <Feedback state={address} />
              </form>
            )}
          </div>
          <button
            type="button"
            className="flex min-h-16 w-full cursor-pointer items-center gap-3 font-medium"
            onClick={() => setMode("warn")}
          >
            <KeyRound size={20} className="text-brand-600" />
            Change password
            <ChevronRight size={18} className="ml-auto" />
          </button>
          {mode === "warn" && (
            <Warning
              title="Change your password?"
              dismiss={() => setMode(null)}
            >
              <p className="mb-5 text-body">
                You’ll need your current password to continue. Other devices may
                be signed out.
              </p>
              <button
                className={primary + " w-full"}
                onClick={() => setMode("password")}
              >
                Yes, continue
              </button>
            </Warning>
          )}
          {mode === "password" && (
            <PasswordPanel cancel={() => setMode(null)} />
          )}
          <form action="/auth/sign-out" method="post" className="pt-3">
            <button
              type="submit"
              className="flex min-h-11 cursor-pointer items-center gap-3 font-medium"
            >
              <LogOut size={20} className="text-brand-600" />
              Sign out on this device
            </button>
          </form>
        </div>
      </section>
      <Sessions sessions={profile.sessions} />
      <section className={panel + " xl:col-span-2"}>
        <h2 className={heading}>Privacy and account closure</h2>
        <p className="mt-3 text-body">
          Ask FutureFlip to close your account and delete eligible personal
          data. Completed payments and votes may remain on record.
        </p>
        <Link
          href="/privacy"
          className="my-2 flex min-h-11 items-center gap-2 font-semibold text-brand-600"
        >
          Privacy policy
          <ArrowUpRight size={16} />
        </Link>
        {closure.ok ? (
          <Feedback state={closure} />
        ) : (
          <>
            <button
              className={secondary}
              type="button"
              aria-expanded={mode === "close"}
              onClick={() => setMode(mode === "close" ? null : "close")}
            >
              <Trash2 size={17} />
              {mode === "close" ? "Cancel" : "Request account closure"}
            </button>
            {mode === "close" && (
              <Warning
                title="Request account deletion?"
                busy={closing}
                dismiss={() => setMode(null)}
              >
                <p className="text-body">
                  Once staff close your account, you’ll lose access to your
                  dashboard and eligible personal data will be permanently
                  deleted. This cannot be undone.
                </p>
                <form action={close} className="mt-5 space-y-4">
                  <label className="block font-medium">
                    Type DELETE to confirm
                    <input
                      name="confirmation"
                      className={field}
                      autoComplete="off"
                      required
                      pattern="DELETE"
                    />
                  </label>
                  <FormChallenge action="contact" />
                  <button disabled={closing} className={primary}>
                    {closing ? "Sending…" : "Send closure request"}
                  </button>
                  <Feedback state={closure} />
                </form>
              </Warning>
            )}
          </>
        )}
      </section>
    </div>
  );
}

export function ProfileSettings({
  profile,
  initialTab,
}: {
  profile: ProfileData;
  initialTab: string;
}) {
  const [tab, setTab] = useState(initialTab);
  return (
    <div>
      <h1 className="text-3xl font-semibold sm:text-4xl">My profile</h1>
      <div
        className="mt-5 mb-6 flex gap-4 border-b border-line sm:gap-8"
        role="group"
        aria-label="Profile settings"
      >
        {tabs.map(({ label, icon: Icon }) => (
          <button
            type="button"
            key={label}
            aria-pressed={tab === label}
            onClick={() => setTab(label)}
            className="flex min-h-12 cursor-pointer items-center gap-2 border-b-2 border-transparent text-sm font-medium text-body aria-pressed:border-brand-600 aria-pressed:font-semibold aria-pressed:text-brand-600 sm:text-base"
          >
            <Icon className="hidden size-5 sm:block" />
            {label}
          </button>
        ))}
      </div>
      <div hidden={tab !== "Profile"}>
        <Details profile={profile} onAccount={() => setTab("Account")} />
      </div>
      {tab === "Preferences" && <Preferences profile={profile} />}
      {tab === "Account" && <Account profile={profile} />}
    </div>
  );
}
