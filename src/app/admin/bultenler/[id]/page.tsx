"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { AdminShell } from "../../AdminShell";
import { MenuIcon, type MenuIconName } from "../../../components/MenuIcon";
import { ResourceStatus } from "../../../components/ResourceStatus";
import { useToast } from "../../../components/ToastProvider";
import { useResource } from "@/lib/api/useResource";
import { ApiRequestError } from "@/lib/api/client";
import { stampFromIso } from "@/lib/api/contentDates";
import { deleteNewsletterContent, demoNewsletterContentsInitial, demoNewsletterInitial, getNewsletter, listNewsletterContents, type NewsletterContentKind } from "@/lib/api/newsletters";

const ICONS = {
  back: "back",
  news: "news",
  caret: "chevronRight",
} as const satisfies Record<string, MenuIconName>;

function Icon({ name, size = 18 }: { name: keyof typeof ICONS; size?: number }) {
  return (
    <MenuIcon name={ICONS[name]} size={size} />
  );
}

const KIND: Record<NewsletterContentKind, string> = { video: "Video", file: "Dosya", text: "Metin" };

export default function BultenDetayPage() {
  const params = useParams<{ id: string }>();
  const toast = useToast();
  const state = useResource(() => getNewsletter(params.id), [params.id], { demoInitial: () => demoNewsletterInitial(params.id) });
  const newsletterId = Number(params.id);
  const contentsState = useResource(() => listNewsletterContents({ newsletterId }), [newsletterId], { demoInitial: () => demoNewsletterContentsInitial({ newsletterId }) });
  const items = contentsState.data?.items ?? [];
  const [confirming, setConfirming] = useState<number | null>(null);
  const item = state.data;

  async function removeContent(id: number) {
    try {
      await deleteNewsletterContent(id);
    } catch (reason) {
      toast.error(reason instanceof Error ? reason.message : "İçerik silinemedi.");
      return;
    }
    contentsState.reload();
    setConfirming(null);
  }

  if (state.error instanceof ApiRequestError && state.error.status === 404) {
    return (
      <AdminShell>
        <div className="fav-page">
          <div className="fav-card fav-empty">
            <strong>Bülten bulunamadı</strong>
            <p>Bu kayıt listede yok.</p>
            <Link className="orders-create" href="/admin/bultenler">Listeye dön</Link>
          </div>
        </div>
      </AdminShell>
    );
  }
  if (!item) return <AdminShell><div className="fav-page"><ResourceStatus state={state} label="Bülten" /></div></AdminShell>;

  return (
    <AdminShell>
      <div className="fav-page">
        <Link className="fav-back" href="/admin/bultenler"><Icon name="back" size={16} />Bültenlere dön</Link>
        <header className="fav-head">
          <div>
            <h1>{item.title}</h1>
            <p>{items.length} içerik · {stampFromIso(item.publishAt)}</p>
          </div>
          <Link className="orders-create" href={`/admin/bultenler/duzenle?id=${item.id}`}>Düzenle</Link>
        </header>

        <section className="fav-card stype-section">
          <header>
            <span className="fav-mark"><Icon name="news" /></span>
            <h2>Bülten</h2>
            <span className={`stype-status ${item.published ? "aktif" : "pasif"}`}>{item.published ? "Yayında" : "Taslak"}</span>
          </header>
          <p className="llist-empty">{item.description.trim() || "Açıklama eklenmedi."}</p>
        </section>

        <section className="fav-card" aria-label="Bülten içerikleri">
          {!contentsState.data ? <ResourceStatus state={contentsState} label="İçerikler" /> : items.length === 0 ? (
            <div className="fav-empty">
              <strong>Bu bültende içerik yok</strong>
              <p>Bültene içerik ekleyerek başlayın.</p>
            </div>
          ) : (
            <ul className="fav-list">
              {items.map((content) => (
                <li key={content.id}>
                  {confirming === content.id ? (
                    <div className="user-row">
                      <span className="fav-copy"><strong>{content.title}</strong><small>Bu işlem geri alınamaz.</small></span>
                      <button className="user-cancel" type="button" onClick={() => setConfirming(null)}>Vazgeç</button>
                      <button className="fav-delete" type="button" onClick={() => removeContent(content.id)}>Evet, sil</button>
                    </div>
                  ) : (
                    <div className="appt-row">
                      <Link href={`/admin/icerikler/${content.id}`}>
                        <span className="fav-mark"><Icon name="news" size={16} /></span>
                        <span className="fav-copy">
                          <strong>{content.title}</strong>
                          <small className="mtpl-snippet">{KIND[content.kind]} · {stampFromIso(content.publishAt)}</small>
                        </span>
                        <span className={`stype-status ${content.published ? "aktif" : "pasif"}`}>{content.published ? "Yayında" : "Taslak"}</span>
                        <Icon name="caret" size={16} />
                      </Link>
                      <button className="user-cancel" type="button" onClick={() => setConfirming(content.id)}>Sil</button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </AdminShell>
  );
}
