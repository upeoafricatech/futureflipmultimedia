import { permanentRedirect } from "next/navigation";

export default function ArmyRedirectPage() {
  permanentRedirect("/rap-rampage?tab=army");
}
