import type { Metadata } from "next";
import TryPage from "@/components/TryPage";
import { hasLicense } from "@/lib/paidAccess";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "تبون نلعااااب؟",
  robots: { index: false, follow: true },
};

export default async function AsalPage() {
  return (
    <TryPage
      owned={await hasLicense()}
      heading="تبون نلعااااب؟"
      note={
        "جربوها مجاناً\nولما تشترونها عسل يجيها تريت\nوكود «عسل» ينحط لكم لحاله\nما يحتاج تكتبونه"
      }
    />
  );
}
