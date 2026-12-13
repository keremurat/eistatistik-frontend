"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { DatePicker } from "../../components/DatePicker";
import { SystemDropdown } from "../../components/SystemDropdown";
import { formatDiscountValue as formatTutar, type DiscountCode, type DiscountCodeInput } from "@/lib/api/discountCodes";
import { dayFromIsoDay, isoDayFromDay } from "@/lib/api/contentDates";
import { MenuIcon, type MenuIconName } from "../../components/MenuIcon";
import { FormPageTitle } from "../../components/FormPageTitle";

const TYPES = [
  { value: "percentage", label: "Yüzde" },
  { value: "amount", label: "Tutar" },
];

const ICONS = {
  back: "back",
  tag: "tag",
} as const satisfies Record<string, MenuIconName>;

export type DiscountDraft = DiscountCodeInput;

function Icon({ name, size = 18 }: { name: keyof typeof ICONS; size?: number }) {
  return (
    <MenuIcon name={ICONS[name]} size={size} />
  );
}

export function DiscountEditor({
  initial,
  basePath,
  submitLabel,
  onSubmit,
  onDelete,
}: {
  initial?: DiscountCode;
  basePath: string;
  submitLabel: string;
  onSubmit: (value: DiscountDraft) => void;
  onDelete?: () => void;
}) {
  const [kod, setKod] = useState(initial?.code ?? "");
  const [aciklama, setAciklama] = useState(initial?.description ?? "");
  const [tip, setTip] = useState<string>(initial?.discountType ?? "");
  const [tutar, setTutar] = useState(initial ? String(Number(initial.value)) : "");
  const [limit, setLimit] = useState(initial ? String(initial.usageLimit) : "");
  const [baslama, setBaslama] = useState(dayFromIsoDay(initial?.startsOn));
  const [bitis, setBitis] = useState(dayFromIsoDay(initial?.endsOn));
  const [error, setError] = useState("");
  const ordersHref = basePath.startsWith("/editor") ? "/editor/siparisler" : "/admin/siparisler";
  const amount = Number(tutar);
  const usageLimit = Number(limit);
  const tipLabel = TYPES.find((item) => item.value === tip)?.label ?? "";

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!aciklama.trim() || (tip !== "percentage" && tip !== "amount") || !tutar.trim() || !Number.isFinite(amount) || amount < 0 || !limit.trim() || !Number.isInteger(usageLimit) || usageLimit < 1 || !baslama || !bitis) {
      setError("Açıklama, tip, tutar, limit ve tarihler zorunludur.");
      return;
    }
    onSubmit({
      code: kod.trim(),
      description: aciklama.trim(),
      discountType: tip as "percentage" | "amount",
      value: amount.toFixed(2),
      usageLimit,
      startsOn: isoDayFromDay(baslama),
      endsOn: isoDayFromDay(bitis),
    });
  }

  return (
    <div className="fav-page stype-page">
      <Link className="fav-back" href={basePath}><Icon name="back" size={16} />İndirim kodlarına dön</Link>
      <FormPageTitle create="Yeni indirim kodu" edit="İndirim kodunu düzenle" />
      <form className="stype-layout" onSubmit={handleSubmit}>
        <div className="stype-stack">
          <section className="fav-card stype-section">
            <header><span className="fav-mark"><Icon name="tag" size={18} /></span><h2>Kupon</h2></header>
            <label className="stype-field">
              <span>Kupon kodu</span>
              <input value={kod} onChange={(event) => { setKod(event.target.value); setError(""); }} placeholder="Boş bırakılırsa otomatik oluşturulur" autoFocus />
              {!initial && <small>Kod boş bırakılırsa sistem benzersiz bir kod üretir.</small>}
            </label>
            <label className="stype-field">
              <span>Kupon açıklaması</span>
              <textarea value={aciklama} onChange={(event) => { setAciklama(event.target.value); setError(""); }} placeholder="Kodun nerede kullanılacağını yazın" />
              {initial?.orderCode && <Link href={ordersHref}>Siparişlere git</Link>}
            </label>
            <div className="stype-grid two">
              <label className="stype-field">
                <span>Tipi</span>
                <SystemDropdown value={tip} onChange={(value) => { setTip(value); setError(""); }} placeholder="Tip seçin" ariaLabel="İndirim tipi" options={TYPES} />
              </label>
              <label className="stype-field">
                <span>{tip === "amount" ? "Tutar (₺)" : "Tutar"}</span>
                <input value={tutar} onChange={(event) => { setTutar(event.target.value); setError(""); }} type="number" min="0" placeholder="0" />
              </label>
            </div>
            <label className="stype-field">
              <span>Kullanım limiti</span>
              <input value={limit} onChange={(event) => { setLimit(event.target.value); setError(""); }} type="number" min="1" placeholder="1" />
            </label>
            <div className="stype-grid two">
              <label className="stype-field">
                <span>Başlama tarihi</span>
                <DatePicker value={baslama} onChange={(value) => { setBaslama(value); setError(""); }} />
              </label>
              <label className="stype-field">
                <span>Bitiş tarihi</span>
                <DatePicker value={bitis} onChange={(value) => { setBitis(value); setError(""); }} />
              </label>
            </div>
          </section>
          <div className="fav-actions">
            {error && <p role="alert">{error}</p>}
            {onDelete && <button className="fav-delete" type="button" onClick={onDelete}>Kodu sil</button>}
            <button className="fav-save" type="submit">{submitLabel}</button>
          </div>
        </div>

        <aside className="fav-card acct-summary" aria-label="Kupon önizlemesi">
          <header><span className="fav-mark"><Icon name="tag" size={18} /></span><h2>Kupon önizleme</h2></header>
          <p className="acct-figure">{tip === "percentage" || tip === "amount" ? formatTutar(tip, Number.isFinite(amount) ? amount : 0) : "—"}</p>
          <strong className="ik-code">{kod.trim() || "Otomatik kod"}</strong>
          <dl className="acct-rows">
            <div><dt>Tip</dt><dd>{tipLabel || "—"}</dd></div>
            <div><dt>Limit</dt><dd>{limit.trim() || "—"} / {initial?.usedCount ?? 0}</dd></div>
            <div><dt>Başlangıç</dt><dd>{baslama || "—"}</dd></div>
            <div><dt>Bitiş</dt><dd>{bitis || "—"}</dd></div>
          </dl>
          <p className="llist-empty">{aciklama.trim() || "Açıklama burada görünecek."}</p>
        </aside>
      </form>
    </div>
  );
}
