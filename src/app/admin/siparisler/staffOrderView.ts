import { formatAmount, formatDayTime, type OrderActivity, type OrderStatusGroup, type OrderSummary } from "@/lib/api/orders";

// Personel sipariş ekranlarının (liste, arşiv) görünüm yardımcıları: API alanlarından ekran metni üretir.

const SERVICE_LABELS: Record<string, string> = {
  "statistical-analysis": "Standart Analiz", "power-analysis": "Power Analizi", mentoring: "Danışmanlık", "proforma-invoice": "Proforma Teklif",
};

/** Listede gösterilen hizmet türü ("Standart Analiz"). */
export const serviceLabel = (order: Pick<OrderSummary, "serviceType">) => SERVICE_LABELS[order.serviceType] ?? "Analiz Talebi";

export const DOT: Record<OrderStatusGroup, string> = {
  action: "state-dot action", active: "state-dot", completed: "state-dot completed", cancelled: "state-dot cancelled",
};

const dash = (value: string | number | null | undefined) => value === null || value === undefined || value === "" ? "—" : String(value);

/** Aktivite satırının hücre metinleri (eski tablo biçimiyle: "31/07/2026 16:26", "KEREM MURAT(customer)", "—"). */
export function activityCells(row: OrderActivity) {
  return {
    version: row.version,
    time: formatDayTime(row.occurredAt, "/"),
    actor: row.actor.role === "system" ? row.actor.name : `${row.actor.name}(${row.actor.role})`,
    code: dash(row.code),
    title: dash(row.title),
    status: dash(row.status),
    initialPrice: row.initialPrice ? String(Number(row.initialPrice.amount)) : "—",
    finalPrice: row.finalPrice ? String(Number(row.finalPrice.amount)) : "—",
    paid: row.paid === null ? "—" : String(row.paid),
    paidAt: row.paidAt ? formatDayTime(row.paidAt) : "—",
    deliveredAt: row.deliveredAt ? formatDayTime(row.deliveredAt) : "—",
    deliveryType: dash(row.deliveryType),
    customerId: dash(row.customerId),
    analystId: dash(row.analystId),
    parentId: dash(row.parentId),
    couponId: dash(row.couponId),
    couponAt: row.couponAt ? formatDayTime(row.couponAt) : "—",
  };
}

/** Arşiv ücreti ("1.200 ₺"); fiyat alanı gelmediyse "—". */
export const feeLabel = (order: OrderSummary) => order.price ? `${formatAmount(order.price)} ₺` : "—";
