"use client";

import Link from "next/link";
import { FormChallenge } from "@/components/security/TurnstileField";
import { useActionState, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PasswordStrength } from "@/components/auth/password-strength";
import {
  authFieldClass,
  authPrimaryButtonClass,
} from "@/components/auth/auth-shell";
import {
  confirmSignup,
  confirmRecovery,
  requestPasswordReset,
  signInWithEmail,
  signUpWithEmail,
  updatePassword,
  type AuthFormState,
} from "@/app/(auth)/login/email-actions";
import { cn } from "@/lib/utils";

const idle: AuthFormState = { status: "idle", message: "" };

export function Field({
  label,
  name,
  type = "text",
  autoComplete,
  required,
  value,
  onChange,
  variant = "default",
  placeholder,
}: {
  label: string;
  name: string;
  type?: string;
  autoComplete?: string;
  required?: boolean;
  value?: string;
  onChange?: (value: string) => void;
  variant?: "default" | "pl";
  placeholder?: string;
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";
  const inputType = isPassword && showPassword ? "text" : type;

  return (
    <div>
      <label
        htmlFor={name}
        className={cn(
          "mb-2 block text-sm font-semibold",
          variant === "pl" ? "text-paper" : "text-muted",
        )}
      >
        {label}
      </label>
      <div className="relative">
        <input
          id={name}
          name={name}
          type={inputType}
          autoComplete={autoComplete}
          required={required}
          value={value}
          placeholder={placeholder}
          onChange={
            onChange ? (event) => onChange(event.target.value) : undefined
          }
          className={cn(
            variant === "pl"
              ? authFieldClass
              : "min-h-11 w-full rounded-[var(--radius-control)] border border-paper/15 bg-night px-4 text-paper",
            isPassword && "pr-11",
          )}
        />
        {isPassword ? (
          <button
            type="button"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-paper/55 transition-colors hover:text-paper"
            aria-label={showPassword ? "Hide password" : "Show password"}
            onClick={() => setShowPassword((current) => !current)}
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" aria-hidden />
            ) : (
              <Eye className="h-4 w-4" aria-hidden />
            )}
          </button>
        ) : null}
      </div>
    </div>
  );
}

export function EmailSignInForm({
  next,
  variant = "default",
}: {
  next: string;
  variant?: "default" | "pl";
}) {
  const [state, action, pending] = useActionState(signInWithEmail, idle);

  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="next" value={next} />
      <Field
        label="Email address"
        name="email"
        type="email"
        autoComplete="email"
        required
        variant={variant}
        placeholder="Enter email address"
      />
      <Field
        label="Account password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        variant={variant}
        placeholder="Enter password"
      />
      <div className="flex justify-end">
        <Link
          href={`/forgot-password?next=${encodeURIComponent(next)}`}
          className="text-xs text-paper underline-offset-2 hover:underline"
        >
          Forgot password?
        </Link>
      </div>
      <FormChallenge action="login" theme="dark" />
      {variant === "pl" ? (
        <button
          type="submit"
          className={authPrimaryButtonClass}
          disabled={pending}
        >
          {pending ? "Signing in…" : "Sign in"}
        </button>
      ) : (
        <Button type="submit" className="w-full" disabled={pending}>
          {pending ? "Signing in…" : "Sign in with email"}
        </Button>
      )}
      {state.status === "error" ? (
        <p className="text-sm text-on-air" role="alert">
          {state.message}
        </p>
      ) : null}
    </form>
  );
}

function EmailCode({
  email,
  next,
  recovery = false,
}: {
  email: string;
  next: string;
  recovery?: boolean;
}) {
  const [state, action, pending] = useActionState(
    recovery ? confirmRecovery : confirmSignup,
    idle,
  );
  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="next" value={next} />
      <input type="hidden" name="email" value={email} />
      <h2 className="text-2xl font-bold">Check your email</h2>
      <p className="text-muted" role="status">
        {recovery
          ? "If your account exists, open the reset link in this browser or enter the code if included in the email sent to "
          : "Enter the code we sent to "}
        <strong className="break-all text-paper">{email}</strong>.
      </p>
      <label className="block text-sm font-semibold">
        Verification code
        <input
          className={cn(authFieldClass, "mt-2 tracking-widest")}
          name="code"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]{6,10}"
          maxLength={10}
          required
        />
      </label>
      <FormChallenge action={recovery ? "recovery" : "signup"} theme="dark" />
      {state.message && (
        <p
          role="status"
          className={
            state.status === "error"
              ? "text-sm text-on-air"
              : "text-sm text-mic-gold"
          }
        >
          {state.message}
        </p>
      )}
      <button
        className={authPrimaryButtonClass}
        disabled={pending}
        name="intent"
        value="confirm"
      >
        {pending
          ? "Please wait…"
          : recovery
            ? "Verify reset code"
            : "Verify email"}
      </button>
      <div className="flex flex-wrap justify-between gap-3 text-sm font-semibold">
        <button
          className="text-mic-gold"
          disabled={pending}
          name="intent"
          value="resend"
          formNoValidate
        >
          {recovery ? "Resend email" : "Resend code"}
        </button>
        <a
          href={
            (recovery ? "/forgot-password?next=" : "/signup?next=") +
            encodeURIComponent(next)
          }
        >
          Change email
        </a>
      </div>
    </form>
  );
}

export function EmailSignUpForm({
  next,
  children,
  variant = "default",
}: {
  next: string;
  children?: React.ReactNode;
  variant?: "default" | "pl";
}) {
  const [state, action, pending] = useActionState(signUpWithEmail, idle);
  if (state.email) return <EmailCode email={state.email} next={next} />;
  return (
    <>
      <SignupFields
        next={next}
        variant={variant}
        state={state}
        action={action}
        pending={pending}
      />
      {children}
    </>
  );
}

function SignupFields({
  next,
  variant,
  state,
  action,
  pending,
}: {
  next: string;
  variant: "default" | "pl";
  state: AuthFormState;
  action: (data: FormData) => void;
  pending: boolean;
}) {
  const [password, setPassword] = useState("");
  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="next" value={next} />
      <Field
        label="Full name"
        name="fullName"
        autoComplete="name"
        required
        variant={variant}
        placeholder="Enter full name"
      />
      <Field
        label="Email address"
        name="email"
        type="email"
        autoComplete="email"
        required
        variant={variant}
        placeholder="Enter email address"
      />
      <div className="space-y-3">
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          value={password}
          onChange={setPassword}
          variant={variant}
          placeholder="Create a password"
        />
        <PasswordStrength password={password} />
      </div>
      <Field
        label="Confirm password"
        name="confirmPassword"
        type="password"
        autoComplete="new-password"
        required
        variant={variant}
        placeholder="Confirm password"
      />
      <FormChallenge action="signup" theme="dark" />
      {variant === "pl" ? (
        <button
          type="submit"
          className={authPrimaryButtonClass}
          disabled={pending}
        >
          {pending ? "Creating account…" : "Join FutureFlip"}
        </button>
      ) : (
        <Button type="submit" className="w-full" disabled={pending}>
          {pending ? "Creating account…" : "Create account"}
        </Button>
      )}
      {state.status !== "idle" ? (
        <p
          className={
            state.status === "ok"
              ? "text-sm text-mic-gold"
              : "text-sm text-on-air"
          }
          role="status"
        >
          {state.message}
        </p>
      ) : null}
    </form>
  );
}

export function ForgotPasswordForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(requestPasswordReset, idle);
  if (state.email)
    return <EmailCode recovery email={state.email} next={next} />;

  return (
    <form action={action} className="space-y-5">
      <Field
        label="Email address"
        name="email"
        type="email"
        autoComplete="email"
        required
        variant="pl"
        placeholder="Enter email address"
      />
      <FormChallenge action="recovery" theme="dark" />
      <button
        type="submit"
        className={authPrimaryButtonClass}
        disabled={pending}
      >
        {pending ? "Sending…" : "Send reset link"}
      </button>
      {state.status !== "idle" ? (
        <p
          className={
            state.status === "ok"
              ? "text-sm text-mic-gold"
              : "text-sm text-on-air"
          }
          role="status"
        >
          {state.message}
        </p>
      ) : null}
    </form>
  );
}

export function UpdatePasswordForm() {
  const [password, setPassword] = useState("");
  const [state, action, pending] = useActionState(updatePassword, idle);

  return (
    <form action={action} className="space-y-5">
      <div className="space-y-3">
        <Field
          label="New password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          value={password}
          onChange={setPassword}
          variant="pl"
          placeholder="Enter new password"
        />
        <PasswordStrength password={password} />
      </div>
      <Field
        label="Confirm new password"
        name="confirmPassword"
        type="password"
        autoComplete="new-password"
        required
        variant="pl"
        placeholder="Confirm new password"
      />
      <FormChallenge action="password" theme="dark" />
      <button
        type="submit"
        className={authPrimaryButtonClass}
        disabled={pending}
      >
        {pending ? "Saving…" : "Update password"}
      </button>
      {state.status === "error" ? (
        <p className="text-sm text-on-air" role="alert">
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
