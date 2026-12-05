"use client";
/* eslint-disable react-hooks/set-state-in-effect -- reads the dossier id from the URL once on the client (static export) */
import { useEffect, useState } from "react";
import Link from "next/link";
import { Empty, PageHeader, Skeleton } from "@/components/kit/primitives";
import { Workbench } from "@/components/workbench";
import { useWorkspace } from "@/lib/workspace";

export function DossierPage() {
  const w = useWorkspace();
  const [id, setId] = useState<string | null | undefined>(undefined);
  useEffect(() => { setId(new URLSearchParams(window.location.search).get("id")); }, []);
  const d = id ? w.dossiers.find((x) => x.id === id) : undefined;
  if (id === undefined || !w.ready) return <Skeleton className="h-64 w-full" />;
  if (!d) return <Empty title="Dossier not found" body="It may have been deleted, or the link is from another browser. Dossiers live in this browser only." action={<Link href="/app/library/" className="inline-flex min-h-11 items-center rounded-lg border border-border px-3 text-sm hover:bg-muted">Open the library</Link>} />;
  return (<><PageHeader title={d.topic} lede={`${d.sample ? "Sample dossier (fictional). " : ""}Edit the topic or sources and re-run, review flagged claims, then approve and export.`} /><Workbench dossierId={d.id} /></>);
}
