"use client";

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { blogPosts, formatBlogDate, type BlogBlock, type BlogPost } from "../../blog/posts";
import { HomeCta, HomeFooter, HomeHeader, Icon, InsightCover, useLandingReveal } from "./HomeLanding";
import home from "./home.module.css";
import styles from "./blog.module.css";

const inlinePattern = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)|_(.+?)_/;

/** `**kalın**`, `_italik_` ve `[metin](bağlantı)` işaretlerini React öğelerine çevirir. */
function renderInline(text: string, keyPrefix = "i"): ReactNode[] {
  const nodes: ReactNode[] = [];
  let rest = text;
  let index = 0;
  while (rest) {
    const match = inlinePattern.exec(rest);
    if (!match) { nodes.push(rest); break; }
    if (match.index > 0) nodes.push(rest.slice(0, match.index));
    const key = `${keyPrefix}-${index++}`;
    if (match[1] !== undefined) nodes.push(<strong key={key}>{renderInline(match[1], key)}</strong>);
    else if (match[2] !== undefined) {
      const href = match[3];
      nodes.push(href.startsWith("/")
        ? <Link key={key} href={href}>{renderInline(match[2], key)}</Link>
        : <a key={key} href={href} target="_blank" rel="noopener noreferrer">{renderInline(match[2], key)}</a>);
    } else nodes.push(<em key={key}>{renderInline(match[4], key)}</em>);
    rest = rest.slice(match.index + match[0].length);
  }
  return nodes;
}

function Block({ block, index }: { block: BlogBlock; index: number }) {
  switch (block.type) {
    case "h2": return <h2>{renderInline(block.text)}</h2>;
    case "h3": return <h3>{renderInline(block.text)}</h3>;
    case "quote": return <blockquote>{renderInline(block.text)}</blockquote>;
    case "ul": return <ul>{block.items.map((item, i) => <li key={i}>{renderInline(item)}</li>)}</ul>;
    case "ol": return <ol>{block.items.map((item, i) => <li key={i}>{renderInline(item)}</li>)}</ol>;
    case "refs": return (
      <section className={styles.refs} aria-labelledby={`kaynaklar-${index}`}>
        <h2 id={`kaynaklar-${index}`}>Kaynaklar</h2>
        <ol>{block.items.map((item, i) => <li key={i}>{renderInline(item.replace(/^\[\d+\]\s*/, ""))}</li>)}</ol>
      </section>
    );
    case "img": return (
      <figure className={styles.figure}>
        <div><Image src={block.src} alt={block.alt} width={block.width} height={block.height} sizes="(max-width: 820px) 100vw, 760px" /></div>
        {block.caption && <figcaption>{renderInline(block.caption)}</figcaption>}
      </figure>
    );
    default: return <p>{renderInline(block.text)}</p>;
  }
}

export function BlogArticle({ post }: { post: BlogPost }) {
  useLandingReveal();
  const others = blogPosts.filter((item) => item.slug !== post.slug).slice(0, 3);

  return (
    <div className={home.page}>
      <a className={home.skip} href="#yazi">İçeriğe geç</a>
      <HomeHeader />
      <main id="yazi">
        <article className={styles.article}>
          <header className={styles.head}>
            <nav className={styles.crumbs} aria-label="Konum">
              <Link href="/">Anasayfa</Link><span aria-hidden="true">/</span><Link href="/blog">Blog</Link><span aria-hidden="true">/</span><b aria-current="page">{post.title}</b>
            </nav>
            <span className={styles.category}>{post.category}</span>
            <h1>{post.title}</h1>
            <p className={styles.lead}>{post.summary}</p>
            <div className={styles.meta}>
              <i><Image src="/logo.png" alt="" width={28} height={28} /></i>
              <span><b>eistatistik</b><small><time dateTime={post.date}>{formatBlogDate(post.date)}</time> · {post.readingMinutes} dk okuma</small></span>
            </div>
          </header>
          <div className={styles.cover}><InsightCover kind={post.cover} /></div>
          <div className={styles.body}>
            {post.blocks.map((block, index) => <Block block={block} index={index} key={index} />)}
          </div>
          {post.tags.length > 0 && (
            <ul className={styles.tags} aria-label="Etiketler">{post.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>
          )}
          <div className={styles.back}><Link href="/blog"><Icon name="arrow" size={16} /> Tüm yazılara dön</Link></div>
        </article>

        {others.length > 0 && (
          <section className={`${home.insights} ${styles.more}`} aria-labelledby="diger-yazilar">
            <header className={home.centerHead}><h2 id="diger-yazilar">Diğer yazılar</h2></header>
            <div className={home.insightGrid}>
              {others.map((item) => (
                <Link href={`/blog/${item.slug}`} className={`${home.insightCard} ${home.reveal}`} key={item.slug}>
                  <div className={home.insightCardInner}>
                    <InsightCover kind={item.cover} />
                    <span>{item.category}</span>
                    <h3>{item.title}</h3>
                    <p className={home.blogSummary}>{item.summary}</p>
                    <small className={home.blogReading}><Icon name="clock" size={14} />{formatBlogDate(item.date)} · {item.readingMinutes} dk okuma</small>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        <HomeCta title="Analizinizde uzman desteği mi gerekiyor?" copy="Araştırmanızı paylaşın; yöntemden raporlamaya kadar uzman ekibimiz sizinle birlikte ilerlesin." />
      </main>
      <HomeFooter />
    </div>
  );
}
