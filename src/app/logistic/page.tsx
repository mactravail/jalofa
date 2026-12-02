import { permanentRedirect } from "next/navigation";

// L'app s'appelle désormais Jalofa Moov : sa page vit sur /moov.
export default function LogisticIndexPage() {
  permanentRedirect("/moov");
}
