"use client";

import { FormEvent, useMemo, useState } from "react";
import { AdminShell } from "../AdminShell";
import { DatePicker } from "../../components/DatePicker";
import { SystemDropdown } from "../../components/SystemDropdown";
import { useToast } from "../../components/ToastProvider";
import { MenuIcon, type MenuIconName } from "../../components/MenuIcon";

const ICONS = {
  funnel: "funnel",
  send: "send",
} as const satisfies Record<string, MenuIconName>;

const ORDER_TYPES = [
  { value: "graphical-abstract", label: "Graphical Abstract" },
  { value: "kampanyali-power", label: "Kampanyalı Power Analizi" },
  { value: "kampanya-online", label: "Kampanya Online Danışmanlık" },
  { value: "veri-isleme", label: "Veri İşleme" },
  { value: "raporlama", label: "Raporlama" },
  { value: "online-mentorluk", label: "Online Mentörlük" },
  { value: "spss", label: "SPSS Analizi" },
  { value: "r-analizi", label: "R Analizi" },
  { value: "python-analizi", label: "Python Analizi" },
  { value: "olcek-gelistirme", label: "Ölçek Geliştirme" },
  { value: "regresyon", label: "Regresyon Analizi" },
  { value: "anket", label: "Anket Değerlendirme" },
];

const ORDER_STATUSES = [
  { value: "tumu", label: "Tümü" },
  { value: "siparis-verildi", label: "Sipariş Verildi" },
  { value: "ucret-belirlendi", label: "Ücret Belirlendi" },
  { value: "odeme-yapildi", label: "Ödeme Yapıldı" },
  { value: "yapiliyor", label: "Yapılıyor" },
  { value: "yapildi", label: "Yapıldı" },
  { value: "ek-ucret", label: "Ek Ücret Bekleniyor" },
  { value: "teslim", label: "Teslim Edildi" },
  { value: "iptal", label: "İptal" },
];

const MAIL_OPTIONS = [
  { value: "bildirilsin", label: "Bildirilsin" },
  { value: "bildirilmesin", label: "Bildirilmesin" },
];

const ORDERS = [
  { kod: "DS120325001", musteri: "Bora Yalçın", tur: "spss", durum: "teslim" },
  { kod: "DS120325002", musteri: "Bora Yalçın", tur: "anket", durum: "yapiliyor" },
  { kod: "DS050225001", musteri: "Nazlı Tekin", tur: "r-analizi", durum: "teslim" },
  { kod: "DS221124001", musteri: "Cansu Kalkan", tur: "python-analizi", durum: "teslim" },
  { kod: "DS221124002", musteri: "Cansu Kalkan", tur: "raporlama", durum: "iptal" },
  { kod: "DS140924001", musteri: "Arda Duman", tur: "olcek-gelistirme", durum: "teslim" },
  { kod: "DS280624001", musteri: "Zeren Coşkun", tur: "regresyon", durum: "teslim" },
  { kod: "DS220424001", musteri: "İlker Aydemir", tur: "spss", durum: "teslim" },
];

function Icon({ name, size = 18 }: { name: keyof typeof ICONS; size?: number }) {
  return (
    <MenuIcon name={ICONS[name]} size={size} />
  );
}

function todayStamp() {
  const today = new Date();
  return `${String(today.getDate()).padStart(2, "0")}.${String(today.getMonth() + 1).padStart(2, "0")}.${today.getFullYear()}`;
}

export default function TopluMesajPage() {
  const toast = useToast();
  const [orderType, setOrderType] = useState("");
  const [orderStatus, setOrderStatus] = useState("");
  const [startDate, setStartDate] = useState(todayStamp);
  const [endDate, setEndDate] = useState(todayStamp);
  const [order, setOrder] = useState("");
  const [mail, setMail] = useState("bildirilsin");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const filtered = useMemo(() => ORDERS.filter((item) => {
    if (orderType && item.tur !== orderType) return false;
    if (orderStatus && orderStatus !== "tumu" && item.durum !== orderStatus) return false;
    return true;
  }), [orderType, orderStatus]);

  const orderOptions = filtered.map((item) => ({ value: item.kod, label: `${item.kod} — ${item.musteri}` }));
  const typeLabel = ORDER_TYPES.find((item) => item.value === orderType)?.label ?? "Tümü";
  const statusLabel = ORDER_STATUSES.find((item) => item.value === orderStatus)?.label ?? "Tümü";
  const mailLabel = MAIL_OPTIONS.find((item) => item.value === mail)?.label ?? "Bildirilsin";
  const selectedOrder = orderOptions.find((item) => item.value === order)?.label ?? "Seçilmedi";

  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!message.trim()) {
      setError("Mesaj alanı boş bırakılamaz.");
      return;
    }
    setError("");
    toast.success("Mesaj gönderim kuyruğuna alındı.");
  }

  return (
    <AdminShell>
      <div className="fav-page">
        <header className="fav-head">
          <div>
            <h1>Toplu Mesaj Gönder</h1>
            
          </div>
        </header>

        <form className="stype-layout" onSubmit={send}>
          <section className="fav-card stype-section">
            <header><span className="fav-mark"><Icon name="funnel" /></span><h2>Hedef ve mesaj</h2></header>
            <div className="stype-grid two">
              <label className="stype-field">
                <span>Sipariş türü</span>
                <SystemDropdown value={orderType} onChange={(value) => { setOrderType(value); setOrder(""); }} placeholder="Sipariş türü seçiniz" ariaLabel="Sipariş türü" searchable searchPlaceholder="Tür ara…" options={ORDER_TYPES} />
              </label>
              <label className="stype-field">
                <span>Sipariş durumu</span>
                <SystemDropdown value={orderStatus} onChange={(value) => { setOrderStatus(value); setOrder(""); }} placeholder="Sipariş durumu seçiniz" ariaLabel="Sipariş durumu" options={ORDER_STATUSES} />
              </label>
            </div>
            <div className="stype-grid two">
              <label className="stype-field">
                <span>Başlangıç</span>
                <DatePicker id="tm-bas" value={startDate} onChange={setStartDate} />
              </label>
              <label className="stype-field">
                <span>Bitiş</span>
                <DatePicker id="tm-bit" value={endDate} onChange={setEndDate} />
              </label>
            </div>
            <label className="stype-field">
              <span>Siparişler</span>
              <SystemDropdown value={order} onChange={setOrder} placeholder="Sipariş seçiniz" ariaLabel="Sipariş" searchable searchPlaceholder="Sipariş ara…" options={orderOptions} />
              <small>{filtered.length} sipariş listeleniyor.</small>
            </label>
            <label className="stype-field">
              <span>Mail ile bilgilendirme</span>
              <SystemDropdown value={mail} onChange={setMail} ariaLabel="Mail ile bilgilendirme" options={MAIL_OPTIONS} />
            </label>
            <label className="stype-field">
              <span>Mesaj</span>
              <textarea value={message} onChange={(event) => { setMessage(event.target.value); setError(""); }} placeholder="Göndermek istediğiniz mesajı buraya yazın…" rows={5} />
            </label>
          </section>

          <aside className="fav-card acct-summary" aria-label="Gönderim özeti">
            <header><span className="fav-mark"><Icon name="send" /></span><h2>Gönderim özeti</h2></header>
            <span className={`acct-badge ${mail === "bildirilsin" ? "gelen" : ""}`}>{mailLabel}</span>
            <p className="acct-figure">{filtered.length}</p>
            <dl className="acct-rows">
              <div><dt>Sipariş türü</dt><dd>{typeLabel}</dd></div>
              <div><dt>Durum</dt><dd>{statusLabel}</dd></div>
              <div><dt>Tarih</dt><dd>{startDate} – {endDate}</dd></div>
              <div><dt>Sipariş</dt><dd className="wrap">{selectedOrder}</dd></div>
            </dl>
            {message.trim() && <p className="tm-bubble">{message.trim()}</p>}
            {error && <p className="acct-error" role="alert">{error}</p>}
            <button className="fav-save" type="submit" disabled={!message.trim()}>Gönder</button>
          </aside>
        </form>
      </div>
    </AdminShell>
  );
}
