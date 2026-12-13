import type { Metadata } from "next";
import { ServiceDetail } from "../../components/home/ServiceDetail";
import { serviceDetails } from "../../components/home/serviceData";

const service = serviceDetails["istatistiksel-analiz"];

export const metadata: Metadata = {
  title: `${service.name} | eistatistik`,
  description: service.metaDescription,
};

export default function StatisticalAnalysisPage() {
  return <ServiceDetail service={service} />;
}
