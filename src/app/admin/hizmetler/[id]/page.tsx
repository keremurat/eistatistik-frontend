"use client";

import { useParams } from "next/navigation";
import { HizmetDetail } from "../HizmetForm";

export default function HizmetDetayPage() {
  const params = useParams<{ id: string }>();
  return <HizmetDetail id={params.id} />;
}
