import { download } from "@/lib/receipt-response";
export function GET(request: Request) {
  return download(request, false);
}
