import { HostedPanel } from "@/components/billing/HostedPanel";
import { receiptCode } from "@/lib/customer-payments";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { PaymentPanel } from "@/components/billing/PaymentPanel";
export default async function Payments({
  searchParams,
}: {
  searchParams: Promise<{ checkout?: string; code?: string }>;
}) {
  const user = await requireUser("/dashboard/payments");
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold">My payments</h1>
        <Link
          className="text-sm font-semibold text-brand-700 underline underline-offset-4"
          href="/guest"
        >
          Find guest payments
        </Link>
      </div>
      <HostedPanel
        buyer={{ member: user.sub }}
        checkout={(await searchParams).checkout}
      />
      <PaymentPanel
        code={receiptCode.safeParse((await searchParams).code).data}
        guest={false}
      />
    </div>
  );
}
