import type { Metadata } from "next";
import PageShell from "@/components/PageShell";
import UnlockForm from "@/components/UnlockForm";
import { isEmailEnabled } from "@/lib/email";
import { safeNextPath } from "@/lib/licenseCookie";

export const metadata: Metadata = {
  title: "استرجاع المشتريات",
  robots: { index: false },
};

export default async function UnlockPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string; next?: string; error?: string }>;
}) {
  const { code, next, error } = await searchParams;

  return (
    <PageShell title="استرجاع المشتريات">
      <UnlockForm
        initialCode={code ?? ""}
        next={safeNextPath(next)}
        devicesError={error === "devices"}
        emailEnabled={isEmailEnabled()}
      />
    </PageShell>
  );
}
