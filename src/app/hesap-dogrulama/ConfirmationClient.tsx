"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { ApiRequestError, confirmAccount } from "@/lib/api/auth";
import { AuthLayout } from "../giris/AuthLayout";

type Status = "idle" | "loading" | "success" | "error";
type IconName = "check" | "shield" | "x";

function AuthIcon({ name, size = 22 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, React.ReactNode> = {
    check: <path d="m5 12 4 4L19 6" />,
    shield: <><path d="M12 22s8-3 8-10V5l-8-3-8 3v7c0 7 8 10 8 10Z" /><path d="m9 12 2 2 4-4" /></>,
    x: <><path d="m6 6 12 12" /><path d="m18 6-12 12" /></>,
  };

  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

export default function ConfirmationClient() {
  const searchParams = useSearchParams();
  const confirmationToken = searchParams.get("confirmation_token");
  const [status, setStatus] = useState<Status>(confirmationToken ? "idle" : "error");
  const [message, setMessage] = useState(
    confirmationToken ? "" : "Doğrulama bağlantısında gerekli token bulunamadı.",
  );

  async function handleConfirmation() {
    if (!confirmationToken || status === "loading") return;

    setStatus("loading");
    setMessage("");

    try {
      await confirmAccount(confirmationToken);
      setStatus("success");
    } catch (error) {
      setStatus("error");
      setMessage(
        error instanceof ApiRequestError && error.code === "invalid_confirmation_token"
          ? "Bu doğrulama bağlantısı geçersiz, daha önce kullanılmış veya süresi dolmuş."
          : "Doğrulama şu anda tamamlanamadı. Lütfen daha sonra tekrar deneyin.",
      );
    }
  }

  return <AuthLayout showcaseTitle={<>Hesabınızı<br />etkinleştirin.</>} showcaseText="E-posta adresinizi doğrulayın ve güvenli çalışma alanınıza erişin. Doğrulama bağlantısı tek kullanımlıktır ve 3 gün geçerlidir.">
    <header className="signin-head">
      <h1>E-posta doğrulama</h1>
      <p>Hesabınızı etkinleştirmek için aşağıdaki işlemi onaylayın.</p>
    </header>

    {status === "success" ? (
      <div className="auth-reset-success auth-confirmation-panel" role="status">
        <span className="auth-reset-success-icon"><AuthIcon name="check" size={24} /></span>
        <strong className="auth-reset-success-title">Hesabınız doğrulandı</strong>
        <p className="auth-reset-success-copy">Artık e-posta adresiniz ve parolanızla güvenli çalışma alanınıza giriş yapabilirsiniz.</p>
        <Link className="auth-primary-button" href="/giris">Giriş ekranına git</Link>
      </div>
    ) : status === "error" ? (
      <div className="auth-reset-success auth-confirmation-panel error" role="alert">
        <span className="auth-reset-success-icon"><AuthIcon name="x" size={24} /></span>
        <strong className="auth-reset-success-title">Doğrulama tamamlanamadı</strong>
        <p className="auth-reset-success-copy">{message}</p>
        <Link className="auth-primary-button" href="/giris">Giriş ve kayıt ekranına dön</Link>
      </div>
    ) : (
      <div className="auth-reset-success auth-confirmation-panel" role="status" aria-live="polite">
        <span className="auth-reset-success-icon"><AuthIcon name="shield" size={24} /></span>
        <strong className="auth-reset-success-title">E-posta adresinizi doğrulayın</strong>
        <p className="auth-reset-success-copy">Bu işlem hesabınızı etkinleştirir. Bağlantı yalnızca bir kez kullanılabilir.</p>
        <button className="auth-primary-button" type="button" disabled={status === "loading"} onClick={handleConfirmation}>
          {status === "loading" ? <span className="login-loader" /> : "E-posta adresimi doğrula"}
        </button>
      </div>
    )}
  </AuthLayout>;
}
