import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EducationModuleDetail } from "../../../components/home/PublicPages";
import { getDetail, getModule, modules } from "../modules";

export function generateStaticParams() {
  return modules.map((courseModule) => ({ slug: courseModule.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const courseModule = getModule(slug);
  return { title: courseModule ? `${courseModule.title} | eistatistik` : "Eğitim | eistatistik" };
}

export default async function ModuleDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const courseModule = getModule(slug);
  if (!courseModule) notFound();
  return <EducationModuleDetail courseModule={courseModule} detail={getDetail(courseModule)} />;
}
