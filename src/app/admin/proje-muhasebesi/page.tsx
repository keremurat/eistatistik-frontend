"use client";

import { FormEvent, useState } from "react";
import { AdminShell } from "../AdminShell";
import { SystemDropdown } from "../../components/SystemDropdown";
import { useToast } from "../../components/ToastProvider";
import { MenuIcon, type MenuIconName } from "../../components/MenuIcon";
import { createAccountingEntry, demoAccountingUserList, listAccountingUsers } from "@/lib/api/accounting";
import { useResource } from "@/lib/api/useResource";

const DIRECTIONS = ["Gelen", "Giden"];


const ICONS = {
  currency: "currency",
  clipboard: "orders",
} as const satisfies Record<string, MenuIconName>;

type FormState = {
  projeAdi: string;
  islemTipi: string;
  birim: string;
  tutar: string;
  kullaniciAdi: string;
  siparis: string;
};

const EMPTY: FormState = { projeAdi: "", islemTipi: "", birim: "", tutar: "", kullaniciAdi: "", siparis: "" };

function Icon({ name, size = 18 }: { name: keyof typeof ICONS; size?: number }) {
  return (
    <MenuIcon name={ICONS[name]} size={size} />
  );
}

function money(value: string) {
  const amount = Number(value);
  if (!value.trim() || !Number.isFinite(amount)) return "0,00 TL";
  return `${new Intl.NumberFormat("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount)} TL`;
}

export default function ProjeMuhasebesiPage() {
  const toast = useToast();
  const [form, setForm] = useState<FormState>(EMPTY);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const usersState = useResource(() => listAccountingUsers(), [], { demoInitial: demoAccountingUserList });
  const users = usersState.data ?? [];
  const selectedUser = users.find((item) => String(item.id) === form.kullaniciAdi);

  function set(key: keyof FormState, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
    setError("");
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const amount = Number(form.tutar);
    if (!form.projeAdi.trim() || !form.islemTipi || !form.tutar.trim() || !Number.isFinite(amount) || amount < 0 || !form.kullaniciAdi) {
      setError("Proje adı, işlem tipi, tutar ve kullanıcı zorunludur.");
      return;
    }
    setSaving(true);
    try {
      await createAccountingEntry({
        projectName: form.projeAdi.trim(),
        direction: form.islemTipi === "Gelen" ? "incoming" : "outgoing",
        unit: form.birim.trim(),
        amount: { amount: amount.toFixed(2), currency: "TRY" },
        userId: Number(form.kullaniciAdi),
        orderCode: form.siparis.trim() || null,
      });
      toast.success("Muhasebe kaydı oluşturuldu.");
      setForm(EMPTY);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Muhasebe kaydı oluşturulamadı.");
    } finally {
      setSaving(false);
    }
  }

  const directionClass = form.islemTipi === "Gelen" || form.islemTipi === "Giden" ? form.islemTipi.toLowerCase() : "quiet";

  return (
    <AdminShell>
      <div className="fav-page">
        <header className="fav-head">
          <div>
            <h1>Proje Muhasebesi</h1>
            
          </div>
        </header>

        <form className="stype-layout" onSubmit={handleSave}>
          <section className="fav-card stype-section">
            <header><span className="fav-mark"><Icon name="currency" size={18} /></span><h2>Cari kayıt</h2></header>
            <label className="stype-field">
              <span>Proje adı</span>
              <input value={form.projeAdi} onChange={(event) => set("projeAdi", event.target.value)} placeholder="Proje adı girin" autoFocus />
            </label>
            <div className="stype-grid two">
              <label className="stype-field">
                <span>İşlem tipi</span>
                <SystemDropdown value={form.islemTipi} onChange={(value) => set("islemTipi", value)} placeholder="Seçiniz" ariaLabel="İşlem tipi" options={DIRECTIONS.map((item) => ({ value: item, label: item }))} />
              </label>
              <label className="stype-field">
                <span>Birim</span>
                <input value={form.birim} onChange={(event) => set("birim", event.target.value)} placeholder="Birim girin" />
              </label>
            </div>
            <div className="stype-grid two">
              <label className="stype-field">
                <span>Tutar</span>
                <input value={form.tutar} onChange={(event) => set("tutar", event.target.value)} type="number" min="0" step="0.01" placeholder="0,00" />
              </label>
              <label className="stype-field">
                <span>Kullanıcı adı</span>
                <SystemDropdown value={form.kullaniciAdi} onChange={(value) => set("kullaniciAdi", value)} placeholder="Kullanıcı seçin" ariaLabel="Kullanıcı adı" searchable searchPlaceholder="Kullanıcı ara…" options={users.map((item) => ({ value: String(item.id), label: item.name }))} />
              </label>
            </div>
            <label className="stype-field">
              <span>Sipariş</span>
              <input value={form.siparis} onChange={(event) => set("siparis", event.target.value)} placeholder="Sipariş kodu (opsiyonel)" />
              <small>Sipariş kodu zorunlu değil.</small>
            </label>
          </section>

          <aside className="fav-card acct-summary" aria-label="Cari kayıt özeti">
            <header><span className="fav-mark"><Icon name="clipboard" size={18} /></span><h2>Kayıt özeti</h2></header>
            <span className={`acct-badge ${directionClass}`}>{form.islemTipi || "İşlem tipi"}</span>
            <p className={`acct-figure ${directionClass}`}>{money(form.tutar)}</p>
            <dl className="acct-rows">
              <div><dt>Proje</dt><dd>{form.projeAdi.trim() || "Proje adı"}</dd></div>
              <div><dt>Birim</dt><dd>{form.birim.trim() || "—"}</dd></div>
              <div><dt>Kullanıcı</dt><dd>{selectedUser?.name || "Seçilmedi"}</dd></div>
              <div><dt>Sipariş</dt><dd>{form.siparis.trim() || "—"}</dd></div>
            </dl>
            {(error || usersState.error) && <p className="acct-error" role="alert">{error || usersState.error?.message}</p>}
            <button className="fav-save" type="submit" disabled={saving}>Kaydı oluştur</button>
          </aside>
        </form>
      </div>
    </AdminShell>
  );
}
