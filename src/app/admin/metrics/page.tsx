import type { Metadata } from "next";
import AdminMetrics from "@/components/AdminMetrics";
import PageShell from "@/components/PageShell";

export const metadata: Metadata = {
  title: "المؤشرات",
  robots: { index: false, follow: false },
};

export default function AdminMetricsPage() {
  return (
    <PageShell title="المؤشرات">
      <AdminMetrics />
    </PageShell>
  );
}
