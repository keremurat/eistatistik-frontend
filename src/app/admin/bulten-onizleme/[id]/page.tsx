"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { AdminShell } from "../../AdminShell";
import { MenuIcon, type MenuIconName } from "../../../components/MenuIcon";
import { ResourceStatus } from "../../../components/ResourceStatus";
import { useResource } from "@/lib/api/useResource";
import { ApiRequestError } from "@/lib/api/client";
import { dayFromIso } from "@/lib/api/contentDates";
import { demoNewsletterPreviewInitial, getNewsletterPreview, type NewsletterContentKind } from "@/lib/api/newsletters";

const ICONS = {
  back: "back",
  play: "play",
  file: "file",
  shield: "role",
} as const satisfies Record<string, MenuIconName>;

function Icon({ name, size = 16 }: { name: keyof typeof ICONS; size?: number }) {
  return (
    <MenuIcon name={ICONS[name]} size={size} />
  );
}

const KIND: Record<NewsletterContentKind, string> = { video: "Video", file: "Belge", text: "Metin" };

function youtubeId(url: string) {
  return url.match(/(?:v=|youtu\.be\/|embed\/)([a-zA-Z0-9_-]{11})/)?.[1] ?? "";
}

export default function BultenOnizlemeDetayPage() {
  const params = useParams<{ id: string }>();
  const state = useResource(() => getNewsletterPreview(params.id), [params.id], { demoInitial: () => demoNewsletterPreviewInitial(params.id) });
  const item = state.data?.newsletter;
  const items = state.data?.contents ?? [];

  if (state.error instanceof ApiRequestError && state.error.status === 404) {
    return (
      <AdminShell>
        <div className="fav-page">
          <div className="fav-card fav-empty">
            <strong>Bülten bulunamadı</strong>
            <p>Bu kayıt listede yok.</p>
            <Link className="orders-create" href="/admin/bulten-onizleme">Listeye dön</Link>
          </div>
        </div>
      </AdminShell>
    );
  }
  if (!item) return <AdminShell><div className="fav-page"><ResourceStatus state={state} label="Bülten" /></div></AdminShell>;

  const videos = items.filter((entry) => entry.kind === "video").length;
  const files = items.filter((entry) => entry.kind === "file").length;

  return (
    <AdminShell>
      <div className="fav-page">
        <Link className="fav-back" href="/admin/bulten-onizleme"><Icon name="back" size={16} />Önizlemeye dön</Link>
        <section className="preview-hero">
          <span className="preview-kicker">Özel içerik</span>
          <h1>{item.title}</h1>
          <p>Hoş geldiniz — içeriklere tam erişiminiz var.</p>
          {item.description.trim() && <p>{item.description}</p>}
          <span className="preview-access"><Icon name="shield" size={15} />Tam erişim</span>
          <p className="preview-meta">{items.length} içerik · {videos} video · {files} belge</p>
        </section>

        {items.length === 0 ? (
          <section className="fav-card">
            <div className="fav-empty">
              <strong>Yayınlanan içerik yok</strong>
              <p>Bu bültende henüz yayınlanmış içerik bulunmuyor.</p>
            </div>
          </section>
        ) : (
          <div className="preview-grid">
            {items.map((entry) => {
              const video = youtubeId(entry.youtubeUrl);
              return (
                <article className={`fav-card preview-card${entry.width === "full" ? " wide" : ""}`} key={entry.id}>
                  {entry.kind === "video" && video ? (
                    <div className="preview-media"><iframe src={`https://www.youtube.com/embed/${video}`} title={entry.title} allowFullScreen /></div>
                  ) : (
                    <div className="preview-media empty"><Icon name={entry.kind === "file" ? "file" : "play"} size={28} /></div>
                  )}
                  <div className="preview-body">
                    <span className="user-chip">{KIND[entry.kind]}</span>
                    <h2>{entry.title}</h2>
                    {entry.description.trim() && <p>{entry.description}</p>}
                  </div>
                  <div className="preview-foot">
                    <span>{dayFromIso(entry.publishAt)}</span>
                    {entry.kind === "video" && entry.youtubeUrl ? (
                      <a href={entry.youtubeUrl} target="_blank" rel="noopener noreferrer"><Icon name="play" size={14} />İzle</a>
                    ) : entry.kind === "file" && entry.file ? (
                      <span className="preview-action"><Icon name="file" size={14} />İndir</span>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </AdminShell>
  );
}
