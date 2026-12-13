"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { submitPublic } from "@/lib/verified-forms";
import { protectionRequired } from "@/lib/turnstile";
import { notifyLead, rateLimit, verifyTurnstile } from "@/lib/notify";
import { enquirySchema } from "@/features/content/schema";

export type EnquiryField = "name" | "contact" | "topic" | "detail" | "message";

export type EnquiryActionState = {
  status: "idle" | "accepted" | "error";
  message: string;
  fieldErrors: Partial<Record<EnquiryField, string>>;
};

function readText(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export async function submitEnquiry(
  _previous: EnquiryActionState,
  formData: FormData,
): Promise<EnquiryActionState> {
  const parsed = enquirySchema.safeParse({
    name: readText(formData, "name"),
    contact: readText(formData, "contact"),
    topic: readText(formData, "topic"),
    detail: readText(formData, "detail"),
    message: readText(formData, "message"),
    updatesOptIn: formData.get("updatesOptIn") === "on",
  });

  if (!parsed.success) {
    const fieldErrors: EnquiryActionState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (
        (key === "name" ||
          key === "contact" ||
          key === "topic" ||
          key === "detail" ||
          key === "message") &&
        !fieldErrors[key]
      ) {
        fieldErrors[key] = issue.message;
      }
    }

    return {
      status: "error",
      message: "Some fields need another look.",
      fieldErrors,
    };
  }

  const v = parsed.data;
  const problem = await storeSubmission(
    {
      p_contact: v.contact,
      p_name: v.name,
      p_topic: v.topic,
      p_detail: v.detail ?? "",
      p_message: v.message,
      p_opt_in: v.updatesOptIn,
    },
    readText(formData, "challenge"),
  );
  if (problem) return { status: "error", fieldErrors: {}, message: problem };

  // The enquiry is already saved. A mail failure must not prompt a duplicate submission.
  const delivery = await notifyLead(v).catch(() => null);
  if (!delivery?.id) console.error("Saved enquiry notification failed");
  return {
    status: "accepted",
    message: "Your message has been received.",
    fieldErrors: {},
  };
}

async function storeSubmission(
  data: {
    p_contact: string;
    p_topic: string;
    p_name: string;
    p_detail: string;
    p_message: string;
    p_opt_in: boolean;
  },
  token: string,
) {
  const action = data.p_topic ? "contact" : "newsletter";
  const h = await headers();
  const ip =
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    h.get("x-real-ip") ||
    "local";
  if (!rateLimit(action + ":" + ip))
    return "Too many requests. Please try again in a few minutes.";
  if (protectionRequired() && !(await verifyTurnstile(token, ip, action)))
    return "Please complete the spam check and try again.";
  const failure = "We couldn't save this. Try again in a moment.";
  try {
    const { error } = await submitPublic(data);
    if (error) return failure;
  } catch {
    return failure;
  }
  if (data.p_topic) revalidatePath("/console/leads");
  if (data.p_opt_in) revalidatePath("/console/newsletter");
  revalidatePath("/console");
  return "";
}

export async function subscribeToUpdates(raw: unknown) {
  const result = z
    .object({
      email: z
        .string()
        .trim()
        .max(254)
        .pipe(z.email())
        .transform((v) => v.toLowerCase()),
      token: z.string().max(2048),
    })
    .safeParse(raw);
  if (!result.success) return "Enter a valid email address.";
  return storeSubmission(
    {
      p_contact: result.data.email,
      p_topic: "",
      p_name: "",
      p_detail: "",
      p_message: "",
      p_opt_in: true,
    },
    result.data.token,
  );
}
