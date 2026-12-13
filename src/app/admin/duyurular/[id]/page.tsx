"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { AdminShell } from "../../AdminShell";
import { DuyuruForm } from "../DuyuruForm";
import { ResourceStatus } from "../../../components/ResourceStatus";
import { useResource } from "@/lib/api/useResource";
import { demoAnnouncementInitial, getAnnouncement } from "@/lib/api/announcements";
import { ApiRequestError } from "@/lib/api/client";

export default function DuyuruDetailPage() {
  const params = useParams<{ id: string }>();
  return (
    <AdminShell>
      <AnnouncementDetail id={params.id} basePath="/admin/duyurular" />
    </AdminShell>
  );
}

export function AnnouncementDetail({ id, basePath }: { id: string; basePath: string }) {
  const state = useResource(() => getAnnouncement(id), [id], { demoInitial: () => demoAnnouncementInitial(id) });
  const item = state.data;

  if (state.error instanceof ApiRequestError && state.error.status === 404) {
    return (
      <div className="fav-page">
        <div className="fav-card fav-empty">
          <strong>Duyuru bulunamadı</strong>
          <p>Bu kayıt listede yok.</p>
          <Link className="orders-create" href={basePath}>Listeye dön</Link>
        </div>
      </div>
    );
  }
  if (!item) return <div className="fav-page"><ResourceStatus state={state} label="Duyuru" /></div>;

  // Demo modda ilk boyama tohum veriyi gösterir; kayıtlı sürüm gelirse form yeniden kurulur.
  return <DuyuruForm key={JSON.stringify(item)} mode="duzenle" initial={item} basePath={basePath} embedded />;
}
