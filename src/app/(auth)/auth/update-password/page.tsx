import type { Metadata } from "next";
import { UpdatePasswordForm } from "@/components/auth/email-auth-forms";

export const metadata: Metadata = {
  title: "Update password",
};

export default function UpdatePasswordPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-night px-5 py-10 text-paper">
      <div className="w-full max-w-md rounded-[var(--radius-media)] border border-paper/10 bg-studio p-6 md:p-8">
        <h1 className="font-display text-[40px] leading-none">
          Choose a new password
        </h1>
        <p className="mt-3 text-muted">
          Use a strong password you have not used on FutureFlip before.
        </p>
        <div className="mt-8">
          <UpdatePasswordForm />
        </div>
      </div>
    </main>
  );
}
