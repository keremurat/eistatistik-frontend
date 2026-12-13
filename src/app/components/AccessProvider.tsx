"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { getCurrentUser } from "@/lib/api/auth";

type AccessState = {
  ready: boolean;
  role: string;
  roleName: string;
  home: string;
  permissions: string[];
  /** Oturumdaki kullanıcının görünen adı ve e-postası (profil menüsü her sayfada bunu gösterir). */
  name: string;
  email: string;
  can: (permission: string) => boolean;
};

const AccessContext = createContext<AccessState>({
  ready: false,
  role: "",
  roleName: "",
  home: "/dashboard",
  permissions: [],
  name: "",
  email: "",
  can: () => true,
});

export function useAccess() {
  return useContext(AccessContext);
}

export function AccessProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [role, setRole] = useState("");
  const [roleName, setRoleName] = useState("");
  const [home, setHome] = useState("/dashboard");
  const [permissions, setPermissions] = useState<string[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  useEffect(() => {
    let active = true;
    const storedRole = localStorage.getItem("eistatistik_role") ?? "";
    const storedHome = localStorage.getItem("eistatistik_home") ?? "/dashboard";
    let storedPermissions: string[] = [];
    try {
      const parsed = JSON.parse(localStorage.getItem("eistatistik_permissions") ?? "[]") as unknown;
      if (Array.isArray(parsed)) storedPermissions = parsed.filter(item => typeof item === "string");
    } catch {
      storedPermissions = [];
    }
    // Sunucu çıktısıyla hydration uyumu için kayıtlı yetkiler ilk boyamadan sonra uygulanır.
    const frame = requestAnimationFrame(() => {
      setRole(storedRole);
      setHome(storedHome);
      setPermissions(storedPermissions);
      if (!storedRole) setReady(true);
    });

    const refresh = () => getCurrentUser()
      .then(user => {
        if (!active || !user) return;
        setRole(user.role);
        setRoleName(user.roleName);
        setHome(user.homePath);
        setPermissions(user.permissions);
        setEmail(user.email);
        setName(user.name || user.email.split("@")[0]);
      })
      .catch(() => undefined);
    const onAccess = () => { void refresh(); };

    window.addEventListener("eistatistik-access", onAccess);
    if (storedRole) void refresh().finally(() => { if (active) setReady(true); });

    return () => { active = false; cancelAnimationFrame(frame); window.removeEventListener("eistatistik-access", onAccess); };
  }, []);

  const value = useMemo<AccessState>(() => ({
    ready,
    role,
    roleName,
    home,
    permissions,
    name,
    email,
    can: permission => !ready || permissions.includes(permission),
  }), [ready, role, roleName, home, permissions, name, email]);

  return <AccessContext.Provider value={value}>{children}</AccessContext.Provider>;
}
