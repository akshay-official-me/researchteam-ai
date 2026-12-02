"use client";
import { createContext, useContext, useEffect } from "react";

/** Lets a page name the current record, so the shell can show it in the breadcrumb and tab title. */
export const CrumbContext = createContext<(title: string) => void>(() => {});
export function useCrumb(title?: string) {
  const set = useContext(CrumbContext);
  useEffect(() => { set(title ?? ""); return () => set(""); }, [title, set]);
}
