"use client";

import { useParams } from "next/navigation";
import { IcerikDetail } from "../../bultenler/IcerikForm";

export default function IcerikDetayPage() {
  const params = useParams<{ id: string }>();
  return <IcerikDetail id={params.id} />;
}
