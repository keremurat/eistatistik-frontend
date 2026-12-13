"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CustomerNavIcon } from "./CustomerNavIcon";
import { NavCaret } from "./NavCaret";
import { MenuIcon } from "./MenuIcon";

export function CustomerEducationMenu() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const active = pathname.startsWith("/egitimler");

  useEffect(() => {
    const closeOnOutside = (event: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", closeOnOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeOnOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  return <div className="education-nav-wrap" ref={wrapRef}>
    <button className={`${active ? "active " : ""}education-nav-trigger`} onClick={() => setOpen(value => !value)} aria-expanded={open} aria-haspopup="menu">
      <CustomerNavIcon name="education" />Eğitimler<NavCaret />
    </button>
    {open && <div className="education-dropdown" role="menu">
      <Link href="/egitimler" role="menuitem" onClick={() => setOpen(false)}><MenuIcon name="education" size={16} />Eğitimlerim</Link>
      <Link href="/egitimler/katalog" role="menuitem" onClick={() => setOpen(false)}><MenuIcon name="book" size={16} />Eğitim kataloğu</Link>
    </div>}
  </div>;
}
