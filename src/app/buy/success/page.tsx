import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import CopyButton from "@/components/CopyButton";
import EmailCapture from "@/components/EmailCapture";
import GiftCodes from "@/components/GiftCodes";
import PageShell from "@/components/PageShell";
import PurchaseTracker from "@/components/PurchaseTracker";
import QrCode from "@/components/QrCode";
import { isEmailEnabled } from "@/lib/email";
import { getLicenseSecrets, verifyLicenseCode } from "@/lib/license";
import { LICENSE_COOKIE } from "@/lib/licenseCookie";
import { getMessageStore } from "@/lib/messageStore";
import {
  findPaidPayment,
  giftCodesForPayment,
  licenseIdForPayment,
} from "@/lib/purchase";
import { PURCHASE_COOKIE, parsePurchaseCookie } from "@/lib/purchaseEvent";
import { shortCodeForLicense } from "@/lib/shortCode";
import { getSiteOrigin } from "@/lib/siteUrl";

export const metadata: Metadata = {
  title: "تم التفعيل | خل نلعب",
  robots: { index: false },
};

export const dynamic = "force-dynamic";

export default async function SuccessPage() {
  const cookieStore = await cookies();
  const code = cookieStore.get(LICENSE_COOKIE)?.value ?? "";
  const purchase = parsePurchaseCookie(
    cookieStore.get(PURCHASE_COOKIE)?.value ?? "",
  );
  const check = await verifyLicenseCode(code, getLicenseSecrets());

  if (!check.valid) {
    redirect("/buy");
  }

  const headerList = await headers();
  const host = headerList.get("host") ?? "localhost:3000";
  const protocol = headerList.get("x-forwarded-proto") ?? "http";
  const origin = getSiteOrigin(`${protocol}://${host}`);
  const store = await getMessageStore();
  const shortCode =
    store && check.type === "purchase"
      ? await shortCodeForLicense(store, check.id)
      : null;
  const shownCode = shortCode ?? code;
  const ownPurchase =
    purchase &&
    check.type === "purchase" &&
    (await licenseIdForPayment(purchase.id)) === check.id;
  const payment = ownPurchase
    ? await findPaidPayment(purchase.id).catch(() => null)
    : null;
  const giftCodes = payment ? await giftCodesForPayment(payment) : [];
  const unlockUrl = `${origin}/unlock?code=${encodeURIComponent(shownCode)}`;

  return (
    <PageShell title="تم التفعيل">
      <PurchaseTracker />
      <section className="arcade-card p-5 text-center sm:p-7">
        <p className="text-lg font-black text-white">
          شكرًا لك! اللعبة صارت مفعلة على هذا الجهاز.
        </p>

        <p className="mt-4 text-sm font-bold text-white/60">كود التفعيل</p>

        <p
          dir="ltr"
          className="mt-1 select-all break-words rounded-xl border border-cyan-300/30 bg-black/30 px-3 py-3 text-lg font-black tracking-wide text-cyan-100 sm:text-xl"
        >
          {shownCode}
        </p>

        <p className="mt-2 text-sm font-bold text-yellow-100/80">
          احفظ الكود، تحتاجه لو بتلعب من جهاز ثاني.
        </p>

        <div className="mt-4">
          <CopyButton text={shownCode} />
        </div>

        {purchase && check.type === "purchase" && isEmailEnabled() && (
          <div className="mt-5">
            <EmailCapture paymentId={purchase.id} />
          </div>
        )}

        <div className="mt-5 flex flex-col items-center gap-2">
          <p className="text-sm font-bold text-white/60">
            أو امسح الكود من جهازك الثاني عشان يتفعل
          </p>

          <div className="rounded-2xl bg-white p-2">
            <QrCode
              value={unlockUrl}
              label="كود تفعيل جهاز ثاني"
              className="h-[180px] w-[180px]"
            />
          </div>
        </div>

        <Link href="/match" className="btn-primary mt-6 w-full py-3 text-lg">
          يلا نلعب
        </Link>
      </section>

      {giftCodes.length > 0 && <GiftCodes codes={giftCodes} origin={origin} />}
    </PageShell>
  );
}
