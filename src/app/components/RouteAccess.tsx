"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { permissionForPath, requiresSession } from "@/lib/access";
import { useFlags } from "@/lib/features";
import { flagForPath } from "@/lib/menuFlags";
import { useToast } from "./ToastProvider";
import { useAccess } from "./AccessProvider";

export function RouteAccess() {
  const pathname = usePathname();
  const router = useRouter();
  const { ready, role, permissions, home } = useAccess();
  const on = useFlags();
  const toast = useToast();
  const toastRef = useRef(toast);
  const blocked = useRef("");
  useEffect(() => { toastRef.current = toast; }, [toast]);

  useEffect(() => {
    if (blocked.current && blocked.current !== pathname) blocked.current = "";
    if (!ready) return;
    // Oturum yoksa (backend 401) uygulama sayfaları giriş ekranına döner; tanıtım sayfaları açık kalır.
    if (!role) { if (requiresSession(pathname)) router.replace("/giris"); return; }
    if (pathname === home) return;
    const required = permissionForPath(pathname);
    if (required && !permissions.includes(required)) { router.replace(home || "/giris"); return; }
    // Bayrağı bu rol için kapalı menünün sayfasına adresle girilmez (design.md §0.8).
    const flag = flagForPath(pathname);
    if (flag && !on(flag) && blocked.current !== pathname) {
      blocked.current = pathname; // her adres için bir kez; yönlendirme sürerken tekrar tetiklenmez
      toastRef.current.error("Bu bölüm hesabınız için kapalı.");
      router.replace(home || "/giris");
    }
  }, [ready, role, permissions, home, pathname, router, on]);

  return null;
}
