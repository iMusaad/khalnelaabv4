import type { Metadata } from "next";
import TryPage from "@/components/TryPage";
import { hasLicense } from "@/lib/paidAccess";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "أهلاً جماعة عسل",
  robots: { index: false, follow: true },
};

export default async function AsalPage() {
  return (
    <TryPage
      owned={await hasLicense()}
      heading="أهلاً جماعة عسل"
      note="جربوها مجاناً، وإذا اشتريتوا كود «عسل» ينحط لكم تلقائياً"
    />
  );
}
