import { downloadMaterial } from "@/lib/material-download";
export function GET(request: Request) {
  return downloadMaterial(request, false);
}
