"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ProfileMenu } from "../components/ProfileMenu";
import { NotificationMenu } from "../components/NotificationMenu";
import { BrandLogo } from "../components/BrandLogo";
import { WorkspaceNav } from "../components/WorkspaceNav";
import { TimeGreeting } from "../components/TimeGreeting";
import { CustomerSessionGate } from "../components/CustomerSessionGate";
import { ServiceMock, type ServiceMockKind } from "../components/home/ServiceMock";

type IconName = "arrow" | "bell" | "book" | "calendar" | "check" | "chevron" | "clock" | "file" | "home" | "message" | "plus" | "search" | "spark";

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, React.ReactNode> = {
    arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
    book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H11v16H6.5A2.5 2.5 0 0 0 4 21.5z" /><path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H13v16h4.5a2.5 2.5 0 0 1 2.5 2.5z" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    chevron: <path d="m9 18 6-6-6-6" />,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    file: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M8 13h8M8 17h5" /></>,
    home: <><path d="m3 11 9-8 9 8" /><path d="M5 10v11h14V10M9 21v-7h6v7" /></>,
    message: <path d="M21 12a8 8 0 0 1-9 8 9 9 0 0 1-4-.9L3 21l1.9-5A9 9 0 1 1 21 12Z" />,
    plus: <path d="M12 5v14M5 12h14" />,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    spark: <><path d="m12 3 1.4 4.1L17.5 8.5l-4.1 1.4L12 14l-1.4-4.1-4.1-1.4 4.1-1.4z" /><path d="m19 15 .7 2.3L22 18l-2.3.7L19 21l-.7-2.3L16 18l2.3-.7z" /></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

const showcasedServices: Array<{ id: string; title: string; description: string; mock: ServiceMockKind }> = [
  { id: "statistical-analysis", title: "İstatistiksel veri analizi", description: "Tez, makale ve araştırma verilerinizi akademik standartlarda analiz edip raporluyoruz.", mock: "analysis" },
  { id: "power-analysis", title: "Power ve örneklem analizi", description: "Çalışmanız için gerekli örneklem büyüklüğünü ve istatistiksel gücü belirliyoruz.", mock: "power" },
  { id: "mentoring", title: "Online mentörlük", description: "Akademik ve istatistiksel sürecinizi uzmanınızla birebir görüşmelerle ilerletin.", mock: "mentor" },
  { id: "graphical-abstract", title: "Graphical abstract", description: "Araştırmanızın yöntemini ve bulgularını yayın kalitesinde görsel anlatıma dönüştürün.", mock: "figure" },
  { id: "proforma-invoice", title: "Proforma fatura", description: "Kurum, proje ve bütçe onay süreçleriniz için proforma fatura talep edin.", mock: "proforma" },
  { id: "academic-mobile-app", title: "Akademik mobil uygulama", description: "Araştırma projenize özel mobil uygulama kapsamını birlikte oluşturalım.", mock: "app" },
];

const analyses = [
  { code: "SA260723002", name: "Yüksek lisans tezi veri analizi", status: "Görüşme bugün", tone: "blue", next: "14:30 · Google Meet", progress: 82, href: "/siparislerim" },
  { code: "SA260721001", name: "Regresyon analizi ve raporlama", status: "Analiz hazırlanıyor", tone: "blue", next: "Tahmini teslim · 29 Temmuz", progress: 58, href: "/siparislerim" },
  { code: "DS260723008", name: "Güç analizi danışmanlığı", status: "Onayınız bekleniyor", tone: "amber", next: "Ücret teklifini inceleyin", progress: 24, href: "/siparislerim/DS260723008" },
];

const agenda = [
  { time: "14:30", sub: "45 dk.", tone: "blue", type: "Görüşme", title: "Ek analiz değerlendirmesi", copy: "Yüksek lisans tezi veri analizi", meta: ["Google Meet", "Naci Murat"], action: "Görüşmeye katıl", href: "/siparislerim", primary: true },
  { time: "Bugün", sub: "23:59", tone: "amber", type: "Onay bekliyor", title: "Ücret teklifini inceleyin", copy: "Güç analizi danışmanlığı · DS260723008", meta: [], action: "Teklifi incele", href: "/siparislerim/DS260723008", primary: false },
  { time: "Yeni", sub: "09:18", tone: "neutral", type: "Uzman mesajı", title: "Veri dosyanız incelendi", copy: "Uzmanınız kısa bir açıklama ekledi.", meta: [], action: "Mesajı aç", href: "/siparislerim", primary: false },
] as const;

const updates = [
  { icon: "file", title: "Raporunuza yeni dosya eklendi", meta: "Regresyon analizi · 18 dakika önce" },
  { icon: "calendar", title: "Görüşmeniz planlandı", meta: "24 Temmuz, 14:30 · Dün" },
  { icon: "message", title: "Uzmanınız mesaj gönderdi", meta: "Yüksek lisans tezi analizi · Dün" },
] as const;

export default function DashboardPage() {
  const [activeService, setActiveService] = useState(0);
  const [showcasePaused, setShowcasePaused] = useState(false);
  const [slideDirection, setSlideDirection] = useState<"next" | "previous">("next");
  const service = showcasedServices[activeService];

  useEffect(() => {
    if (showcasePaused) return;
    const rotation = window.setInterval(() => {
      setSlideDirection("next");
      setActiveService((current) => (current + 1) % showcasedServices.length);
    }, 5500);
    return () => window.clearInterval(rotation);
  }, [showcasePaused]);

  const showPreviousService = () => {
    setSlideDirection("previous");
    setActiveService((current) => (current - 1 + showcasedServices.length) % showcasedServices.length);
  };

  const showNextService = () => {
    setSlideDirection("next");
    setActiveService((current) => (current + 1) % showcasedServices.length);
  };

  const selectShowcaseService = (index: number) => {
    if (index === activeService) return;
    setSlideDirection(index > activeService ? "next" : "previous");
    setActiveService(index);
  };

  return (
    <CustomerSessionGate>
    <div className="app-shell customer-shell">
      <a className="skip-link" href="#main-content">İçeriğe geç</a>
      <header className="topbar">
        <BrandLogo />
        <WorkspaceNav kind="customer" />
        <div className="top-actions">
          <a className="istabot-link" href="https://www.istabot.com/" target="_blank" rel="noopener noreferrer" aria-label="İstabot web sitesini yeni sekmede aç">
            <Image src="/istabot-header.png" alt="İstabot" width={1226} height={404} />
          </a>
          <NotificationMenu role="musteri" />
          <ProfileMenu />
        </div>
      </header>

      <main id="main-content" className="dashboard cd-page">
        <header className="fav-head cd-head">
          <div>
            <p className="cd-date">Cuma, 24 Temmuz 2026</p>
            <h1><TimeGreeting name="Kerem" /></h1>
            <p>Bugün <strong>14:30’da bir görüşmeniz</strong> var. Bir teklif de onayınızı bekliyor.</p>
          </div>
          <Link className="orders-create" href="/hizmetler"><Icon name="plus" size={18} />Yeni analiz talebi</Link>
        </header>

        <section className="cd-stats" aria-label="Günlük hesap özeti">
          <Link className="fav-card cd-stat" href="/siparislerim"><span className="fav-mark"><Icon name="file" size={19} /></span><span><strong>3</strong><small>Aktif analiz</small></span><Icon name="chevron" size={16} /></Link>
          <Link className="fav-card cd-stat" href="/siparislerim/DS260723008" style={{ "--fav": "#b66d2e" } as React.CSSProperties}><span className="fav-mark"><Icon name="clock" size={19} /></span><span><strong>1</strong><small>Bekleyen işlem</small></span><Icon name="chevron" size={16} /></Link>
          <Link className="fav-card cd-stat" href="/siparislerim" style={{ "--fav": "#287a55" } as React.CSSProperties}><span className="fav-mark"><Icon name="calendar" size={19} /></span><span><strong>2</strong><small>Yaklaşan görüşme</small></span><Icon name="chevron" size={16} /></Link>
        </section>

        <section className="cd-grid">
          <section className="fav-card cd-today" aria-labelledby="cd-today-title">
            <header className="cd-card-head"><h2 id="cd-today-title">Bugün</h2><span className="fav-count">24 Tem</span></header>
            <ol className="cd-agenda">
              {agenda.map((item) => (
                <li key={item.title} className={`cd-tone-${item.tone}`}>
                  <div className="cd-agenda-time"><strong>{item.time}</strong><small>{item.sub}</small></div>
                  <div className="cd-agenda-body">
                    <span className="cd-chip">{item.type}</span>
                    <h3>{item.title}</h3>
                    <p>{item.copy}</p>
                    {item.meta.length > 0 && <div className="cd-agenda-meta">{item.meta.map((meta) => <span key={meta}>{meta}</span>)}</div>}
                  </div>
                  <Link className={item.primary ? "orders-create cd-action" : "cd-action cd-action-quiet"} href={item.href}>{item.action} <Icon name="arrow" size={15} /></Link>
                </li>
              ))}
            </ol>
          </section>

          <section
            className="fav-card cd-services"
            aria-roledescription="carousel"
            aria-labelledby="cd-services-title"
            onMouseEnter={() => setShowcasePaused(true)}
            onMouseLeave={() => setShowcasePaused(false)}
            onFocus={() => setShowcasePaused(true)}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setShowcasePaused(false);
            }}
          >
            <header className="cd-card-head">
              <h2 id="cd-services-title">Hizmetlerimiz</h2>
              <div className="cd-nav">
                <button type="button" onClick={showPreviousService} aria-label="Önceki hizmet"><Icon name="chevron" size={16} /></button>
                <button type="button" onClick={showNextService} aria-label="Sonraki hizmet"><Icon name="chevron" size={16} /></button>
              </div>
            </header>
            <article className={`cd-service slide-${slideDirection}`} key={service.id} aria-live="polite">
              <div className="cd-service-visual"><ServiceMock kind={service.mock} /></div>
              <h3>{service.title}</h3>
              <p>{service.description}</p>
              <Link className="cd-service-link" href={`/yeni-analiz-talebi?service=${service.id}`}>Talep oluştur <Icon name="arrow" size={15} /></Link>
            </article>
            <footer className="cd-service-foot">
              <div className="cd-dots" aria-label="Hizmet seçimi">
                {showcasedServices.map((item, index) => (
                  <button
                    type="button"
                    key={item.id}
                    className={index === activeService ? "active" : ""}
                    onClick={() => selectShowcaseService(index)}
                    aria-label={`${index + 1}. hizmet: ${item.title}`}
                    aria-current={index === activeService ? "true" : undefined}
                  />
                ))}
              </div>
              <span>{activeService + 1} / {showcasedServices.length}</span>
            </footer>
          </section>
        </section>

        <section className="fav-card cd-analyses" aria-labelledby="cd-analyses-title">
          <header className="cd-card-head"><h2 id="cd-analyses-title">Aktif analizler</h2><Link className="cd-text-link" href="/siparislerim">Tüm siparişler <Icon name="arrow" size={15} /></Link></header>
          <ul className="fav-list cd-analysis-list">
            {analyses.map((item) => (
              <li key={item.code}>
                <Link href={item.href}>
                  <span className="fav-mark"><Icon name="file" size={18} /></span>
                  <span className="fav-copy"><strong>{item.name}</strong><small>{item.code}</small></span>
                  <span className={`cd-status cd-tone-${item.tone}`}><span className="cd-chip">{item.status}</span><small>{item.next}</small></span>
                  <span className="cd-progress" aria-label={`İlerleme %${item.progress}`}><i><u style={{ width: `${item.progress}%` }} /></i><small>%{item.progress}</small></span>
                  <Icon name="chevron" size={16} />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="cd-lower">
          <section className="fav-card cd-learning" aria-labelledby="cd-learning-title">
            <span className="fav-mark" style={{ "--fav": "#287a55" } as React.CSSProperties}><Icon name="book" size={20} /></span>
            <div>
              <small>Eğitimim</small>
              <h2 id="cd-learning-title">SPSS ile uygulamalı veri analizi</h2>
              <p>Sonraki ders · Çoklu regresyon ve model kontrolü</p>
              <div className="cd-progress cd-progress-wide"><i><u style={{ width: "64%" }} /></i><small>8 / 12 ders · %64</small></div>
            </div>
            <Link className="orders-create" href="/egitimler">Eğitime devam et <Icon name="arrow" size={15} /></Link>
          </section>

          <section className="fav-card cd-updates" aria-labelledby="cd-updates-title">
            <header className="cd-card-head"><h2 id="cd-updates-title">Son güncellemeler</h2><button type="button" className="cd-text-link">Tümünü okundu işaretle</button></header>
            <ul className="fav-list">
              {updates.map((item) => (
                <li key={item.title}><Link href="/siparislerim"><span className="fav-mark"><Icon name={item.icon} size={17} /></span><span className="fav-copy"><strong>{item.title}</strong><small>{item.meta}</small></span><Icon name="chevron" size={16} /></Link></li>
              ))}
            </ul>
          </section>
        </section>
      </main>
    </div>
    </CustomerSessionGate>
  );
}
