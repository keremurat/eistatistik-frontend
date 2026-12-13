"use client";

import Link from "next/link";
import { useState } from "react";
import { getGmailContactUrl } from "../../lib/contact";
import { HomeCta, HomeFooter, HomeHeader, Icon, useLandingReveal } from "./HomeLanding";
import { ServiceMock } from "./ServiceMock";
import type { ServiceDetailData } from "./serviceData";
import home from "./home.module.css";
import styles from "./service.module.css";

/** Yeni landing dilinde ortak hizmet detay şablonu. İçerik `serviceData.ts` içinden gelir. */
export function ServiceDetail({ service }: { service: ServiceDetailData }) {
  useLandingReveal();
  const sectionCount = service.scopes.length + (service.process ? 1 : 0) + (service.toolkit ? 1 : 0) + (service.deliverables ? 1 : 0);
  const faqOnWhite = (sectionCount - 1) % 2 === 1;
  const columns = (count: number) => (count === 2 || count === 4 ? styles.cols2 : styles.cols3);

  return (
    <div className={home.page}>
      <a className={home.skip} href="#hizmet-icerik">İçeriğe geç</a>
      <HomeHeader />
      <main id="hizmet-icerik">
        <section className={styles.hero} aria-labelledby="hizmet-baslik">
          <div className={styles.heroInner}>
            <div className={styles.heroCopy}>
              <nav className={styles.crumbs} aria-label="Konum">
                <Link href="/">Anasayfa</Link><span aria-hidden="true">/</span><Link href="/#hizmetler">Hizmetler</Link><span aria-hidden="true">/</span><b aria-current="page">{service.name}</b>
              </nav>
              <p className={home.kicker}><span /> {service.eyebrow}</p>
              <h1 id="hizmet-baslik">{service.title} <span>{service.accent}</span></h1>
              <p className={styles.lead}>{service.lead}</p>
              <div className={styles.actions}>
                <Link href="/giris" className={styles.primary}>{service.ctaLabel} <Icon name="arrow" size={18} /></Link>
                <a href="#kapsam" className={styles.secondary}>Kapsamı inceleyin</a>
              </div>
              <ul className={styles.proof}>{service.proof.map((item) => <li key={item}><Icon name="check" size={15} />{item}</li>)}</ul>
            </div>
            <div className={styles.heroVisual}>
              <div className={styles.heroFrame}>
                {service.video ? (
                  <div className={styles.video}>
                    <iframe src={service.video.src} title={service.video.title} loading="lazy" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen />
                  </div>
                ) : (
                  <div className={styles.mockStage}><ServiceMock kind={service.visual} size="hero" /></div>
                )}
              </div>
            </div>
          </div>
        </section>

        <section className={styles.highlights} aria-label={`${service.name} öne çıkanlar`}>
          {service.highlights.map(([mark, title, copy]) => (
            <article key={title} className={home.reveal}><span>{mark}</span><div><h2>{title}</h2><p>{copy}</p></div></article>
          ))}
        </section>

        {service.scopes.map((scope, index) => (
          <section className={`${styles.block} ${index % 2 ? styles.alt : ""}`} id={index === 0 ? "kapsam" : undefined} key={scope.title}>
            <header className={`${home.centerHead} ${home.reveal}`}><p className={home.kicker}><span /> {scope.kicker}</p><h2>{scope.title}</h2><p>{scope.copy}</p></header>
            <div className={`${styles.grid} ${columns(scope.items.length)}`}>
              {scope.items.map((item) => (
                <article className={`${styles.card} ${home.reveal}`} key={item.title}>
                  <div className={styles.cardInner}>
                    {item.mark && <span className={styles.mark}>{item.mark}</span>}
                    <h3>{item.title}</h3>
                    <p>{item.copy}</p>
                    {item.tags && <ul className={styles.tags}>{item.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>}
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))}

        {service.process && (
          <section className={`${styles.block} ${service.scopes.length % 2 ? styles.alt : ""}`} id="surec">
            <div className={styles.processLayout}>
              <header className={`${styles.processIntro} ${home.reveal}`}>
                <p className={home.kicker}><span /> Süreç</p>
                <h2>{service.process.title}</h2>
                <p>{service.process.copy}</p>
                <Link href="/giris" className={styles.textLink}>Çalışmanızı gönderin <Icon name="arrow" size={16} /></Link>
              </header>
              <ol className={styles.steps}>
                {service.process.steps.map(([title, copy], index) => (
                  <li className={home.reveal} key={title}><span>{String(index + 1).padStart(2, "0")}</span><div><h3>{title}</h3><p>{copy}</p></div></li>
                ))}
              </ol>
            </div>
          </section>
        )}

        {service.toolkit && (
          <section className={`${styles.block} ${(service.scopes.length + (service.process ? 1 : 0)) % 2 ? styles.alt : ""}`}>
            <div className={`${styles.toolkit} ${home.reveal}`}>
              <div className={styles.toolkitCopy}>
                <p className={home.kicker}><span /> {service.toolkit.kicker}</p>
                <h2>{service.toolkit.title}</h2>
                <p>{service.toolkit.copy}</p>
              </div>
              <div className={styles.toolkitGroups}>
                {service.toolkit.groups.map((group) => (
                  <div key={group.title}><h3>{group.title}</h3><ul>{group.items.map((item) => <li key={item}>{item}</li>)}</ul></div>
                ))}
              </div>
            </div>
          </section>
        )}

        {service.deliverables && (
          <section className={`${styles.block} ${(service.scopes.length + (service.process ? 1 : 0) + (service.toolkit ? 1 : 0)) % 2 ? styles.alt : ""}`}>
            <header className={`${home.centerHead} ${home.reveal}`}><p className={home.kicker}><span /> Teslim paketi</p><h2>{service.deliverables.title}</h2><p>{service.deliverables.copy}</p></header>
            <div className={`${styles.grid} ${styles.cols4}`}>
              {service.deliverables.items.map((item) => (
                <article className={`${styles.card} ${home.reveal}`} key={item.title}>
                  <div className={styles.cardInner}><small className={styles.format}>{item.format}</small><h3>{item.title}</h3><p>{item.copy}</p></div>
                </article>
              ))}
            </div>
          </section>
        )}

        <FaqBlock title={service.faqTitle} copy={service.faqCopy} contactSubject={service.contactSubject} faqs={service.faqs} onWhite={faqOnWhite} />

        <HomeCta title={service.cta.title} copy={service.cta.copy} label={service.cta.label} />
      </main>
      <HomeFooter />
    </div>
  );
}

/** Yeni landing dilinde SSS bölümü; hizmet ve eğitim sayfalarında ortaktır. */
export function FaqBlock({ title, copy, contactSubject, faqs, onWhite = false, id = "sss" }: { title: string; copy: string; contactSubject?: string; faqs: ReadonlyArray<readonly [string, string]>; onWhite?: boolean; id?: string }) {
  const [openFaq, setOpenFaq] = useState(0);
  return (
    <section className={`${home.faq} ${onWhite ? styles.faqWhite : ""}`} id={id}>
      <header className={`${home.centerHead} ${home.reveal}`}>
        <p className={home.kicker}><span /> Sık sorulanlar</p>
        <h2>{title}</h2>
        <p>{copy} <a className={styles.mail} href={getGmailContactUrl(contactSubject)} target="_blank" rel="noopener noreferrer">info@eistatistik.com</a></p>
      </header>
      <div className={home.faqList}>
        {faqs.map(([question, answer], index) => {
          const open = openFaq === index;
          return (
            <article className={`${home.faqItem} ${open ? home.faqOpen : ""}`} key={question}>
              <button type="button" aria-expanded={open} aria-controls={`${id}-${index}`} onClick={() => setOpenFaq(open ? -1 : index)}><span>{question}</span><i aria-hidden="true">{open ? "−" : "+"}</i></button>
              <div className={home.faqPanel} id={`${id}-${index}`}><p className={styles.answer}>{answer}</p></div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
