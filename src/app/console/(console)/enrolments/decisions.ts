export const statuses = {
  submitted: "Review payment",
  pending: "Awaiting payment",
  confirmed: "Confirmed",
  waitlisted: "Waitlisted",
  rejected: "Rejected",
  cancelled: "Cancelled",
  refunded: "Refunded",
};
export const decisions = {
  confirmed: {
    label: "Confirm payment",
    prompt:
      "Confirm you verified receipt of this amount against your payment records. This grants class access.",
  },
  rejected: {
    label: "Reject reference",
    prompt: "Return this payment reference to the learner for correction.",
  },
  admit: {
    label: "Offer seat",
    prompt:
      "Offer the learner an available place. Paid classes still require payment confirmation.",
  },
  cancelled: {
    label: "Cancel place",
    prompt: "Remove this registration and any associated class access.",
  },
  refunded: {
    label: "Record refund",
    prompt:
      "Only continue if you already refunded this payment outside FutureFlip. Recording it removes access.",
  },
};
export type Decision = keyof typeof decisions;
export function availableActions(
  status: string,
  amount: number,
  courseStatus?: string,
): Decision[] {
  const active = courseStatus === "open" || courseStatus === "closed";
  switch (status) {
    case "submitted":
      return active ? ["confirmed", "rejected"] : [];
    case "waitlisted":
      return active ? ["admit", "cancelled"] : ["cancelled"];
    case "confirmed":
      return amount > 0 ? ["refunded"] : ["cancelled"];
    case "pending":
    case "rejected":
      return ["cancelled"];
    default:
      return [];
  }
}
