import { permanentRedirect } from "next/navigation";

/** Yeni anasayfa artık `/` rotasında yayında; eski demo bağlantıları anasayfaya yönlenir. */
export default function DemoPage() {
  permanentRedirect("/");
}
