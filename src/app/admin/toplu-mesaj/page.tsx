"use client";

import { FormEvent, useMemo, useState } from "react";
import { AdminShell } from "../AdminShell";
import { DatePicker } from "../../components/DatePicker";
import { SystemDropdown } from "../../components/SystemDropdown";
import { useToast } from "../../components/ToastProvider";
import { MenuIcon, type MenuIconName } from "../../components/MenuIcon";
import { ResourceStatus } from "../../components/ResourceStatus";
import { dayToIso, demoBulkAudience, demoBulkOptions, getBulkMessageAudience, getBulkMessageOptions, sendBulkMessage, type AudienceFilters } from "@/lib/api/bulkMessages";
import { useResource } from "@/lib/api/useResource";

const ICONS = {
  funnel: "funnel",
  send: "send",
} as const satisfies Record<string, MenuIconName>;

const MAIL_OPTIONS = [
  { value: "bildirilsin", label: "Bildirilsin" },
  { value: "bildirilmesin", label: "Bildirilmesin" },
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
  const [sending, setSending] = useState(false);

  const optionsState = useResource(() => getBulkMessageOptions(), [], { demoInitial: demoBulkOptions });
  const ORDER_TYPES = useMemo(() => optionsState.data?.orderTypes ?? [], [optionsState.data]);
  const ORDER_STATUSES = useMemo(() => [{ value: "tumu", label: "Tümü" }, ...(optionsState.data?.orderStatuses ?? [])], [optionsState.data]);
  const filters: AudienceFilters = { orderType: orderType || undefined, orderStatus: orderStatus && orderStatus !== "tumu" ? orderStatus : undefined, from: dayToIso(startDate), to: dayToIso(endDate) };
  const audienceState = useResource(() => getBulkMessageAudience(filters), [orderType, orderStatus, startDate, endDate], { demoInitial: () => demoBulkAudience(filters) });
  const filtered = audienceState.data?.orders ?? [];

  const orderOptions = filtered.map((item) => ({ value: item.code, label: `${item.code} — ${item.customerName}` }));
  const typeLabel = ORDER_TYPES.find((item) => item.value === orderType)?.label ?? "Tümü";
  const statusLabel = ORDER_STATUSES.find((item) => item.value === orderStatus)?.label ?? "Tümü";
  const mailLabel = MAIL_OPTIONS.find((item) => item.value === mail)?.label ?? "Bildirilsin";
  const selectedOrder = orderOptions.find((item) => item.value === order)?.label ?? "Seçilmedi";

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!message.trim()) {
      setError("Mesaj alanı boş bırakılamaz.");
      return;
    }
    setError("");
    setSending(true);
    try {
      await sendBulkMessage({ ...filters, orderCode: order || null, notifyByEmail: mail === "bildirilsin", message: message.trim() });
      toast.success("Mesaj gönderim kuyruğuna alındı.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Mesaj kuyruğa alınamadı.");
    } finally {
      setSending(false);
    }
  }

  return (
    <AdminShell>
      <div className="fav-page">
        <header className="fav-head">
          <div>
            <h1>Toplu Mesaj Gönder</h1>
            
          </div>
        </header>

        <ResourceStatus state={optionsState} label="Filtre seçenekleri" />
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
              <small>{audienceState.error ? audienceState.error.message : `${audienceState.data?.total ?? filtered.length} sipariş listeleniyor.`}</small>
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
            <p className="acct-figure">{audienceState.data?.total ?? filtered.length}</p>
            <dl className="acct-rows">
              <div><dt>Sipariş türü</dt><dd>{typeLabel}</dd></div>
              <div><dt>Durum</dt><dd>{statusLabel}</dd></div>
              <div><dt>Tarih</dt><dd>{startDate} – {endDate}</dd></div>
              <div><dt>Sipariş</dt><dd className="wrap">{selectedOrder}</dd></div>
            </dl>
            {message.trim() && <p className="tm-bubble">{message.trim()}</p>}
            {error && <p className="acct-error" role="alert">{error}</p>}
            <button className="fav-save" type="submit" disabled={!message.trim() || sending}>Gönder</button>
          </aside>
        </form>
      </div>
    </AdminShell>
  );
}
