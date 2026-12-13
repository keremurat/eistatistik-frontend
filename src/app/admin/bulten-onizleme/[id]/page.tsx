"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { AdminShell } from "../../AdminShell";
import { Bulten, Icerik, readBultenler, readIcerikler } from "../../bultenler/data";
import { MenuIcon, type MenuIconName } from "../../../components/MenuIcon";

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

const KIND: Record<Icerik["tur"], string> = { video: "Video", dosya: "Belge", metin: "Metin" };

function youtubeId(url: string) {
  return url.match(/(?:v=|youtu\.be\/|embed\/)([a-zA-Z0-9_-]{11})/)?.[1] ?? "";
}

export default function BultenOnizlemeDetayPage() {
  const params = useParams<{ id: string }>();
  const [item, setItem] = useState<Bulten | null | undefined>(undefined);
  const [items, setItems] = useState<Icerik[]>([]);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const found = readBultenler().find((record) => record.id === params.id) ?? null;
      setItem(found);
      setItems(found ? readIcerikler().filter((entry) => entry.bultenId === found.id && entry.yayinda) : []);
    });
    return () => cancelAnimationFrame(frame);
  }, [params.id]);

  if (item === undefined) return <AdminShell>{null}</AdminShell>;
  if (item === null) {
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

  const videos = items.filter((entry) => entry.tur === "video").length;
  const files = items.filter((entry) => entry.tur === "dosya").length;

  return (
    <AdminShell>
      <div className="fav-page">
        <Link className="fav-back" href="/admin/bulten-onizleme"><Icon name="back" size={16} />Önizlemeye dön</Link>
        <section className="preview-hero">
          <span className="preview-kicker">Özel içerik</span>
          <h1>{item.baslik}</h1>
          <p>Hoş geldiniz — içeriklere tam erişiminiz var.</p>
          {item.aciklama.trim() && <p>{item.aciklama}</p>}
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
                <article className={`fav-card preview-card${entry.genislik === "tam" ? " wide" : ""}`} key={entry.id}>
                  {entry.tur === "video" && video ? (
                    <div className="preview-media"><iframe src={`https://www.youtube.com/embed/${video}`} title={entry.baslik} allowFullScreen /></div>
                  ) : (
                    <div className="preview-media empty"><Icon name={entry.tur === "dosya" ? "file" : "play"} size={28} /></div>
                  )}
                  <div className="preview-body">
                    <span className="user-chip">{KIND[entry.tur]}</span>
                    <h2>{entry.baslik}</h2>
                    {entry.aciklama.trim() && <p>{entry.aciklama}</p>}
                  </div>
                  <div className="preview-foot">
                    <span>{entry.yayinTarihi.split(" ")[0]}</span>
                    {entry.tur === "video" && entry.youtubeUrl ? (
                      <a href={entry.youtubeUrl} target="_blank" rel="noopener noreferrer"><Icon name="play" size={14} />İzle</a>
                    ) : entry.tur === "dosya" && entry.dosya ? (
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
