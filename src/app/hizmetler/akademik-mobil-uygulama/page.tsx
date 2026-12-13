import type { Metadata } from "next";
import { ServiceDetail } from "../../components/home/ServiceDetail";
import { serviceDetails } from "../../components/home/serviceData";

const service = serviceDetails["akademik-mobil-uygulama"];

export const metadata: Metadata = {
  title: `${service.name} | eistatistik`,
  description: service.metaDescription,
};

export default function AcademicMobileAppPage() {
  return <ServiceDetail service={service} />;
}
