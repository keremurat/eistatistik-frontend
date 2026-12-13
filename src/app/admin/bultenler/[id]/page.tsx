"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { AdminShell } from "../../AdminShell";
import { Bulten, Icerik, readBultenler, readIcerikler, writeIcerikler } from "../data";
import { MenuIcon, type MenuIconName } from "../../../components/MenuIcon";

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

const KIND: Record<Icerik["tur"], string> = { video: "Video", dosya: "Dosya", metin: "Metin" };

export default function BultenDetayPage() {
  const params = useParams<{ id: string }>();
  const [item, setItem] = useState<Bulten | null | undefined>(undefined);
  const [items, setItems] = useState<Icerik[]>([]);
  const [confirming, setConfirming] = useState<string | null>(null);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const found = readBultenler().find((record) => record.id === params.id) ?? null;
      setItem(found);
      setItems(found ? readIcerikler().filter((entry) => entry.bultenId === found.id) : []);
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
            <Link className="orders-create" href="/admin/bultenler">Listeye dön</Link>
          </div>
        </div>
      </AdminShell>
    );
  }

  return (
    <AdminShell>
      <div className="fav-page">
        <Link className="fav-back" href="/admin/bultenler"><Icon name="back" size={16} />Bültenlere dön</Link>
        <header className="fav-head">
          <div>
            <h1>{item.baslik}</h1>
            <p>{items.length} içerik · {item.yayinTarihi}</p>
          </div>
          <Link className="orders-create" href={`/admin/bultenler/duzenle?id=${item.id}`}>Düzenle</Link>
        </header>

        <section className="fav-card stype-section">
          <header>
            <span className="fav-mark"><Icon name="news" /></span>
            <h2>Bülten</h2>
            <span className={`stype-status ${item.yayinda ? "aktif" : "pasif"}`}>{item.yayinda ? "Yayında" : "Taslak"}</span>
          </header>
          <p className="llist-empty">{item.aciklama.trim() || "Açıklama eklenmedi."}</p>
        </section>

        <section className="fav-card" aria-label="Bülten içerikleri">
          {items.length === 0 ? (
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
                      <span className="fav-copy"><strong>{content.baslik}</strong><small>Bu işlem geri alınamaz.</small></span>
                      <button className="user-cancel" type="button" onClick={() => setConfirming(null)}>Vazgeç</button>
                      <button className="fav-delete" type="button" onClick={() => { const next = readIcerikler().filter((entry) => entry.id !== content.id); writeIcerikler(next); setItems(next.filter((entry) => entry.bultenId === item.id)); setConfirming(null); }}>Evet, sil</button>
                    </div>
                  ) : (
                    <div className="appt-row">
                      <Link href={`/admin/icerikler/${content.id}`}>
                        <span className="fav-mark"><Icon name="news" size={16} /></span>
                        <span className="fav-copy">
                          <strong>{content.baslik}</strong>
                          <small className="mtpl-snippet">{KIND[content.tur]} · {content.yayinTarihi}</small>
                        </span>
                        <span className={`stype-status ${content.yayinda ? "aktif" : "pasif"}`}>{content.yayinda ? "Yayında" : "Taslak"}</span>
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
