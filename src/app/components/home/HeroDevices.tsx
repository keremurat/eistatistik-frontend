"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import s from "./heroDevices.module.css";

/*
 * Landing hero cihaz sahnesi (design.md §8.2): sağda masaüstü monitör (sipariş detayı), solda açılı telefon (analizörle
 * yazışma). Sahne sırayla öne geçen cihazı değiştirir; telefon öne/arkaya geçerken yandan kavis çizer, böylece cihazlar
 * birbirinin içinden geçmez. Kişisel/gerçek hesap verisi yoktur; tüm içerik temsilîdir.
 */

type Section = "overview" | "files" | "report" | "meetings";
type Front = "screen" | "phone";

const beats: { front: Front; section: Section }[] = [
  { front: "screen", section: "overview" },
  { front: "screen", section: "files" },
  { front: "phone", section: "files" },
  { front: "phone", section: "report" },
  { front: "screen", section: "report" },
  { front: "screen", section: "meetings" },
];

const menu: { key: Section | "messages" | "payment"; label: string; icon: SvgName; badge?: string }[] = [
  { key: "overview", label: "Genel bakış", icon: "home" },
  { key: "files", label: "Sipariş dosyaları", icon: "file" },
  { key: "payment", label: "Ödeme", icon: "card" },
  { key: "messages", label: "Yazışmalar", icon: "message", badge: "2" },
  { key: "report", label: "Teslimatlar", icon: "download" },
  { key: "meetings", label: "Görüşmeler", icon: "video" },
];

const steps = [
  ["Talep alındı", "23 Tem", "done"],
  ["Teklif onaylandı", "23 Tem", "done"],
  ["Ödeme", "24 Tem", "done"],
  ["Analiz", "Sürüyor", "now"],
  ["Teslim", "26 Tem", ""],
] as const;

type Chat =
  | { kind: "expert" | "you"; time: string; text: string }
  | { kind: "file"; time: string; name: string; size: string };

const chat: Chat[] = [
  { kind: "expert", time: "10:02", text: "Merhaba, veri setinizi inceledim. Hipotezleriniz için bağımsız örneklem t testi uygun." },
  { kind: "you", time: "10:05", text: "Harika! Ölçek puanlarını da ekleyebilir miyiz?" },
  { kind: "file", time: "10:05", name: "olcek_puanlari.xlsx", size: "248 KB" },
  { kind: "expert", time: "10:09", text: "Elbette, güvenilirlik analizini de rapora ekliyorum." },
  { kind: "expert", time: "10:11", text: "Taslak rapor yarın öğlene kadar hazır olacak." },
];

export function HeroDevices() {
  const [beat, setBeat] = useState(0);
  const [moved, setMoved] = useState(false);
  const [shown, setShown] = useState(chat.length);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let sceneTimer = 0;
    let chatTimer = 0;
    const start = () => {
      window.clearInterval(sceneTimer);
      window.clearInterval(chatTimer);
      sceneTimer = window.setInterval(() => { setMoved(true); setBeat(current => (current + 1) % beats.length); }, 3400);
      // Sohbet: her adımda bir mesaj; sonda iki adım bekler ve baştan başlar.
      chatTimer = window.setInterval(() => setShown(current => (current >= chat.length + 2 ? 1 : current + 1)), 1700);
    };
    const stop = () => { window.clearInterval(sceneTimer); window.clearInterval(chatTimer); };
    const frame = window.requestAnimationFrame(() => setShown(1));
    let visible = false;
    const sync = () => (visible && !document.hidden ? start() : stop());
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    if (rootRef.current) observer.observe(rootRef.current);
    document.addEventListener("visibilitychange", sync);
    return () => {
      window.cancelAnimationFrame(frame);
      stop();
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  const { front, section } = beats[beat];
  const delivered = section === "report" || section === "meetings";
  const thread = chat.slice(0, Math.min(shown, chat.length));
  const typing = shown < chat.length && chat[shown]?.kind === "expert";

  return (
    <div ref={rootRef} className={s.root} data-front={front} data-moved={moved || undefined} aria-hidden="true">
      <div className={s.stage}>
        <div className={s.monitor}>
          <div className={s.monitorFrame}>
            <div className={s.screen}>
              <div className={s.browser}>
                <span className={s.dots}><i /><i /><i /></span>
                <span className={s.url}><Svg name="lock" />app.eistatistik.com/siparislerim/SA260723002</span>
              </div>
              <div className={s.app}>
                <header className={s.topbar}>
                  <Image className={s.logo} src="/Siyah e-istatistik.png" alt="" width={300} height={69} />
                  <nav>
                    <span><Svg name="home" />Genel bakış</span>
                    <span className={s.navOn}><Svg name="orders" />Siparişlerim</span>
                    <span><Svg name="education" />Eğitimlerim</span>
                    <span><Svg name="layers" />Hizmetler</span>
                  </nav>
                  <div className={s.tools}>
                    <span className={s.bell}><Svg name="bell" /><i>2</i></span>
                    <span className={s.avatar}>AY</span>
                  </div>
                </header>
                <div className={s.page}>
                  <section className={s.orderHero}>
                    <span className={s.orderIcon}><Svg name="file" /></span>
                    <div className={s.orderTitle}>
                      <small>SA260723002 · 23 Temmuz 2026</small>
                      <strong>Yüksek lisans tezi veri analizi</strong>
                    </div>
                    <div className={s.orderState}>
                      <span className={delivered ? `${s.pill} ${s.pillDone}` : s.pill}><i />{delivered ? "Teslim edildi" : "Analiz sürüyor"}</span>
                      <span className={s.progress}><b style={{ width: delivered ? "100%" : "68%" }} /></span>
                      <small>{delivered ? "Tamamlandı" : "%68 tamamlandı"}</small>
                    </div>
                  </section>
                  <div className={s.work}>
                    <aside className={s.menu}>
                      <p>Sipariş menüsü</p>
                      {menu.map(item => (
                        <span className={item.key === section ? s.menuOn : undefined} key={item.key}>
                          <Svg name={item.icon} />{item.label}{item.badge && <i>{item.badge}</i>}
                        </span>
                      ))}
                    </aside>
                    <div className={s.panel} key={section}>
                      {section === "overview" && <Overview />}
                      {section === "files" && <Files />}
                      {section === "report" && <Report />}
                      {section === "meetings" && <Meetings />}
                    </div>
                  </div>
                </div>
                <div className={s.toast} data-show={front === "screen" && section === "report" ? "" : undefined}>
                  <span><Svg name="check" /></span>
                  <div><b>Analiz raporunuz teslim edildi</b><small>analiz_raporu.pdf · az önce</small></div>
                </div>
              </div>
              <span className={s.glare} />
            </div>
          </div>
          <span className={s.neck} />
          <span className={s.foot} />
        </div>

        <div className={s.phone}>
          <div className={s.phoneBody}>
            <div className={s.phoneScreen}>
              <div className={s.status}>
                <b>9:41</b>
                <span className={s.island} />
                <span className={s.statusIcons}><Svg name="signal" /><Svg name="wifi" /><span className={s.battery}><i /></span></span>
              </div>
              <header className={s.chatHead}>
                <Svg name="back" />
                <span className={s.chatAvatar}>NY<i /></span>
                <div><b>Naci Yılmaz</b><small>Analizör · çevrim içi</small></div>
                <Svg name="video" />
              </header>
              <div className={s.chatOrder}><Svg name="file" /><span>SA260723002</span><em>{delivered ? "Teslim edildi" : "Analiz sürüyor"}</em></div>
              <div className={s.thread}>
                <span className={s.day}>Bugün</span>
                {thread.map((item, index) => {
                  if (item.kind === "file") return (
                    <div className={`${s.bubble} ${s.you} ${s.fileBubble}`} key={index}>
                      <Image src="/icons/icons8-microsoft-excel-2019-48.png" alt="" width={24} height={24} />
                      <span><b>{item.name}</b><small>{item.size}</small></span>
                    </div>
                  );
                  return (
                    <div className={`${s.bubble} ${item.kind === "you" ? s.you : s.expert}`} key={index}>
                      <p>{item.text}</p>
                      <time>{item.time}{item.kind === "you" && <Svg name="checks" />}</time>
                    </div>
                  );
                })}
                {typing && <div className={`${s.bubble} ${s.expert} ${s.typing}`}><i /><i /><i /></div>}
              </div>
              <div className={s.composer}>
                <Svg name="clip" />
                <span>Mesajınızı yazın…</span>
                <b><Svg name="send" /></b>
              </div>
              <span className={s.homeBar} />
            </div>
            <span className={s.glare} />
          </div>
        </div>
      </div>
    </div>
  );
}

function Overview() {
  return <>
    <div className={s.stats}>
      <div><span className={s.statIcon}><Svg name="calendar" /></span><small>Teslim tarihi</small><b>26 Temmuz</b></div>
      <div><span className={s.statIcon}><Svg name="user" /></span><small>Analizör</small><b>Naci Yılmaz</b></div>
      <div><span className={s.statIcon}><Svg name="file" /></span><small>Dosyalar</small><b>4 dosya</b></div>
    </div>
    <div className={`${s.card} ${s.grow}`}>
      <div className={s.cardHead}><b>Sipariş süreci</b><small>Son güncelleme 10:11</small></div>
      <ol className={s.timeline}>
        {steps.map(([label, when, state]) => (
          <li className={state === "done" ? s.stepDone : state === "now" ? s.stepNow : undefined} key={label}>
            <i>{state === "done" && <Svg name="check" />}</i><b>{label}</b><small>{when}</small>
          </li>
        ))}
      </ol>
    </div>
    <div className={s.next}>
      <span><Svg name="clock" /></span>
      <div><b>Sıradaki adım</b><small>Analizörünüz bulguları raporluyor · tahmini teslim 26 Temmuz</small></div>
    </div>
  </>;
}

function Files() {
  const files = [
    ["/icons/icons8-spss-50.png", "veri_seti.sav", "Siz · 23 Tem · 1,2 MB", ""],
    ["/icons/icons8-microsoft-excel-2019-48.png", "olcek_puanlari.xlsx", "Siz · Bugün · 248 KB", "Yeni"],
    ["/icons/icons8-microsoft-word-2025-48.png", "analiz_plani.docx", "Naci Yılmaz · Bugün · 420 KB", "Uzman"],
  ] as const;
  return <div className={s.card}>
    <div className={s.cardHead}><b>Sipariş dosyaları</b><span className={s.tabs}><em>Tümü · 4</em><span>Benim</span><span>Uzman</span></span></div>
    <div className={s.files}>
      {files.map(([icon, name, meta, tag]) => (
        <div className={s.fileRow} key={name}>
          <Image src={icon} alt="" width={28} height={28} />
          <span><b>{name}</b><small>{meta}</small></span>
          {tag && <em className={tag === "Yeni" ? s.tagNew : s.tagExpert}>{tag}</em>}
          <span className={s.ghost}><Svg name="download" /></span>
        </div>
      ))}
    </div>
    <div className={s.drop}><Svg name="upload" />Dosyaları sürükleyin ya da <b>seçin</b></div>
  </div>;
}

function Report() {
  return <>
    <div className={s.reportFile}>
      <Image src="/icons/icons8-pdf-48.png" alt="" width={30} height={30} />
      <span><b>analiz_raporu.pdf</b><small>Teslim edildi · 26 Tem, 11:40 · 2,4 MB</small></span>
      <em><Svg name="download" />İndir</em>
    </div>
    <div className={`${s.card} ${s.results}`}>
      <div className={s.cardHead}><b>Bağımsız örneklem t testi</b><small>Tablo 4.2</small></div>
      <div className={s.resultBody}>
        <div className={s.resultText}>
          <p>Deney grubunun ortalama puanı kontrol grubundan istatistiksel olarak anlamlı biçimde yüksektir.</p>
          <table>
          <thead><tr><th>Grup</th><th>Ort.</th><th>SS</th></tr></thead>
          <tbody>
            <tr><td>Deney</td><td>3,84</td><td>0,61</td></tr>
            <tr><td>Kontrol</td><td>3,47</td><td>0,72</td></tr>
          </tbody>
          </table>
        </div>
        <div className={s.bars}>
          <span style={{ "--h": "84%" } as React.CSSProperties}><i /></span>
          <span style={{ "--h": "66%" } as React.CSSProperties}><i /></span>
        </div>
      </div>
      <div className={s.stat}><span>t(118) = 2,41</span><span>p = 0,018</span><span>d = 0,52</span><em>Anlamlı fark</em></div>
    </div>
  </>;
}

function Meetings() {
  const days = [["Pzt", "27", true], ["Sal", "28", false], ["Çar", "29", false], ["Per", "30", false], ["Cum", "31", false]] as const;
  return <>
    <div className={s.week}>
      {days.map(([name, day, active]) => <span className={active ? s.dayOn : undefined} key={day}><small>{name}</small><b>{day}</b>{active && <i />}</span>)}
    </div>
    <div className={s.meeting}>
      <span className={s.meetDate}><b>27</b><small>Tem</small></span>
      <div>
        <small>14:00 · 30 dakika · Google Meet</small>
        <b>Bulguların değerlendirilmesi</b>
        <span className={s.people}><i>NY</i><i>AY</i>Naci Yılmaz ile çevrim içi görüşme</span>
      </div>
      <em><Svg name="video" />Katıl</em>
    </div>
    <div className={`${s.meeting} ${s.meetingPast}`}>
      <span className={s.meetDate}><b>23</b><small>Tem</small></span>
      <div>
        <small>11:00 · 20 dakika · Google Meet</small>
        <b>Analiz öncesi değerlendirme</b>
        <span className={s.people}><i>NY</i><i>AY</i>Yöntem ve hipotezler netleştirildi</span>
      </div>
      <em className={s.meetDone}><Svg name="check" />Tamamlandı</em>
    </div>
    <div className={s.next}>
      <span><Svg name="message" /></span>
      <div><b>Görüşme notları</b><small>Görüşme sonrası özet ve sorularınız bu siparişte saklanır.</small></div>
    </div>
  </>;
}

type SvgName = "home" | "orders" | "education" | "layers" | "bell" | "file" | "card" | "message" | "download" | "video"
  | "lock" | "check" | "checks" | "clock" | "calendar" | "user" | "upload" | "back" | "clip" | "send" | "signal" | "wifi";

function Svg({ name }: { name: SvgName }) {
  const paths: Record<SvgName, React.ReactNode> = {
    home: <><path d="m3 11 9-8 9 8" /><path d="M5 10v11h14V10M9 21v-7h6v7" /></>,
    orders: <><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h3" /></>,
    education: <><path d="m2 9 10-5 10 5-10 5z" /><path d="M6 11v5c3 2 9 2 12 0v-5" /></>,
    layers: <><path d="m12 3 9 5-9 5-9-5z" /><path d="m3 13 9 5 9-5" /></>,
    bell: <><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z" /><path d="M10 20a2 2 0 0 0 4 0" /></>,
    file: <><path d="M6 2h8l4 4v16H6z" /><path d="M14 2v5h5" /><path d="M9 13h6M9 17h4" /></>,
    card: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 10h18" /></>,
    message: <><path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z" /><path d="M8 10h8M8 14h5" /></>,
    download: <><path d="M12 4v11" /><path d="m7 11 5 5 5-5" /><path d="M5 20h14" /></>,
    video: <><rect x="3" y="6" width="13" height="12" rx="2" /><path d="m16 10 5-3v10l-5-3" /></>,
    lock: <><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    checks: <><path d="m2 12 4 4 9-9" /><path d="m10 15 1 1 9-9" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
    user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
    upload: <><path d="M12 16V4" /><path d="m7 9 5-5 5 5" /><path d="M5 20h14" /></>,
    back: <path d="m15 5-7 7 7 7" />,
    clip: <path d="m20 11-8.5 8.5a5 5 0 0 1-7-7L13 4a3.5 3.5 0 0 1 5 5l-8.5 8.5a2 2 0 0 1-3-3L14 7" />,
    send: <><path d="M4 12 20 4l-6 16-3-7z" /><path d="m11 13 9-9" /></>,
    signal: <><path d="M5 18v-2M9 18v-5M13 18V9M17 18V5" /></>,
    wifi: <><path d="M2.5 9a14 14 0 0 1 19 0" /><path d="M6 12.5a9 9 0 0 1 12 0" /><path d="M9.5 16a4 4 0 0 1 5 0" /></>,
  };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}
