"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { NotificationMenu } from "../components/NotificationMenu";
import { ProfileMenu } from "../components/ProfileMenu";
import { useAccess } from "../components/AccessProvider";
import { CustomerNavIcon } from "../components/CustomerNavIcon";
import { NavCaret } from "../components/NavCaret";
import { MenuIcon, type MenuIconName } from "../components/MenuIcon";
import { FavoritesMenu } from "../components/FavoritesMenu";
import { useFlags } from "@/lib/features";
import { manageFlagForHref } from "@/lib/menuFlags";

function NavIcon({ name }: { name: "home" | "orders" | "education" | "manage" | "calendar" }) {
  const mapped = name === "home" ? "overview" : name;
  return <CustomerNavIcon name={mapped} />;
}

const managementItems: { label: string; icon: MenuIconName; permission: string; href?: string; children?: [string, string][] }[] = [  // bayrak: manageFlagForHref(href)
  { label: "Eğitim içerikleri", icon: "education", permission: "egitim.yonetim", href: "/asistan/yonetim/egitim-listesi" },
  { label: "Kullanıcılar", icon: "users", permission: "kullanici.listele", href: "/asistan/yonetim/kullanicilar" },
  { label: "Duyurular", icon: "message", permission: "diger.duyuru", href: "/asistan/yonetim/duyurular" },
  { label: "Görev listesi", icon: "tasks", permission: "pano.listele", href: "/asistan/yonetim/gorev-listesi" },
];

function AssistantManagementMenu() {
  const pathname = usePathname();
  const { can } = useAccess();
  const on = useFlags();
  const items = managementItems.filter(item => can(item.permission) && on(manageFlagForHref(item.href ?? "") ?? ""));
  const [open, setOpen] = useState(false);
  const [subMenu, setSubMenu] = useState<string | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const active = pathname.startsWith("/asistan/yonetim");
  const openMenu = () => { if (closeTimer.current) clearTimeout(closeTimer.current); setOpen(true); };
  const closeMenu = () => { closeTimer.current = setTimeout(() => { setOpen(false); setSubMenu(null); }, 150); };

  useEffect(() => {
    const outside = (event: MouseEvent) => { if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) { setOpen(false); setSubMenu(null); } };
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") { setOpen(false); setSubMenu(null); } };
    document.addEventListener("mousedown", outside); document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("mousedown", outside); document.removeEventListener("keydown", escape); if (closeTimer.current) clearTimeout(closeTimer.current); };
  }, []);

  if (items.length === 0) return null;

  return <div className="education-nav-wrap" ref={wrapRef} onMouseEnter={openMenu} onMouseLeave={closeMenu}>
    <button className={`${active ? "active " : ""}education-nav-trigger`} onClick={() => setOpen(value => !value)} aria-expanded={open} aria-haspopup="menu">
      <NavIcon name="manage" />Yönetim<NavCaret />
    </button>
    {open && <div className="admin-menu" role="menu" onMouseEnter={openMenu}>
      {items.map(item => item.children ? <div className="admin-menu-item-wrap" key={item.label} onMouseEnter={() => setSubMenu(item.label)} onMouseLeave={() => setSubMenu(null)}>
        <button className={`admin-menu-item-btn${subMenu === item.label ? " open" : ""}`} role="menuitem" onClick={() => setSubMenu(value => value === item.label ? null : item.label)}>
          <MenuIcon name={item.icon} size={16} /><span>{item.label}</span><NavCaret side />
        </button>
        {subMenu === item.label && <div className="admin-submenu" role="menu">{item.children.map(([label, href]) => <Link key={href} href={href} role="menuitem" onClick={() => { setOpen(false); setSubMenu(null); }}>{label}</Link>)}</div>}
      </div> : <Link key={item.href} href={item.href ?? "#"} role="menuitem" onClick={() => setOpen(false)}><MenuIcon name={item.icon} size={16} />{item.label}</Link>)}
    </div>}
  </div>;
}

function AssistantOrdersMenu() {
  const pathname = usePathname();
  const on = useFlags();
  const [open, setOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const active = pathname.startsWith("/asistan/siparisler");
  const openMenu = () => { if (closeTimer.current) clearTimeout(closeTimer.current); setOpen(true); };
  const closeMenu = () => { closeTimer.current = setTimeout(() => setOpen(false), 150); };

  useEffect(() => {
    const outside = (event: MouseEvent) => { if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) setOpen(false); };
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", outside); document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("mousedown", outside); document.removeEventListener("keydown", escape); if (closeTimer.current) clearTimeout(closeTimer.current); };
  }, []);

  return <div className="education-nav-wrap" ref={wrapRef} onMouseEnter={openMenu} onMouseLeave={closeMenu}>
    <button className={`${active ? "active " : ""}education-nav-trigger`} onClick={() => setOpen(value => !value)} aria-expanded={open} aria-haspopup="menu">
      <NavIcon name="orders" />Siparişler<NavCaret />
    </button>
    {open && <div className="education-dropdown" role="menu" onMouseEnter={openMenu}>
      {on("orders.list") && <Link href="/asistan/siparisler" role="menuitem" onClick={() => setOpen(false)}><MenuIcon name="orders" size={16} />Siparişler ve analizler</Link>}
    </div>}
  </div>;
}

function AssistantEducationMenu() {
  const pathname = usePathname();
  const on = useFlags();
  const [open, setOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const active = pathname.startsWith("/asistan/egitimler");
  const openMenu = () => { if (closeTimer.current) clearTimeout(closeTimer.current); setOpen(true); };
  const closeMenu = () => { closeTimer.current = setTimeout(() => setOpen(false), 150); };

  useEffect(() => {
    const outside = (event: MouseEvent) => { if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) setOpen(false); };
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", outside); document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("mousedown", outside); document.removeEventListener("keydown", escape); if (closeTimer.current) clearTimeout(closeTimer.current); };
  }, []);

  return <div className="education-nav-wrap" ref={wrapRef} onMouseEnter={openMenu} onMouseLeave={closeMenu}>
    <button className={`${active ? "active " : ""}education-nav-trigger`} onClick={() => setOpen(value => !value)} aria-expanded={open} aria-haspopup="menu">
      <NavIcon name="education" />Eğitimler<NavCaret />
    </button>
    {open && <div className="education-dropdown" role="menu" onMouseEnter={openMenu}>
      {on("education.buy") && <Link href="/asistan/egitimler/yeni" role="menuitem" onClick={() => setOpen(false)}><MenuIcon name="book" size={16} />Yeni eğitim satın al</Link>}
      {on("education.purchased") && <Link href="/asistan/egitimler/satin-alinan" role="menuitem" onClick={() => setOpen(false)}><MenuIcon name="education" size={16} />Satın alınan eğitimler</Link>}
    </div>}
  </div>;
}

export function AssistantHeader() {
  const pathname = usePathname();
  const { can } = useAccess();
  const on = useFlags();
  return <header className="topbar">
    <Link className="brand" href="/asistan" aria-label="eistatistik asistan ana sayfası"><Image className="brand-logo" src="/Siyah e-istatistik.png" alt="eistatistik" width={300} height={69} priority /></Link>
    <nav className="main-nav" aria-label="Asistan navigasyonu">
      {can("menu.dashboard") && on("nav.home") && <Link className={pathname === "/asistan" ? "active" : ""} href="/asistan"><NavIcon name="home" />Anasayfa</Link>}
      {can("siparis.listele") && on("nav.orders") && on("orders.list") && <AssistantOrdersMenu />}
      {can("menu.egitim") && on("nav.education") && (on("education.buy") || on("education.purchased")) && <AssistantEducationMenu />}
      {on("nav.management") && (can("menu.kullanici") || can("egitim.yonetim") || can("diger.duyuru") || can("pano.listele")) ? <AssistantManagementMenu /> : null}
      {can("menu.gorusme") && on("nav.meetings") && <Link className={pathname.startsWith("/asistan/gorusmeler") ? "active" : ""} href="/asistan/gorusmeler"><CustomerNavIcon name="meetings" />Görüşmeler</Link>}
      {can("menu.takvim") && on("nav.calendar") && <Link className={pathname === "/asistan/takvim" ? "active" : ""} href="/asistan/takvim"><NavIcon name="calendar" />Takvim</Link>}
    </nav>
    <div className="top-actions">
      {on("tools.istabot") && <a className="istabot-link" href="https://www.istabot.com/" target="_blank" rel="noopener noreferrer" aria-label="İstabot web sitesini yeni sekmede aç"><Image src="/istabot-header.png" alt="İstabot" width={1226} height={404} /></a>}
      <FavoritesMenu /><NotificationMenu role="asistan" />
      <ProfileMenu roleLabel="Asistan hesabı" settingsHref="/asistan/ayarlar" ordersHref="/asistan/siparisler" ordersLabel="Siparişler" name="eistatistik Asistan" email="asistan@eistatistik.com" initials="EA" />
    </div>
  </header>;
}
