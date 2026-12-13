// Backend olmadan yalnızca frontend'i gezmek için demo kimlik doğrulama katmanı.
// `NEXT_PUBLIC_DEMO_MODE=true` iken auth ve rol API'leri bu dosyaya düşer; aksi halde hiç kullanılmaz.
// Not: Bu bir prototip kolaylığıdır, gerçek güvenlik sağlamaz. Üretimde demo modu kapalı olmalıdır.

import { ALL_PERMS, ROLLER, type RolKey } from "@/app/admin/rol-yonetimi/data";
import type { AccountRole, AuthenticatedUser } from "./api/auth";

export const isDemoMode = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

/** Bütün demo hesapların ortak şifresi. */
export const DEMO_PASSWORD = "demo1234";

type DemoAccount = { id: number; email: string; role: AccountRole; roleName: string; roleKey: RolKey; homePath: string; label: string; name: string };

export const DEMO_ACCOUNTS: DemoAccount[] = [
  { id: 9001, email: "musteri@demo.eistatistik.com", role: "musteri", roleName: "Müşteri hesabı", roleKey: "customer", homePath: "/dashboard", label: "Müşteri", name: "Kerem Murat" },
  { id: 9002, email: "analizor@demo.eistatistik.com", role: "analizor", roleName: "Analizör hesabı", roleKey: "analyzer", homePath: "/analizor", label: "Analizör", name: "Naci Yılmaz" },
  { id: 9003, email: "asistan@demo.eistatistik.com", role: "asistan", roleName: "Asistan hesabı", roleKey: "asistan", homePath: "/asistan", label: "Asistan", name: "eistatistik Asistan" },
  { id: 9004, email: "editor@demo.eistatistik.com", role: "editor", roleName: "Editör hesabı", roleKey: "editor", homePath: "/editor", label: "Editör", name: "eistatistik Editör" },
  { id: 9005, email: "admin@demo.eistatistik.com", role: "admin", roleName: "Yönetici", roleKey: "admin", homePath: "/admin", label: "Yönetici", name: "Kerem Murat" },
];

const SESSION_KEY = "eistatistik_demo_session";

function permissionsFor(roleKey: RolKey) {
  const role = ROLLER.find(item => item.key === roleKey);
  return role ? Array.from(role.perms) : [];
}

function toUser(account: DemoAccount): AuthenticatedUser {
  return { id: account.id, email: account.email, role: account.role, roleName: account.roleName, homePath: account.homePath, permissions: permissionsFor(account.roleKey), name: account.name };
}

/** E-posta + şifre bir demo hesapla eşleşirse oturumu başlatır, yoksa null döner. */
export function demoLogin(email: string, password: string): AuthenticatedUser | null {
  const account = DEMO_ACCOUNTS.find(item => item.email === email.trim().toLowerCase());
  if (!account || password !== DEMO_PASSWORD) return null;
  localStorage.setItem(SESSION_KEY, account.email);
  return toUser(account);
}

export function demoCurrentUser(): AuthenticatedUser | null {
  if (typeof window === "undefined") return null;
  const email = localStorage.getItem(SESSION_KEY);
  const account = DEMO_ACCOUNTS.find(item => item.email === email);
  return account ? toUser(account) : null;
}

export function demoLogout() {
  localStorage.removeItem(SESSION_KEY);
}

/* ── Rol yönetimi için demo veri ─────────────────────────────────────────── */

const ROLE_HOMES: Record<RolKey, string> = { admin: "/admin", analyzer: "/analizor", customer: "/dashboard", editor: "/editor", asistan: "/asistan" };
const ROLES_KEY = "eistatistik_demo_roles";

export type DemoRole = { key: string; name: string; description: string; assignable: boolean; system: boolean; home_path: string; permissions: string[] };

export function demoRoles(): DemoRole[] {
  const defaults: DemoRole[] = ROLLER.map(role => ({ key: role.key, name: role.adi, description: role.aciklama, assignable: role.gorevAtamasi, system: true, home_path: ROLE_HOMES[role.key], permissions: Array.from(role.perms) }));
  try {
    const saved = JSON.parse(localStorage.getItem(ROLES_KEY) ?? "[]") as DemoRole[];
    const byKey = new Map(defaults.map(role => [role.key, role]));
    saved.forEach(role => byKey.set(role.key, role));
    return Array.from(byKey.values());
  } catch {
    return defaults;
  }
}

export function saveDemoRole(role: DemoRole) {
  const saved = (() => { try { return JSON.parse(localStorage.getItem(ROLES_KEY) ?? "[]") as DemoRole[]; } catch { return []; } })();
  localStorage.setItem(ROLES_KEY, JSON.stringify([...saved.filter(item => item.key !== role.key), role]));
  return role;
}

export function demoPermissions() {
  return ALL_PERMS.map(permission => ({ key: permission.key, label: permission.label, category: permission.category }));
}
