"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { AdminShell } from "../../AdminShell";
import { ABONELIKLER, formatUcret } from "../data";
import { KULLANICILAR } from "../../kullanici-yonetimi/data";
import { MenuIcon, type MenuIconName } from "../../../components/MenuIcon";
import { FormPageTitle } from "../../../components/FormPageTitle";

const ICONS = {
  back: "back",
  card: "card",
} as const satisfies Record<string, MenuIconName>;

function Icon({ name, size = 18 }: { name: keyof typeof ICONS; size?: number }) {
  return (
    <MenuIcon name={ICONS[name]} size={size} />
  );
}

function paymentClass(status: string) {
  if (status === "Ödendi") return "user-chip odeme";
  if (status === "Bekliyor") return "user-chip beklemede";
  return "user-chip iptal";
}

/** Abonelikteki müşteri adını kullanıcı kayıtlarıyla eşleştirir; eşleşme yoksa kullanıcı listesine döner. */
function customerHref(name: string) {
  const needle = name.toLocaleLowerCase("tr-TR").trim();
  const user = KULLANICILAR.find((record) => record.adSoyad.toLocaleLowerCase("tr-TR").startsWith(needle));
  return user ? `/admin/kullanici-yonetimi/${user.id}` : "/admin/kullanici-yonetimi";
}

export default function AbonelikDetailPage() {
  const params = useParams<{ id: string }>();
  const item = ABONELIKLER.find((record) => String(record.id) === params.id);

  return (
    <AdminShell>
      {!item ? (
        <div className="fav-page">
          <div className="fav-card fav-empty">
            <strong>Abonelik bulunamadı</strong>
            <p>Bu kayıt listede yok.</p>
            <Link className="orders-create" href="/admin/abonelikler">Listeye dön</Link>
          </div>
        </div>
      ) : (
        <div className="fav-page stype-page">
          <Link className="fav-back" href="/admin/abonelikler"><Icon name="back" size={16} />Aboneliklere dön</Link>
      <FormPageTitle create="Abonelik detayı" edit="Abonelik detayı" />
          <div className="stype-layout">
            <section className="fav-card stype-section">
              <header><span className="fav-mark"><Icon name="card" /></span><h2>{item.musteri}</h2></header>
              <dl className="acct-rows">
                <div><dt>Durum</dt><dd>{item.durum}</dd></div>
                <div><dt>Başlangıç</dt><dd>{item.baslangic}</dd></div>
                <div><dt>Bitiş</dt><dd>{item.bitis}</dd></div>
                <div><dt>Ödeme</dt><dd>{item.odeme}</dd></div>
                <div><dt>Ücret</dt><dd>{formatUcret(item.ucret)}</dd></div>
              </dl>
              <Link href={customerHref(item.musteri)}>Müşteri detayına git</Link>
            </section>
            <aside className="fav-card acct-summary" aria-label="Abonelik özeti">
              <header><span className="fav-mark"><Icon name="card" /></span><h2>Özet</h2></header>
              <span className={paymentClass(item.odeme)}>{item.odeme}</span>
              <p className="acct-figure">{formatUcret(item.ucret)}</p>
              <dl className="acct-rows">
                <div><dt>Müşteri</dt><dd>{item.musteri}</dd></div>
                <div><dt>Durum</dt><dd>{item.durum}</dd></div>
                <div><dt>Süre</dt><dd className="wrap">{item.baslangic} – {item.bitis}</dd></div>
              </dl>
            </aside>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
