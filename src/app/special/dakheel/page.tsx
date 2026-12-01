import type { Metadata } from "next";
import PageShell from "@/components/PageShell";
import DakheelGame from "@/components/special/DakheelGame";

export const metadata: Metadata = {
  title: "مين الدخيل؟",
  robots: { index: false, follow: false },
};

export default function DakheelPage() {
  return (
    <PageShell title="مين الدخيل؟">
      <DakheelGame />
    </PageShell>
  );
}
