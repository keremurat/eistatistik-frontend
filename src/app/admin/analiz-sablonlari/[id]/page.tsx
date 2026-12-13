"use client";

import { useParams } from "next/navigation";
import { SablonDetail } from "../SablonForm";

export default function SablonDetayPage() {
  const params = useParams<{ id: string }>();
  return <SablonDetail id={params.id} />;
}
