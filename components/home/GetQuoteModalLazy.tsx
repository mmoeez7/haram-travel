"use client";

import dynamic from "next/dynamic";

const GetQuoteModal = dynamic(
  () => import("@/components/home/GetQuoteModal").then((m) => m.GetQuoteModal),
  { ssr: false }
);

/** Client wrapper so the site layout can lazy-load the quote modal. */
export function GetQuoteModalLazy() {
  return <GetQuoteModal />;
}
