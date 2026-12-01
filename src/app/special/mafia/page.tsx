import type { Metadata } from "next";
import PageShell from "@/components/PageShell";
import MafiaGame from "@/components/special/MafiaGame";

export const metadata: Metadata = {
  title: "المافيا",
  robots: { index: false, follow: false },
};

export default function MafiaPage() {
  return (
    <PageShell title="المافيا">
      <MafiaGame />
    </PageShell>
  );
}
