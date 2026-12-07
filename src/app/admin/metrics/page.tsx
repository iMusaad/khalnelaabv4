import type { Metadata } from "next";
import AdminMetricsGate from "@/components/AdminMetricsGate";
import PageShell from "@/components/PageShell";

export const metadata: Metadata = {
  title: "المؤشرات",
  robots: { index: false, follow: false },
};

export default function AdminMetricsPage() {
  return (
    <PageShell title="المؤشرات" full>
      <AdminMetricsGate />
    </PageShell>
  );
}
