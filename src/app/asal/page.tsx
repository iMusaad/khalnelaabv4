import type { Metadata } from "next";
import TryPage from "@/components/TryPage";
import { getMessageStore } from "@/lib/messageStore";
import { hasLicense } from "@/lib/paidAccess";
import { getCurrentPrice } from "@/lib/pricing";
import { getReferral } from "@/lib/referral";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "تبون نلعااااب؟",
  robots: { index: false, follow: true },
};

async function asalNote() {
  const store = await getMessageStore();
  const referral = store ? await getReferral(store, "3ASL") : null;
  const price = getCurrentPrice();
  const discount = referral?.discount ?? 0;

  if (discount <= 0) {
    return "جربوها مجاناً\nولما تشترونها عسل يجيها تريت";
  }

  return `جربوها مجاناً\nولكم خصم ${discount} ريال، تصير بـ${price - discount} بدل ${price}`;
}

export default async function AsalPage() {
  return (
    <TryPage
      owned={await hasLicense()}
      heading="تبون نلعااااب؟"
      note={await asalNote()}
    />
  );
}
