"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { EducationIcon } from "../../../egitimler/EducationShell";
import { AdminShell } from "../../AdminShell";
import { demoStaffCourses, listStaffCatalog } from "@/lib/api/coursePurchases";
import { formatTl } from "@/lib/api/education";
import { useResource } from "@/lib/api/useResource";
import { ResourceStatus } from "../../../components/ResourceStatus";

export default function AdminNewEducationPage() {
  return <AdminShell><NewEducationContent /></AdminShell>;
}

export function NewEducationContent({ basePath = "/admin/egitimler" }: { basePath?: string }) {
  const [type, setType] = useState<"self" | "live">("self");
  const [query, setQuery] = useState("");
  const state = useResource(() => listStaffCatalog(), [], { demoInitial: demoStaffCourses });
  const courses = useMemo(() => state.data ?? [], [state.data]);
  const filtered = useMemo(() => courses.filter(course => [course.title, course.description].some(value => value.toLocaleLowerCase("tr").includes(query.toLocaleLowerCase("tr")))), [courses, query]);

  return <div className="education-page admin-education-catalog">
    <header className="education-heading"><div><div className="orders-title"><h1>Yeni Eğitim Satın Al</h1><span className="orders-count">{courses.length} eğitim</span></div></div><Link className="education-secondary" href={`${basePath}/satin-alinan`}>Satın alınan eğitimlere dön</Link></header>
    <nav className="education-view-tabs" aria-label="Eğitim yönetimi görünümü"><Link href={`${basePath}/satin-alinan`}>Satın alınan eğitimler</Link><Link className="active" href={`${basePath}/yeni`}>Yeni eğitim satın al</Link></nav>
    <section className="training-type-switch">
      <button className={type === "self" ? "active" : ""} onClick={() => setType("self")}><span><EducationIcon name="play"/></span><div><strong>Kendi hızında eğitimler</strong><small>Dilediğiniz zaman başlayan, kayıt süresi boyunca erişilebilen eğitimler.</small></div><i>{courses.length} eğitim</i></button>
      <button className={type === "live" ? "active" : ""} onClick={() => setType("live")}><span><EducationIcon name="users"/></span><div><strong>Canlı eğitimler</strong><small>Uzman eğitmenlerle planlanmış çevrim içi dersler.</small></div><i>Yakında</i></button>
    </section>
    {type === "live" ? <section className="catalog-empty"><EducationIcon name="users" size={28}/><h2>Yeni canlı eğitim takvimi hazırlanıyor</h2><p>Programlar yayınlandığında bu alandan müşteri kaydı oluşturabilirsiniz.</p><button>Yeni program oluştur</button></section> : <section className="education-section catalog-section">
      <ResourceStatus state={state} label="Eğitimler" />
      <header><div><h2>Satıştaki eğitimler</h2></div><label className="catalog-search"><EducationIcon name="search" size={17}/><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Eğitim ara"/></label></header>
      <div className="course-catalog-grid">{filtered.map((course, index) => <article key={course.slug}><div className={`catalog-cover cover-${course.tone}`}><span>0{index + 1}</span><strong>{course.title}</strong><small>{course.level}</small></div><div className="catalog-course-body"><div className="catalog-price"><span>Kendi hızında</span><strong>{course.price ? formatTl(course.price) : "—"}</strong></div><h3>{course.title}</h3><p>{course.description}</p><ul><li><EducationIcon name="book" size={15}/>{course.moduleLabel}</li><li><EducationIcon name="clock" size={15}/>{course.durationLabel}</li><li><EducationIcon name="check" size={15}/>{course.accessLabel} erişim</li></ul><Link className={course.viewerState === "owned" ? "owned" : course.viewerState === "payment" ? "payment" : ""} href={`${basePath}/satin-alinan/${course.draftPurchaseCode}`}>{course.viewerState === "owned" ? "Kaydı görüntüle" : course.viewerState === "payment" ? "Ödemeyi tamamla" : "Eğitimi incele"}<EducationIcon name="arrow" size={15}/></Link></div></article>)}</div>
    </section>}
  </div>;
}
