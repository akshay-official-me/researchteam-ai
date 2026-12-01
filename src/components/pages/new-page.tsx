"use client";
import { PageHeader } from "@/components/kit/primitives";
import { Workbench } from "@/components/workbench";
export function NewPage() {
  return (<><PageHeader title="New research" lede="Give the team a topic and your own sources. Four agents hand work over in plain view; you review before anything is exported." /><Workbench /></>);
}
