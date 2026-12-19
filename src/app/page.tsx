import type { Metadata } from "next";
import { cookies } from "next/headers";
import HomePage from "@/components/HomePage";
import { getMessageStore } from "@/lib/messageStore";
import { hasLicense } from "@/lib/paidAccess";
import { getCurrentPrice } from "@/lib/pricing";
import { REF_COOKIE, getReferral } from "@/lib/referral";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

async function shownPrice(ref?: string) {
  const price = getCurrentPrice();
  const store = await getMessageStore();
  const referral = store
    ? await getReferral(store, ref ?? (await cookies()).get(REF_COOKIE)?.value)
    : null;

  return referral && referral.discount > 0
    ? Math.max(1, price - referral.discount)
    : price;
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string }>;
}) {
  const owned = await hasLicense();
  const { ref } = await searchParams;

  return (
    <HomePage
      owned={owned}
      price={owned ? getCurrentPrice() : await shownPrice(ref)}
    />
  );
}
