"use client";

import Link from "next/link";
import { use, useState } from "react";
import { useRouter } from "next/navigation";
import { AdminShell } from "../../AdminShell";
import { SystemDropdown } from "../../../components/SystemDropdown";
import { useToast } from "../../../components/ToastProvider";
import { Kullanici, KullaniciDurum, KullaniciRol, toKullanici, toUserUpdate } from "../data";
import { useFeature } from "@/lib/features";
import { ApiRequestError } from "@/lib/api/client";
import { deleteUser, demoUser, demoUserTabs, getUser, listUserActivities, listUserEducationRequests, listUserLedger, listUserOrders, updateUser, type Money, type UserStats } from "@/lib/api/users";
import { useResource } from "@/lib/api/useResource";
import { ResourceStatus } from "../../../components/ResourceStatus";
import { MenuIcon } from "../../../components/MenuIcon";

type Section = "ozet" | "siparisler" | "egitimler" | "aktivite" | "cari" | "duzenle";

const SECTIONS: { key: Section; label: string }[] = [
  { key: "ozet", label: "Özet" },
  { key: "siparisler", label: "Siparişler" },
  { key: "egitimler", label: "Eğitimler" },
  { key: "aktivite", label: "Aktivite" },
  { key: "cari", label: "Cari" },
  { key: "duzenle", label: "Düzenle" },
];

const ROLES: KullaniciRol[] = ["Müşteri", "Analist", "Editör", "Asistan", "Admin"];

const ORDER_LABEL = { yapiliyor: "Yapılıyor", teslim: "Teslim edildi", beklemede: "Beklemede", iptal: "İptal" };
const COURSE_LABEL = { devam: "Devam ediyor", tamamlandi: "Tamamlandı", beklemede: "Beklemede" };

function money(value: number) {
  return `${value.toLocaleString("tr-TR")} TL`;
}

function initials(name: string) {
  return name.split(" ").filter(Boolean).slice(0, 2).map((part) => part[0]).join("");
}

function Switch({ checked, label, onChange }: { checked: boolean; label: string; onChange: (value: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} className={`role-switch${checked ? " on" : ""}`} onClick={() => onChange(!checked)}>
      <span />
    </button>
  );
}

export default function KullaniciDetayPage({ params }: { params: Promise<{ id: string }> }) {
  return <AdminShell><UserDetailContent params={params} /></AdminShell>;
}

type UserDetailView = { user: Kullanici; stats: UserStats };

/** Profil + detay sekmeleri tek görünümde birleşir. Cari hareketler yalnızca fiyat görebilen rolde istenir. */
async function loadUserDetail(id: string, priceVisible: boolean): Promise<UserDetailView> {
  const [user, orders, educationRequests, activities, ledger] = await Promise.all([
    getUser(id), listUserOrders(id), listUserEducationRequests(id), listUserActivities(id), priceVisible ? listUserLedger(id) : Promise.resolve([]),
  ]);
  return { user: toKullanici(user, { orders, educationRequests, activities, ledger }), stats: user.stats };
}

function demoUserDetail(id: string, priceVisible: boolean): UserDetailView | undefined {
  const user = demoUser(id);
  if (!user) return undefined;
  const tabs = demoUserTabs(id);
  return { user: toKullanici(user, { ...tabs, ledger: priceVisible ? tabs.ledger : [] }), stats: user.stats };
}

export function UserDetailContent({ params, basePath = "/admin/kullanici-yonetimi" }: { params: Promise<{ id: string }>; basePath?: string }) {
  const { id } = use(params);
  const router = useRouter();
  const toast = useToast();
  const [section, setSection] = useState<Section>("ozet");
  const priceVisible = useFeature("price_visibility");
  const detailState = useResource(() => loadUserDetail(id, priceVisible), [id, priceVisible], { demoInitial: () => demoUserDetail(id, priceVisible) as UserDetailView });
  const notFound = detailState.error instanceof ApiRequestError && detailState.error.status === 404;

  if (notFound) {
    return (
      <div className="fav-page">
        <div className="fav-card fav-empty">
          <strong>Kullanıcı bulunamadı</strong>
          <p>Bu kayıt listede yok.</p>
          <Link className="orders-create" href={basePath}>Listeye dön</Link>
        </div>
      </div>
    );
  }
  if (detailState.error && !detailState.data) {
    return <div className="fav-page"><ResourceStatus state={detailState} label="Kullanıcı" /></div>;
  }
  if (!detailState.data) {
    return <div className="fav-page"><div className="fav-card fav-empty"><strong>Kullanıcı yükleniyor</strong><p>Hesap hazırlanıyor.</p></div></div>;
  }
  const { user, stats } = detailState.data;

  async function save(next: Kullanici) {
    try {
      const updated = await updateUser(next.id, toUserUpdate(next));
      detailState.setData(current => ({ user: { ...next, ...toKullanici(updated), siparisler: next.siparisler, egitimTalepleri: next.egitimTalepleri, aktivite: next.aktivite, cariHareketler: next.cariHareketler }, stats: current?.stats ?? updated.stats }));
      toast.success("Kullanıcı bilgileri güncellendi.");
    } catch (reason) {
      toast.error(reason instanceof Error ? reason.message : "Kullanıcı güncellenemedi.");
    }
  }

  async function remove() {
    try {
      await deleteUser(user.id);
      toast.success("Kullanıcı silindi.");
      router.push(basePath);
    } catch (reason) {
      toast.error(reason instanceof Error ? reason.message : "Kullanıcı silinemedi.");
    }
  }

  // Fiyat bilgisi bayrağı kapalı rollerde (design.md §0.8) cari hesap ve tutarlar gösterilmez.
  const visibleSections = SECTIONS.filter((item) => priceVisible || item.key !== "cari");
  const counts: Partial<Record<Section, number>> = {
    siparisler: user.siparisler.length,
    egitimler: user.egitimTalepleri.length,
    aktivite: user.aktivite.length,
    cari: user.cariHareketler.length,
  };

  return (
    <div className="fav-page">
      <Link className="fav-back" href={basePath}><MenuIcon name="back" size={16} />Kullanıcı listesine dön</Link>
      <header className="fav-head">
        <div>
          <h1>{user.adSoyad}</h1>
          <p>#{user.id} · {user.kayitTarihi} · {user.rol} · {user.tur}</p>
        </div>
        <span className={`stype-status ${user.durum === "Aktif" ? "aktif" : "pasif"}`}>{user.durum}</span>
      </header>

      <div className="role-heads" role="tablist" aria-label="Kullanıcı bölümleri">
        {visibleSections.map((item) => (
          <button key={item.key} type="button" role="tab" aria-selected={section === item.key} className={section === item.key ? "on" : ""} onClick={() => setSection(item.key)}>
            {item.label}
            {counts[item.key] !== undefined && <span>{counts[item.key]}</span>}
          </button>
        ))}
      </div>

      {section === "ozet" && <Summary user={user} stats={stats} priceVisible={priceVisible} />}
      {section === "siparisler" && <Orders user={user} priceVisible={priceVisible} />}
      {section === "egitimler" && <Courses user={user} />}
      {section === "aktivite" && <Activity user={user} />}
      {section === "cari" && priceVisible && <Ledger user={user} />}
      {section === "duzenle" && <Editor key={JSON.stringify(toUserUpdate(user))} user={user} onSave={save} onDelete={remove} />}
    </div>
  );
}

function Summary({ user, stats, priceVisible }: { user: Kullanici; stats: UserStats; priceVisible: boolean }) {
  const payments = stats.payments;
  const amount = (value: Money | undefined) => Number(value?.amount ?? 0);
  const total = amount(payments?.total);
  const average = amount(payments?.average);
  const facts = [
    ["E-posta", user.eposta],
    ["GSM", user.gsm],
    ["Tür", user.tur],
    ["Durum", user.durum],
    ["Rol", user.rol],
    ["Üniversite", user.universite],
    ["Fakülte", user.fakulte],
    ["Bölüm", user.bolum],
    ["İl / İlçe", user.il ? `${user.il}${user.ilce ? ` / ${user.ilce}` : ""}` : ""],
    ["Adres", user.adres],
  ].filter((item) => item[1]);
  const moneyStats = new Set(["Minimum ödeme", "Maksimum ödeme", "Toplam ödeme", "Ortalama ücret"]);
  const rows = [
    ["Toplam sipariş", `${stats.orderCount} adet`],
    ["Minimum ödeme", payments ? money(amount(payments.min)) : "—"],
    ["Maksimum ödeme", payments ? money(amount(payments.max)) : "—"],
    ["Toplam ödeme", total ? money(total) : "—"],
    ["Eğitim talebi", `${stats.educationRequestCount} talep`],
    ["Aktivite", `${stats.activityCount} kayıt`],
    ["Ortalama ücret", average ? money(average) : "0 TL"],
    ["Kayıt tarihi", user.kayitTarihi],
  ].filter(([label]) => priceVisible || !moneyStats.has(label));

  return (
    <div className="stype-stack">
      <section className="fav-card stype-section">
        <header><span className="fav-mark user-initials">{initials(user.adSoyad)}</span><h2>Profil</h2></header>
        <dl className="acct-rows">
          {facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd className="wrap">{value}</dd></div>)}
        </dl>
      </section>
      <section className="fav-card stype-section">
        <header><h2>Hesap özeti</h2></header>
        <dl className="acct-rows">
          {rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>
      </section>
    </div>
  );
}

function Orders({ user, priceVisible }: { user: Kullanici; priceVisible: boolean }) {
  return (
    <section className="fav-card stype-section">
      <header><h2>Siparişler</h2></header>
      {user.siparisler.length === 0 ? <p className="llist-empty">Sipariş bulunamadı.</p> : user.siparisler.map((order) => (
        <div className="user-row" key={order.kod}>
          <span><strong>{order.hizmet}</strong><small>{order.kod} · {order.tarih}</small></span>
          <span className={`user-chip ${order.durum}`}>{ORDER_LABEL[order.durum]}</span>
          {priceVisible && <strong className="user-money">{money(order.tutar)}</strong>}
        </div>
      ))}
    </section>
  );
}

function Courses({ user }: { user: Kullanici }) {
  return (
    <section className="fav-card stype-section">
      <header><h2>Eğitim talepleri</h2></header>
      {user.egitimTalepleri.length === 0 ? <p className="llist-empty">Eğitim talebi bulunamadı.</p> : user.egitimTalepleri.map((course, index) => (
        <div className="user-row" key={`${course.egitim}-${index}`}>
          <span><strong>{course.egitim}</strong><small>{course.tarih}</small></span>
          <span className={`user-chip ${course.durum}`}>{COURSE_LABEL[course.durum]}</span>
        </div>
      ))}
    </section>
  );
}

function Activity({ user }: { user: Kullanici }) {
  return (
    <section className="fav-card stype-section">
      <header><h2>Aktivite günlüğü</h2></header>
      {user.aktivite.length === 0 ? <p className="llist-empty">Aktivite kaydı bulunamadı.</p> : user.aktivite.map((entry, index) => (
        <div className="user-row" key={`${entry.tarih}-${index}`}>
          <span><strong>{entry.islem}</strong><small>{entry.tarih}</small></span>
          <code>{entry.ip}</code>
        </div>
      ))}
    </section>
  );
}

function Ledger({ user }: { user: Kullanici }) {
  const total = user.cariHareketler.reduce((sum, item) => sum + (item.tur === "odeme" ? item.tutar : item.tur === "iade" ? -item.tutar : 0), 0);
  return (
    <section className="fav-card stype-section">
      <header><h2>Cari hareketler</h2></header>
      {user.cariHareketler.length === 0 ? <p className="llist-empty">Cari hareket bulunamadı.</p> : (
        <>
          {user.cariHareketler.map((item, index) => (
            <div className="user-row" key={`${item.tarih}-${index}`}>
              <span><strong>{item.aciklama}</strong><small>{item.tarih}</small></span>
              <span className={`user-chip ${item.tur}`}>{item.tur === "odeme" ? "Ödeme" : item.tur === "iade" ? "İade" : "Borç"}</span>
              <strong className="user-money">{item.tur === "iade" ? "−" : "+"}{money(item.tutar)}</strong>
            </div>
          ))}
          <p className="acct-figure">{money(total)}</p>
        </>
      )}
    </section>
  );
}

function Editor({ user, onSave, onDelete }: { user: Kullanici; onSave: (next: Kullanici) => void; onDelete: () => void }) {
  const [adSoyad, setAdSoyad] = useState(user.adSoyad);
  const [eposta, setEposta] = useState(user.eposta);
  const [gsm, setGsm] = useState(user.gsm);
  const [rol, setRol] = useState<KullaniciRol>(user.rol);
  const [durum, setDurum] = useState<KullaniciDurum>(user.durum);
  const [il, setIl] = useState(user.il ?? "");
  const [ilce, setIlce] = useState(user.ilce ?? "");
  const [adres, setAdres] = useState(user.adres ?? "");
  const [universite, setUniversite] = useState(user.universite ?? "");
  const [fakulte, setFakulte] = useState(user.fakulte ?? "");
  const [bolum, setBolum] = useState(user.bolum ?? "");
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");

  function save() {
    if (!adSoyad.trim() || !eposta.trim()) {
      setError("Ad soyad ve e-posta zorunludur.");
      return;
    }
    onSave({
      ...user,
      adSoyad: adSoyad.trim(),
      eposta: eposta.trim(),
      gsm: gsm.trim(),
      rol,
      durum,
      il: il.trim(),
      ilce: ilce.trim(),
      adres: adres.trim(),
      universite: universite.trim(),
      fakulte: fakulte.trim(),
      bolum: bolum.trim(),
    });
  }

  return (
    <section className="fav-card stype-section">
      <header><h2>Bilgileri güncelle</h2></header>
      <div className="stype-grid two">
        <label className="stype-field"><span>Adı soyadı</span><input value={adSoyad} onChange={(event) => { setAdSoyad(event.target.value); setError(""); }} /></label>
        <label className="stype-field"><span>E-posta</span><input value={eposta} onChange={(event) => { setEposta(event.target.value); setError(""); }} /></label>
      </div>
      <div className="stype-grid two">
        <label className="stype-field"><span>GSM</span><input value={gsm} onChange={(event) => setGsm(event.target.value)} /></label>
        <label className="stype-field">
          <span>Rol</span>
          <SystemDropdown ariaLabel="Kullanıcı rolü" value={rol} onChange={(value) => setRol(value as KullaniciRol)} options={ROLES.map((item) => ({ value: item, label: item }))} />
        </label>
      </div>
      <div className="stype-grid two">
        <label className="stype-field"><span>İl</span><input value={il} onChange={(event) => setIl(event.target.value)} /></label>
        <label className="stype-field"><span>İlçe</span><input value={ilce} onChange={(event) => setIlce(event.target.value)} /></label>
      </div>
      <label className="stype-field"><span>Adres</span><textarea value={adres} onChange={(event) => setAdres(event.target.value)} /></label>
      <label className="stype-field"><span>Üniversite</span><input value={universite} onChange={(event) => setUniversite(event.target.value)} /></label>
      <div className="stype-grid two">
        <label className="stype-field"><span>Fakülte</span><input value={fakulte} onChange={(event) => setFakulte(event.target.value)} /></label>
        <label className="stype-field"><span>Bölüm</span><input value={bolum} onChange={(event) => setBolum(event.target.value)} /></label>
      </div>
      <div className="role-option">
        <span><strong>Hesap durumu</strong><small>{durum === "Aktif" ? "Kullanıcı sisteme giriş yapabilir." : "Kullanıcı sisteme erişemiyor."}</small></span>
        <Switch checked={durum === "Aktif"} onChange={(on) => setDurum(on ? "Aktif" : "Pasif")} label="Hesap durumu" />
      </div>
      <div className="fav-actions">
        {error && <p role="alert">{error}</p>}
        {confirming ? (
          <>
            <p>Bu işlem geri alınamaz.</p>
            <button className="user-cancel" type="button" onClick={() => setConfirming(false)}>Vazgeç</button>
            <button className="fav-delete" type="button" onClick={onDelete}>Evet, sil</button>
          </>
        ) : <button className="fav-delete" type="button" onClick={() => setConfirming(true)}>Hesabı sil</button>}
        <button className="fav-save" type="button" onClick={save}>Kaydet</button>
      </div>
    </section>
  );
}
