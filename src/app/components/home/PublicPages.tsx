"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { GMAIL_CONTACT_URL } from "../../lib/contact";
import type { EduDetail, EduModule } from "../../egitimler/bireysel/modules";
import { HomeCta, HomeFooter, HomeHeader, Icon, useLandingReveal } from "./HomeLanding";
import { FaqBlock } from "./ServiceDetail";
import home from "./home.module.css";
import styles from "./service.module.css";
import pub from "./public.module.css";

function Shell({ children }: { children: React.ReactNode }) {
  useLandingReveal();
  return (
    <div className={home.page}>
      <a className={home.skip} href="#sayfa-icerik">İçeriğe geç</a>
      <HomeHeader />
      <main id="sayfa-icerik">{children}</main>
      <HomeFooter />
    </div>
  );
}

function Crumbs({ items }: { items: ReadonlyArray<readonly [string, string?]> }) {
  return (
    <nav className={styles.crumbs} aria-label="Konum">
      {items.map(([label, href], index) => (
        <span key={label} className={pub.crumb}>
          {index > 0 && <span aria-hidden="true">/</span>}
          {href ? <Link href={href}>{label}</Link> : <b aria-current="page">{label}</b>}
        </span>
      ))}
    </nav>
  );
}

/** Tıklanana kadar iframe yüklemeyen YouTube önizlemesi. */
function VideoFacade({ id, title, start = 0 }: { id: string; title: string; start?: number }) {
  const [playing, setPlaying] = useState(false);
  return (
    <div className={styles.video}>
      {playing ? (
        <iframe src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1${start ? `&start=${start}` : ""}`} title={title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
      ) : (
        <button type="button" className={pub.facade} style={{ backgroundImage: `url(https://i.ytimg.com/vi/${id}/hqdefault.jpg)` }} onClick={() => setPlaying(true)} aria-label={`${title} videosunu oynat`}>
          <span className={pub.play}><Icon name="play" size={26} /></span>
          <span className={pub.facadeLabel}>{title}</span>
        </button>
      )}
    </div>
  );
}

const eduFaqs: Array<[string, string]> = [
  ["Eğitimlere nasıl katılabilirim?", "İlgilendiğiniz modülün içeriğini inceledikten sonra sistem üzerinden talep oluşturabilirsiniz. Kontenjan ve takvim bilgisi talebiniz sonrası sizinle paylaşılır."],
  ["Eğitimler sertifikalı mı?", "Evet. Modülleri başarıyla tamamlayan katılımcılara katılım sertifikası verilir."],
  ["Eğitimler çevrim içi mi yürütülüyor?", "Modüller çevrim içi ve etkileşimli biçimde yürütülür; kayıtlara ve materyallere çalışma alanınızdan erişebilirsiniz."],
  ["Modülleri ayrı ayrı mı almam gerekiyor?", "Dilerseniz tek bir modüle, dilerseniz birbirini tamamlayan modüllere birlikte katılabilirsiniz. İhtiyacınıza göre bir program öneririz."],
  ["Ön bilgi gerektiren modüller var mı?", "Bazı ileri düzey modüller temel istatistik bilgisi gerektirir. Modül içeriğinde önerilen ön koşulları belirtiyoruz."],
];

/** /egitimler/bireysel — modül kataloğu. */
export function EducationCatalog({ modules }: { modules: readonly EduModule[] }) {
  return (
    <Shell>
      <section className={styles.hero} aria-labelledby="egitim-baslik">
        <div className={styles.heroInner}>
          <div className={styles.heroCopy}>
            <Crumbs items={[["Anasayfa", "/"], ["Eğitimler", "/#calisma-bicimleri"], ["Bireysel eğitim"]]} />
            <p className={home.kicker}><span /> Bireysel eğitim</p>
            <h1 id="egitim-baslik">Alanına göre <span>modüler bir eğitim yolculuğu.</span></h1>
            <p className={styles.lead}>İçeriklerimiz alanlarına göre modüler biçimde düzenlendi; her modülün kartına tıklayarak kapsamına ulaşabilirsiniz. Yeni eğitimlerden haberdar olmak için web sitemizi ve sosyal medya hesaplarımızı takipte kalın.</p>
            <div className={styles.actions}>
              <Link href="/giris" className={styles.primary}>Eğitim talebi oluştur <Icon name="arrow" size={18} /></Link>
              <a href="#moduller" className={styles.secondary}>Modülleri gör</a>
            </div>
            <ul className={styles.proof}>{[`${modules.length} eğitim modülü`, "Sertifikalı programlar", "Uzman eğitmenler"].map((item) => <li key={item}><Icon name="check" size={15} />{item}</li>)}</ul>
          </div>
          <div className={styles.heroVisual}><div className={styles.heroFrame}><VideoFacade id="SBU7TrPvlyA" title="İlk Şarkımız · eistatistik" start={1} /></div></div>
        </div>
      </section>

      <section className={styles.highlights} aria-label="Eğitim özellikleri">
        {[["01", "Modüler içerik", "İhtiyacınıza göre tek modül veya program"], ["02", "Sertifikalı katılım", "Tamamlanan modüller için katılım belgesi"], ["03", "Uzman eğitmen", "Alanında deneyimli hocalarla çevrim içi ders"]].map(([mark, title, copy]) => (
          <article key={title} className={home.reveal}><span>{mark}</span><div><h2>{title}</h2><p>{copy}</p></div></article>
        ))}
      </section>

      <section className={`${styles.block} ${styles.alt}`} id="moduller">
        <header className={`${home.centerHead} ${home.reveal}`}><p className={home.kicker}><span /> Eğitim modülleri</p><h2>Temel istatistikten bilimsel yazıma.</h2><p>Temel istatistikten ileri modellemeye, nitel araştırmadan bilimsel yazıma kadar tüm programlar tek katalogda.</p></header>
        <div className={`${styles.grid} ${pub.modules}`}>
          {modules.map((courseModule) => (
            <article className={`${styles.card} ${home.reveal}`} key={courseModule.slug}>
              <Link href={`/egitimler/bireysel/${courseModule.slug}`} className={pub.moduleLink}>
                <div className={pub.cover}>
                  <Image src={courseModule.img} alt="" fill sizes="(max-width:640px) 100vw, (max-width:1024px) 50vw, 25vw" />
                  <span>{courseModule.tag}</span>
                </div>
                <div className={pub.moduleBody}>
                  <h3>{courseModule.title}</h3>
                  <div className={pub.meta}><span><Icon name="check" size={14} />Sertifikalı</span><span><Icon name="clock" size={14} />{courseModule.days}</span></div>
                </div>
              </Link>
            </article>
          ))}
        </div>
      </section>

      <FaqBlock title="Eğitimler hakkında merak ettikleriniz." copy="Programlar, takvim veya kapsam hakkında sorularınız için bize ulaşın." contactSubject="Bireysel Eğitim" faqs={eduFaqs} onWhite />
      <HomeCta title="Size uygun modülle yolculuğa başlayın." copy="İlgilendiğiniz modülleri seçin; uygun program ve takvimi birlikte planlayalım." label="Eğitim talebi oluştur" />
    </Shell>
  );
}

type DetailTab = "content" | "faq" | "gallery";

/** /egitimler/bireysel/[slug] — modül detayı. */
export function EducationModuleDetail({ courseModule, detail }: { courseModule: EduModule; detail: EduDetail }) {
  const [tab, setTab] = useState<DetailTab>("content");
  const facts: Array<[string, string]> = [["Kontenjan", detail.kontenjan], ["Süre", courseModule.days], ["Sertifika", detail.sertifika], ["Seviye", detail.level]];
  const tabs: Array<[DetailTab, string]> = [["content", "İçerik ve materyaller"], ["faq", "Sık sorulanlar"], ["gallery", "Galeri"]];

  return (
    <Shell>
      <section className={styles.hero} aria-labelledby="modul-baslik">
        <div className={styles.heroInner}>
          <div className={styles.heroCopy}>
            <Crumbs items={[["Anasayfa", "/"], ["Bireysel eğitim", "/egitimler/bireysel"], [courseModule.tag]]} />
            <p className={home.kicker}><span /> {courseModule.tag} eğitimi</p>
            <h1 id="modul-baslik" className={pub.moduleTitle}>{courseModule.title}</h1>
            <dl className={pub.facts}>
              {facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
            </dl>
            <div className={styles.actions}>
              <Link href="/giris" className={styles.primary}>Katıl / Haber ver <Icon name="arrow" size={18} /></Link>
              <a href="#icerik" className={styles.secondary}>İçeriği inceleyin</a>
            </div>
          </div>
          <div className={styles.heroVisual}>
            <div className={styles.heroFrame}>
              {detail.videoId
                ? <VideoFacade id={detail.videoId} title={courseModule.title} />
                : <div className={pub.banner}><Image src={courseModule.img} alt="" fill sizes="(max-width:1024px) 100vw, 50vw" priority /><span><small>{courseModule.tag} eğitimi</small><strong>{courseModule.title}</strong></span></div>}
            </div>
          </div>
        </div>
      </section>

      <section className={styles.highlights} aria-label="Mentörlük notu">
        <article className={pub.note}><span><Icon name="message" size={20} /></span><div><h2>Eğitim sonrası mentörlük</h2><p>{detail.note}</p></div></article>
      </section>

      <section className={`${styles.block} ${styles.alt}`} id="icerik">
        <div className={pub.tabsWrap}>
          <div className={pub.tabs} role="tablist" aria-label="Eğitim bilgileri">
            {tabs.map(([key, label]) => (
              <button key={key} type="button" role="tab" id={`tab-${key}`} aria-selected={tab === key} aria-controls={`panel-${key}`} className={tab === key ? pub.tabActive : undefined} onClick={() => setTab(key)}>{label}</button>
            ))}
          </div>
          <div className={pub.panel} role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
            {tab === "content" && (
              <div className={pub.columns}>
                <div><h3>Eğitim içeriği</h3><ul className={pub.checks}>{detail.content.map((item) => <li key={item}><Icon name="check" size={15} />{item}</li>)}</ul></div>
                <div><h3>Eğitim materyalleri</h3><ul className={pub.checks}>{detail.materials.map((item) => <li key={item}><Icon name="check" size={15} />{item}</li>)}</ul></div>
              </div>
            )}
            {tab === "faq" && (
              <dl className={pub.qa}>{detail.faqs.map(([question, answer]) => <div key={question}><dt>{question}</dt><dd>{answer}</dd></div>)}</dl>
            )}
            {tab === "gallery" && (
              <div className={pub.gallery}>
                {detail.gallery.map((code, index) => (
                  <a key={code} href={`https://www.instagram.com/p/${code}/`} target="_blank" rel="noopener noreferrer">
                    <span><Icon name="play" size={18} /></span><strong>Eğitimden kare {index + 1}</strong><small>Instagram’da görüntüleyin</small>
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <HomeCta title="Bu eğitimde yerinizi ayırtın." copy="Kontenjan ile sınırlıdır. Eğitim talebi oluşturun; uygun program ve takvimi sizinle birlikte planlayalım." label="Eğitim talebi oluştur" />
    </Shell>
  );
}

export type InvitedReference = { name: string; logo?: string };

/** /neler-yaptik/davetli-konusmalar — kurum ve platform listesi. */
export function InvitedTalks({ references }: { references: readonly InvitedReference[] }) {
  return (
    <Shell>
      <section className={`${styles.hero} ${pub.centerHero}`} aria-labelledby="davet-baslik">
        <header className={home.centerHead}>
          <Crumbs items={[["Anasayfa", "/"], ["Davetli konuşmalar"]]} />
          <p className={home.kicker}><span /> Neler yaptık?</p>
          <h1 id="davet-baslik" className={pub.centerTitle}>Davetli <span>konuşmalar</span></h1>
          <p>Bugüne kadar birçok kurum, kuruluş ve platformda istatistik alanına yönelik bilgi ve deneyimlerimizi aktardık.</p>
        </header>
        <ul className={`${styles.proof} ${pub.centerProof}`}>{[`${references.length}+ kurum ve platform`, "Kongre ve konferanslar", "Ulusal medya"].map((item) => <li key={item}><Icon name="check" size={15} />{item}</li>)}</ul>
      </section>
      <section className={`${styles.block} ${styles.alt}`}>
        <div className={`${styles.grid} ${pub.logos}`}>
          {references.map((reference) => (
            <article className={`${styles.card} ${home.reveal}`} key={reference.name}>
              <div className={pub.logoCard}>
                <div className={pub.plate}>
                  {reference.logo
                    ? <Image src={reference.logo} alt={reference.name} fill sizes="(max-width:640px) 50vw, (max-width:1024px) 33vw, 20vw" />
                    : <span className={pub.monogram} aria-hidden="true">{reference.name.split(/\s+/).slice(0, 2).map((word) => word[0]).join("").toLocaleUpperCase("tr")}</span>}
                </div>
                <p>{reference.name}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
      <HomeCta title="Etkinliğinizde bizi konuk edin." copy="Kurumunuz, kongreniz veya platformunuz için istatistik odaklı bir sunum planlayalım." label="Bize ulaşın" href={GMAIL_CONTACT_URL} />
    </Shell>
  );
}
