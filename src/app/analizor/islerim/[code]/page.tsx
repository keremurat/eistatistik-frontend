import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { SharedOrderDetail } from "../../../admin/siparisler/OrderDetailContent";
import { WorkspaceNav } from "../../../components/WorkspaceNav";
import { NotificationMenu } from "../../../components/NotificationMenu";
import { ProfileMenu } from "../../../components/ProfileMenu";
import { FavoritesMenu } from "../../../components/FavoritesMenu";

export default async function AnalystWorkDetailPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;

  return <div className="app-shell customer-shell">
    <header className="topbar">
      <Link className="brand" href="/analizor"><Image className="brand-logo" src="/Siyah e-istatistik.png" alt="eistatistik" width={300} height={69} priority /></Link>
      <WorkspaceNav kind="analyst" />
      <div className="top-actions">
        <a className="istabot-link" href="https://www.istabot.com/" target="_blank" rel="noopener noreferrer"><Image src="/istabot-header.png" alt="İstabot" width={1226} height={404} /></a>
        <FavoritesMenu /><NotificationMenu role="analizor" />
        <ProfileMenu roleLabel="Analizör hesabı" settingsHref="/analizor/ayarlar" ordersHref="/analizor/islerim" ordersLabel="İşlerim" name="Naci Yılmaz" email="analizor@eistatistik.com" initials="NY" />
      </div>
    </header>
    <main id="analyst-main" className="admin-dash"><Suspense><SharedOrderDetail audience="analizor" orderCode={code} /></Suspense></main>
  </div>;
}
