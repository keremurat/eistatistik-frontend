"use client";

import { useEffect, useMemo, useState } from "react";
import { AdminShell } from "../AdminShell";
import { Sablon, readSablonlar } from "../analiz-sablonlari/data";
import { MenuIcon, type MenuIconName } from "../../components/MenuIcon";

const ICONS = {
  play: "play",
  file: "file",
  layout: "layout",
} as const satisfies Record<string, MenuIconName>;

function Icon({ name, size = 16 }: { name: keyof typeof ICONS; size?: number }) {
  return (
    <MenuIcon name={ICONS[name]} size={size} />
  );
}

function youtubeId(url: string) {
  return url.match(/(?:v=|youtu\.be\/|embed\/)([a-zA-Z0-9_-]{11})/)?.[1] ?? "";
}

function kind(item: Sablon) {
  if (item.videoUrl) return "Video";
  if (item.dosya) return "Belge";
  return "Şablon";
}

export default function SablonGorunumuPage() {
  const [rows, setRows] = useState<Sablon[]>([]);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const frame = requestAnimationFrame(() => setRows(readSablonlar().filter((item) => item.yayinda)));
    return () => cancelAnimationFrame(frame);
  }, []);

  const visible = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase("tr-TR");
    if (!needle) return rows;
    return rows.filter((item) => `${item.baslik} ${item.aciklama}`.toLocaleLowerCase("tr-TR").includes(needle));
  }, [rows, query]);

  return (
    <AdminShell>
      <div className="fav-page">
        <header className="fav-head">
          <div>
            <h1>Şablon görünümü <span>{rows.length}</span></h1>
            
          </div>
        </header>

        <section className="fav-card" aria-label="Şablon araması">
          <label className="fav-search">
            <MenuIcon name="search" size={18} />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Başlık veya açıklamada ara" aria-label="Şablon görünümünde ara" />
          </label>
        </section>

        {visible.length === 0 ? (
          <section className="fav-card">
            <div className="fav-empty">
              <strong>{rows.length === 0 ? "Henüz şablon eklenmemiş" : "Eşleşen şablon yok"}</strong>
              <p>{rows.length === 0 ? "Yönetim ekibi şablon eklediğinde burada görünecek." : "Aramayı değiştirin."}</p>
            </div>
          </section>
        ) : (
          <div className="preview-grid">
            {visible.map((item) => {
              const video = youtubeId(item.videoUrl);
              return (
                <article className="fav-card preview-card" key={item.id}>
                  {video ? (
                    <div className="preview-media"><iframe src={`https://www.youtube.com/embed/${video}`} title={item.baslik} allowFullScreen /></div>
                  ) : (
                    <div className="preview-media empty"><Icon name={item.dosya ? "file" : "layout"} size={28} /></div>
                  )}
                  <div className="preview-body">
                    <span className="user-chip">{kind(item)}</span>
                    <h2>{item.baslik}</h2>
                    {item.aciklama.trim() && <p>{item.aciklama}</p>}
                  </div>
                  <div className="preview-foot">
                    <span>Sıra {item.sira}</span>
                    <span className="preview-actions">
                      {item.videoUrl && <a href={item.videoUrl} target="_blank" rel="noopener noreferrer"><Icon name="play" size={14} />İzle</a>}
                      {item.dosya && <span className="preview-action"><Icon name="file" size={14} />İndir</span>}
                    </span>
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
