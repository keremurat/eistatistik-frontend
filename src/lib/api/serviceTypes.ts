// Sipariş (hizmet) türleri (docs/api/service-types.md): kod, başlık, teslimat zamanları/türleri ve fiyat ayarları.
// Yönetim yetkisi `siparis.dashboard`. `initial_fee` yalnızca fiyat görmeye yetkili rollere gönderilir.

import { apiGet, apiPage, apiSend, demo, demoCollection, demoNotFound, demoPage, isDemoMode, type ListQuery, type Page } from "./client";
import { serviceTypeSeed } from "./demo/serviceTypes";

/** README › Para: tutar her zaman string ondalık. */
export type Money = { amount: string; currency: "TRY" };

export type ServiceStatus = "active" | "passive";

/** Teslimat seçeneği: `label` müşteriye görünen ad, `value` fiyat katsayısı ("1.0"). */
export type ServiceOption = { label: string; value: string };

export type ServiceType = {
  id: number;
  /** Benzersiz kısa kod (SA, PA…), büyük harf. */
  code: string;
  title: string;
  description: string;
  /** Listeleme sırası (küçük önce). */
  order: number;
  status: ServiceStatus;
  /** Yalnızca fiyat görmeye yetkili rollere gelir. */
  initialFee?: Money;
  helpVideo: string;
  deliveryTimes: ServiceOption[];
  deliveryTypes: ServiceOption[];
  logoUrl: string;
  automaticPricing: boolean;
};

export type ServiceTypeInput = Omit<ServiceType, "id">;
export type ServiceTypeListQuery = ListQuery & { status?: ServiceStatus };

const store = demoCollection<ServiceType>("service_types", serviceTypeSeed);
const select = (items: ServiceType[], query: ServiceTypeListQuery) =>
  [...items].sort((a, b) => a.order - b.order).filter(item => !query.status || item.status === query.status);

export function listServiceTypes(query: ServiceTypeListQuery = {}): Promise<Page<ServiceType>> {
  if (isDemoMode) return demo(demoPage(select(store.all(), query), query));
  return apiPage<ServiceType>("/service-types", { perPage: 100, ...query });
}

export const demoServiceTypesInitial = () => demoPage(select(serviceTypeSeed, {}));

export function getServiceType(id: string | number): Promise<ServiceType> {
  if (isDemoMode) {
    const item = store.find(id);
    return item ? demo(item) : Promise.reject(demoNotFound("Sipariş türü"));
  }
  return apiGet<ServiceType>(`/service-types/${encodeURIComponent(String(id))}`);
}

export const demoServiceTypeInitial = (id: string | number) => serviceTypeSeed.find(item => String(item.id) === String(id));

export function createServiceType(input: ServiceTypeInput): Promise<ServiceType> {
  if (isDemoMode) {
    const item = { ...input, id: Math.max(0, ...store.all().map(entry => entry.id)) + 1 };
    store.replace([...store.all(), item]);
    return demo(item);
  }
  return apiSend<ServiceType>("POST", "/service-types", input);
}

export function updateServiceType(id: number, input: ServiceTypeInput): Promise<ServiceType> {
  if (isDemoMode) {
    const item = store.update(id, input);
    return item ? demo(item) : Promise.reject(demoNotFound("Sipariş türü"));
  }
  return apiSend<ServiceType>("PATCH", `/service-types/${id}`, input);
}

export function deleteServiceType(id: number): Promise<void> {
  if (isDemoMode) { store.remove(id); return demo(undefined); }
  return apiSend<void>("DELETE", `/service-types/${id}`);
}
