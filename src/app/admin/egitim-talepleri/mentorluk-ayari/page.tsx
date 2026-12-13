"use client";

import { FormEvent, useEffect, useState } from "react";
import { AdminShell } from "../../AdminShell";
import { useToast } from "../../../components/ToastProvider";
import { MenuIcon, type MenuIconName } from "../../../components/MenuIcon";

const STORAGE_KEY = "eistatistik.mentorship.v1";

const DEFAULT = {
  url: "https://meet.google.com/rne-huav-tcx",
  aralik: "6",
  baslama: "2026-08-12 12:00:00 +0300",
};

const ICONS = {
  users: "users",
  clock: "clock",
} as const satisfies Record<string, MenuIconName>;

type Settings = typeof DEFAULT;

function Icon({ name, size = 18 }: { name: keyof typeof ICONS; size?: number }) {
  return (
    <MenuIcon name={ICONS[name]} size={size} />
  );
}

function readSettings(): Settings {
  if (typeof window === "undefined") return DEFAULT;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT;
    const parsed = JSON.parse(raw) as Partial<Settings>;
    return {
      url: parsed.url?.trim() ? parsed.url : DEFAULT.url,
      aralik: parsed.aralik?.trim() ? parsed.aralik : DEFAULT.aralik,
      baslama: parsed.baslama?.trim() ? parsed.baslama : DEFAULT.baslama,
    };
  } catch {
    return DEFAULT;
  }
}

export default function MentorlukAyariPage() {
  const toast = useToast();
  const [values, setValues] = useState<Settings>(DEFAULT);
  const [error, setError] = useState("");

  useEffect(() => {
    const frame = requestAnimationFrame(() => setValues(readSettings()));
    return () => cancelAnimationFrame(frame);
  }, []);

  function set(key: keyof Settings, value: string) {
    setValues((current) => ({ ...current, [key]: value }));
    setError("");
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = { url: values.url.trim(), aralik: values.aralik.trim(), baslama: values.baslama.trim() };
    if (!next.url || !next.aralik || !next.baslama) {
      setError("Adres, zaman aralığı ve başlama zamanı zorunludur.");
      return;
    }
    setValues(next);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    toast.success("Mentörlük ayarları kaydedildi.");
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
