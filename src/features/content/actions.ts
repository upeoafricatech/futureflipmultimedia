"use server";

import { enquirySchema } from "@/features/content/schema";

export type EnquiryField = "name" | "contact" | "topic" | "message";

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

  // Validated only. Nothing is stored.
  // TODO: Verify Cloudflare Turnstile with TURNSTILE_SECRET_KEY before accept.
  // Turnstile is not live. Do not tell the visitor that spam protection ran.
  // TODO: Insert into public.enquiries (name, contact, topic, message, handled_at).
  // updatesOptIn is collected here but is not a column on that table yet.
  void parsed.data;

  return {
    status: "accepted",
    message:
      "Checked, not saved yet. Spam protection is still to come. Call or WhatsApp if you need a reply now.",
    fieldErrors: {},
  };
}
