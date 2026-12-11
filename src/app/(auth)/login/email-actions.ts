"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { getPublicEnv } from "@/lib/env";
import { isPasswordAcceptable } from "@/lib/password";
import { safeNextPath } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

const emailSchema = z.string().trim().email("Enter a valid email address.");
const passwordSchema = z.string().min(1, "Enter your password.");

function read(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export type AuthFormState = {
  status: "idle" | "error" | "ok";
  message: string;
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
      message: email.error?.issues[0]?.message ?? password.error?.issues[0]?.message ?? "Check your details.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: email.data,
    password: password.data,
  });

  if (error) {
    return {
      status: "error",
      message: "Email or password is wrong. Try again or reset your password.",
    };
  }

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

  if (!isPasswordAcceptable(password)) {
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

  const siteUrl = getPublicEnv().NEXT_PUBLIC_SITE_URL;
  if (!siteUrl) {
    return {
      status: "error",
      message: "Site URL is not configured yet.",
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: email.data,
    password,
    options: {
      data: { full_name: fullName.data, name: fullName.data },
      emailRedirectTo: new URL(
        `/auth/callback?next=${encodeURIComponent(next)}`,
        siteUrl,
      ).toString(),
    },
  });

  if (error) {
    return {
      status: "error",
      message: error.message || "Could not create your account. Try again.",
    };
  }

  if (data.session) {
    redirect(next);
  }

  return {
    status: "ok",
    message:
      "Check your email to confirm your account, then sign in.",
  };
}

export async function requestPasswordReset(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = emailSchema.safeParse(read(formData, "email"));
  if (!email.success) {
    return { status: "error", message: email.error.issues[0]?.message ?? "Enter your email." };
  }

  const siteUrl = getPublicEnv().NEXT_PUBLIC_SITE_URL;
  if (!siteUrl) {
    return { status: "error", message: "Site URL is not configured yet." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email.data, {
    redirectTo: new URL("/auth/update-password", siteUrl).toString(),
  });

  if (error) {
    return {
      status: "error",
      message: "Could not send the reset email. Try again in a moment.",
    };
  }

  return {
    status: "ok",
    message: "If that email is registered, a reset link is on its way.",
  };
}

export async function updatePassword(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const password = read(formData, "password");
  const confirm = read(formData, "confirmPassword");

  if (!isPasswordAcceptable(password)) {
    return {
      status: "error",
      message:
        "Choose a stronger password: 10+ characters with upper, lower, number and symbol.",
    };
  }

  if (password !== confirm) {
    return { status: "error", message: "Passwords do not match." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });

  if (error) {
    return {
      status: "error",
      message: "Could not update your password. Request a new reset link.",
    };
  }

  redirect("/dashboard");
}
