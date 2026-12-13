import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { AuthShowcase } from "./AuthShowcase";

const defaultChips = ["İstatistiksel analiz", "Power analizi", "Online mentörlük", "Geçerlilik ve güvenilirlik", "Graphical abstract", "Eğitimler"];

/** Giriş, kayıt, şifre sıfırlama ve e-posta doğrulama ekranlarının ortak düzeni (§7.8.1). */
export function AuthLayout({ showcaseTitle, showcaseText, showcaseExtra, children }: {
  showcaseTitle: ReactNode;
  showcaseText: string;
  /** Vitrinin altında haplar yerine gösterilecek içerik (ör. talep adımları). */
  showcaseExtra?: ReactNode;
  children: ReactNode;
}) {
  return (
    <main className="signin-page">
      <aside className="signin-showcase">
        <AuthShowcase />
        <span className="signin-fade" aria-hidden="true" />
        <Link href="/" className="signin-home" aria-label="eistatistik ana sayfasına dön">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg>
          <Image src="/Siyah e-istatistik.png" alt="eistatistik" width={300} height={69} priority />
        </Link>
        <div className="signin-copy">
          <p className="signin-copy-title">{showcaseTitle}</p>
          <p className="signin-copy-text">{showcaseText}</p>
          {showcaseExtra ?? <ul className="signin-chips">{defaultChips.map((chip) => <li key={chip}>{chip}</li>)}</ul>}
        </div>
      </aside>
      <section className="signin-panel">
        <div className="signin-inner">
          <Link href="/" className="signin-mobile-logo" aria-label="eistatistik ana sayfasına dön"><Image src="/Siyah e-istatistik.png" alt="eistatistik" width={300} height={69} /></Link>
          {children}
          <p className="signin-note">© 2026 eistatistik · Güvenli müşteri platformu</p>
        </div>
      </section>
    </main>
  );
}

/** Etiketi üstte, ikonsuz giriş alanı. */
export function SignField({ label, name, autoComplete, type = "text", placeholder, value, onChange, invalid = false, error, action }: { label: string; name: string; autoComplete: string; type?: string; placeholder: string; value: string; onChange: (value: string) => void; invalid?: boolean; error?: string; action?: ReactNode }) {
  return <label className={`signin-field ${invalid ? "invalid" : ""}`}>
    <span>{label}</span>
    <div><input name={name} type={type} placeholder={placeholder} value={value} onChange={event => onChange(event.target.value)} autoComplete={autoComplete} inputMode={type === "email" ? "email" : undefined} autoCapitalize={type === "email" || type === "password" ? "none" : "words"} spellCheck={type === "email" || type === "password" ? false : undefined} aria-invalid={invalid} />{action}</div>
    {invalid && error && <small>{error}</small>}
  </label>;
}
