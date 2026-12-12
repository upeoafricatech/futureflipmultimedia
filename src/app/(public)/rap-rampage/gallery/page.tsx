import { permanentRedirect } from "next/navigation";

export default function GalleryRedirectPage() {
  permanentRedirect("/rap-rampage?tab=gallery");
}
