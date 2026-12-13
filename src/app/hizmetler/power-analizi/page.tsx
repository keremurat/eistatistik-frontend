import type { Metadata } from "next";
import { ServiceDetail } from "../../components/home/ServiceDetail";
import { serviceDetails } from "../../components/home/serviceData";

const service = serviceDetails["power-analizi"];

export const metadata: Metadata = {
  title: `${service.name} | eistatistik`,
  description: service.metaDescription,
};

export default function PowerAnalysisPage() {
  return <ServiceDetail service={service} />;
}
