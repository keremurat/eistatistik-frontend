import type { Metadata } from "next";
import { ServiceDetail } from "../../components/home/ServiceDetail";
import { serviceDetails } from "../../components/home/serviceData";

const service = serviceDetails["gecerlilik-guvenilirlik"];

export const metadata: Metadata = {
  title: `${service.name} | eistatistik`,
  description: service.metaDescription,
};

export default function ValidityReliabilityPage() {
  return <ServiceDetail service={service} />;
}
