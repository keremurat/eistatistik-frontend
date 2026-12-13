"use client";

import Link from "next/link";
import { MenuIcon } from "./MenuIcon";
import { useEffect, useRef, useState } from "react";
import { useFeature, useFlags } from "@/lib/features";
import type { AccountRole } from "@/lib/api/auth";
import { listNotifications, demoNotifications, markAllNotificationsRead, markNotificationRead, REMINDER_KINDS, type NotificationKind } from "@/lib/api/notifications";
import { useResource } from "@/lib/api/useResource";
import { hrefFor } from "@/lib/api/targets";
import { nowFor, relativeTime } from "@/lib/api/dates";

type NotificationIconName = "bell" | "file" | "calendar" | "message" | "card";

function NotificationMenuIcon({ name, size = 17 }: { name: NotificationIconName; size?: number }) {
  return <MenuIcon name={name} size={size} />;
}

export type NotificationRole = AccountRole;

const KIND_ICON: Record<NotificationKind, NotificationIconName> = {
  order_created: "file", order_assigned: "file", file_added: "file", file_uploaded: "file", delivery_added: "file",
  message: "message", meeting_scheduled: "calendar", meeting_upcoming: "calendar", calendar_updated: "calendar", task_plan: "calendar",
  price_offer: "card", payment_notice: "card", user_registered: "bell", deadline_reminder: "bell", overdue_orders: "bell",
};

/** "Tüm bildirimleri gör" bağlantısı. */
const ALL_HREF: Record<NotificationRole, string> = { musteri: "/dashboard", analizor: "/analizor/islerim", asistan: "/asistan", admin: "/admin", editor: "/editor" };

export function NotificationMenu({ role = "musteri" }: { role?: NotificationRole }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const priceVisible = useFeature("price_visibility");
  const on = useFlags();
  const state = useResource(() => listNotifications(role), [role], { demoInitial: () => demoNotifications(role) });
  const { setData, reload } = state;
  const now = nowFor(role, "home");
  const notifications = (state.data ?? []).filter((notification) => priceVisible || !notification.priceRelated).map((notification) => ({
    ...notification,
    icon: KIND_ICON[notification.kind] ?? "bell",
    href: hrefFor(notification.target, role),
    meta: REMINDER_KINDS.includes(notification.kind) ? notification.context : `${notification.context} · ${relativeTime(notification.createdAt, now)}`,
  }));
  const unreadCount = notifications.filter((notification) => !notification.read).length;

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

  const markAllRead = () => {
    setData((current) => (current ?? []).map((notification) => ({ ...notification, read: true })));
    markAllNotificationsRead(role).catch(reload);
  };
  const markRead = (id: string) => {
    if (state.data?.find((notification) => notification.id === id)?.read) return;
    setData((current) => (current ?? []).map((notification) => notification.id === id ? { ...notification, read: true } : notification));
    markNotificationRead(role, id).catch(reload);
  };

  if (!on("tools.notifications")) return null;

  return (
    <div className="notification-menu-wrap" ref={menuRef}>
      <button
        className={`icon-button ${open ? "open" : ""}`}
        onClick={() => setOpen((current) => !current)}
        aria-label={unreadCount > 0 ? `Bildirimler, ${unreadCount} okunmamış` : "Bildirimler"}
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <NotificationMenuIcon name="bell" size={20} />
        {unreadCount > 0 && <span className="notification-dot">{unreadCount}</span>}
      </button>

      {open && (
        <div className="notification-dropdown" role="menu">
          <div className="notification-dropdown-head">
            <div><strong>Bildirimler</strong>{unreadCount > 0 && <span>{unreadCount} yeni</span>}</div>
            <button onClick={markAllRead} disabled={unreadCount === 0}>Tümünü okundu işaretle</button>
          </div>
          <div className="notification-list">
            {notifications.map((notification) => (
              <Link
                key={notification.id}
                href={notification.href}
                role="menuitem"
                className={notification.read ? "notification-item" : "notification-item unread"}
                onClick={() => { markRead(notification.id); setOpen(false); }}
              >
                <span className="notification-icon"><NotificationMenuIcon name={notification.icon} /></span>
                <span className="notification-text"><strong>{notification.title}</strong><small>{notification.orderCode && <b className="notification-code">{notification.orderCode}</b>}{notification.meta}</small></span>
                {!notification.read && <span className="notification-unread-dot" aria-hidden="true" />}
              </Link>
            ))}
          </div>
          <Link className="notification-dropdown-foot" href={ALL_HREF[role]} role="menuitem" onClick={() => setOpen(false)}>Tüm bildirimleri gör</Link>
        </div>
      )}
    </div>
  );
}
