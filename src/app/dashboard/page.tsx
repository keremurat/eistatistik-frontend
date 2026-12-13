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
import { DashAgenda, DashHead, DashStats, DashSummary, DashUpdates, DashWorkList, toDashAgenda, toDashStats, toDashUpdates, toDashWork } from "../components/home/DashboardParts";
import { ResourceStatus } from "../components/ResourceStatus";
import { getDashboard, demoDashboard } from "@/lib/api/dashboard";
import { useResource } from "@/lib/api/useResource";
import { longDayLabel, nowFor, shortDayLabel } from "@/lib/api/dates";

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

const VIEWER = "musteri" as const;

export default function DashboardPage() {
  const [activeService, setActiveService] = useState(0);
  const [showcasePaused, setShowcasePaused] = useState(false);
  const [slideDirection, setSlideDirection] = useState<"next" | "previous">("next");
  const service = showcasedServices[activeService];
  const state = useResource(() => getDashboard(VIEWER), [], { demoInitial: () => demoDashboard(VIEWER) });
  const data = state.data;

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
        {!data ? <ResourceStatus state={state} label="Anasayfa" /> : <>
        <DashHead date={longDayLabel(data.date)} title={<TimeGreeting name="Kerem" />} summary={<DashSummary segments={data.summary} />} action={{ label: "Yeni analiz talebi", href: "/hizmetler", icon: "plus" }} />

        <DashStats label="Günlük hesap özeti" items={toDashStats(data.stats, VIEWER)} />

        <section className="cd-grid">
          <DashAgenda id="cd-today-title" badge={shortDayLabel(data.date)} items={toDashAgenda(data.agenda ?? [], VIEWER)} />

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

        <DashWorkList id="cd-analyses-title" title="Aktif analizler" link={{ label: "Tüm siparişler", href: "/siparislerim" }} items={toDashWork(data.workList ?? [], VIEWER)} />

        <section className="cd-lower">
          {data.learning && <section className="fav-card cd-learning" aria-labelledby="cd-learning-title">
            <span className="fav-mark" style={{ "--fav": "#287a55" } as React.CSSProperties}><Icon name="book" size={20} /></span>
            <div>
              <small>Eğitimim</small>
              <h2 id="cd-learning-title">{data.learning.title}</h2>
              <p>Sonraki ders · {data.learning.nextLesson}</p>
              <div className="cd-progress cd-progress-wide"><i><u style={{ width: `${data.learning.progress}%` }} /></i><small>{data.learning.completedLessons} / {data.learning.totalLessons} ders · %{data.learning.progress}</small></div>
            </div>
            <Link className="orders-create" href="/egitimler">Eğitime devam et <Icon name="arrow" size={15} /></Link>
          </section>}

          <DashUpdates items={toDashUpdates(data.updates, VIEWER, nowFor(VIEWER, "home"))} />
        </section>
        </>}
      </main>
    </div>
    </CustomerSessionGate>
  );
}
