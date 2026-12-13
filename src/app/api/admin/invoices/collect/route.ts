import { NextResponse } from "next/server";
import { getStaff } from "@/lib/cms";

// The former collection integration cannot settle invoices denominated in SLE.
export async function POST() {
  if (!(await getStaff()))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json(
    { error: "Confirm SLE payments manually in the invoice editor." },
    { status: 410 },
  );
}
