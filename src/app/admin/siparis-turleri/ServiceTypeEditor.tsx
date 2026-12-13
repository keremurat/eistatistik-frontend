"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useState } from "react";
import { SystemDropdown } from "../../components/SystemDropdown";
import type { ServiceOption, ServiceStatus, ServiceType, ServiceTypeInput } from "@/lib/api/serviceTypes";
import { MenuIcon, type MenuIconName } from "../../components/MenuIcon";
import { FormPageTitle } from "../../components/FormPageTitle";

const ICONS = {
  back: "back",
  plus: "plus",
  trash: "trash",
  image: "image",
  play: "play",
  info: "info",
  file: "file",
  truck: "truck",
} as const satisfies Record<string, MenuIconName>;

function Icon({ name, size = 18 }: { name: keyof typeof ICONS; size?: number }) {
  return (
    <MenuIcon name={ICONS[name]} size={size} />
  );
}

function OptionEditor({ title, addLabel, placeholder, rows, onChange }: { title: string; addLabel: string; placeholder: string; rows: ServiceOption[]; onChange: (rows: ServiceOption[]) => void }) {
  function update(index: number, key: keyof ServiceOption, value: string) {
    onChange(rows.map((row, rowIndex) => rowIndex === index ? { ...row, [key]: value } : row));
  }
  return (
    <div className="stype-options">
      <div className="stype-options-title"><strong>{title}</strong><span>Etiket solda, değer sağda.</span></div>
      <div className="stype-option-rows">
        {rows.map((row, index) => (
          <div className="stype-option-row" key={`${title}-${index}`}>
            <input value={row.label} onChange={(event) => update(index, "label", event.target.value)} placeholder={placeholder} aria-label={`${title} ${index + 1} etiketi`} />
            <input value={row.value} onChange={(event) => update(index, "value", event.target.value)} placeholder="1.0" aria-label={`${title} ${index + 1} değeri`} />
            <button type="button" onClick={() => onChange(rows.filter((_, rowIndex) => rowIndex !== index))} aria-label={`${index + 1}. satırı kaldır`}><Icon name="trash" size={16} /></button>
          </div>
        ))}
      </div>
      <button className="stype-add" type="button" onClick={() => onChange([...rows, { label: "", value: "" }])}><Icon name="plus" size={16} />{addLabel}</button>
    </div>
  );
}

export function ServiceTypeEditor({
  initial,
  existingCodes,
  submitLabel,
  onSubmit,
  onDelete,
}: {
  initial?: ServiceType;
  existingCodes: string[];
  submitLabel: string;
  onSubmit: (value: ServiceTypeInput) => void;
  onDelete?: () => void;
}) {
  const [code, setCode] = useState(initial?.code ?? "");
  const [title, setTitle] = useState(initial?.title ?? "");
  const [initialFee, setInitialFee] = useState(String(Number(initial?.initialFee?.amount ?? 0)));
  const [order, setOrder] = useState(String(initial?.order ?? 1));
  const [status, setStatus] = useState<ServiceStatus>(initial?.status ?? "active");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [helpVideo, setHelpVideo] = useState(initial?.helpVideo ?? "");
  const [deliveryTimes, setDeliveryTimes] = useState<ServiceOption[]>(initial?.deliveryTimes ?? []);
  const [deliveryTypes, setDeliveryTypes] = useState<ServiceOption[]>(initial?.deliveryTypes ?? []);
  const [logoUrl, setLogoUrl] = useState(initial?.logoUrl ?? "");
  const [automaticPricing, setAutomaticPricing] = useState(initial?.automaticPricing ?? false);
  const [error, setError] = useState("");
  const previewCode = code.trim().toUpperCase() || "KOD";
  const previewTitle = title.trim() || "Sipariş türü başlığı";

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedCode = code.trim().toUpperCase();
    const cleanTitle = title.trim();
    const cleanOrder = Number.parseInt(order, 10);
    if (!normalizedCode || !cleanTitle || !Number.isFinite(cleanOrder) || cleanOrder < 1) {
      setError("Kod, başlık ve geçerli bir sıralama değeri zorunludur.");
      return;
    }
    if (existingCodes.some((item) => item.toUpperCase() === normalizedCode)) {
      setError("Bu kodla tanımlanmış bir sipariş türü zaten bulunuyor.");
      return;
    }
    onSubmit({
      code: normalizedCode,
      title: cleanTitle,
      description: description.trim(),
      order: cleanOrder,
      status,
      initialFee: { amount: (Number(initialFee) || 0).toFixed(2), currency: "TRY" },
      helpVideo: helpVideo.trim(),
      deliveryTimes: deliveryTimes.filter((row) => row.label.trim()),
      deliveryTypes: deliveryTypes.filter((row) => row.label.trim()),
      logoUrl: logoUrl.trim(),
      automaticPricing,
    });
  }

  return (
    <div className="fav-page stype-page">
      <Link className="fav-back" href="/admin/siparis-turleri"><Icon name="back" size={16} />Sipariş türlerine dön</Link>
      <FormPageTitle create="Yeni sipariş türü" edit="Sipariş türünü düzenle" />
      <form className="stype-layout" onSubmit={handleSubmit}>
        <div className="stype-stack">
          <section className="fav-card stype-section">
            <header><span className="fav-mark"><Icon name="info" size={18} /></span><h2>Temel bilgiler</h2></header>
            <div className="stype-grid three">
              <label className="stype-field"><span>Kod</span><input value={code} onChange={(event) => { setCode(event.target.value.toUpperCase()); setError(""); }} placeholder="Örn. SA" maxLength={8} autoFocus /></label>
              <label className="stype-field"><span>Başlık</span><input value={title} onChange={(event) => { setTitle(event.target.value); setError(""); }} placeholder="Sipariş türü adı" /></label>
              <label className="stype-field"><span>İlk ücret (TL)</span><input value={initialFee} onChange={(event) => setInitialFee(event.target.value)} type="number" min="0" step="0.01" /></label>
            </div>
            <div className="stype-grid two">
              <label className="stype-field"><span>Sıralama</span><input value={order} onChange={(event) => { setOrder(event.target.value); setError(""); }} type="number" min="1" /><small>Küçük sayı listede daha önce görünür.</small></label>
              <label className="stype-field"><span>Durum</span><SystemDropdown value={status} onChange={(value) => setStatus(value as ServiceStatus)} ariaLabel="Sipariş türü durumu" options={[{ value: "active", label: "Aktif" }, { value: "passive", label: "Pasif" }]} /></label>
            </div>
          </section>

          <section className="fav-card stype-section">
            <header><span className="fav-mark"><Icon name="file" size={18} /></span><h2>İçerik</h2></header>
            <label className="stype-field"><span>Açıklama</span><textarea value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Sipariş türünü kısa ve net biçimde açıklayın" /></label>
            <label className="stype-field">
              <span>Yardım videosu</span>
              <div className="stype-video">
                <input value={helpVideo} onChange={(event) => setHelpVideo(event.target.value)} placeholder="https://www.youtube.com/watch?v=..." />
                <a className={!helpVideo ? "disabled" : ""} href={helpVideo || undefined} target="_blank" rel="noopener noreferrer" aria-disabled={!helpVideo}><Icon name="play" size={16} />Önizle</a>
              </div>
              <small>URL girildiğinde müşteriye yardım videosu bağlantısı gösterilir.</small>
            </label>
          </section>

          <section className="fav-card stype-section">
            <header><span className="fav-mark"><Icon name="truck" size={18} /></span><h2>Teslimat ayarları</h2></header>
            <OptionEditor title="Teslimat zamanları" addLabel="Zaman ekle" placeholder="Örn. 12 saat" rows={deliveryTimes} onChange={setDeliveryTimes} />
            <OptionEditor title="Teslimat türleri" addLabel="Tür ekle" placeholder="Örn. Standart" rows={deliveryTypes} onChange={setDeliveryTypes} />
          </section>

          <section className="fav-card stype-section">
            <header><span className="fav-mark"><Icon name="image" size={18} /></span><h2>Görsel ve fiyat</h2></header>
            <label className="stype-field"><span>Logo URL</span><input value={logoUrl} onChange={(event) => setLogoUrl(event.target.value)} placeholder="https://..." /><small>Görsel, sağdaki müşteri önizlemesinde gösterilir.</small></label>
            <label className="stype-check"><input type="checkbox" checked={automaticPricing} onChange={(event) => setAutomaticPricing(event.target.checked)} /><span>Fiyat otomatik olarak belirlensin</span></label>
          </section>

          <div className="fav-actions">
            {error && <p role="alert">{error}</p>}
            {onDelete && <button className="fav-delete" type="button" onClick={onDelete}>Türü sil</button>}
            <button className="fav-save" type="submit">{submitLabel}</button>
          </div>
        </div>

        <aside className="fav-card stype-preview">
          <div className="stype-preview-media">
            {logoUrl ? <Image src={logoUrl} alt="Hizmet görseli önizlemesi" width={900} height={500} unoptimized /> : <Icon name="image" size={28} />}
          </div>
          <div className="stype-preview-copy">
            <span>{previewCode}</span>
            <h2>{previewTitle}</h2>
            <p>{description.trim() || "Açıklama burada görüntülenecek."}</p>
            {helpVideo && <a href={helpVideo} target="_blank" rel="noopener noreferrer"><Icon name="play" size={14} />Yardım videosu</a>}
            <button type="button" tabIndex={-1}>Talep Et</button>
          </div>
        </aside>
      </form>
    </div>
  );
}
