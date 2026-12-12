import { permanentRedirect } from "next/navigation";

export default function ChampionsRedirectPage() {
  permanentRedirect("/rap-rampage?tab=champions");
}
