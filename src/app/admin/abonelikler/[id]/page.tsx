"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { AdminShell } from "../../AdminShell";
import { MenuIcon, type MenuIconName } from "../../../components/MenuIcon";
import { FormPageTitle } from "../../../components/FormPageTitle";
import { ResourceStatus } from "../../../components/ResourceStatus";
import { useResource } from "@/lib/api/useResource";
import { ApiRequestError } from "@/lib/api/client";
import { dayFromIsoDay } from "@/lib/api/contentDates";
import { demoSubscriptionInitial, formatFee, getSubscription, PAYMENT_STATUS_LABEL, SUBSCRIPTION_STATUS_LABEL, type PaymentStatus } from "@/lib/api/subscriptions";

const ICONS = {
  back: "back",
  card: "card",
} as const satisfies Record<string, MenuIconName>;

function Icon({ name, size = 18 }: { name: keyof typeof ICONS; size?: number }) {
  return (
    <MenuIcon name={ICONS[name]} size={size} />
  );
}

function paymentClass(status: PaymentStatus) {
  if (status === "paid") return "user-chip odeme";
  if (status === "pending") return "user-chip beklemede";
  return "user-chip iptal";
}

/** Müşteri hesabı eşleşmişse detayına, yoksa kullanıcı listesine gider. */
function customerHref(id: number | null) {
  return id ? `/admin/kullanici-yonetimi/${id}` : "/admin/kullanici-yonetimi";
}

export default function AbonelikDetailPage() {
  const params = useParams<{ id: string }>();
  const state = useResource(() => getSubscription(params.id), [params.id], { demoInitial: () => demoSubscriptionInitial(params.id) });
  const item = state.data;
  const notFound = state.error instanceof ApiRequestError && state.error.status === 404;

  return (
    <AdminShell>
      {notFound ? (
        <div className="fav-page">
          <div className="fav-card fav-empty">
            <strong>Abonelik bulunamadı</strong>
            <p>Bu kayıt listede yok.</p>
            <Link className="orders-create" href="/admin/abonelikler">Listeye dön</Link>
          </div>
        </div>
      ) : !item ? (
        <div className="fav-page"><ResourceStatus state={state} label="Abonelik" /></div>
      ) : (
        <div className="fav-page stype-page">
          <Link className="fav-back" href="/admin/abonelikler"><Icon name="back" size={16} />Aboneliklere dön</Link>
      <FormPageTitle create="Abonelik detayı" edit="Abonelik detayı" />
          <div className="stype-layout">
            <section className="fav-card stype-section">
              <header><span className="fav-mark"><Icon name="card" /></span><h2>{item.customer.name}</h2></header>
              <dl className="acct-rows">
                <div><dt>Durum</dt><dd>{SUBSCRIPTION_STATUS_LABEL[item.status]}</dd></div>
                <div><dt>Başlangıç</dt><dd>{dayFromIsoDay(item.startsOn)}</dd></div>
                <div><dt>Bitiş</dt><dd>{dayFromIsoDay(item.endsOn)}</dd></div>
                <div><dt>Ödeme</dt><dd>{PAYMENT_STATUS_LABEL[item.paymentStatus]}</dd></div>
                <div><dt>Ücret</dt><dd>{formatFee(item.fee)}</dd></div>
              </dl>
              <Link href={customerHref(item.customer.id)}>Müşteri detayına git</Link>
            </section>
            <aside className="fav-card acct-summary" aria-label="Abonelik özeti">
              <header><span className="fav-mark"><Icon name="card" /></span><h2>Özet</h2></header>
              <span className={paymentClass(item.paymentStatus)}>{PAYMENT_STATUS_LABEL[item.paymentStatus]}</span>
              <p className="acct-figure">{formatFee(item.fee)}</p>
              <dl className="acct-rows">
                <div><dt>Müşteri</dt><dd>{item.customer.name}</dd></div>
                <div><dt>Durum</dt><dd>{SUBSCRIPTION_STATUS_LABEL[item.status]}</dd></div>
                <div><dt>Süre</dt><dd className="wrap">{dayFromIsoDay(item.startsOn)} – {dayFromIsoDay(item.endsOn)}</dd></div>
              </dl>
            </aside>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
