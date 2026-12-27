"use server";

import {
  grantRecovery,
  hasRecovery,
  clearRecovery,
  resetVerifier,
} from "@/lib/recovery";
import { formVerified, protectionRequired } from "@/lib/turnstile";
import { redirect } from "next/navigation";
import { z } from "zod";
import { memberOrigin } from "@/lib/member-origin";
import { isPasswordAcceptable } from "@/lib/password";
import { hasMemberAccess, safeNextPath } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

const verificationError: AuthFormState = {
  status: "error",
  message: "Complete the security check and try again.",
};
const memberAccessError: AuthFormState = {
  status: "error",
  message: "This account cannot open the member area.",
};

async function checkMemberSession(
  supabase: Awaited<ReturnType<typeof createClient>>,
) {
  if (await hasMemberAccess(supabase)) return true;
  await supabase.auth.signOut({ scope: "local" });
  return false;
}
const emailSchema = z
  .string()
  .trim()
  .max(254)
  .email("Enter a valid email address.");
const passwordSchema = z.string().min(1, "Enter your password.").max(256);

function read(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export type AuthFormState = {
  status: "idle" | "error" | "ok";
  message: string;
  email?: string;
};

export async function signInWithEmail(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const next = safeNextPath(read(formData, "next"));
  const email = emailSchema.safeParse(read(formData, "email"));
  const password = passwordSchema.safeParse(read(formData, "password"));

  if (!email.success || !password.success) {
    return {
      status: "error",
      message:
        email.error?.issues[0]?.message ??
        password.error?.issues[0]?.message ??
        "Check your details.",
    };
  }

  const captchaToken = read(formData, "challenge");
  if (protectionRequired() && (!captchaToken || captchaToken.length > 2048))
    return verificationError;
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: email.data,
    password: password.data,
    options: { captchaToken: captchaToken || undefined },
  });

  if (error) {
    return {
      status: "error",
      message: "Email or password is wrong. Try again or reset your password.",
    };
  }

  if (!(await checkMemberSession(supabase))) return memberAccessError;
  redirect(next);
}

export async function signUpWithEmail(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const next = safeNextPath(read(formData, "next"));
  const fullName = z
    .string()
    .trim()
    .min(2, "Enter your full name.")
    .max(80)
    .safeParse(read(formData, "fullName"));
  const email = emailSchema.safeParse(read(formData, "email"));
  const password = read(formData, "password");
  const confirm = read(formData, "confirmPassword");

  if (!fullName.success || !email.success) {
    return {
      status: "error",
      message:
        fullName.error?.issues[0]?.message ??
        email.error?.issues[0]?.message ??
        "Check your details.",
    };
  }

  if (password.length > 256 || !isPasswordAcceptable(password)) {
    return {
      status: "error",
      message:
        "Choose a stronger password: 10+ characters with upper, lower, number and symbol.",
    };
  }

  if (password !== confirm) {
    return {
      status: "error",
      message: "Passwords do not match.",
    };
  }

  const siteUrl = await memberOrigin();
  if (!siteUrl) {
    return {
      status: "error",
      message: "Site URL is not configured yet.",
    };
  }

  const captchaToken = read(formData, "challenge");
  if (protectionRequired() && (!captchaToken || captchaToken.length > 2048))
    return verificationError;
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: email.data,
    password,
    options: {
      captchaToken: captchaToken || undefined,
      data: {
        full_name: fullName.data,
        name: fullName.data,
        first_name: fullName.data.split(/\s+/)[0],
      },
      emailRedirectTo: new URL(
        `/auth/callback?next=${encodeURIComponent(next)}`,
        siteUrl,
      ).toString(),
    },
  });

  if (error) {
    // Keep provider details (which can include the email) out of the response.
    switch (error.code) {
      case "unexpected_failure":
        // Supabase also uses this code for other server failures.
        return {
          status: "error",
          message:
            "We couldn’t finish email signup. Please try again later or contact support.",
        };
      case "captcha_failed":
        return verificationError;
      case "weak_password":
        return {
          status: "error",
          message:
            "Choose a different password with at least 10 characters, upper and lowercase letters, a number and a symbol.",
        };
      case "email_address_invalid":
        return {
          status: "error",
          message: "Check your email address and try again.",
        };
      case "over_email_send_rate_limit":
      case "over_request_rate_limit":
        return {
          status: "error",
          message: "Too many requests. Please wait before trying again.",
        };
      case "email_address_not_authorized":
      case "email_provider_disabled":
      case "signup_disabled":
        return {
          status: "error",
          message:
            "Email signup is temporarily unavailable. Please contact support.",
        };
    }
    return {
      status: "error",
      message: "Could not create your account. Try again.",
    };
  }

  if (data.session) {
    if (!(await checkMemberSession(supabase))) return memberAccessError;
    redirect(next);
  }

  return {
    status: "ok",
    email: email.data,
    message: "Check your email for your verification code.",
  };
}

export async function confirmSignup(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const next = safeNextPath(read(formData, "next"));
  const email = emailSchema.safeParse(read(formData, "email"));
  const intent = z
    .enum(["confirm", "resend"])
    .safeParse(read(formData, "intent"));
  const captchaToken = read(formData, "challenge");
  if (
    !email.success ||
    !intent.success ||
    captchaToken.length > 2048 ||
    (protectionRequired() && !captchaToken)
  )
    return verificationError;
  const supabase = await createClient();
  if (intent.data === "resend") {
    const origin = await memberOrigin();
    if (!origin) return verificationError;
    const { error } = await supabase.auth.resend({
      type: "signup",
      email: email.data,
      options: {
        captchaToken: captchaToken || undefined,
        emailRedirectTo: new URL(
          "/auth/callback?next=" + encodeURIComponent(next),
          origin,
        ).toString(),
      },
    });
    return error
      ? {
          status: "error",
          message: "Please wait a moment before requesting another code.",
        }
      : { status: "ok", message: "Check your inbox for the latest code." };
  }
  const token = z
    .string()
    .trim()
    .regex(/^\d{6,10}$/)
    .safeParse(read(formData, "code"));
  if (!token.success)
    return { status: "error", message: "Enter the numbers from your email." };
  const { data, error } = await supabase.auth.verifyOtp({
    email: email.data,
    token: token.data,
    type: "email",
    options: { captchaToken: captchaToken || undefined },
  });
  if (error || !data.session)
    return {
      status: "error",
      message:
        "That code is invalid or has expired. Try the latest code or request a new one.",
    };
  if (!(await checkMemberSession(supabase))) return memberAccessError;
  redirect("/auth/complete?event=verified&next=" + encodeURIComponent(next));
}

export async function requestPasswordReset(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = emailSchema.safeParse(read(formData, "email"));
  if (!email.success) {
    return {
      status: "error",
      message: email.error.issues[0]?.message ?? "Enter your email.",
    };
  }

  const siteUrl = await memberOrigin();
  if (!siteUrl) {
    return { status: "error", message: "Site URL is not configured yet." };
  }

  const captchaToken = read(formData, "challenge");
  if (protectionRequired() && (!captchaToken || captchaToken.length > 2048))
    return verificationError;
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email.data, {
    captchaToken: captchaToken || undefined,
    redirectTo: new URL(
      "/auth/callback?next=/auth/update-password",
      siteUrl,
    ).toString(),
  });

  if (error) {
    return {
      status: "error",
      message: "Could not send the reset email. Try again in a moment.",
    };
  }

  const verifier = await resetVerifier();
  if (verifier) await grantRecovery("link", verifier);
  return {
    status: "ok",
    email: email.data,
    message: "If that email is registered, check your inbox for instructions.",
  };
}

export async function confirmRecovery(
  prev: AuthFormState,
  form: FormData,
): Promise<AuthFormState> {
  if (form.get("intent") === "resend") return requestPasswordReset(prev, form);
  const email = emailSchema.safeParse(form.get("email"));
  const token = z
    .string()
    .regex(/^\d{6,10}$/)
    .safeParse(form.get("code"));
  const captchaToken = read(form, "challenge");
  if (!token.success || !email.success)
    return {
      status: "error",
      message: "Enter the code from your reset email.",
    };
  if (captchaToken.length > 2048 || (protectionRequired() && !captchaToken))
    return verificationError;
  const db = await createClient();
  const { data, error } = await db.auth.verifyOtp({
    type: "recovery",
    email: email.data,
    token: token.data,
    options: { captchaToken: captchaToken || undefined },
  });
  if (error || !data.session)
    return {
      status: "error",
      message:
        "That code has expired or is incorrect. Try the latest one or resend.",
    };
  if (!(await checkMemberSession(db))) return memberAccessError;
  const id = (await db.auth.getClaims()).data?.claims.session_id;
  if (!id) return memberAccessError;
  await clearRecovery("link");
  await grantRecovery("session", id);
  redirect("/auth/update-password");
}

export async function updatePassword(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const password = read(formData, "password");
  const confirm = read(formData, "confirmPassword");

  if (password.length > 256 || !isPasswordAcceptable(password)) {
    return {
      status: "error",
      message:
        "Choose a stronger password: 10+ characters with upper, lower, number and symbol.",
    };
  }

  if (password !== confirm) {
    return { status: "error", message: "Passwords do not match." };
  }

  if (!(await formVerified(read(formData, "challenge"), "password")))
    return verificationError;
  const supabase = await createClient();
  if (!(await hasMemberAccess(supabase))) return memberAccessError;
  const id = (await supabase.auth.getClaims()).data?.claims.session_id;
  if (!id || !(await hasRecovery("session", id)))
    return {
      status: "error",
      message: "Request a fresh reset link or code to continue.",
    };
  const { error } = await supabase.auth.updateUser({ password });

  if (error) {
    return {
      status: "error",
      message: "Could not update your password. Request a new reset link.",
    };
  }

  await clearRecovery("session");
  await supabase.auth.signOut({ scope: "local" });
  redirect("/auth/complete?event=reset");
}
