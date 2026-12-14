"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { createClient as isolatedClient } from "@supabase/supabase-js";
import { isPasswordAcceptable } from "@/lib/password";
import { memberOrigin } from "@/lib/member-origin";
import { requireSupabasePublicEnv } from "@/lib/env";
import { formVerified, protectionRequired } from "@/lib/turnstile";
import { memberForm } from "@/lib/verified-forms";
import { memberAvatar } from "@/lib/member-avatar";
import { submitEnquiry } from "@/features/content/actions";
import { details, interestList, type Result } from "./schema";

const path = "/dashboard/profile";
const fail = (message: string): Result => ({ ok: false, message });
function saved(message: string): Result {
  revalidatePath("/dashboard", "layout");
  return { ok: true, message };
}

export async function saveProfile(_: Result, form: FormData): Promise<Result> {
  const user = await requireUser(path);
  const parsed = details.safeParse(Object.fromEntries(form));
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  const photo = form.get("photo");
  const avatar = memberAvatar(photo);
  if (photo !== null && photo !== "" && !avatar)
    return fail("Choose a different image and try again.");
  const db = await createClient();
  const { data, error } = await db
    .from("profiles")
    .update({
      ...parsed.data,
      ...(photo === null ? {} : { avatar_url: avatar }),
    })
    .eq("id", user.sub)
    .select("id")
    .maybeSingle();
  if (error || !data)
    return fail("Your profile could not be saved. Try again.");
  return saved("Your profile has been updated.");
}

export async function saveInterests(
  _: Result,
  form: FormData,
): Promise<Result> {
  await requireUser(path);
  const selected = interestList.safeParse(form.getAll("interest"));
  if (!selected.success) return fail("Choose interests from the list.");
  const db = await createClient();
  const { error } = await db.auth.updateUser({
    data: { member_interests: selected.data },
  });
  if (error) return fail("Could not save your interests. Please try again.");
  return saved("Your interests have been saved.");
}

export async function changeUpdates(
  _: Result,
  form: FormData,
): Promise<Result> {
  const user = await requireUser(path);
  const choice = z.enum(["on", "off"]).safeParse(form.get("updates"));
  if (!choice.success) return fail("Choose an email preference.");
  const { error } = await memberForm(user.sub, "my_email_updates", {
    p_enabled: choice.data === "on",
  });
  if (error) return fail("Your email preference could not be saved.");
  revalidatePath("/console/newsletter");
  revalidatePath("/console");
  return saved(
    choice.data === "on" ? "Email updates are on." : "Email updates are off.",
  );
}

export async function changeEmail(_: Result, form: FormData): Promise<Result> {
  const user = await requireUser(path);
  const email = z.string().trim().max(254).email().safeParse(form.get("email"));
  if (!email.success || email.data.toLowerCase() === user.email?.toLowerCase())
    return fail("Enter a different, valid email address.");
  const origin = await memberOrigin();
  if (!origin) return fail("Email changes are unavailable right now.");
  if (!(await formVerified(form.get("challenge"), "preferences")))
    return fail("Complete the security check and try again.");
  const db = await createClient();
  const { error } = await db.auth.updateUser(
    { email: email.data },
    {
      emailRedirectTo: new URL(
        "/auth/callback?next=/dashboard/profile",
        origin,
      ).toString(),
    },
  );
  if (error)
    return fail(
      "We couldn't start the email change. Check your address and try again later.",
    );
  return {
    ok: true,
    message:
      "Check your new and current inboxes. Follow the confirmation links to finish changing your sign-in email.",
  };
}

export async function signOutOthers(): Promise<Result> {
  await requireUser(path);
  const db = await createClient();
  const { error } = await db.auth.signOut({ scope: "others" });
  if (!error) revalidatePath(path);
  return error
    ? fail("Unable to sign out other devices. Try again.")
    : {
        ok: true,
        message:
          "Other sessions will end when their current access tokens expire.",
      };
}

export async function requestClosure(
  _: Result,
  form: FormData,
): Promise<Result> {
  const user = await requireUser(path);
  const confirmation = z.literal("DELETE").safeParse(form.get("confirmation"));
  const email = z.email().safeParse(user.email);
  if (!confirmation.success || !email.success)
    return fail("Type DELETE to confirm your request.");
  const request = new FormData();
  request.set("name", "FutureFlip member");
  request.set("contact", email.data);
  request.set("topic", "General");
  request.set(
    "message",
    "I request account closure and deletion of eligible personal data. Please verify account ownership before taking action.",
  );
  request.set("challenge", String(form.get("challenge") ?? ""));
  const result = await submitEnquiry(
    { status: "idle", message: "", fieldErrors: {} },
    request,
  );
  if (result.status !== "accepted") return fail(result.message);
  return {
    ok: true,
    message:
      "Request received. Your account remains active while FutureFlip reviews it.",
  };
}

export async function revokeSession(
  _: Result,
  form: FormData,
): Promise<Result> {
  const user = await requireUser(path);
  const id = z.uuid().safeParse(form.get("session"));
  if (!id.success || user.session_id === id.data)
    return fail("Choose another session.");
  const db = await createClient();
  const { data, error } = await db.rpc("revoke_member_session", {
    p_session: id.data,
  });
  if (error || !data)
    return fail("Could not revoke this session. Refresh and try again.");
  return saved("Device signed out.");
}

export async function changePassword(
  _: Result,
  form: FormData,
): Promise<Result> {
  const user = await requireUser(path);
  const input = z
    .object({
      current: z.string().min(1).max(256),
      password: z.string().max(256).refine(isPasswordAcceptable),
      confirmPassword: z.string().max(256),
      challenge: z.string().max(2048).optional(),
    })
    .safeParse(Object.fromEntries(form));
  if (!user.email || !input.success)
    return fail("Enter your current password and a stronger new password.");
  const { current, password, confirmPassword, challenge } = input.data;
  if (password !== confirmPassword) return fail("New passwords do not match.");
  if (password === current) return fail("Choose a different password.");
  if (protectionRequired() && !challenge)
    return fail("Complete the security check.");
  // Validate independently of the provider's optional current-password setting.
  // Never replace the member's browser session with the verification session.
  const { url, publishableKey } = requireSupabasePublicEnv();
  const verifier = isolatedClient(url, publishableKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
  const check = await verifier.auth.signInWithPassword({
    email: user.email,
    password: current,
    options: { captchaToken: challenge },
  });
  if (check.error || !check.data.session)
    return fail(
      "Could not verify your current password. Try again or reset it by email.",
    );
  const logout = await verifier.auth.signOut({ scope: "local" });
  if (logout.error || check.data.user?.id !== user.sub)
    return fail("Could not verify your account.");
  const db = await createClient();
  const { error } = await db.auth.updateUser({
    password,
    current_password: current,
  });
  if (error)
    return fail(
      "Could not change your password. Try a different password or reset by email.",
    );
  return saved("Your password has been changed.");
}
