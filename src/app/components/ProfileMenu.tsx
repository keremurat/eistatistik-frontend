"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CURRENT_ACCOUNT_KEY } from "../lib/accountStorage";
import { useCustomerSession } from "./CustomerSessionGate";
import { clearSession, logoutUser } from "@/lib/api/auth";
import { MenuIcon } from "./MenuIcon";
import { useAccess } from "./AccessProvider";
import { useFlags } from "@/lib/features";

function ProfileMenuIcon({ name }: { name: "settings" | "orders" | "logout" | "dashboard" }) {
  return <MenuIcon name={name} size={18} />;
}

interface ProfileMenuProps {
  roleLabel?: string;
  settingsHref?: string | null;
  ordersHref?: string;
  ordersLabel?: string;
  dashboardHref?: string;
  name?: string;
  email?: string;
  initials?: string;
}

export function ProfileMenu({ roleLabel = "Müşteri hesabı", settingsHref = "/ayarlar", ordersHref = "/siparislerim", ordersLabel = "Siparişler", dashboardHref, name = "Kerem Murat", email = "kerem@example.com", initials = "KM" }: ProfileMenuProps = {}) {
  const on = useFlags();
  const router = useRouter();
  const sessionUser = useCustomerSession();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const menuRef = useRef<HTMLDivElement>(null);
  const access = useAccess();
  // Görünen ad her sayfada oturumdaki kullanıcıdan gelir; oturum okunana kadar sayfanın verdiği ad gösterilir.
  const sessionName = sessionUser ? (sessionUser.name || sessionUser.email.split("@")[0]) : "";
  const displayedName = access.name || sessionName || name;
  const displayedEmail = access.email || sessionUser?.email || email;
  const displayedInitials = (access.name || sessionName)
    ? (access.name || sessionName).split(/\s+/).map(part => part[0]).join("").slice(0, 2).toLocaleUpperCase("tr")
    : initials;

  async function handleLogout() {
    setLoggingOut(true);
    setLogoutError("");

    try {
      if (sessionUser) await logoutUser();
      clearSession();
      localStorage.removeItem(CURRENT_ACCOUNT_KEY);
      setOpen(false);
      router.replace("/giris");
      router.refresh();
    } catch {
      setLogoutError("Çıkış şu anda tamamlanamadı. Lütfen tekrar deneyin.");
      setLoggingOut(false);
    }
  }

  useEffect(() => {
    function closeOnOutsideClick(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) setOpen(false);
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  return (
    <div className="profile-menu-wrap" ref={menuRef}>
      <button
        className={`profile-button ${open ? "open" : ""}`}
        onClick={() => setOpen((current) => !current)}
        aria-label={open ? "Profil menüsünü kapat" : "Profil menüsünü aç"}
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <span className="avatar">
          <span className="avatar-initials">{displayedInitials}</span>
          <span className="avatar-user"><MenuIcon name="user" size={18} /></span>
        </span>
        <span className="profile-copy"><strong>{displayedName}</strong><small>{roleLabel}</small></span>
        <span className="profile-caret" aria-hidden="true">
          <svg viewBox="0 0 16 16" fill="none">
            <path d="m4.5 6.25 3.5 3.5 3.5-3.5" />
          </svg>
        </span>
      </button>

      {open && (
        <div className="profile-dropdown" role="menu">
          <div className="profile-dropdown-head">
            <span className="avatar">{displayedInitials}</span>
            <span><strong>{displayedName}</strong><small>{displayedEmail}</small></span>
          </div>
          <nav aria-label="Profil işlemleri">
            {dashboardHref && on("profile.dashboard") && <Link href={dashboardHref} role="menuitem" onClick={() => setOpen(false)}><ProfileMenuIcon name="dashboard" /><span>Admin Dashboard</span></Link>}
            {settingsHref && on("profile.settings") && <Link href={settingsHref} role="menuitem" onClick={() => setOpen(false)}><ProfileMenuIcon name="settings" /><span>Ayarlar</span></Link>}
            {on("profile.orders") && <Link href={ordersHref} role="menuitem" onClick={() => setOpen(false)}><ProfileMenuIcon name="orders" /><span>{ordersLabel}</span></Link>}
            <button className="logout" type="button" role="menuitem" onClick={handleLogout} disabled={loggingOut}><ProfileMenuIcon name="logout" /><span>{loggingOut ? "Çıkış yapılıyor…" : "Çıkış yap"}</span></button>
          </nav>
          {logoutError && <p className="profile-logout-error" role="alert">{logoutError}</p>}
        </div>
      )}
    </div>
  );
}
