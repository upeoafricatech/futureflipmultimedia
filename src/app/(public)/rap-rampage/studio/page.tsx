import { permanentRedirect } from "next/navigation";

export default function StudioRedirectPage() {
  permanentRedirect("/rap-rampage?tab=studio");
}
