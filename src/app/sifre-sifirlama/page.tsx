"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { AuthLayout, SignField } from "../giris/AuthLayout";

type IconName = "arrow" | "check";
function AuthIcon({ name, size = 18 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, React.ReactNode> = {
    arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
    check: <path d="m5 12 4 4L19 6" />,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

export default function ResetPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    if (!emailValid) return;
    setLoading(true);
    window.setTimeout(() => { setLoading(false); setSent(true); }, 700);
  }

  return <AuthLayout showcaseTitle={<>Şifrenizi<br />güvenle yenileyin.</>} showcaseText="E-posta adresinizi girin, size şifre sıfırlama bağlantısı gönderelim. Bağlantı yalnızca hesabınıza gönderilir.">
    <header className="signin-head">
      <h1>Şifre sıfırlama</h1>
      <p>Hesabınıza bağlı e-posta adresine bir sıfırlama bağlantısı göndereceğiz.</p>
    </header>

    {sent ? (
      <div className="auth-reset-success" role="status">
        <span className="auth-reset-success-icon"><AuthIcon name="check" size={24} /></span>
        <strong className="auth-reset-success-title">Bağlantı gönderildi</strong>
        <p className="auth-reset-success-copy"><b>{email}</b> adresine şifre sıfırlama bağlantısı gönderdik. Gelen kutunuzu ve spam klasörünüzü kontrol edin.</p>
      </div>
    ) : (
      <form className="signin-form" onSubmit={handleSubmit} autoComplete="on" noValidate>
        <SignField label="E-posta" name="reset-email" autoComplete="email" type="email" placeholder="ornek@universite.edu.tr" value={email} onChange={setEmail} invalid={submitted && !emailValid} error="Geçerli bir e-posta adresi girin." />
        <button className="auth-primary-button" disabled={loading}>{loading ? <span className="login-loader" /> : <>Sıfırlama bağlantısı gönder <AuthIcon name="arrow" size={16} /></>}</button>
      </form>
    )}

    <p className="signin-switch">Şifrenizi hatırladınız mı? <Link href="/giris">Giriş yapın</Link></p>
  </AuthLayout>;
}
