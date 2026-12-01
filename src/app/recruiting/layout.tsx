import type { Metadata } from "next";

// Intentionally unlinked from site navigation. Not indexed by search engines.
export const metadata: Metadata = {
  title: "Recruiting — Icepack Hockey",
  description: "Player recruiting interest form for NC State Icepack.",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export default function RecruitingLayout({ children }: { children: React.ReactNode }) {
  return children;
}
