"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useFavorites } from "../admin/FavoritesContext";
import { useFeature } from "@/lib/features";
import { MenuIcon } from "./MenuIcon";

/**
 * Üst bar favori siparişler menüsü (design.md §4.3). Bildirim menüsüyle aynı yüzey ve satır kalıbı:
 * başlık + sayı, sipariş adı, altında sipariş numarası çipi ve bağlam; satır siparişi açar, sağdaki düğme çıkarır.
 * `favorites` özellik bayrağı bu rol için kapalıysa hiç çizilmez.
 */
export function FavoritesMenu() {
  const enabled = useFeature("favorites");
  const { favs, toggle } = useFavorites();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (event: MouseEvent) => { if (menuRef.current && !menuRef.current.contains(event.target as Node)) setOpen(false); };
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open]);

  if (!enabled) return null;

  return <div className="notification-menu-wrap favorites-menu-wrap" ref={menuRef}>
    <button className={`icon-button${open ? " open" : ""}`} aria-expanded={open} aria-haspopup="menu" aria-label={`Favorilerim${favs.length > 0 ? `, ${favs.length} sipariş` : ""}`} title="Favorilerim" onClick={() => setOpen(value => !value)}>
      <MenuIcon name={favs.length > 0 ? "starFilled" : "star"} size={20} />
      {favs.length > 0 && <span className="notification-dot favorites-notification-dot">{favs.length}</span>}
    </button>

    {open && <div className="notification-dropdown favorites-dropdown" role="menu">
      <div className="notification-dropdown-head">
        <div><strong>Favorilerim</strong>{favs.length > 0 && <span>{favs.length}</span>}</div>
      </div>
      {favs.length === 0
        ? <div className="favorites-empty"><span className="notification-icon"><MenuIcon name="star" size={17} /></span><strong>Henüz favori sipariş yok</strong><p>Sipariş satırındaki menüden ya da sipariş detayından favorilere ekleyin.</p></div>
        : <div className="notification-list">
            {favs.map(fav => <div key={fav.id} className="favorites-row">
              <Link href={fav.href} role="menuitem" className="notification-item" onClick={() => setOpen(false)}>
                <span className="notification-icon favorites-icon"><MenuIcon name="starFilled" size={15} /></span>
                <span className="notification-text"><strong>{fav.label}</strong><small>{fav.code && <b className="notification-code">{fav.code}</b>}{fav.sub}</small></span>
              </Link>
              <button type="button" className="favorites-remove" aria-label={`${fav.label} favorilerden çıkar`} title="Favorilerden çıkar" onClick={() => toggle(fav)}><MenuIcon name="trash" size={14} /></button>
            </div>)}
          </div>}
    </div>}
  </div>;
}
