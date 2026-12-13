"use client";

import { FormEvent, useState } from "react";
import { AdminShell } from "../../AdminShell";
import { useToast } from "../../../components/ToastProvider";
import { MenuIcon, type MenuIconName } from "../../../components/MenuIcon";
import { demoMentorshipSettings, getMentorshipSettings, updateMentorshipSettings, type MentorshipSettings } from "@/lib/api/courseAdmin";
import { useResource } from "@/lib/api/useResource";
import { ResourceStatus } from "../../../components/ResourceStatus";

const ICONS = {
  users: "users",
  clock: "clock",
} as const satisfies Record<string, MenuIconName>;

type Settings = { url: string; aralik: string; baslama: string };

/** ISO "2026-08-12T12:00:00+03:00" ↔ formdaki "2026-08-12 12:00:00 +0300". Tanınmayan metin olduğu gibi gönderilir (sunucu 422 döner). */
const toFormTime = (iso: string) => iso.replace(/^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2}:\d{2})([+-]\d{2}):(\d{2})$/, "$1 $2 $3$4");
const toIsoTime = (text: string) => text.replace(/^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2}:\d{2}) ([+-]\d{2})(\d{2})$/, "$1T$2$3:$4");
const toForm = (settings: MentorshipSettings): Settings => ({ url: settings.meetingUrl, aralik: String(settings.intervalMinutes), baslama: toFormTime(settings.startsAt) });

function Icon({ name, size = 18 }: { name: keyof typeof ICONS; size?: number }) {
  return (
    <MenuIcon name={ICONS[name]} size={size} />
  );
}

export default function MentorlukAyariPage() {
  const toast = useToast();
  const state = useResource(() => getMentorshipSettings(), [], { demoInitial: demoMentorshipSettings });
  const [draft, setDraft] = useState<Settings | null>(null);
  const [error, setError] = useState("");
  const values = draft ?? (state.data ? toForm(state.data) : { url: "", aralik: "", baslama: "" });

  function set(key: keyof Settings, value: string) {
    setDraft({ ...values, [key]: value });
    setError("");
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = { url: values.url.trim(), aralik: values.aralik.trim(), baslama: values.baslama.trim() };
    if (!next.url || !next.aralik || !next.baslama) {
      setError("Adres, zaman aralığı ve başlama zamanı zorunludur.");
      return;
    }
    setDraft(next);
    updateMentorshipSettings({ meetingUrl: next.url, intervalMinutes: Number(next.aralik), startsAt: toIsoTime(next.baslama) })
      .then(() => toast.success("Mentörlük ayarları kaydedildi."))
      .catch((reason: Error) => setError(reason.message));
  }

  const link = /^https?:\/\//i.test(values.url.trim());
  const interval = values.aralik.trim() ? `${values.aralik.trim()} dk` : "—";

  return (
    <AdminShell>
      <div className="fav-page">
        <header className="fav-head">
          <div>
            <h1>Mentörlük Ayarı</h1>
            
          </div>
        </header>

        <ResourceStatus state={state} label="Mentörlük ayarı" />
        <form className="stype-layout" onSubmit={save}>
          <section className="fav-card stype-section">
            <header><span className="fav-mark"><Icon name="users" size={18} /></span><h2>Görüşme</h2></header>
            <label className="stype-field">
              <span>Mentörlük URL</span>
              <input value={values.url} onChange={(event) => set("url", event.target.value)} placeholder="https://meet.google.com/..." autoFocus />
            </label>
            <label className="stype-field">
              <span>Mentörlük zaman aralığı</span>
              <input value={values.aralik} onChange={(event) => set("aralik", event.target.value)} type="number" min="1" placeholder="6" />
              <small>Dakika.</small>
            </label>
            <label className="stype-field">
              <span>Mentörlük başlama zamanı</span>
              <input value={values.baslama} onChange={(event) => set("baslama", event.target.value)} placeholder="2026-08-12 12:00:00 +0300" />
            </label>
          </section>

          <aside className="fav-card acct-summary" aria-label="Mentörlük özeti">
            <header><span className="fav-mark"><Icon name="clock" size={18} /></span><h2>Özet</h2></header>
            <p className="acct-figure">{interval}</p>
            <dl className="acct-rows">
              <div><dt>Adres</dt><dd className="wrap">{link ? <a href={values.url.trim()} target="_blank" rel="noopener noreferrer">{values.url.trim()}</a> : values.url.trim() || "—"}</dd></div>
              <div><dt>Başlama</dt><dd className="wrap">{values.baslama.trim() || "—"}</dd></div>
            </dl>
            {error && <p className="acct-error" role="alert">{error}</p>}
            <button className="fav-save" type="submit">Kaydet</button>
          </aside>
        </form>
      </div>
    </AdminShell>
  );
}
