"use client";

import Link from "next/link";
import { Fragment } from "react";
import { EducationIcon, EducationShell } from "./EducationShell";
import { demoEnrollments, formatLastActivity, listMyEnrollments } from "@/lib/api/education";
import { useResource } from "@/lib/api/useResource";
import { ResourceStatus } from "../components/ResourceStatus";

export default function MyEducationPage() {
  const state = useResource(() => listMyEnrollments(), [], { demoInitial: demoEnrollments });
  const enrollments = state.data ?? [];
  const resume = enrollments.find(item => item.nextLesson);

  return <EducationShell>
    <header className="education-heading">
      <div><div className="orders-title"><h1>Eğitimlerim</h1><span className="orders-count">{enrollments.length} eğitim</span></div></div>
      <Link className="education-primary" href="/egitimler/katalog"><EducationIcon name="book" size={17} />Eğitim kataloğunu aç</Link>
    </header>
    <nav className="education-view-tabs" aria-label="Eğitim görünümü">
      <Link className="active" href="/egitimler">Eğitimlerim <span>{enrollments.length}</span></Link>
      <Link href="/egitimler/katalog">Eğitim kataloğu</Link>
    </nav>
    <ResourceStatus state={state} label="Eğitimler" />
    {resume && <section className="learning-resume">
      <div className="learning-resume-art"><span>{String(resume.progress.completedLessons).padStart(2, "0")}</span><small>{resume.progress.totalLessons} dersten</small></div>
      <div className="learning-resume-copy">
        <p className="eyebrow light">Kaldığınız yerden</p>
        <h2>{resume.course.title}</h2>
        <p>Sonraki ders: {resume.nextLesson?.title}</p>
        <div className="course-progress"><span className={`course-progress-${resume.progress.percent}`} /></div>
        <small>%{resume.progress.percent} tamamlandı{resume.lastStudiedAt ? ` · Son çalışma ${formatLastActivity(resume.lastStudiedAt)}` : ""}</small>
      </div>
      <button>Eğitime devam et <EducationIcon name="arrow" size={16} /></button>
    </section>}
    <section className="education-section">
      <header><div><h2>Tüm eğitimleriniz</h2></div></header>
      <div className="owned-course-grid">
        {enrollments.map(item => <article key={item.code}>
          <div className={`course-cover cover-${item.course.tone}`}><span>{item.course.coverLines.map((line, index) => <Fragment key={line}>{index > 0 && <br />}{line}</Fragment>)}</span><i>{String(item.position).padStart(2, "0")}</i></div>
          <div className="owned-course-body"><span className="course-kind">{item.course.kindLabel}</span><h3>{item.course.title}</h3><p>{item.course.summary}</p><div className="course-progress"><span className={`course-progress-${item.progress.percent}`} /></div><small>{item.progressLabel}</small><button>{item.actionLabel} <EducationIcon name="arrow" size={15} /></button></div>
        </article>)}
      </div>
    </section>
  </EducationShell>;
}
